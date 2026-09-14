use crate::models::{
    OllamaChatRequest, OllamaChatResponse, OllamaEmbedRequest, OllamaEmbedResponse, OllamaMessage,
};
use anyhow::{anyhow, bail, Context, Result};
use chrono::Utc;
use reqwest::{blocking::Client, Url};
use serde::Serialize;
use serde_json::json;
use std::{env, time::Duration};

pub const DEFAULT_BASE_URL: &str = "http://127.0.0.1:11434";
pub const DEFAULT_CHAT_MODEL: &str = "aibrain";
pub const DEFAULT_FALLBACK_CHAT_MODEL: &str = "qwen3.5:9b";
pub const DEFAULT_EMBEDDING_MODEL: &str = "qwen3-embedding:0.6b";
pub const EMBEDDING_PIPELINE_REVISION: &str = "aibrain-embedding/v3";
const INVENTORY_TIMEOUT_SECONDS: u64 = 3;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OllamaConfig {
    pub base_url: String,
    pub chat_model: String,
    pub fallback_chat_model: String,
    pub embedding_model: String,
    pub timeout_seconds: u64,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OllamaModelInventory {
    pub name: String,
    pub digest: Option<String>,
    pub modified_at: Option<String>,
    pub size: Option<u64>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OllamaRuntimeInventory {
    pub observed_at: String,
    pub reachable: bool,
    pub version: Option<String>,
    pub models: Vec<OllamaModelInventory>,
    pub error: Option<String>,
}

impl OllamaConfig {
    pub fn load() -> Result<Self> {
        let timeout_seconds = match env::var("AIBRAIN_OLLAMA_TIMEOUT_SECONDS") {
            Ok(value) => value
                .parse::<u64>()
                .context("AIBRAIN_OLLAMA_TIMEOUT_SECONDS가 숫자가 아닙니다")?,
            Err(_) => 240,
        };
        Self::new(
            env::var("AIBRAIN_OLLAMA_BASE_URL").unwrap_or_else(|_| DEFAULT_BASE_URL.into()),
            env::var("AIBRAIN_CHAT_MODEL").unwrap_or_else(|_| DEFAULT_CHAT_MODEL.into()),
            env::var("AIBRAIN_FALLBACK_CHAT_MODEL")
                .unwrap_or_else(|_| DEFAULT_FALLBACK_CHAT_MODEL.into()),
            env::var("AIBRAIN_EMBEDDING_MODEL").unwrap_or_else(|_| DEFAULT_EMBEDDING_MODEL.into()),
            timeout_seconds,
        )
    }

    pub fn new(
        base_url: String,
        chat_model: String,
        fallback_chat_model: String,
        embedding_model: String,
        timeout_seconds: u64,
    ) -> Result<Self> {
        let parsed = Url::parse(&base_url).context("Ollama URL이 올바르지 않습니다")?;
        if parsed.scheme() != "http"
            || !matches!(parsed.host_str(), Some("127.0.0.1" | "localhost" | "::1"))
            || !parsed.username().is_empty()
            || parsed.password().is_some()
            || parsed.path() != "/"
            || parsed.query().is_some()
            || parsed.fragment().is_some()
        {
            bail!("Ollama URL은 자격 증명이 없는 로컬 HTTP origin이어야 합니다");
        }
        for (label, model) in [
            ("chat model", chat_model.as_str()),
            ("fallback chat model", fallback_chat_model.as_str()),
            ("embedding model", embedding_model.as_str()),
        ] {
            if model.is_empty()
                || model.len() > 256
                || !model
                    .bytes()
                    .all(|byte| byte.is_ascii_alphanumeric() || b"._:/-".contains(&byte))
            {
                bail!("{label} 이름이 올바르지 않습니다");
            }
        }
        if !(1..=600).contains(&timeout_seconds) {
            bail!("Ollama timeout은 1초에서 600초 사이여야 합니다");
        }
        Ok(Self {
            base_url: parsed.origin().ascii_serialization(),
            chat_model,
            fallback_chat_model,
            embedding_model,
            timeout_seconds,
        })
    }
}

impl OllamaRuntimeInventory {
    pub fn has_model(&self, name: &str) -> bool {
        self.model(name).is_some()
    }

    pub fn model(&self, name: &str) -> Option<&OllamaModelInventory> {
        self.models.iter().find(|model| {
            model.name == name || (!name.contains(':') && model.name == format!("{name}:latest"))
        })
    }

    pub fn model_digest(&self, name: &str) -> Option<(&str, &str)> {
        let model = self.model(name)?;
        Some((model.name.as_str(), model.digest.as_deref()?))
    }
}

fn normalize_model_digest(value: &str) -> Option<String> {
    let value = value.strip_prefix("sha256:").unwrap_or(value);
    (value.len() == 64 && value.bytes().all(|byte| byte.is_ascii_hexdigit()))
        .then(|| value.to_ascii_lowercase())
}

fn client(config: &OllamaConfig) -> Result<Client> {
    Ok(Client::builder()
        .timeout(Duration::from_secs(config.timeout_seconds))
        .no_proxy()
        .build()?)
}

fn inventory_client() -> Result<Client> {
    Ok(Client::builder()
        .connect_timeout(Duration::from_secs(1))
        .timeout(Duration::from_secs(INVENTORY_TIMEOUT_SECONDS))
        .no_proxy()
        .build()?)
}

fn endpoint(config: &OllamaConfig, path: &str) -> String {
    format!("{}{path}", config.base_url)
}

pub fn inventory(config: &OllamaConfig) -> OllamaRuntimeInventory {
    let observed_at = Utc::now().to_rfc3339();
    let result = (|| -> Result<(Option<String>, Vec<OllamaModelInventory>)> {
        let client = inventory_client()?;
        let tags_response = client
            .get(endpoint(config, "/api/tags"))
            .send()
            .context("Ollama tags 조회에 실패했습니다")?;
        if !tags_response.status().is_success() {
            bail!(
                "Ollama tags가 HTTP {}를 반환했습니다",
                tags_response.status()
            );
        }
        let tags = tags_response.json::<serde_json::Value>()?;
        let mut models = tags["models"]
            .as_array()
            .ok_or_else(|| anyhow!("Ollama tags 응답 형식이 올바르지 않습니다"))?
            .iter()
            .filter_map(|model| {
                let name = model["name"].as_str()?;
                if name.is_empty() || name.len() > 256 {
                    return None;
                }
                Some(OllamaModelInventory {
                    name: name.to_string(),
                    digest: model["digest"].as_str().and_then(normalize_model_digest),
                    modified_at: model["modified_at"]
                        .as_str()
                        .filter(|value| !value.is_empty() && value.len() <= 128)
                        .map(str::to_string),
                    size: model["size"].as_u64(),
                })
            })
            .collect::<Vec<_>>();
        models.sort_by(|left, right| left.name.cmp(&right.name));
        models.dedup_by(|left, right| left.name == right.name);
        let version_response = client.get(endpoint(config, "/api/version")).send();
        let version = version_response
            .ok()
            .filter(|response| response.status().is_success())
            .and_then(|response| response.json::<serde_json::Value>().ok())
            .and_then(|value| value["version"].as_str().map(str::to_string))
            .filter(|value| !value.is_empty() && value.len() <= 128);
        Ok((version, models))
    })();
    match result {
        Ok((version, models)) => OllamaRuntimeInventory {
            observed_at,
            reachable: true,
            version,
            models,
            error: None,
        },
        Err(error) => OllamaRuntimeInventory {
            observed_at,
            reachable: false,
            version: None,
            models: Vec::new(),
            error: Some(error.to_string()),
        },
    }
}

pub fn embed(config: &OllamaConfig, input: Vec<String>) -> Result<Vec<Vec<f32>>> {
    if input.is_empty() {
        return Ok(Vec::new());
    }
    let expected_rows = input.len();
    let response = client(config)?
        .post(endpoint(config, "/api/embed"))
        .json(&OllamaEmbedRequest {
            model: config.embedding_model.clone(),
            input,
            truncate: false,
        })
        .send()
        .context("Ollama 임베딩 호출에 실패했습니다")?;
    if !response.status().is_success() {
        bail!("Ollama 임베딩이 HTTP {}를 반환했습니다", response.status());
    }
    let embeddings = response.json::<OllamaEmbedResponse>()?.embeddings;
    if embeddings.len() != expected_rows {
        bail!("Ollama 임베딩 행 수가 요청과 다릅니다");
    }
    let dimension = embeddings.first().map(Vec::len).unwrap_or(0);
    if dimension == 0
        || embeddings.iter().any(|vector| {
            vector.len() != dimension || vector.iter().any(|value| !value.is_finite())
        })
    {
        bail!("Ollama 임베딩 차원 또는 값이 일관되지 않습니다");
    }
    Ok(embeddings)
}

pub fn chat(
    config: &OllamaConfig,
    runtime: &OllamaRuntimeInventory,
    system: String,
    question: String,
) -> Result<(String, String)> {
    let model = if runtime.has_model(&config.chat_model) {
        &config.chat_model
    } else if runtime.has_model(&config.fallback_chat_model) {
        &config.fallback_chat_model
    } else {
        bail!("사용 가능한 로컬 채팅 모델이 없습니다");
    };
    let request = OllamaChatRequest {
        model: model.clone(),
        stream: false,
        think: false,
        messages: vec![
            OllamaMessage {
                role: "system".into(),
                content: system,
            },
            OllamaMessage {
                role: "user".into(),
                content: question,
            },
        ],
        options: json!({"temperature": 0.15, "num_ctx": 32768}),
    };
    let response = client(config)?
        .post(endpoint(config, "/api/chat"))
        .json(&request)
        .send()
        .context("Ollama 채팅 호출에 실패했습니다")?;
    if !response.status().is_success() {
        bail!("Ollama 채팅이 HTTP {}를 반환했습니다", response.status());
    }
    Ok((
        response.json::<OllamaChatResponse>()?.message.content,
        model.to_string(),
    ))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn configuration_is_loopback_only_and_model_names_are_bounded() {
        assert!(OllamaConfig::new(
            DEFAULT_BASE_URL.into(),
            "chat:v1".into(),
            "fallback:v1".into(),
            "embed:v1".into(),
            30,
        )
        .is_ok());
        assert!(OllamaConfig::new(
            "https://example.com".into(),
            "chat".into(),
            "fallback".into(),
            "embed".into(),
            30,
        )
        .is_err());
        assert!(OllamaConfig::new(
            DEFAULT_BASE_URL.into(),
            "chat --remote".into(),
            "fallback".into(),
            "embed".into(),
            30,
        )
        .is_err());
    }

    #[test]
    fn model_digest_is_normalized_and_required_for_embedding_identity() {
        assert_eq!(
            normalize_model_digest(&format!("sha256:{}", "A".repeat(64))),
            Some("a".repeat(64))
        );
        assert_eq!(normalize_model_digest("short"), None);
        let inventory = OllamaRuntimeInventory {
            observed_at: "2026-08-31T00:00:00.000Z".into(),
            reachable: true,
            version: Some("test".into()),
            models: vec![OllamaModelInventory {
                name: "embed:latest".into(),
                digest: Some("b".repeat(64)),
                modified_at: None,
                size: None,
            }],
            error: None,
        };
        let expected = "b".repeat(64);
        assert_eq!(
            inventory.model_digest("embed"),
            Some(("embed:latest", expected.as_str()))
        );
    }
}
