use std::{path::PathBuf, sync::Arc, time::Instant};

use tauri::State;

use crate::{
  features::search::{
    index::search_file_entries,
    state::{SearchResponse, SearchState},
  },
  shared::errors::ExplorerError,
};

#[tauri::command]
#[specta::specta]
pub async fn search_command(
  query: String,
  path: Option<String>,
  request_id: String,
  search_state: State<'_, SearchState>,
  max_depth: Option<i32>,
) -> Result<SearchResponse, ExplorerError> {
  let command_started = Instant::now();
  let matcher = Arc::clone(&search_state.matcher);
  let cache_paths = Arc::clone(&search_state.cache_paths);
  let target: PathBuf = match path {
    Some(p) if !p.trim().is_empty() => PathBuf::from(p),
    _ => dirs::home_dir().ok_or_else(|| ExplorerError::MissingSpecialDir("Home".to_string()))?,
  };
  let canonicalized = dunce::canonicalize(&target).unwrap_or(target);
  let target_for_err = canonicalized.clone();

  let response = tauri::async_runtime::spawn_blocking(move || {
    search_file_entries(
      20,
      query,
      &canonicalized,
      matcher.as_ref(),
      cache_paths.as_ref(),
      request_id,
      max_depth,
    )
  })
  .await
  .map_err(|err| ExplorerError::Io {
    path: target_for_err.to_string_lossy().into_owned(),
    reason: format!("Async blocking task failed: {err}"),
  })??;

  eprintln!(
    "[search] [{:.2}ms] backend command total (including worker scheduling)",
    command_started.elapsed().as_secs_f64() * 1000.0
  );

  Ok(response)
}
