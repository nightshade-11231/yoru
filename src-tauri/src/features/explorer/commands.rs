use std::path::PathBuf;

use crate::{
  features::explorer::{
    directory::{DirectoryListing, list_entries},
    opener::ExplorerOpener,
    sidebar::{SidebarFolder, get_sidebar_folders},
  },
  shared::errors::ExplorerError,
};
use tauri::State;

#[tauri::command]
#[specta::specta]
pub async fn list_dir(path: Option<String>) -> Result<DirectoryListing, ExplorerError> {
  let target: PathBuf = match path {
    Some(p) if !p.trim().is_empty() => PathBuf::from(p),
    _ => dirs::home_dir().ok_or_else(|| ExplorerError::MissingSpecialDir("Home".to_string()))?,
  };
  let target_for_err = target.clone();

  tauri::async_runtime::spawn_blocking(move || list_entries(&target)).await.map_err(|err| {
    ExplorerError::Io {
      path: target_for_err.to_string_lossy().into_owned(),
      reason: format!("Async blocking task failed: {err}"),
    }
  })?
}

#[tauri::command]
#[specta::specta]
pub fn list_sidebar_folders() -> Vec<SidebarFolder> {
  get_sidebar_folders()
}

#[tauri::command]
#[specta::specta]
pub async fn execute_with_shell(
  path: String,
  shell: State<'_, ExplorerOpener>,
) -> Result<(), String> {
  use windows::Win32::UI::WindowsAndMessaging::{ASFW_ANY, AllowSetForegroundWindow};

  unsafe {
    let _ = AllowSetForegroundWindow(ASFW_ANY);
  }

  let path_buf = PathBuf::from(path);
  shell.open(path_buf).await
}
