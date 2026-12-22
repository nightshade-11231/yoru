#[tauri::command]
#[specta::specta]
pub fn get_user_info() -> (String, String) {
  let username = whoami::username().unwrap_or_else(|_| "yoru".to_string());
  let hostname = whoami::hostname().unwrap_or_else(|_| env!("CARGO_PKG_VERSION").to_string());

  (username, hostname)
}
