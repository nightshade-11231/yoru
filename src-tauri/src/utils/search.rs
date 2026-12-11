use std::sync::{Mutex, RwLockReadGuard};

use nucleo_matcher::{Matcher, Utf32Str, pattern::Pattern};

use crate::{services::search_service::SearchResponse, store::explorer_errors::ExplorerError};

pub async fn search_file_entries(
  limit: usize,
  query: String,
  items: RwLockReadGuard<'_, Vec<String>>,
  mtx_matcher: &Mutex<Matcher>,
  request_id: String,
) -> Result<SearchResponse, ExplorerError> {
  if query.trim().is_empty() {
    let initial: Vec<String> = items.iter().take(limit).cloned().collect();

    return Ok(SearchResponse { request_id, results: initial });
  }

  let pattern = Pattern::parse(
    &query,
    nucleo_matcher::pattern::CaseMatching::Smart,
    nucleo_matcher::pattern::Normalization::Smart,
  );
  let mut matcher = mtx_matcher.lock().map_err(|_| ExplorerError::LockPoisoned)?;
  let mut char_buf = Vec::new();

  let mut matches: Vec<(&String, u32)> = items
    .iter()
    .filter_map(|item| {
      let haystack = Utf32Str::new(item, &mut char_buf);
      pattern.score(haystack, &mut matcher).map(|score| (item, score))
    })
    .collect();

  if matches.len() > limit {
    matches.select_nth_unstable_by(limit, |a, b| b.1.cmp(&a.1));
    matches.truncate(limit);
  }

  matches.sort_unstable_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.len().cmp(&b.0.len())));

  let search_results = matches.into_iter().map(|(path, _)| path.clone()).collect();

  Ok(SearchResponse { request_id, results: search_results })
}
