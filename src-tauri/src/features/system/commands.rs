use std::path::{Path, PathBuf};

use crate::{features::system::types::BootConfig, shared::errors::ExplorerError};

#[tauri::command]
#[specta::specta]
pub fn get_user_info() -> (String, String) {
  let username = whoami::username().unwrap_or_else(|_| "yoru".to_string());
  let hostname = whoami::hostname().unwrap_or_else(|_| env!("CARGO_PKG_VERSION").to_string());

  (username, hostname)
}

#[tauri::command]
#[specta::specta]
pub fn boot() -> Result<BootConfig, ExplorerError> {
  let drive_root =
    std::env::current_dir().ok().and_then(|path| path.ancestors().last().map(Path::to_path_buf));

  let init_path = [dirs::home_dir(), dirs::desktop_dir(), drive_root, Some(std::env::temp_dir())]
    .into_iter()
    .flatten()
    .find(|path: &PathBuf| path.is_dir())
    .map(|path| path.to_string_lossy().into_owned());

  Ok(BootConfig { init_path })
}