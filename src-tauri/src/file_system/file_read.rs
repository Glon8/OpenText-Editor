use std::fs;
use std::io;
/*
    1. read file as bytes
    2. attempt to convert bytes to utf-8
    3. return the data, eg: String/bytes
*/
#[tauri::command]
pub fn read(path_ref: &str) -> io::Result<()> {
    if path_ref.is_empty() {
        return Ok(());
    }

    let bytes: Vec<u8> = fs::read(path_ref).expect("[Read] Failed to read the file");

    let content: String = String::from_utf8(&bytes);

    content
}
