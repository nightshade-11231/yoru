use std::sync::{Mutex, RwLock, RwLockReadGuard};

use nucleo_matcher::{Config, Matcher};
use serde::Serialize;
use specta::Type;

use crate::store::explorer_errors::ExplorerError;

pub struct SearchState {
  pub search_items: RwLock<Vec<String>>,
  pub matcher: Mutex<Matcher>,
}

#[derive(Type, Serialize)]
pub struct SearchResponse {
  pub request_id: String,
  pub results: Vec<String>,
}

impl SearchState {
  pub fn new() -> Self {
    let search_items: RwLock<Vec<String>> = RwLock::new(Vec::new());
    let matcher = Mutex::new(Matcher::new(Config::DEFAULT.match_paths()));

    Self { search_items, matcher }
  }

  pub fn get_items(&self) -> Result<RwLockReadGuard<'_, Vec<String>>, ExplorerError> {
    let guard: RwLockReadGuard<'_, Vec<String>> =
      self.search_items.read().map_err(|_| ExplorerError::LockPoisoned)?;

    Ok(guard)
  }

  pub fn clear_items(&self) -> Result<(), ExplorerError> {
    let mut guard = self.search_items.write().map_err(|_| ExplorerError::LockPoisoned)?;

    guard.clear();

    Ok(())
  }

  pub fn push_items(&self, items: Vec<String>) -> Result<(), ExplorerError> {
    let mut guard = self.search_items.write().map_err(|_| ExplorerError::LockPoisoned)?;

    guard.clear();
    guard.extend(items);

    Ok(())
  }
}
