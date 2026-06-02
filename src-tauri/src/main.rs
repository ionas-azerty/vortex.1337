#![cfg_attr(
  all(not(debug_assertions), target_os = "windows"),
  windows_subsystem = "windows"
)]

use serde::Serialize;
use sha2::{Digest, Sha256};
use std::fs;
use std::io::Read;

#[derive(Serialize)]
struct ProcessInfo {
  pid: i32,
  parent: Option<i32>,
  name: String,
  exe: String,
  cmd: Vec<String>,
  cpu: f32,
  memory: u64,
  start_time: u64,
  modules: Vec<String>,
}

#[tauri::command]
fn list_processes() -> Result<Vec<ProcessInfo>, String> {
  use sysinfo::{ProcessExt, System, SystemExt};
  let mut sys = System::new_all();
  sys.refresh_processes();
  let procs = sys
    .processes()
    .iter()
    .map(|(pid, p)| ProcessInfo {
      pid: pid.as_u32() as i32,
      parent: p.parent().map(|pp| pp.as_u32() as i32),
      name: p.name().to_string(),
      exe: p.exe().to_string_lossy().to_string(),
      cmd: p.cmd().to_vec(),
      cpu: p.cpu_usage(),
      memory: p.memory(),
      start_time: p.start_time(),
      modules: Vec::new(),
    })
    .collect();
  Ok(procs)
}

#[tauri::command]
fn hash_file(path: String) -> Result<String, String> {
  let mut file = fs::File::open(&path).map_err(|e| format!("open failed: {}", e))?;
  let mut hasher = Sha256::new();
  let mut buffer = [0u8; 8192];
  loop {
    let n = file.read(&mut buffer).map_err(|e| format!("read failed: {}", e))?;
    if n == 0 {
      break;
    }
    hasher.update(&buffer[..n]);
  }
  let result = hasher.finalize();
  Ok(format!("{:x}", result))
}

#[tauri::command]
fn save_signature(name: String, path: String) -> Result<(), String> {
  let hash = hash_file(path.clone())?;
  let sig = serde_json::json!({"name": name, "path": path, "sha256": hash});
  let base = tauri::api::path::app_dir().ok_or("cannot determine app dir")?;
  let dir = base.join("vortex");
  fs::create_dir_all(&dir).map_err(|e| format!("mkdir failed: {}", e))?;
  let file = dir.join("signatures.json");
  let mut list = if file.exists() {
    let s = fs::read_to_string(&file).map_err(|e| format!("read sigdb: {}", e))?;
    serde_json::from_str::<serde_json::Value>(&s).unwrap_or_else(|_| serde_json::json!([]))
  } else {
    serde_json::json!([])
  };
  if let Some(arr) = list.as_array_mut() {
    arr.push(sig);
  }
  fs::write(&file, serde_json::to_string_pretty(&list).map_err(|e| format!("json err: {}", e))?)
    .map_err(|e| format!("write sigdb: {}", e))?;
  Ok(())
}

#[tauri::command]
fn list_signatures() -> Result<serde_json::Value, String> {
  let base = tauri::api::path::app_dir().ok_or("cannot determine app dir")?;
  let file = base.join("vortex").join("signatures.json");
  if !file.exists() {
    return Ok(serde_json::json!([]));
  }
  let s = fs::read_to_string(&file).map_err(|e| format!("read sigdb: {}", e))?;
  serde_json::from_str(&s).map_err(|e| format!("parse sigdb: {}", e))
}

#[tauri::command]
fn check_file_against_db(path: String) -> Result<Option<serde_json::Value>, String> {
  let hash = hash_file(path.clone())?;
  let db = list_signatures()?;
  if let Some(arr) = db.as_array() {
    for entry in arr {
      if entry.get("sha256").and_then(|v| v.as_str()) == Some(hash.as_str()) {
        return Ok(Some(entry.clone()));
      }
    }
  }
  Ok(None)
}

#[tauri::command]
fn get_system_info() -> Result<serde_json::Value, String> {
  use sysinfo::{DiskExt, ProcessorExt, System, SystemExt};
  let mut sys = System::new_all();
  sys.refresh_all();
  let name = sys.name().unwrap_or_else(|| "Unknown".into());
  let kernel = sys.kernel_version().unwrap_or_else(|| "Unknown".into());
  let os_version = sys.os_version().unwrap_or_else(|| "Unknown".into());
  let hostname = sys.host_name().unwrap_or_else(|| "Unknown".into());
  let uptime = sys.uptime();
  let total_memory = sys.total_memory();
  let used_memory = sys.used_memory();
  let total_swap = sys.total_swap();
  let used_swap = sys.used_swap();
  let cpus: Vec<_> = sys
    .processors()
    .iter()
    .map(|p| serde_json::json!({"name": p.name(), "cpu_usage": p.cpu_usage()}))
    .collect();
  let disks: Vec<_> = sys
    .disks()
    .iter()
    .map(|d| serde_json::json!({"name": d.name().to_string_lossy(), "total": d.total_space(), "available": d.available_space(), "file_system": String::from_utf8_lossy(d.file_system()).to_string()}))
    .collect();

  Ok(serde_json::json!({
    "name": name,
    "kernel": kernel,
    "os_version": os_version,
    "hostname": hostname,
    "uptime": uptime,
    "total_memory": total_memory,
    "used_memory": used_memory,
    "total_swap": total_swap,
    "used_swap": used_swap,
    "cpus": cpus,
    "disks": disks
  }))
}

fn main() {
  tauri::Builder::default()
    .invoke_handler(tauri::generate_handler![
      list_processes,
      hash_file,
      save_signature,
      list_signatures,
      check_file_against_db,
      get_system_info
    ])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
