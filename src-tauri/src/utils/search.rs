use std::{
  collections::HashMap,
  path::{Path, PathBuf},
  sync::Mutex,
  time::{Duration, Instant},
};

use nucleo_matcher::{Matcher, Utf32Str, pattern::Pattern};

use crate::{
  services::search_service::{CachePaths, SearchResponse},
  store::explorer_errors::ExplorerError,
};

pub fn search_file_entries(
  limit: usize,
  query: String,
  path: &Path,
  mtx_matcher: &Mutex<Matcher>,
  cache_paths: &Mutex<HashMap<PathBuf, CachePaths>>,
  request_id: String,
) -> Result<SearchResponse, ExplorerError> {
  let total_started = Instant::now();
  let walk_started = Instant::now();

  let mut skipped = 0;

  let mut lock = cache_paths.lock().map_err(|_| ExplorerError::LockPoisoned)?;

  let cache_stale: Option<bool> = match lock.get(path) {
    Some(hit) => Some(hit.time.elapsed() > Duration::from_secs(30)),
    None => None,
  };
  let items: Vec<String> = if let (Some(hit), Some(_boolean)) = (lock.get(path), cache_stale) {
    let clone_started = Instant::now();
    let items_clone = hit.clone();
    eprintln!(
      "[search] cloned cached paths in {:.2}ms",
      clone_started.elapsed().as_secs_f64() * 1000.0
    );
    items_clone.paths
  } else {
    let walked_items: Vec<String> = walkdir::WalkDir::new(path)
      .max_depth(6)
      .follow_links(false)
      .into_iter()
      .filter_entry(|entry| {
        let name = entry.file_name().to_string_lossy();
        !matches!(
          name.as_ref(),
          ".git" | "node_modules" | "target" | ".next" | "__pycache__" | ".venv"
        )
      })
      .filter_map(Result::ok)
      .filter_map(|entry| {
        let entry_path = entry.into_path();
        match entry_path.to_str() {
          Some(path) => Some(path.to_owned()),
          None => {
            skipped += 1;
            None
          }
        }
      })
      .collect();

    lock
      .insert(path.to_path_buf(), CachePaths { paths: walked_items.clone(), time: Instant::now() });
    walked_items
  };

  eprintln!(
    "[search] walk/collect: {} paths, {} skipped in {:.2} ms",
    items.len(),
    skipped,
    walk_started.elapsed().as_secs_f64() * 1000.0
  );

  if query.trim().is_empty() {
    let response_started = Instant::now();
    let initial: Vec<String> = items.iter().take(limit).cloned().collect();
    eprintln!(
      "[search] empty-query result selection: {} results in {:.2} ms; backend total {:.2} ms",
      initial.len(),
      response_started.elapsed().as_secs_f64() * 1000.0,
      total_started.elapsed().as_secs_f64() * 1000.0
    );

    return Ok(SearchResponse { request_id, results: initial, skipped });
  }

  let pattern_started = Instant::now();
  let pattern = Pattern::parse(
    &query,
    nucleo_matcher::pattern::CaseMatching::Smart,
    nucleo_matcher::pattern::Normalization::Smart,
  );
  eprintln!("[search] pattern parsing: {:.2} ms", pattern_started.elapsed().as_secs_f64() * 1000.0);

  let lock_started = Instant::now();
  let mut matcher = mtx_matcher.lock().map_err(|_| {
    eprintln!(
      "[search] matcher lock failed after {:.2} ms",
      lock_started.elapsed().as_secs_f64() * 1000.0
    );
    ExplorerError::LockPoisoned
  })?;
  eprintln!("[search] matcher lock wait: {:.2} ms", lock_started.elapsed().as_secs_f64() * 1000.0);

  let mut char_buf = Vec::new();

  let matching_started = Instant::now();
  let mut matches: Vec<(&String, u32)> = items
    .iter()
    .filter_map(|item| {
      let filename = Path::new(item).file_name()?.to_str()?;
      let haystack = Utf32Str::new(filename, &mut char_buf);
      pattern.score(haystack, &mut matcher).map(|score| (item, score))
    })
    .collect();
  eprintln!(
    "[search] scoring: {} matches from {} paths in {:.2} ms",
    matches.len(),
    items.len(),
    matching_started.elapsed().as_secs_f64() * 1000.0
  );

  let ranking_started = Instant::now();
  if matches.len() > limit {
    matches.select_nth_unstable_by(limit, |a, b| b.1.cmp(&a.1));
    matches.truncate(limit);
  }

  matches.sort_unstable_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.len().cmp(&b.0.len())));

  let search_results = matches.into_iter().map(|(path, _)| path.clone()).collect();
  eprintln!(
    "[search] rank/collect results: {:.2} ms; backend total {:.2} ms",
    ranking_started.elapsed().as_secs_f64() * 1000.0,
    total_started.elapsed().as_secs_f64() * 1000.0
  );

  Ok(SearchResponse { request_id, results: search_results, skipped })
}
