use std::{
  collections::HashMap,
  path::PathBuf,
  sync::{Arc, Mutex},
};

use nucleo_matcher::{Config, Matcher};
use serde::Serialize;
use specta::Type;
pub struct SearchState {
  pub matcher: Arc<Mutex<Matcher>>,
  pub cache_paths: Arc<Mutex<HashMap<PathBuf, Vec<String>>>>,
}

#[derive(Type, Serialize)]
pub struct SearchResponse {
  pub request_id: String,
  pub results: Vec<String>,
  pub skipped: u32,
}

impl SearchState {
  pub fn new() -> Self {
    let matcher = Arc::new(Mutex::new(Matcher::new(Config::DEFAULT.match_paths())));
    let cache_paths = Arc::new(Mutex::new(HashMap::new()));

    Self { matcher, cache_paths }
  }
}
