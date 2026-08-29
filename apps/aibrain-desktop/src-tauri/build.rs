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

const WATCHED_BUILD_INPUTS: &[&str] = &[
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
    "../.env",
    "../.env.local",
    "../.env.production",
    "../.env.production.local",
    "capabilities",
    "icons",
    "Cargo.lock",
];

const GIT_BUILD_INPUTS: &[&str] = &[
    ":(top)apps/aibrain-desktop/src-tauri/build.rs",
    ":(top)apps/aibrain-desktop/src-tauri/src",
    ":(top)apps/aibrain-desktop/src-tauri/Cargo.toml",
    ":(top)apps/aibrain-desktop/src-tauri/Cargo.lock",
    ":(top)apps/aibrain-desktop/src-tauri/tauri.conf.json",
    ":(top)apps/aibrain-desktop/src-tauri/capabilities",
    ":(top)apps/aibrain-desktop/src-tauri/icons",
    ":(top)apps/aibrain-desktop/src",
    ":(top)apps/aibrain-desktop/contracts",
    ":(top)apps/aibrain-desktop/public",
    ":(top)apps/aibrain-desktop/package.json",
    ":(top)apps/aibrain-desktop/package-lock.json",
    ":(top)apps/aibrain-desktop/tsconfig.json",
    ":(top)apps/aibrain-desktop/tsconfig.node.json",
    ":(top)apps/aibrain-desktop/vite.config.ts",
    ":(top)apps/aibrain-desktop/index.html",
    ":(top)apps/aibrain-desktop/.env",
    ":(top)apps/aibrain-desktop/.env.local",
    ":(top)apps/aibrain-desktop/.env.production",
    ":(top)apps/aibrain-desktop/.env.production.local",
];

fn main() {
    for path in WATCHED_BUILD_INPUTS {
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
    let mut tracked_arguments = vec![
        "diff",
        "--quiet",
        "--no-ext-diff",
        "--ignore-submodules",
        "HEAD",
        "--",
    ];
    tracked_arguments.extend_from_slice(GIT_BUILD_INPUTS);
    let tracked_dirty = !git_success(&tracked_arguments).unwrap_or(false);
    let mut untracked_arguments = vec!["ls-files", "--others", "--exclude-standard", "--"];
    untracked_arguments.extend_from_slice(GIT_BUILD_INPUTS);
    let untracked_dirty = git_output(&untracked_arguments).is_some();
    let dirty = tracked_dirty || untracked_dirty;
    if dirty {
        commit.push_str("-dirty");
    }
    println!("cargo:rustc-env=AIBRAIN_BUILD_COMMIT={commit}");
    tauri_build::build()
}
