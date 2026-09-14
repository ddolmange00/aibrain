use anyhow::{bail, Context, Result};
use std::{
    env, fs,
    fs::OpenOptions,
    io::{Read, Write},
    net::{SocketAddr, TcpStream},
    path::{Path, PathBuf},
    process::{Command, Stdio},
    thread,
    time::{Duration, Instant},
};

#[cfg(windows)]
use std::os::windows::process::CommandExt;

const ATLAS_SERVER_REF: &str = "apps/uiux-archive/server.mjs";
const ATLAS_URL: &str = "http://127.0.0.1:4174";
const ATLAS_START_TIMEOUT: Duration = Duration::from_secs(15);
const ATLAS_LOG_NAME: &str = "frontend-atlas-server.log";

fn atlas_script(root: &Path) -> PathBuf {
    root.join(ATLAS_SERVER_REF)
}

fn node_executable() -> PathBuf {
    if let Some(explicit) = env::var_os("AIBRAIN_NODE").map(PathBuf::from) {
        if explicit.is_file() {
            return explicit;
        }
    }
    for key in ["ProgramFiles", "ProgramFiles(x86)"] {
        if let Some(base) = env::var_os(key) {
            let candidate = PathBuf::from(base).join("nodejs").join("node.exe");
            if candidate.is_file() {
                return candidate;
            }
        }
    }
    PathBuf::from("node")
}

fn atlas_log_path() -> Result<PathBuf> {
    let directory = dirs::data_local_dir()
        .context("로컬 앱 데이터 폴더를 찾지 못했습니다")?
        .join("aibrain");
    fs::create_dir_all(&directory).context("AIBRAIN 로그 폴더를 만들지 못했습니다")?;
    Ok(directory.join(ATLAS_LOG_NAME))
}

fn atlas_log_tail(path: &Path) -> String {
    fs::read_to_string(path)
        .ok()
        .map(|body| {
            let mut lines = body.lines().rev().take(12).collect::<Vec<_>>();
            lines.reverse();
            lines.join("\n")
        })
        .filter(|body| !body.is_empty())
        .unwrap_or_else(|| "로그에 출력이 없습니다".to_string())
}

fn atlas_server_ready() -> bool {
    let address: SocketAddr = match "127.0.0.1:4174".parse() {
        Ok(value) => value,
        Err(_) => return false,
    };
    let mut stream = match TcpStream::connect_timeout(&address, Duration::from_millis(160)) {
        Ok(value) => value,
        Err(_) => return false,
    };
    let _ = stream.set_read_timeout(Some(Duration::from_secs(1)));
    if stream
        .write_all(b"GET /health HTTP/1.1\r\nHost: 127.0.0.1:4174\r\nConnection: close\r\n\r\n")
        .is_err()
    {
        return false;
    }
    let mut response = Vec::with_capacity(512);
    if stream.read_to_end(&mut response).is_err() {
        return false;
    }
    response
        .windows(b"\"status\":\"ok\"".len())
        .any(|window| window == b"\"status\":\"ok\"")
}

fn launch_frontend_atlas_at(root: &Path) -> Result<String> {
    if atlas_server_ready() {
        return Ok(ATLAS_URL.to_string());
    }
    let script = atlas_script(root);
    if !script.is_file() {
        bail!("Frontend Atlas 서버를 찾지 못했습니다: {ATLAS_SERVER_REF}");
    }
    let app_root = script
        .parent()
        .context("Frontend Atlas 폴더를 확인할 수 없습니다")?;
    let script_name = script
        .file_name()
        .context("Frontend Atlas 서버 파일명을 확인할 수 없습니다")?;
    let node = node_executable();
    let log_path = atlas_log_path()?;
    let mut log = OpenOptions::new()
        .create(true)
        .truncate(true)
        .write(true)
        .open(&log_path)
        .with_context(|| {
            format!(
                "Frontend Atlas 서버 로그를 열지 못했습니다: {}",
                log_path.display()
            )
        })?;
    writeln!(
        log,
        "[launcher] node={} script={} root={}",
        node.display(),
        script.display(),
        root.display()
    )
    .context("Frontend Atlas 서버 시작 로그를 기록하지 못했습니다")?;
    let stderr = log
        .try_clone()
        .context("Frontend Atlas 서버 오류 로그를 준비하지 못했습니다")?;
    let mut command = Command::new(&node);
    command
        .arg(script_name)
        .args(["--host", "127.0.0.1", "--port", "4174"])
        .current_dir(app_root)
        .stdin(Stdio::null())
        .stdout(Stdio::from(log))
        .stderr(Stdio::from(stderr));
    #[cfg(windows)]
    command.creation_flags(0x08000000);
    let mut child = command.spawn().with_context(|| {
        format!(
            "Node.js로 Frontend Atlas 서버를 시작하지 못했습니다: {}",
            node.display()
        )
    })?;

    let deadline = Instant::now() + ATLAS_START_TIMEOUT;
    while Instant::now() < deadline {
        if atlas_server_ready() {
            return Ok(ATLAS_URL.to_string());
        }
        if let Some(status) = child
            .try_wait()
            .context("Frontend Atlas 서버 상태를 확인하지 못했습니다")?
        {
            bail!(
                "Frontend Atlas 서버가 시작 중 종료됐습니다({status}). 로그: {}\n{}",
                log_path.display(),
                atlas_log_tail(&log_path)
            );
        }
        thread::sleep(Duration::from_millis(120));
    }
    let _ = child.kill();
    let _ = child.wait();
    bail!(
        "Frontend Atlas 서버가 {}초 안에 준비되지 않았습니다. 로그: {}\n{}",
        ATLAS_START_TIMEOUT.as_secs(),
        log_path.display(),
        atlas_log_tail(&log_path)
    )
}

#[tauri::command]
pub fn launch_frontend_atlas() -> Result<String, String> {
    let root = crate::scanner::repo_root().map_err(|error| error.to_string())?;
    launch_frontend_atlas_at(&root).map_err(|error| error.to_string())
}

#[cfg(test)]
mod tests {
    #[test]
    fn atlas_server_entrypoint_exists() {
        let root = crate::scanner::repo_root().unwrap();
        assert!(super::atlas_script(&root).is_file());
    }

    #[test]
    #[ignore = "로컬 Node 서버를 실제로 시작하는 콜드 스타트 검증"]
    fn atlas_server_cold_start_is_healthy() {
        let root = crate::scanner::repo_root().unwrap();
        let url = super::launch_frontend_atlas_at(&root).unwrap();
        assert_eq!(url, super::ATLAS_URL);
        assert!(super::atlas_server_ready());
    }
}
