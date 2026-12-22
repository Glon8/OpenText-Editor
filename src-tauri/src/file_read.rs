use std::fs;

// 1. read file as bytes
// 2. attempt to convert bytes to utf-8
// 3. return the data, eg: String/bytes

pub fn read(path_ref: &str) -> String {
    if path_ref.is_empty() {
        return String::new();
    }

    let bytes: Vec<u8> = fs::read(path_ref).expect("[Read] Failed to read the file");

    let content: String = String::from_utf8(&bytes);

    content
}
