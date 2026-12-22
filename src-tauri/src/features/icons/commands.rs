use tauri::State;

use super::{IconCacheEntries, get_file_icon};

#[tauri::command]
#[specta::specta]
pub async fn get_file_icon_url(
  path: String,
  icon_cache_key: String,
  cache: State<'_, IconCacheEntries>,
  is_dir: bool,
  use_file_attrs: bool,
) -> Result<Option<String>, String> {
  if let Some(cached) = cache.get(&icon_cache_key)? {
    return Ok(Some(cached));
  }

  let extracted_icon =
    tauri::async_runtime::spawn_blocking(move || get_file_icon(use_file_attrs, is_dir, path))
      .await
      .map_err(|e| format!("Icon extraction async task error: {e}"))??;

  if let Some(ref url) = extracted_icon {
    cache.put(icon_cache_key, url.clone())?;
  }

  Ok(extracted_icon)
}
