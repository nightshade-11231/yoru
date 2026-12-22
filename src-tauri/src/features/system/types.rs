use serde::Serialize;
use specta::Type;

#[derive(Type, Serialize)]
pub struct BootConfig {
  pub init_path: Option<String>,
}
