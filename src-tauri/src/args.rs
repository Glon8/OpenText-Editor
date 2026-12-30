#[tauri::command]
pub fn on_open() -> Option<String> {
    let args: Vec<String> = std::env::args().collect();
    if args.len() < 2 {
        return None;
    }
    Some(args[1].clone())
}
