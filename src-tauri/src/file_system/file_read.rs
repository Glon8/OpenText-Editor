use std::fs;
use std::io;
/*
    1. read file as bytes
    2. attempt to convert bytes to utf-8
    3. return the data, eg: String/bytes
*/
#[tauri::command]
pub fn read(path_ref: &str) -> io::Result<String, String> {
    if path_ref.is_empty() {
        return Err(format!("[Read File]\r\npath_ref is empty"));
    }

    let bytes: Vec<u8> = match fs::read(path_ref) {
        Ok(result) => result,
        Err(error) => return Err(format!("[Read File]\r\nFailed to read the file\r\n{}",error)),
    }

    match String::from_utf8(bytes) {
        Ok(value) => Ok(value),
        Err(error) => Err(format!(
            "[Read File]\r\nFailed to convert the bytes\r\n{}",
            error
        )),
    }
}
