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

fn git_success(arguments: &[&str]) -> Option<bool> {
    std::process::Command::new("git")
        .args(arguments)
        .status()
        .ok()
        .map(|status| status.success())
}

fn watch_git_path(path: &str) {
    if let Ok(absolute) = std::fs::canonicalize(path) {
        println!("cargo:rerun-if-changed={}", absolute.display());
    }
}

fn main() {
    for path in [
        "build.rs",
        "src",
        "Cargo.toml",
        "tauri.conf.json",
        "../src",
        "../contracts",
        "../public",
        "../package.json",
        "../package-lock.json",
        "../tsconfig.json",
        "../tsconfig.node.json",
        "../vite.config.ts",
        "../index.html",
        "capabilities",
        "icons",
        "Cargo.lock",
    ] {
        println!("cargo:rerun-if-changed={path}");
    }
    if let Some(head_path) = git_output(&["rev-parse", "--git-path", "HEAD"]) {
        watch_git_path(&head_path);
    }
    if let Some(index_path) = git_output(&["rev-parse", "--git-path", "index"]) {
        watch_git_path(&index_path);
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
    let tracked_dirty = !git_success(&[
        "diff",
        "--quiet",
        "--no-ext-diff",
        "--ignore-submodules",
        "HEAD",
        "--",
        ":(top)apps/aibrain-desktop",
    ])
    .unwrap_or(false);
    let untracked_dirty = git_output(&[
        "ls-files",
        "--others",
        "--exclude-standard",
        "--",
        ":(top)apps/aibrain-desktop",
    ])
    .is_some();
    let dirty = tracked_dirty || untracked_dirty;
    if dirty {
        commit.push_str("-dirty");
    }
    println!("cargo:rustc-env=AIBRAIN_BUILD_COMMIT={commit}");
    tauri_build::build()
}
