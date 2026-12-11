use std::sync::Mutex;

use nucleo_matcher::Matcher;
use serde::Serialize;
use specta::Type;

pub struct SearchState {
  pub search_items: Vec<String>,
  pub matcher: Mutex<Matcher>,
}

#[derive(Type, Serialize)]
pub struct SearchResponse {
  pub request_id: String,
  pub results: Vec<String>,
}
