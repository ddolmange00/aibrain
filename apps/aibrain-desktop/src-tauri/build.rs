fn git_output(arguments: &[&str]) -> Option<String> {
    std::process::Command::new("git")
        .args(arguments)
        .output()
        .ok()
        .filter(|output| output.status.success())
        .and_then(|output| String::from_utf8(output.stdout).ok())
        .map(|value| value.trim().to_string())
        .filter(|value| !value.is_empty())
}

fn watch_git_path(path: &str) {
    if let Ok(absolute) = std::fs::canonicalize(path) {
        println!("cargo:rerun-if-changed={}", absolute.display());
    }
}

fn main() {
    println!("cargo:rerun-if-changed=build.rs");
    if let Some(head_path) = git_output(&["rev-parse", "--git-path", "HEAD"]) {
        watch_git_path(&head_path);
    }
    if let Some(reference) = git_output(&["symbolic-ref", "-q", "HEAD"]) {
        if let Some(reference_path) = git_output(&["rev-parse", "--git-path", &reference]) {
            watch_git_path(&reference_path);
        }
    }
    if let Some(packed_refs) = git_output(&["rev-parse", "--git-path", "packed-refs"]) {
        watch_git_path(&packed_refs);
    }

    let mut commit = git_output(&["rev-parse", "HEAD"]).unwrap_or_else(|| "unrecorded".to_string());
    let dirty = git_output(&["status", "--porcelain", "--untracked-files=no"]).is_some();
    if dirty {
        commit.push_str("-dirty");
    }
    println!("cargo:rustc-env=AIBRAIN_BUILD_COMMIT={commit}");
    tauri_build::build()
}
