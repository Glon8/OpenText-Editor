// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
mod file_system;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            file_system::file_read::read,
            file_system::file_write::write_string,
            file_system::file_write::write_bytes
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
