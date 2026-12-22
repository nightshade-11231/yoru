use serde::Serialize;
use specta::Type;

#[derive(Type, Serialize)]
pub struct BootConfig {
  pub home_path: String,
}
