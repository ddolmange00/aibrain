use crate::models::{
    OllamaChatRequest, OllamaChatResponse, OllamaEmbedRequest, OllamaEmbedResponse, OllamaMessage,
};
use anyhow::{anyhow, Context, Result};
use reqwest::blocking::Client;
use serde_json::json;
use std::time::Duration;

const BASE_URL: &str = "http://127.0.0.1:11434";
pub const CHAT_MODEL: &str = "aibrain";
pub const FALLBACK_CHAT_MODEL: &str = "qwen3.5:9b";
pub const EMBEDDING_MODEL: &str = "qwen3-embedding:0.6b";

fn client() -> Result<Client> {
    Ok(Client::builder()
        .timeout(Duration::from_secs(240))
        .build()?)
}

pub fn has_model(name: &str) -> bool {
    let Ok(response) = client().and_then(|c| Ok(c.get(format!("{BASE_URL}/api/tags")).send()?))
    else {
        return false;
    };
    let Ok(value) = response.json::<serde_json::Value>() else {
        return false;
    };
    value["models"]
        .as_array()
        .map(|models| {
            models.iter().any(|m| {
                m["name"]
                    .as_str()
                    .map(|n| n == name || n.starts_with(&format!("{}:", name)))
                    .unwrap_or(false)
            })
        })
        .unwrap_or(false)
}

pub fn embed(input: Vec<String>) -> Result<Vec<Vec<f32>>> {
    let response = client()?
        .post(format!("{BASE_URL}/api/embed"))
        .json(&OllamaEmbedRequest {
            model: EMBEDDING_MODEL.to_string(),
            input,
            truncate: true,
        })
        .send()
        .context("Ollama 임베딩 호출에 실패했습니다")?;
    if !response.status().is_success() {
        return Err(anyhow!(
            "Ollama 임베딩 오류: {}",
            response.text().unwrap_or_default()
        ));
    }
    Ok(response.json::<OllamaEmbedResponse>()?.embeddings)
}

pub fn chat(system: String, question: String) -> Result<(String, String)> {
    let model = if has_model(CHAT_MODEL) {
        CHAT_MODEL
    } else {
        FALLBACK_CHAT_MODEL
    };
    let request = OllamaChatRequest {
        model: model.to_string(),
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
    let response = client()?
        .post(format!("{BASE_URL}/api/chat"))
        .json(&request)
        .send()
        .context("Ollama 채팅 호출에 실패했습니다")?;
    if !response.status().is_success() {
        return Err(anyhow!(
            "Ollama 채팅 오류: {}",
            response.text().unwrap_or_default()
        ));
    }
    Ok((
        response.json::<OllamaChatResponse>()?.message.content,
        model.to_string(),
    ))
}
