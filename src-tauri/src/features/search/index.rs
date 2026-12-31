use std::{
  collections::HashMap,
  path::{Path, PathBuf},
  sync::Mutex,
  time::{Duration, Instant},
};

use nucleo_matcher::{Matcher, Utf32Str, pattern::Pattern};

use crate::{
  features::search::state::{CachePaths, SearchResponse, SearchResult},
  shared::errors::ExplorerError,
};

fn normalized_max_depth(max_depth: Option<i32>) -> usize {
  max_depth.unwrap_or(6).clamp(1, 20) as usize
}

pub fn search_file_entries(
  limit: usize,
  query: String,
  root: &Path,
  mtx_matcher: &Mutex<Matcher>,
  cache_paths: &Mutex<HashMap<PathBuf, CachePaths>>,
  request_id: String,
  max_depth: Option<i32>,
) -> Result<SearchResponse, ExplorerError> {
  let total_started = Instant::now();
  let walk_started = Instant::now();
  let max_depth = normalized_max_depth(max_depth);

  let mut skipped = 0;

  let mut lock = cache_paths.lock().map_err(|_| ExplorerError::LockPoisoned)?;

  let cache_stale: Option<bool> = match lock.get(root) {
    Some(hit) => Some(hit.time.elapsed() > Duration::from_secs(30)),
    None => None,
  };
  let items: Vec<SearchResult> = if let (Some(hit), Some(_boolean)) =
    (lock.get(root).filter(|hit| hit.max_depth == max_depth), cache_stale)
  {
    let clone_started = Instant::now();
    let items_clone = hit.clone();
    eprintln!(
      "[search] [{:.2}ms] cloned cached paths",
      clone_started.elapsed().as_secs_f64() * 1000.0
    );
    items_clone.paths
  } else {
    let walked_items: Vec<SearchResult> = walkdir::WalkDir::new(root)
      .max_depth(max_depth)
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
        let is_dir = entry.file_type().is_dir();
        let entry_path = entry.into_path();
        match entry_path.to_str() {
          Some(path) => {
            let relative_path = Path::new(path)
              .strip_prefix(root)
              .unwrap_or(Path::new(path))
              .to_string_lossy()
              .to_string();

            Some(SearchResult { path: path.to_owned(), is_dir, relative_path })
          }
          None => {
            skipped += 1;
            None
          }
        }
      })
      .collect();

    lock.insert(
      root.to_path_buf(),
      CachePaths { paths: walked_items.clone(), time: Instant::now(), max_depth },
    );
    walked_items
  };

  eprintln!(
    "[search] [{:.2}ms] walk/collect: {} paths, {} skipped",
    walk_started.elapsed().as_secs_f64() * 1000.0,
    items.len(),
    skipped,
  );

  if query.trim().is_empty() {
    let response_started = Instant::now();
    let initial: Vec<SearchResult> = items.iter().take(limit).cloned().collect();
    eprintln!(
      "[search] [{:.2}ms] empty-query result selection: {} results\n
      [search] [{:.2}ms] backend total
      ",
      response_started.elapsed().as_secs_f64() * 1000.0,
      initial.len(),
      total_started.elapsed().as_secs_f64() * 1000.0
    );

    return Ok(SearchResponse { request_id, results: initial, skipped });
  }

  let pattern = Pattern::parse(
    &query,
    nucleo_matcher::pattern::CaseMatching::Smart,
    nucleo_matcher::pattern::Normalization::Smart,
  );

  let lock_started = Instant::now();
  let mut matcher = mtx_matcher.lock().map_err(|_| {
    eprintln!(
      "[search] [{:.2}ms] matcher lock failed",
      lock_started.elapsed().as_secs_f64() * 1000.0
    );
    ExplorerError::LockPoisoned
  })?;
  eprintln!("[search] [{:.2}ms] matcher lock wait", lock_started.elapsed().as_secs_f64() * 1000.0);

  let mut char_buf = Vec::new();

  let matching_started = Instant::now();
  let mut matches: Vec<(&SearchResult, u32)> = items
    .iter()
    .filter_map(|item| {
      let filename = Path::new(&item.path).file_name()?.to_str()?;
      let haystack = Utf32Str::new(filename, &mut char_buf);
      pattern.score(haystack, &mut matcher).map(|score| (item, score))
    })
    .collect();
  eprintln!(
    "[search] [{:.2}ms] scoring: {} matches from {} paths",
    matching_started.elapsed().as_secs_f64() * 1000.0,
    matches.len(),
    items.len(),
  );

  if matches.len() > limit {
    matches.select_nth_unstable_by(limit, |a, b| b.1.cmp(&a.1));
    matches.truncate(limit);
  }

  matches.sort_unstable_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.path.len().cmp(&b.0.path.len())));

  let search_results = matches.into_iter().map(|(result, _)| result.clone()).collect();
  eprintln!("[search] [{:.2}ms] backend total", total_started.elapsed().as_secs_f64() * 1000.0);

  Ok(SearchResponse { request_id, results: search_results, skipped })
}
