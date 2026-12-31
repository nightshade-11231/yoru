use std::{
  collections::HashMap,
  path::PathBuf,
  sync::{Arc, Mutex},
  time::Instant,
};

use nucleo_matcher::{Config, Matcher};
use serde::Serialize;
use specta::Type;

pub struct SearchState {
  pub matcher: Arc<Mutex<Matcher>>,
  pub cache_paths: Arc<Mutex<HashMap<PathBuf, CachePaths>>>,
}

#[derive(Clone)]
pub struct CachePaths {
  pub paths: Vec<SearchResult>,
  pub time: Instant,
  pub max_depth: usize,
}

#[derive(Clone, Type, Serialize)]
pub struct SearchResult {
  pub path: String,
  pub relative_path: String,
  pub is_dir: bool,
}

#[derive(Type, Serialize)]
pub struct SearchResponse {
  pub request_id: String,
  pub results: Vec<SearchResult>,
  pub skipped: u32,
}

impl SearchState {
  pub fn new() -> Self {
    let matcher = Arc::new(Mutex::new(Matcher::new(Config::DEFAULT.match_paths())));
    let cache_paths = Arc::new(Mutex::new(HashMap::new()));

    Self { matcher, cache_paths }
  }
}
