//! `--serve` 모드: Tauri IPC 와 같은 커맨드 구현을 127.0.0.1 HTTP 로 노출한다.
//!
//! 커맨드 본문은 여기서 다시 구현하지 않는다. `dispatch` 는 Tauri `invoke_handler`
//! 에 등록된 것과 동일한 함수를 그대로 호출하고 결과만 JSON 으로 옮긴다.

use std::fs;
use std::io::{BufRead, BufReader, Read, Write};
use std::net::{TcpListener, TcpStream};
use std::path::{Path, PathBuf};
use std::thread;

use serde::Serialize;
use serde_json::{json, Value};

pub const DEFAULT_PORT: u16 = 9110;
const MAX_BODY_BYTES: usize = 4 * 1024 * 1024;

#[derive(Debug)]
pub struct ServeOptions {
    pub port: u16,
    pub dist: Option<PathBuf>,
}

#[derive(Debug)]
pub struct HttpResponse {
    pub status: u16,
    pub content_type: String,
    pub body: Vec<u8>,
}

enum Dispatch {
    Ok(Value),
    BadArgs(String),
    CommandError(String),
    Unknown,
}

/// `--serve` 가 없으면 `None` — 호출자는 평소대로 Tauri 창을 띄운다.
pub fn serve_options(args: &[String]) -> Option<Result<ServeOptions, String>> {
    if !args.iter().any(|value| value == "--serve") {
        return None;
    }
    let mut port = DEFAULT_PORT;
    let mut dist = None;
    let mut index = 0;
    while index < args.len() {
        match args[index].as_str() {
            "--serve" => {}
            "--port" => {
                index += 1;
                let Some(raw) = args.get(index) else {
                    return Some(Err("--port 뒤에 포트 번호가 필요합니다".into()));
                };
                match raw.parse::<u16>() {
                    Ok(0) | Err(_) => {
                        return Some(Err(format!("포트 번호를 읽을 수 없습니다: {raw}")))
                    }
                    Ok(value) => port = value,
                }
            }
            "--dist" => {
                index += 1;
                let Some(raw) = args.get(index) else {
                    return Some(Err("--dist 뒤에 dist 폴더 경로가 필요합니다".into()));
                };
                dist = Some(PathBuf::from(raw));
            }
            other => return Some(Err(format!("알 수 없는 인자입니다: {other}"))),
        }
        index += 1;
    }
    Some(Ok(ServeOptions { port, dist }))
}

/// index.html 을 가진 첫 후보를 고른다. 못 찾으면 확인한 경로를 모두 알린다.
pub fn resolve_dist(explicit: Option<PathBuf>) -> Result<PathBuf, String> {
    let mut candidates: Vec<PathBuf> = Vec::new();
    match explicit {
        Some(path) => candidates.push(path),
        None => {
            if let Ok(exe) = std::env::current_exe() {
                if let Some(directory) = exe.parent() {
                    candidates.push(directory.join("dist"));
                }
                // target/release/<exe> → src-tauri/target/release → 앱 루트
                if let Some(app_root) = exe.ancestors().nth(4) {
                    candidates.push(app_root.join("dist"));
                }
            }
            candidates.push(
                PathBuf::from(env!("CARGO_MANIFEST_DIR"))
                    .join("..")
                    .join("dist"),
            );
        }
    }
    for candidate in &candidates {
        if candidate.join("index.html").is_file() {
            return candidate.canonicalize().map_err(|error| {
                format!(
                    "dist 경로를 열 수 없습니다 ({}): {error}",
                    candidate.display()
                )
            });
        }
    }
    Err(format!(
        "index.html 이 있는 dist 폴더를 찾지 못했습니다. 확인한 경로: {}",
        candidates
            .iter()
            .map(|path| path.display().to_string())
            .collect::<Vec<_>>()
            .join(" | ")
    ))
}

pub fn serve(options: ServeOptions) -> Result<(), String> {
    let dist = resolve_dist(options.dist)?;
    let listener = TcpListener::bind(("127.0.0.1", options.port))
        .map_err(|error| format!("127.0.0.1:{} 를 열지 못했습니다: {error}", options.port))?;
    report(&format!(
        "aibrain serve 시작 http://127.0.0.1:{}/ (dist: {})",
        options.port,
        dist.display()
    ));
    for incoming in listener.incoming() {
        match incoming {
            Ok(stream) => {
                let dist = dist.clone();
                thread::spawn(move || {
                    if let Err(error) = handle_connection(stream, &dist) {
                        report(&format!("요청 처리 실패: {error}"));
                    }
                });
            }
            Err(error) => report(&format!("연결 수락 실패: {error}")),
        }
    }
    Ok(())
}

/// 릴리스 빌드는 `windows_subsystem = "windows"` 라 콘솔이 없다. 진단 한 줄을 남긴다.
pub fn report(message: &str) {
    eprintln!("{message}");
    let path = std::env::temp_dir().join("aibrain-serve.log");
    if let Ok(mut file) = fs::OpenOptions::new().create(true).append(true).open(path) {
        let _ = writeln!(file, "{} {message}", chrono::Local::now().to_rfc3339());
    }
}

fn handle_connection(stream: TcpStream, dist: &Path) -> std::io::Result<()> {
    let mut reader = BufReader::new(stream.try_clone()?);
    let mut request_line = String::new();
    if reader.read_line(&mut request_line)? == 0 {
        return Ok(());
    }
    let mut parts = request_line.split_whitespace();
    let method = parts.next().unwrap_or_default().to_string();
    let target = parts.next().unwrap_or("/").to_string();

    let mut content_length = 0usize;
    loop {
        let mut line = String::new();
        if reader.read_line(&mut line)? == 0 {
            break;
        }
        let trimmed = line.trim_end_matches(['\r', '\n']);
        if trimmed.is_empty() {
            break;
        }
        if let Some((name, value)) = trimmed.split_once(':') {
            if name.trim().eq_ignore_ascii_case("content-length") {
                content_length = value.trim().parse().unwrap_or(0);
            }
        }
    }

    let response = if content_length > MAX_BODY_BYTES {
        error_response(413, "요청 본문이 너무 큽니다")
    } else {
        let mut body = vec![0u8; content_length];
        if content_length > 0 {
            reader.read_exact(&mut body)?;
        }
        handle_request(dist, &method, &target, &body)
    };
    write_response(stream, &response)
}

fn write_response(mut stream: TcpStream, response: &HttpResponse) -> std::io::Result<()> {
    let head = format!(
        "HTTP/1.1 {} {}\r\nContent-Type: {}\r\nContent-Length: {}\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n",
        response.status,
        reason_phrase(response.status),
        response.content_type,
        response.body.len()
    );
    stream.write_all(head.as_bytes())?;
    stream.write_all(&response.body)?;
    stream.flush()
}

fn reason_phrase(status: u16) -> &'static str {
    match status {
        200 => "OK",
        400 => "Bad Request",
        403 => "Forbidden",
        404 => "Not Found",
        405 => "Method Not Allowed",
        413 => "Payload Too Large",
        _ => "Internal Server Error",
    }
}

pub fn handle_request(dist: &Path, method: &str, target: &str, body: &[u8]) -> HttpResponse {
    let path = target
        .split(['?', '#'])
        .next()
        .filter(|value| !value.is_empty())
        .unwrap_or("/");
    if let Some(command) = path.strip_prefix("/invoke/") {
        if method != "POST" {
            return error_response(405, "커맨드는 POST 로만 호출합니다");
        }
        return invoke_response(command, body);
    }
    if path == "/healthz" {
        return json_response(200, json!({ "ok": true, "mode": "serve" }));
    }
    if method != "GET" {
        return error_response(405, "정적 파일은 GET 으로만 제공합니다");
    }
    static_response(dist, path)
}

fn invoke_response(command: &str, body: &[u8]) -> HttpResponse {
    let args: Value = if body.iter().all(u8::is_ascii_whitespace) {
        json!({})
    } else {
        match serde_json::from_slice(body) {
            Ok(value) => value,
            Err(error) => {
                return error_response(400, &format!("요청 본문이 JSON 이 아닙니다: {error}"))
            }
        }
    };
    if !args.is_object() {
        return error_response(400, "요청 본문은 JSON 객체여야 합니다");
    }
    match dispatch(command, &args) {
        Dispatch::Ok(value) => json_response(200, value),
        Dispatch::BadArgs(message) => error_response(400, &message),
        Dispatch::CommandError(message) => error_response(500, &message),
        Dispatch::Unknown => error_response(404, &format!("알 수 없는 커맨드입니다: {command}")),
    }
}

macro_rules! arg {
    ($expression:expr) => {
        match $expression {
            Ok(value) => value,
            Err(message) => return Dispatch::BadArgs(message),
        }
    };
}

/// Tauri `invoke_handler` 에 등록된 커맨드와 1:1. 본문 복제 없이 호출만 한다.
fn dispatch(command: &str, args: &Value) -> Dispatch {
    match command {
        "dashboard" => finish(crate::dashboard()),
        "rebuild_index" => finish(crate::rebuild_index(arg!(required_bool(
            args,
            "withEmbeddings"
        )))),
        "refresh_all" => finish(crate::refresh_all()),
        "search_knowledge" => finish(crate::search_knowledge(
            arg!(required_string(args, "query")),
            arg!(optional_usize(args, "limit")),
        )),
        "knowledge_map" => finish(crate::knowledge_map()),
        "ask_aibrain" => finish(crate::ask_aibrain(arg!(required_string(args, "question")))),
        "read_source" => finish(crate::read_source(arg!(required_string(args, "path")))),
        "enqueue_source" => finish(crate::enqueue_source(
            arg!(required_string(args, "sourceKind")),
            arg!(required_string(args, "value")),
        )),
        "list_queue" => finish(crate::list_queue()),
        "list_inbox" => finish(crate::list_inbox()),
        "runtime_info" => finish(crate::runtime_info()),
        "agent_os_operations_overview" => {
            finish(crate::agent_os_operations::agent_os_operations_overview())
        }
        "agent_os_work_detail" => finish(crate::agent_os_operations::agent_os_work_detail(arg!(
            required_string(args, "workId")
        ))),
        "agent_os_provider_assignments" => {
            finish(crate::agent_os_operations::agent_os_provider_assignments())
        }
        "agent_os_archive_items" => finish(crate::agent_os_operations::agent_os_archive_items(
            arg!(required_string(args, "teamId")),
            arg!(optional_string(args, "nodeId")),
        )),
        "team_intelligence" => finish(crate::team_intelligence::team_intelligence()),
        "team_archive" => finish(crate::team_archives::team_archive(arg!(required_string(
            args, "teamId"
        )))),
        "browse_team_archive" => finish(crate::team_archives::browse_team_archive(
            arg!(required_string(args, "teamId")),
            arg!(required_string(args, "nodeId")),
            arg!(required_usize(args, "limit")),
            arg!(optional_string(args, "cursor")),
        )),
        "team_archive_item" => finish(crate::team_archives::team_archive_item(
            arg!(required_string(args, "teamId")),
            arg!(required_string(args, "nodeId")),
            arg!(required_string(args, "itemId")),
        )),
        "team_room" => finish(crate::team_rooms::team_room(arg!(required_string(
            args, "teamId"
        )))),
        "search_team_visuals" => finish(crate::team_rooms::search_team_visuals(
            arg!(required_string(args, "teamId")),
            arg!(required_string(args, "query")),
            arg!(required_usize(args, "limit")),
            arg!(optional_string(args, "cursor")),
        )),
        "launch_frontend_atlas" => finish(crate::frontend_atlas::launch_frontend_atlas()),
        _ => Dispatch::Unknown,
    }
}

fn finish<T: Serialize>(result: Result<T, String>) -> Dispatch {
    match result {
        Ok(value) => match serde_json::to_value(value) {
            Ok(json) => Dispatch::Ok(json),
            Err(error) => {
                Dispatch::CommandError(format!("응답을 JSON 으로 바꾸지 못했습니다: {error}"))
            }
        },
        Err(message) => Dispatch::CommandError(message),
    }
}

/// 프런트는 Tauri 와 동일하게 camelCase 로 보낸다. snake_case 도 함께 받는다.
fn lookup<'a>(args: &'a Value, key: &str) -> Option<&'a Value> {
    if let Some(value) = args.get(key) {
        if !value.is_null() {
            return Some(value);
        }
    }
    let snake = to_snake_case(key);
    args.get(&snake).filter(|value| !value.is_null())
}

fn to_snake_case(key: &str) -> String {
    let mut out = String::with_capacity(key.len() + 4);
    for character in key.chars() {
        if character.is_ascii_uppercase() {
            out.push('_');
            out.push(character.to_ascii_lowercase());
        } else {
            out.push(character);
        }
    }
    out
}

fn required_string(args: &Value, key: &str) -> Result<String, String> {
    match lookup(args, key) {
        Some(Value::String(value)) => Ok(value.clone()),
        Some(_) => Err(format!("`{key}` 인자는 문자열이어야 합니다")),
        None => Err(format!("`{key}` 인자가 필요합니다")),
    }
}

fn optional_string(args: &Value, key: &str) -> Result<Option<String>, String> {
    match lookup(args, key) {
        Some(Value::String(value)) => Ok(Some(value.clone())),
        Some(_) => Err(format!("`{key}` 인자는 문자열이어야 합니다")),
        None => Ok(None),
    }
}

fn required_usize(args: &Value, key: &str) -> Result<usize, String> {
    optional_usize(args, key)?.ok_or_else(|| format!("`{key}` 인자가 필요합니다"))
}

fn optional_usize(args: &Value, key: &str) -> Result<Option<usize>, String> {
    match lookup(args, key) {
        Some(value) => value
            .as_u64()
            .map(|number| Some(number as usize))
            .ok_or_else(|| format!("`{key}` 인자는 0 이상의 정수여야 합니다")),
        None => Ok(None),
    }
}

fn required_bool(args: &Value, key: &str) -> Result<bool, String> {
    match lookup(args, key) {
        Some(Value::Bool(value)) => Ok(*value),
        Some(_) => Err(format!("`{key}` 인자는 true/false 여야 합니다")),
        None => Err(format!("`{key}` 인자가 필요합니다")),
    }
}

fn static_response(dist: &Path, path: &str) -> HttpResponse {
    let Some(decoded) = percent_decode(path) else {
        return error_response(400, "요청 경로를 해석할 수 없습니다");
    };
    let trimmed = decoded.trim_start_matches('/');
    let relative = if trimmed.is_empty() {
        "index.html"
    } else {
        trimmed
    };
    let mut requested = dist.to_path_buf();
    for segment in relative.split(['/', '\\']) {
        if segment.is_empty() || segment == "." {
            continue;
        }
        if segment == ".." || segment.contains(':') {
            return error_response(403, "dist 바깥 경로는 제공하지 않습니다");
        }
        requested.push(segment);
    }
    let Ok(root) = dist.canonicalize() else {
        return error_response(500, "dist 폴더를 열 수 없습니다");
    };
    let Ok(resolved) = requested.canonicalize() else {
        return error_response(404, "파일이 없습니다");
    };
    if !resolved.starts_with(&root) {
        return error_response(403, "dist 바깥 경로는 제공하지 않습니다");
    }
    if resolved.is_dir() {
        return error_response(404, "파일이 없습니다");
    }
    match fs::read(&resolved) {
        Ok(bytes) => HttpResponse {
            status: 200,
            content_type: content_type_for(&resolved).to_string(),
            body: bytes,
        },
        Err(error) => error_response(404, &format!("파일을 읽지 못했습니다: {error}")),
    }
}

fn percent_decode(path: &str) -> Option<String> {
    let bytes = path.as_bytes();
    let mut out: Vec<u8> = Vec::with_capacity(bytes.len());
    let mut index = 0;
    while index < bytes.len() {
        if bytes[index] == b'%' {
            let high = (*bytes.get(index + 1)? as char).to_digit(16)?;
            let low = (*bytes.get(index + 2)? as char).to_digit(16)?;
            out.push((high * 16 + low) as u8);
            index += 3;
        } else {
            out.push(bytes[index]);
            index += 1;
        }
    }
    String::from_utf8(out).ok()
}

fn content_type_for(path: &Path) -> &'static str {
    match path
        .extension()
        .and_then(|value| value.to_str())
        .unwrap_or_default()
        .to_ascii_lowercase()
        .as_str()
    {
        "html" => "text/html; charset=utf-8",
        "js" | "mjs" => "text/javascript; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "json" | "map" => "application/json; charset=utf-8",
        "svg" => "image/svg+xml",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "gif" => "image/gif",
        "webp" => "image/webp",
        "avif" => "image/avif",
        "ico" => "image/x-icon",
        "woff2" => "font/woff2",
        "woff" => "font/woff",
        "ttf" => "font/ttf",
        "mp4" => "video/mp4",
        "webm" => "video/webm",
        "wasm" => "application/wasm",
        "md" | "txt" => "text/plain; charset=utf-8",
        _ => "application/octet-stream",
    }
}

fn json_response(status: u16, value: Value) -> HttpResponse {
    HttpResponse {
        status,
        content_type: "application/json; charset=utf-8".into(),
        body: serde_json::to_vec(&value).unwrap_or_else(|_| b"null".to_vec()),
    }
}

fn error_response(status: u16, message: &str) -> HttpResponse {
    json_response(status, json!({ "error": message }))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;
    use std::path::PathBuf;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn temp_dist(label: &str) -> PathBuf {
        let nonce = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        let directory = std::env::temp_dir().join(format!(
            "aibrain-serve-{label}-{}-{nonce}",
            std::process::id()
        ));
        fs::create_dir_all(directory.join("assets")).unwrap();
        fs::write(directory.join("index.html"), "<!doctype html><title>dist</title>").unwrap();
        fs::write(directory.join("assets/app.js"), "export const a = 1\n").unwrap();
        directory
    }

    #[test]
    fn unknown_command_is_404() {
        let dist = temp_dist("unknown");
        let response = handle_request(&dist, "POST", "/invoke/definitely_not_a_command", b"{}");
        assert_eq!(response.status, 404);
        assert!(String::from_utf8_lossy(&response.body).contains("definitely_not_a_command"));
        fs::remove_dir_all(&dist).unwrap();
    }

    #[test]
    fn known_command_returns_200_json() {
        let dist = temp_dist("known");
        let response = handle_request(
            &dist,
            "POST",
            "/invoke/read_source",
            br#"{"path":"README.md"}"#,
        );
        assert_eq!(response.status, 200);
        assert_eq!(response.content_type, "application/json; charset=utf-8");
        let value: serde_json::Value = serde_json::from_slice(&response.body).unwrap();
        assert!(value.as_str().unwrap().contains("aibrain"));
        fs::remove_dir_all(&dist).unwrap();
    }

    #[test]
    fn camel_case_arguments_reach_the_command() {
        let dist = temp_dist("camel");
        let response = handle_request(
            &dist,
            "POST",
            "/invoke/enqueue_source",
            br#"{"sourceKind":"url","value":"   "}"#,
        );
        assert_eq!(response.status, 500);
        let value: serde_json::Value = serde_json::from_slice(&response.body).unwrap();
        assert_eq!(
            value["error"].as_str().unwrap(),
            "등록할 링크 또는 파일 경로가 비어 있습니다"
        );
        fs::remove_dir_all(&dist).unwrap();
    }

    #[test]
    fn missing_argument_is_400() {
        let dist = temp_dist("missing");
        let response = handle_request(&dist, "POST", "/invoke/read_source", b"{}");
        assert_eq!(response.status, 400);
        fs::remove_dir_all(&dist).unwrap();
    }

    #[test]
    fn static_files_are_served_from_dist() {
        let dist = temp_dist("static");
        let index = handle_request(&dist, "GET", "/", b"");
        assert_eq!(index.status, 200);
        assert_eq!(index.content_type, "text/html; charset=utf-8");
        let asset = handle_request(&dist, "GET", "/assets/app.js", b"");
        assert_eq!(asset.status, 200);
        assert_eq!(asset.content_type, "text/javascript; charset=utf-8");
        fs::remove_dir_all(&dist).unwrap();
    }

    #[test]
    fn path_traversal_outside_dist_is_rejected() {
        let dist = temp_dist("escape");
        let secret = dist
            .parent()
            .unwrap()
            .join("aibrain-serve-escape-secret.txt");
        fs::write(&secret, "must not leak").unwrap();
        for target in [
            "/../aibrain-serve-escape-secret.txt",
            "/assets/../../aibrain-serve-escape-secret.txt",
            "/%2e%2e/aibrain-serve-escape-secret.txt",
            "/..%2faibrain-serve-escape-secret.txt",
        ] {
            let response = handle_request(&dist, "GET", target, b"");
            assert_eq!(response.status, 403, "target {target} must be refused");
            assert!(!String::from_utf8_lossy(&response.body).contains("must not leak"));
        }
        fs::remove_file(&secret).unwrap();
        fs::remove_dir_all(&dist).unwrap();
    }

    #[test]
    fn serve_options_are_parsed_from_arguments() {
        assert!(serve_options(&[]).is_none());
        assert!(serve_options(&["--help".to_string()]).is_none());
        let parsed = serve_options(&[
            "--serve".to_string(),
            "--port".to_string(),
            "9110".to_string(),
            "--dist".to_string(),
            "C:/tmp/dist".to_string(),
        ])
        .unwrap()
        .unwrap();
        assert_eq!(parsed.port, 9110);
        assert_eq!(parsed.dist, Some(PathBuf::from("C:/tmp/dist")));
        let defaulted = serve_options(&["--serve".to_string()]).unwrap().unwrap();
        assert_eq!(defaulted.port, DEFAULT_PORT);
        assert!(serve_options(&["--serve".to_string(), "--port".to_string()])
            .unwrap()
            .is_err());
    }
}
