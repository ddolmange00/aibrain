use base64::{
    engine::general_purpose::{STANDARD, URL_SAFE_NO_PAD},
    Engine,
};
use chrono::{DateTime, Utc};
use ed25519_dalek::{pkcs8::DecodePublicKey, Signature, Verifier, VerifyingKey};
use rusqlite::{params, Connection, OptionalExtension, TransactionBehavior};
use serde::{
    de::{DeserializeSeed, Error as DeError, MapAccess, SeqAccess, Visitor},
    Deserialize, Serialize,
};
use sha2::{Digest, Sha256};
use std::{cell::Cell, fs, io::Read, path::Path, rc::Rc};

const ENVELOPE_VERSION: &str = "agent-os-signed-export/v1";
const REGISTRY_VERSION: &str = "aibrain-trusted-agent-os-keys/v1";
const RECEIPT_SCHEMA_VERSION: i64 = 1;
const ALGORITHM: &str = "Ed25519";
const AUDIENCE: &str = "aibrain:team-intelligence:v1";
const MODE: &str = "full";
const DOMAIN: &[u8] = b"AGENT_OS_AIBRAIN_EXPORT\0";
const MAX_ENVELOPE_BYTES: usize = 4 * 1024 * 1024;
const MAX_PAYLOAD_BYTES: usize = 2 * 1024 * 1024;
const MAX_REGISTRY_BYTES: usize = 256 * 1024;
const MAX_JSON_DEPTH: usize = 32;
const MAX_JSON_NODES: usize = 100_000;
const MAX_JSON_STRING_BYTES: usize = 16 * 1024;
const MAX_REGISTRY_KEYS: usize = 64;
const MAX_EXPORT_TTL_SECONDS: i64 = 15 * 60;
const MAX_STREAMS: usize = 256;
const MAX_UNTRUSTED_STREAMS: usize = 32;
const MAX_NONCES_PER_STREAM: usize = 4096;
const MAX_RECEIPTS_PER_STREAM: usize = 64;
const MAX_PROJECTION_BYTES: usize = 3 * 1024 * 1024;

#[derive(Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct SignedEnvelope {
    envelope_version: String,
    export_id: String,
    sequence: u64,
    previous_export_digest: Option<String>,
    instance_id: String,
    epoch: u64,
    mode: String,
    included_through_event_sequence: u64,
    policy_version: String,
    issuer_principal_id: String,
    key_id: String,
    algorithm: String,
    audience: String,
    issued_at: String,
    not_before: String,
    expires_at: String,
    nonce: String,
    payload_sha256: String,
    payload_base64: String,
    signature_base64: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct KeyRegistry {
    schema_version: String,
    keys: Vec<PinnedKey>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct PinnedKey {
    key_id: String,
    algorithm: String,
    public_key_der_base64: String,
    trust_class: String,
    allowed_instance_id: String,
    allowed_epoch: u64,
    audiences: Vec<String>,
    status: String,
    not_before: String,
    expires_at: String,
    fingerprint_sha256: String,
}

#[derive(Debug, Clone, PartialEq, Eq)]
struct ReplayStream {
    instance_id: String,
    epoch: u64,
    key_fingerprint: String,
    trust_domain: String,
    last_sequence: u64,
    last_export_digest: String,
    seen_nonces: Vec<String>,
}

#[derive(Debug)]
pub struct VerificationReceipt {
    pub payload: Vec<u8>,
    pub trust_status: String,
    pub export_id: String,
    pub sequence: u64,
    pub key_id: String,
    pub instance_id: String,
    pub epoch: u64,
    pub included_through_event_sequence: u64,
    pub policy_version: String,
    pub idempotent_replay: bool,
    envelope_body: String,
    export_digest: String,
    nonce: String,
    expires_at: String,
    payload_sha256: String,
    expected_stream: Option<ReplayStream>,
    next_stream: ReplayStream,
}

#[derive(Debug)]
pub struct CachedReceipt {
    pub projection_json: String,
    pub expires_at: String,
    #[cfg(test)]
    pub envelope_body: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum VerificationFailureKind {
    Integrity,
    Expired,
}

#[derive(Debug)]
pub(crate) struct VerificationFailure {
    kind: VerificationFailureKind,
    message: String,
}

impl VerificationFailure {
    pub(crate) fn integrity(message: impl Into<String>) -> Self {
        Self {
            kind: VerificationFailureKind::Integrity,
            message: message.into(),
        }
    }

    pub(crate) fn is_expired(&self) -> bool {
        self.kind == VerificationFailureKind::Expired
    }

    pub(crate) fn expired(message: impl Into<String>) -> Self {
        Self {
            kind: VerificationFailureKind::Expired,
            message: message.into(),
        }
    }
}

impl std::fmt::Display for VerificationFailure {
    fn fmt(&self, formatter: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        formatter.write_str(&self.message)
    }
}

struct NoDuplicateSeed {
    depth: usize,
    nodes: Rc<Cell<usize>>,
}

struct NoDuplicateVisitor {
    depth: usize,
    nodes: Rc<Cell<usize>>,
}

impl<'de> DeserializeSeed<'de> for NoDuplicateSeed {
    type Value = ();

    fn deserialize<D>(self, deserializer: D) -> Result<Self::Value, D::Error>
    where
        D: serde::Deserializer<'de>,
    {
        if self.depth > MAX_JSON_DEPTH {
            return Err(D::Error::custom(format!(
                "JSON 깊이는 {MAX_JSON_DEPTH} 이하여야 합니다"
            )));
        }
        let nodes = self.nodes.get().saturating_add(1);
        if nodes > MAX_JSON_NODES {
            return Err(D::Error::custom(format!(
                "JSON 노드는 {MAX_JSON_NODES}개 이하여야 합니다"
            )));
        }
        self.nodes.set(nodes);
        deserializer.deserialize_any(NoDuplicateVisitor {
            depth: self.depth,
            nodes: self.nodes,
        })
    }
}

impl<'de> Visitor<'de> for NoDuplicateVisitor {
    type Value = ();

    fn expecting(&self, formatter: &mut std::fmt::Formatter) -> std::fmt::Result {
        formatter.write_str("중복 키가 없는 JSON")
    }

    fn visit_map<A>(self, mut map: A) -> Result<Self::Value, A::Error>
    where
        A: MapAccess<'de>,
    {
        let mut keys = std::collections::HashSet::new();
        while let Some(key) = map.next_key::<String>()? {
            if !keys.insert(key.clone()) {
                return Err(A::Error::custom(format!("중복 JSON 필드입니다: {key}")));
            }
            if key.len() > MAX_JSON_STRING_BYTES {
                return Err(A::Error::custom("JSON 필드명이 너무 깁니다"));
            }
            map.next_value_seed(NoDuplicateSeed {
                depth: self.depth + 1,
                nodes: Rc::clone(&self.nodes),
            })?;
        }
        Ok(())
    }

    fn visit_seq<A>(self, mut sequence: A) -> Result<Self::Value, A::Error>
    where
        A: SeqAccess<'de>,
    {
        while sequence
            .next_element_seed(NoDuplicateSeed {
                depth: self.depth + 1,
                nodes: Rc::clone(&self.nodes),
            })?
            .is_some()
        {}
        Ok(())
    }

    fn visit_bool<E>(self, _value: bool) -> Result<Self::Value, E> {
        Ok(())
    }
    fn visit_i64<E>(self, _value: i64) -> Result<Self::Value, E> {
        Ok(())
    }
    fn visit_u64<E>(self, _value: u64) -> Result<Self::Value, E> {
        Ok(())
    }
    fn visit_f64<E>(self, _value: f64) -> Result<Self::Value, E> {
        Ok(())
    }
    fn visit_str<E>(self, value: &str) -> Result<Self::Value, E>
    where
        E: DeError,
    {
        let _ = value;
        Ok(())
    }
    fn visit_string<E>(self, value: String) -> Result<Self::Value, E>
    where
        E: DeError,
    {
        self.visit_str(&value)
    }
    fn visit_none<E>(self) -> Result<Self::Value, E> {
        Ok(())
    }
    fn visit_unit<E>(self) -> Result<Self::Value, E> {
        Ok(())
    }
}

pub(crate) fn reject_duplicate_json_keys(body: &str, context: &str) -> Result<(), String> {
    let mut deserializer = serde_json::Deserializer::from_str(body);
    NoDuplicateSeed {
        depth: 0,
        nodes: Rc::new(Cell::new(0)),
    }
    .deserialize(&mut deserializer)
    .map_err(|error| format!("{context} JSON 중복/형식 오류: {error}"))?;
    deserializer
        .end()
        .map_err(|error| format!("{context} JSON 뒤에 허용되지 않은 데이터가 있습니다: {error}"))
}

pub(crate) fn reject_json_string_limits(body: &str, context: &str) -> Result<(), String> {
    fn walk(value: &serde_json::Value) -> bool {
        match value {
            serde_json::Value::String(value) => value.len() <= MAX_JSON_STRING_BYTES,
            serde_json::Value::Array(values) => values.iter().all(walk),
            serde_json::Value::Object(values) => values
                .iter()
                .all(|(key, value)| key.len() <= MAX_JSON_STRING_BYTES && walk(value)),
            _ => true,
        }
    }
    let value: serde_json::Value =
        serde_json::from_str(body).map_err(|error| format!("{context} JSON 형식 오류: {error}"))?;
    if walk(&value) {
        Ok(())
    } else {
        Err(format!(
            "{context} JSON 문자열은 {MAX_JSON_STRING_BYTES} bytes 이하여야 합니다"
        ))
    }
}

pub(crate) fn read_bounded_utf8(
    path: &Path,
    max_bytes: usize,
    context: &str,
) -> Result<String, String> {
    let file =
        fs::File::open(path).map_err(|error| format!("{context}을 열지 못했습니다: {error}"))?;
    let size = file
        .metadata()
        .map_err(|error| format!("{context} 크기를 확인하지 못했습니다: {error}"))?
        .len();
    if size > max_bytes as u64 {
        return Err(format!("{context}은 {max_bytes} bytes 이하여야 합니다"));
    }
    let mut bytes = Vec::with_capacity(size as usize);
    file.take(max_bytes as u64 + 1)
        .read_to_end(&mut bytes)
        .map_err(|error| format!("{context}을 읽지 못했습니다: {error}"))?;
    if bytes.len() > max_bytes {
        return Err(format!("{context}은 {max_bytes} bytes 이하여야 합니다"));
    }
    String::from_utf8(bytes).map_err(|error| format!("{context}은 UTF-8이어야 합니다: {error}"))
}

fn strict_lower_sha256(value: &str, field: &str) -> Result<(), String> {
    if value.len() == 64
        && value
            .bytes()
            .all(|byte| byte.is_ascii_digit() || (b'a'..=b'f').contains(&byte))
    {
        Ok(())
    } else {
        Err(format!("{field}는 소문자 SHA-256이어야 합니다"))
    }
}

fn parse_time(value: &str, field: &str) -> Result<DateTime<Utc>, String> {
    DateTime::parse_from_rfc3339(value)
        .map(|value| value.with_timezone(&Utc))
        .map_err(|error| format!("{field}이 RFC3339 형식이 아닙니다: {error}"))
}

fn bounded_field(value: &str, field: &str, max: usize) -> Result<(), String> {
    if value.is_empty() || value.len() > max {
        Err(format!("{field} 길이는 1..={max} bytes여야 합니다"))
    } else {
        Ok(())
    }
}

fn push_frame(output: &mut Vec<u8>, value: &str) -> Result<(), String> {
    let bytes = value.as_bytes();
    let length = u32::try_from(bytes.len()).map_err(|_| "서명 필드가 너무 큽니다".to_string())?;
    output.extend_from_slice(&length.to_be_bytes());
    output.extend_from_slice(bytes);
    Ok(())
}

fn signing_input(envelope: &SignedEnvelope) -> Result<Vec<u8>, String> {
    let mut output = DOMAIN.to_vec();
    for value in [
        envelope.envelope_version.as_str(),
        envelope.export_id.as_str(),
        &envelope.sequence.to_string(),
        envelope.previous_export_digest.as_deref().unwrap_or(""),
        envelope.instance_id.as_str(),
        &envelope.epoch.to_string(),
        envelope.mode.as_str(),
        &envelope.included_through_event_sequence.to_string(),
        envelope.policy_version.as_str(),
        envelope.issuer_principal_id.as_str(),
        envelope.key_id.as_str(),
        envelope.algorithm.as_str(),
        envelope.audience.as_str(),
        envelope.issued_at.as_str(),
        envelope.not_before.as_str(),
        envelope.expires_at.as_str(),
        envelope.nonce.as_str(),
        envelope.payload_sha256.as_str(),
        envelope.payload_base64.as_str(),
    ] {
        push_frame(&mut output, value)?;
    }
    Ok(output)
}

fn canonicalize(value: &serde_json::Value, output: &mut String) -> Result<(), String> {
    match value {
        serde_json::Value::Null => output.push_str("null"),
        serde_json::Value::Bool(value) => output.push_str(if *value { "true" } else { "false" }),
        serde_json::Value::Number(value) => output.push_str(&value.to_string()),
        serde_json::Value::String(value) => output.push_str(
            &serde_json::to_string(value)
                .map_err(|error| format!("문자열 canonical JSON 실패: {error}"))?,
        ),
        serde_json::Value::Array(values) => {
            output.push('[');
            for (index, value) in values.iter().enumerate() {
                if index > 0 {
                    output.push(',');
                }
                canonicalize(value, output)?;
            }
            output.push(']');
        }
        serde_json::Value::Object(values) => {
            output.push('{');
            let mut keys: Vec<&String> = values.keys().collect();
            keys.sort_unstable();
            for (index, key) in keys.into_iter().enumerate() {
                if index > 0 {
                    output.push(',');
                }
                output.push_str(
                    &serde_json::to_string(key)
                        .map_err(|error| format!("키 canonical JSON 실패: {error}"))?,
                );
                output.push(':');
                canonicalize(&values[key], output)?;
            }
            output.push('}');
        }
    }
    Ok(())
}

fn export_digest(envelope: &SignedEnvelope) -> Result<String, String> {
    let value = serde_json::to_value(envelope)
        .map_err(|error| format!("서명 봉투 digest 직렬화 실패: {error}"))?;
    let mut canonical = String::new();
    canonicalize(&value, &mut canonical)?;
    Ok(format!("{:x}", Sha256::digest(canonical.as_bytes())))
}

fn ensure_receipt_schema(connection: &Connection) -> Result<(), String> {
    connection
        .execute_batch(
            "PRAGMA journal_mode=WAL;
             PRAGMA synchronous=FULL;
             CREATE TABLE IF NOT EXISTS receipt_metadata (
               key TEXT PRIMARY KEY,
               value TEXT NOT NULL
             );
             CREATE TABLE IF NOT EXISTS replay_streams (
               instance_id TEXT NOT NULL,
               epoch INTEGER NOT NULL,
               key_fingerprint TEXT NOT NULL,
               trust_domain TEXT NOT NULL,
               last_sequence INTEGER NOT NULL,
               last_export_digest TEXT NOT NULL,
               updated_at TEXT NOT NULL,
               CHECK(epoch >= 1),
               CHECK(last_sequence >= 1),
               PRIMARY KEY(instance_id, epoch, key_fingerprint, trust_domain)
             );
             CREATE TABLE IF NOT EXISTS replay_nonces (
               instance_id TEXT NOT NULL,
               epoch INTEGER NOT NULL,
               key_fingerprint TEXT NOT NULL,
               trust_domain TEXT NOT NULL,
               nonce TEXT NOT NULL,
               sequence INTEGER NOT NULL CHECK(sequence >= 1),
               PRIMARY KEY(instance_id, epoch, key_fingerprint, trust_domain, nonce)
             );
             CREATE TABLE IF NOT EXISTS accepted_receipts (
               instance_id TEXT NOT NULL,
               epoch INTEGER NOT NULL,
               key_fingerprint TEXT NOT NULL,
               trust_domain TEXT NOT NULL,
               sequence INTEGER NOT NULL,
               export_id TEXT NOT NULL,
               export_digest TEXT NOT NULL,
               payload_sha256 TEXT NOT NULL,
               nonce TEXT NOT NULL,
               envelope_body BLOB NOT NULL,
               envelope_bytes_sha256 TEXT NOT NULL,
               projection_json TEXT NOT NULL,
               projection_sha256 TEXT NOT NULL,
               accepted_at TEXT NOT NULL,
               expires_at TEXT NOT NULL,
               CHECK(epoch >= 1),
               CHECK(sequence >= 1),
               PRIMARY KEY(instance_id, epoch, key_fingerprint, trust_domain, sequence),
               UNIQUE(instance_id, epoch, key_fingerprint, trust_domain, export_digest)
             );",
        )
        .map_err(|error| format!("Agent OS receipt DB schema를 준비하지 못했습니다: {error}"))?;
    connection
        .execute(
            "INSERT INTO receipt_metadata(key,value) VALUES('schema_version',?1)
             ON CONFLICT(key) DO NOTHING",
            [RECEIPT_SCHEMA_VERSION.to_string()],
        )
        .map_err(|error| format!("Agent OS receipt DB 버전을 기록하지 못했습니다: {error}"))?;
    let version: String = connection
        .query_row(
            "SELECT value FROM receipt_metadata WHERE key='schema_version'",
            [],
            |row| row.get(0),
        )
        .map_err(|error| format!("Agent OS receipt DB 버전을 읽지 못했습니다: {error}"))?;
    if version != RECEIPT_SCHEMA_VERSION.to_string() {
        return Err(format!(
            "지원하지 않는 Agent OS receipt DB 버전입니다: {version}"
        ));
    }
    Ok(())
}

fn read_stream_from_connection(
    connection: &Connection,
    namespace: &ReplayStream,
) -> Result<Option<ReplayStream>, String> {
    let mut stream = connection
        .query_row(
            "SELECT last_sequence,last_export_digest FROM replay_streams
             WHERE instance_id=?1 AND epoch=?2 AND key_fingerprint=?3 AND trust_domain=?4",
            params![
                &namespace.instance_id,
                namespace.epoch as i64,
                &namespace.key_fingerprint,
                &namespace.trust_domain
            ],
            |row| {
                Ok(ReplayStream {
                    instance_id: namespace.instance_id.clone(),
                    epoch: namespace.epoch,
                    key_fingerprint: namespace.key_fingerprint.clone(),
                    trust_domain: namespace.trust_domain.clone(),
                    last_sequence: {
                        let sequence = row.get::<_, i64>(0)?;
                        if sequence < 1 {
                            return Err(rusqlite::Error::IntegralValueOutOfRange(0, sequence));
                        }
                        sequence as u64
                    },
                    last_export_digest: row.get(1)?,
                    seen_nonces: Vec::new(),
                })
            },
        )
        .optional()
        .map_err(|error| format!("Agent OS replay cursor를 읽지 못했습니다: {error}"))?;
    if let Some(stream) = &mut stream {
        let mut statement = connection
            .prepare(
                "SELECT nonce FROM replay_nonces
                 WHERE instance_id=?1 AND epoch=?2 AND key_fingerprint=?3 AND trust_domain=?4
                 ORDER BY sequence DESC, nonce ASC LIMIT ?5",
            )
            .map_err(|error| format!("Agent OS nonce 조회를 준비하지 못했습니다: {error}"))?;
        let nonces = statement
            .query_map(
                params![
                    &stream.instance_id,
                    stream.epoch as i64,
                    &stream.key_fingerprint,
                    &stream.trust_domain,
                    (MAX_NONCES_PER_STREAM + 1) as i64
                ],
                |row| row.get::<_, String>(0),
            )
            .map_err(|error| format!("Agent OS nonce를 읽지 못했습니다: {error}"))?
            .collect::<Result<Vec<_>, _>>()
            .map_err(|error| format!("Agent OS nonce 행이 손상되었습니다: {error}"))?;
        if nonces.len() > MAX_NONCES_PER_STREAM {
            return Err(format!(
                "Agent OS nonce 이력은 stream당 {MAX_NONCES_PER_STREAM}개 이하여야 합니다"
            ));
        }
        stream.seen_nonces = nonces;
    }
    Ok(stream)
}

fn read_stream(path: &Path, namespace: &ReplayStream) -> Result<Option<ReplayStream>, String> {
    if !path.exists() {
        return Ok(None);
    }
    let connection = Connection::open(path)
        .map_err(|error| format!("Agent OS receipt DB를 열지 못했습니다: {error}"))?;
    ensure_receipt_schema(&connection)?;
    read_stream_from_connection(&connection, namespace)
}

#[cfg(test)]
pub fn verify_envelope_at(
    body: &str,
    registry_path: &Path,
    replay_path: &Path,
    now: DateTime<Utc>,
) -> Result<VerificationReceipt, String> {
    verify_envelope_with_pin_at(
        body,
        registry_path,
        replay_path,
        now,
        option_env!("AIBRAIN_AGENT_OS_SERVICE_KEY_SHA256"),
    )
}

#[cfg(test)]
pub fn verify_envelope_with_pin_at(
    body: &str,
    registry_path: &Path,
    replay_path: &Path,
    now: DateTime<Utc>,
    out_of_band_service_fingerprint: Option<&str>,
) -> Result<VerificationReceipt, String> {
    verify_envelope_with_pin_typed_at(
        body,
        registry_path,
        replay_path,
        now,
        out_of_band_service_fingerprint,
    )
    .map_err(|failure| failure.message)
}

#[cfg(test)]
pub(crate) fn verify_envelope_with_pin_typed_at(
    body: &str,
    registry_path: &Path,
    replay_path: &Path,
    now: DateTime<Utc>,
    out_of_band_service_fingerprint: Option<&str>,
) -> Result<VerificationReceipt, VerificationFailure> {
    let (receipt, expired) = verify_envelope_with_pin_allow_expired_at(
        body,
        registry_path,
        replay_path,
        now,
        out_of_band_service_fingerprint,
    )?;
    if expired {
        Err(VerificationFailure::expired(
            "Agent OS export가 만료되었습니다",
        ))
    } else {
        Ok(receipt)
    }
}

pub(crate) fn verify_envelope_with_pin_allow_expired_at(
    body: &str,
    registry_path: &Path,
    replay_path: &Path,
    now: DateTime<Utc>,
    out_of_band_service_fingerprint: Option<&str>,
) -> Result<(VerificationReceipt, bool), VerificationFailure> {
    verify_envelope_core_at(
        body,
        registry_path,
        replay_path,
        now,
        out_of_band_service_fingerprint,
    )
    .map_err(VerificationFailure::integrity)
}

fn verify_envelope_core_at(
    body: &str,
    registry_path: &Path,
    replay_path: &Path,
    now: DateTime<Utc>,
    out_of_band_service_fingerprint: Option<&str>,
) -> Result<(VerificationReceipt, bool), String> {
    if body.len() > MAX_ENVELOPE_BYTES {
        return Err(format!(
            "Agent OS 서명 봉투는 {MAX_ENVELOPE_BYTES} bytes 이하여야 합니다"
        ));
    }
    reject_duplicate_json_keys(body, "Agent OS 서명 봉투")?;
    let envelope: SignedEnvelope = serde_json::from_str(body)
        .map_err(|error| format!("Agent OS 서명 봉투 형식이 잘못되었습니다: {error}"))?;
    if envelope.envelope_version != ENVELOPE_VERSION {
        return Err(format!(
            "지원하지 않는 서명 봉투입니다: {}",
            envelope.envelope_version
        ));
    }
    if envelope.algorithm != ALGORITHM || envelope.audience != AUDIENCE || envelope.mode != MODE {
        return Err("서명 알고리즘·audience·mode 정책이 일치하지 않습니다".into());
    }
    if envelope.sequence == 0
        || envelope.epoch == 0
        || envelope.sequence > i64::MAX as u64
        || envelope.epoch > i64::MAX as u64
        || envelope.included_through_event_sequence > i64::MAX as u64
        || envelope.export_id.trim().is_empty()
        || envelope.instance_id.trim().is_empty()
        || envelope.policy_version.trim().is_empty()
        || envelope.issuer_principal_id.trim().is_empty()
    {
        return Err("서명 봉투 식별자·sequence·epoch·정책 필드가 유효하지 않습니다".into());
    }
    for (field, value, max) in [
        ("exportId", envelope.export_id.as_str(), 256),
        ("instanceId", envelope.instance_id.as_str(), 256),
        ("policyVersion", envelope.policy_version.as_str(), 256),
        (
            "issuerPrincipalId",
            envelope.issuer_principal_id.as_str(),
            256,
        ),
        ("keyId", envelope.key_id.as_str(), 256),
        ("issuedAt", envelope.issued_at.as_str(), 64),
        ("notBefore", envelope.not_before.as_str(), 64),
        ("expiresAt", envelope.expires_at.as_str(), 64),
        ("nonce", envelope.nonce.as_str(), 128),
        ("signatureBase64", envelope.signature_base64.as_str(), 128),
    ] {
        bounded_field(value, field, max)?;
    }
    let max_payload_base64 = MAX_PAYLOAD_BYTES.div_ceil(3) * 4;
    if envelope.payload_base64.len() > max_payload_base64 {
        return Err(format!(
            "payloadBase64는 {max_payload_base64} bytes 이하여야 합니다"
        ));
    }
    strict_lower_sha256(&envelope.payload_sha256, "payloadSha256")?;
    if let Some(previous) = envelope.previous_export_digest.as_deref() {
        strict_lower_sha256(previous, "previousExportDigest")?;
    }
    let issued_at = parse_time(&envelope.issued_at, "issuedAt")?;
    let not_before = parse_time(&envelope.not_before, "notBefore")?;
    let expires_at = parse_time(&envelope.expires_at, "expiresAt")?;
    let expired = now >= expires_at;
    if issued_at < not_before || issued_at >= expires_at || now < not_before || issued_at > now {
        return Err("Agent OS export 시간 창이 현재 시각에 유효하지 않습니다".into());
    }
    let ttl = expires_at.signed_duration_since(not_before);
    if ttl <= chrono::Duration::zero() || ttl > chrono::Duration::seconds(MAX_EXPORT_TTL_SECONDS) {
        return Err(format!(
            "Agent OS export TTL은 {MAX_EXPORT_TTL_SECONDS}초 이하여야 합니다"
        ));
    }
    let nonce = URL_SAFE_NO_PAD
        .decode(envelope.nonce.as_bytes())
        .map_err(|error| format!("nonce는 base64url(no padding)이어야 합니다: {error}"))?;
    if !(16..=64).contains(&nonce.len()) {
        return Err("nonce decoded 길이는 16..=64 bytes여야 합니다".into());
    }
    if URL_SAFE_NO_PAD.encode(&nonce) != envelope.nonce {
        return Err("nonce는 canonical base64url(no padding)이어야 합니다".into());
    }

    let registry_body = read_bounded_utf8(
        registry_path,
        MAX_REGISTRY_BYTES,
        "Agent OS 공개키 핀 레지스트리",
    )?;
    reject_duplicate_json_keys(&registry_body, "Agent OS 공개키 핀 레지스트리")?;
    let registry: KeyRegistry = serde_json::from_str(&registry_body)
        .map_err(|error| format!("Agent OS 공개키 핀 레지스트리가 잘못되었습니다: {error}"))?;
    if registry.schema_version != REGISTRY_VERSION {
        return Err(format!(
            "지원하지 않는 키 레지스트리입니다: {}",
            registry.schema_version
        ));
    }
    if registry.keys.len() > MAX_REGISTRY_KEYS {
        return Err(format!(
            "키 레지스트리는 {MAX_REGISTRY_KEYS}개 키 이하여야 합니다"
        ));
    }
    let mut key_ids = std::collections::HashSet::new();
    if registry
        .keys
        .iter()
        .any(|key| !key_ids.insert(key.key_id.as_str()))
    {
        return Err("키 레지스트리에 중복 keyId가 있습니다".into());
    }
    for key in &registry.keys {
        for (field, value, max) in [
            ("keyId", key.key_id.as_str(), 256),
            ("algorithm", key.algorithm.as_str(), 32),
            ("trustClass", key.trust_class.as_str(), 64),
            ("allowedInstanceId", key.allowed_instance_id.as_str(), 256),
            ("status", key.status.as_str(), 32),
            ("key.notBefore", key.not_before.as_str(), 64),
            ("key.expiresAt", key.expires_at.as_str(), 64),
            ("fingerprintSha256", key.fingerprint_sha256.as_str(), 64),
        ] {
            bounded_field(value, field, max)?;
        }
        if key.audiences.len() > 16
            || key
                .audiences
                .iter()
                .any(|audience| audience.is_empty() || audience.len() > 256)
        {
            return Err("키 레지스트리 audiences 범위가 너무 큽니다".into());
        }
    }
    let key = registry
        .keys
        .iter()
        .find(|key| key.key_id == envelope.key_id)
        .ok_or_else(|| format!("핀 고정되지 않은 Agent OS keyId입니다: {}", envelope.key_id))?;
    if key.algorithm != ALGORITHM
        || key.status != "enabled"
        || key.allowed_instance_id != envelope.instance_id
        || key.allowed_epoch != envelope.epoch
        || !key.audiences.iter().any(|audience| audience == AUDIENCE)
    {
        return Err(
            "핀 고정 키의 알고리즘·상태·instance·epoch·audience 범위가 일치하지 않습니다".into(),
        );
    }
    let key_not_before = parse_time(&key.not_before, "key.notBefore")?;
    let key_expires_at = parse_time(&key.expires_at, "key.expiresAt")?;
    if now < key_not_before
        || now >= key_expires_at
        || issued_at < key_not_before
        || issued_at >= key_expires_at
    {
        return Err("핀 고정 키가 현재 또는 발급 시각에 유효하지 않습니다".into());
    }
    strict_lower_sha256(&key.fingerprint_sha256, "fingerprintSha256")?;
    let public_der = STANDARD
        .decode(key.public_key_der_base64.as_bytes())
        .map_err(|error| format!("공개키 DER base64가 잘못되었습니다: {error}"))?;
    if STANDARD.encode(&public_der) != key.public_key_der_base64 {
        return Err("공개키 DER는 canonical standard base64여야 합니다".into());
    }
    let fingerprint = format!("{:x}", Sha256::digest(&public_der));
    if fingerprint != key.fingerprint_sha256 {
        return Err("공개키 fingerprint가 핀 레지스트리와 일치하지 않습니다".into());
    }
    let verifying_key = VerifyingKey::from_public_key_der(&public_der)
        .map_err(|error| format!("Ed25519 공개키 DER를 읽지 못했습니다: {error}"))?;
    let signature_bytes = STANDARD
        .decode(envelope.signature_base64.as_bytes())
        .map_err(|error| format!("서명 base64가 잘못되었습니다: {error}"))?;
    if STANDARD.encode(&signature_bytes) != envelope.signature_base64 {
        return Err("서명은 canonical standard base64여야 합니다".into());
    }
    let signature = Signature::from_slice(&signature_bytes)
        .map_err(|error| format!("Ed25519 서명 길이가 잘못되었습니다: {error}"))?;
    let signed_message = signing_input(&envelope)?;
    verifying_key
        .verify(&signed_message, &signature)
        .map_err(|_| "Agent OS export 서명이 유효하지 않습니다".to_string())?;

    let payload = STANDARD
        .decode(envelope.payload_base64.as_bytes())
        .map_err(|error| format!("payloadBase64가 잘못되었습니다: {error}"))?;
    if STANDARD.encode(&payload) != envelope.payload_base64 {
        return Err("payloadBase64는 canonical standard base64여야 합니다".into());
    }
    if payload.len() > MAX_PAYLOAD_BYTES {
        return Err(format!(
            "Agent OS payload는 {MAX_PAYLOAD_BYTES} bytes 이하여야 합니다"
        ));
    }
    let payload_text = std::str::from_utf8(&payload)
        .map_err(|error| format!("Agent OS payload는 UTF-8 JSON이어야 합니다: {error}"))?;
    reject_duplicate_json_keys(payload_text, "Agent OS payload")?;
    reject_json_string_limits(payload_text, "Agent OS payload")?;
    let actual_payload_digest = format!("{:x}", Sha256::digest(&payload));
    if actual_payload_digest != envelope.payload_sha256 {
        return Err("payloadSha256이 실제 payload와 일치하지 않습니다".into());
    }
    let trust_status = if key.trust_class == "service-isolated" {
        match out_of_band_service_fingerprint {
            Some(pinned) => {
                strict_lower_sha256(pinned, "out-of-band build fingerprint")?;
                if pinned != fingerprint {
                    return Err(
                        "service-isolated 키가 out-of-band 빌드 핀과 일치하지 않습니다".into(),
                    );
                }
                "trusted-baseline"
            }
            None => "signed-untrusted",
        }
    } else {
        "signed-untrusted"
    };
    let trust_domain = if trust_status == "trusted-baseline" {
        "trusted"
    } else {
        "observed-untrusted"
    };
    let export_digest = export_digest(&envelope)?;
    let namespace = ReplayStream {
        instance_id: envelope.instance_id.clone(),
        epoch: envelope.epoch,
        key_fingerprint: fingerprint,
        trust_domain: trust_domain.into(),
        last_sequence: 0,
        last_export_digest: String::new(),
        seen_nonces: Vec::new(),
    };
    let expected_stream = read_stream(replay_path, &namespace)?;
    let mut next_stream = expected_stream.clone().unwrap_or(namespace);
    let mut idempotent_replay = false;
    match expected_stream.as_ref() {
        None => {
            if envelope.sequence != 1 || envelope.previous_export_digest.is_some() {
                return Err(
                    "새 Agent OS epoch는 sequence 1과 빈 previousExportDigest로 시작해야 합니다"
                        .into(),
                );
            }
            next_stream.last_sequence = envelope.sequence;
            next_stream.last_export_digest = export_digest.clone();
            next_stream.seen_nonces = vec![envelope.nonce.clone()];
        }
        Some(stream) => {
            if envelope.sequence == stream.last_sequence
                && export_digest == stream.last_export_digest
                && stream.seen_nonces.contains(&envelope.nonce)
            {
                idempotent_replay = true;
            } else {
                if envelope.sequence <= stream.last_sequence {
                    return Err("Agent OS export sequence rollback 또는 변조 replay입니다".into());
                }
                if envelope.sequence != stream.last_sequence + 1 {
                    return Err("Agent OS export sequence가 연속적이지 않습니다".into());
                }
                if envelope.previous_export_digest.as_deref()
                    != Some(stream.last_export_digest.as_str())
                {
                    return Err("Agent OS previousExportDigest 체인이 끊어졌습니다".into());
                }
                if stream.seen_nonces.contains(&envelope.nonce) {
                    return Err("이미 사용된 Agent OS nonce입니다".into());
                }
                next_stream.last_sequence = envelope.sequence;
                next_stream.last_export_digest = export_digest.clone();
                next_stream.seen_nonces.push(envelope.nonce.clone());
            }
        }
    }
    Ok((
        VerificationReceipt {
            payload,
            trust_status: trust_status.into(),
            export_id: envelope.export_id,
            sequence: envelope.sequence,
            key_id: envelope.key_id,
            instance_id: envelope.instance_id,
            epoch: envelope.epoch,
            included_through_event_sequence: envelope.included_through_event_sequence,
            policy_version: envelope.policy_version,
            idempotent_replay,
            envelope_body: body.to_owned(),
            export_digest,
            nonce: envelope.nonce,
            expires_at: envelope.expires_at,
            payload_sha256: envelope.payload_sha256,
            expected_stream,
            next_stream,
        },
        expired,
    ))
}

pub fn accept_verified_receipt_at(
    receipt: &VerificationReceipt,
    receipt_db_path: &Path,
    projection_json: &str,
    accepted_at: DateTime<Utc>,
) -> Result<(), String> {
    if projection_json.len() > MAX_PROJECTION_BYTES {
        return Err(format!(
            "Agent OS projection은 {MAX_PROJECTION_BYTES} bytes 이하여야 합니다"
        ));
    }
    reject_duplicate_json_keys(projection_json, "Agent OS projection")?;
    reject_json_string_limits(projection_json, "Agent OS projection")?;
    if let Some(parent) = receipt_db_path.parent() {
        fs::create_dir_all(parent)
            .map_err(|error| format!("Agent OS receipt DB 폴더를 만들지 못했습니다: {error}"))?;
    }
    let mut connection = Connection::open(receipt_db_path)
        .map_err(|error| format!("Agent OS receipt DB를 열지 못했습니다: {error}"))?;
    ensure_receipt_schema(&connection)?;
    let transaction = connection
        .transaction_with_behavior(TransactionBehavior::Immediate)
        .map_err(|error| format!("Agent OS receipt transaction을 시작하지 못했습니다: {error}"))?;

    let actual_stream = read_stream_from_connection(&transaction, &receipt.next_stream)?;
    if actual_stream != receipt.expected_stream {
        return Err("Agent OS receipt CAS 경쟁으로 cursor가 검증 이후 변경되었습니다".into());
    }
    if receipt.idempotent_replay {
        transaction.commit().map_err(|error| {
            format!("Agent OS idempotent receipt 확인을 확정하지 못했습니다: {error}")
        })?;
        return Ok(());
    }

    if actual_stream.is_none() {
        let stream_cap = if receipt.next_stream.trust_domain == "trusted" {
            MAX_STREAMS
        } else {
            MAX_UNTRUSTED_STREAMS
        };
        let count: i64 = transaction
            .query_row(
                "SELECT COUNT(*) FROM replay_streams WHERE trust_domain=?1",
                [&receipt.next_stream.trust_domain],
                |row| row.get(0),
            )
            .map_err(|error| format!("Agent OS stream quota를 읽지 못했습니다: {error}"))?;
        if count < 0 || count as usize >= stream_cap {
            return Err(format!(
                "Agent OS {} stream은 {stream_cap}개를 초과할 수 없습니다",
                receipt.next_stream.trust_domain
            ));
        }
    }
    let nonce_count: i64 = transaction
        .query_row(
            "SELECT COUNT(*) FROM replay_nonces
             WHERE instance_id=?1 AND epoch=?2 AND key_fingerprint=?3 AND trust_domain=?4",
            params![
                &receipt.next_stream.instance_id,
                receipt.next_stream.epoch as i64,
                &receipt.next_stream.key_fingerprint,
                &receipt.next_stream.trust_domain
            ],
            |row| row.get(0),
        )
        .map_err(|error| format!("Agent OS nonce quota를 읽지 못했습니다: {error}"))?;
    if nonce_count < 0 || nonce_count as usize >= MAX_NONCES_PER_STREAM {
        return Err(format!(
            "Agent OS nonce 이력이 {MAX_NONCES_PER_STREAM}개에 도달해 새 epoch가 필요합니다"
        ));
    }

    if receipt.trust_status == "trusted-baseline" {
        let envelope_bytes_sha256 =
            format!("{:x}", Sha256::digest(receipt.envelope_body.as_bytes()));
        let projection_sha256 = format!("{:x}", Sha256::digest(projection_json.as_bytes()));
        transaction
            .execute(
                "INSERT INTO accepted_receipts(
                   instance_id,epoch,key_fingerprint,trust_domain,sequence,export_id,
                   export_digest,payload_sha256,nonce,envelope_body,envelope_bytes_sha256,
                   projection_json,projection_sha256,accepted_at,expires_at
                 ) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15)",
                params![
                    &receipt.next_stream.instance_id,
                    receipt.next_stream.epoch as i64,
                    &receipt.next_stream.key_fingerprint,
                    &receipt.next_stream.trust_domain,
                    receipt.sequence as i64,
                    &receipt.export_id,
                    &receipt.export_digest,
                    &receipt.payload_sha256,
                    &receipt.nonce,
                    receipt.envelope_body.as_bytes(),
                    envelope_bytes_sha256,
                    projection_json,
                    projection_sha256,
                    accepted_at.to_rfc3339(),
                    &receipt.expires_at
                ],
            )
            .map_err(|error| format!("Agent OS accepted receipt를 저장하지 못했습니다: {error}"))?;
    }

    transaction
        .execute(
            "INSERT INTO replay_nonces(instance_id,epoch,key_fingerprint,trust_domain,nonce,sequence)
             VALUES(?1,?2,?3,?4,?5,?6)",
            params![
                &receipt.next_stream.instance_id,
                receipt.next_stream.epoch as i64,
                &receipt.next_stream.key_fingerprint,
                &receipt.next_stream.trust_domain,
                &receipt.nonce,
                receipt.sequence as i64
            ],
        )
        .map_err(|error| format!("Agent OS replay nonce를 저장하지 못했습니다: {error}"))?;
    transaction
        .execute(
            "INSERT INTO replay_streams(
               instance_id,epoch,key_fingerprint,trust_domain,last_sequence,last_export_digest,updated_at
             ) VALUES(?1,?2,?3,?4,?5,?6,?7)
             ON CONFLICT(instance_id,epoch,key_fingerprint,trust_domain) DO UPDATE SET
               last_sequence=excluded.last_sequence,
               last_export_digest=excluded.last_export_digest,
               updated_at=excluded.updated_at",
            params![
                &receipt.next_stream.instance_id,
                receipt.next_stream.epoch as i64,
                &receipt.next_stream.key_fingerprint,
                &receipt.next_stream.trust_domain,
                receipt.next_stream.last_sequence as i64,
                &receipt.next_stream.last_export_digest,
                accepted_at.to_rfc3339()
            ],
        )
        .map_err(|error| format!("Agent OS replay cursor를 저장하지 못했습니다: {error}"))?;
    if receipt.trust_status == "trusted-baseline" {
        transaction
            .execute(
                "DELETE FROM accepted_receipts
                 WHERE instance_id=?1 AND epoch=?2 AND key_fingerprint=?3 AND trust_domain=?4
                   AND sequence NOT IN (
                     SELECT sequence FROM accepted_receipts
                     WHERE instance_id=?1 AND epoch=?2 AND key_fingerprint=?3 AND trust_domain=?4
                     ORDER BY sequence DESC LIMIT ?5
                   )",
                params![
                    &receipt.next_stream.instance_id,
                    receipt.next_stream.epoch as i64,
                    &receipt.next_stream.key_fingerprint,
                    &receipt.next_stream.trust_domain,
                    MAX_RECEIPTS_PER_STREAM as i64
                ],
            )
            .map_err(|error| {
                format!("Agent OS receipt retention을 적용하지 못했습니다: {error}")
            })?;
    }
    transaction
        .commit()
        .map_err(|error| format!("Agent OS receipt transaction을 확정하지 못했습니다: {error}"))
}

pub fn load_latest_cached_receipt_at(
    receipt_db_path: &Path,
) -> Result<Option<CachedReceipt>, String> {
    if !receipt_db_path.exists() {
        return Ok(None);
    }
    let connection = Connection::open(receipt_db_path)
        .map_err(|error| format!("Agent OS receipt DB를 열지 못했습니다: {error}"))?;
    ensure_receipt_schema(&connection)?;
    let row = connection
        .query_row(
            "SELECT projection_json,expires_at,envelope_body,export_digest,
                    envelope_bytes_sha256,projection_sha256
             FROM accepted_receipts
             WHERE trust_domain='trusted' ORDER BY accepted_at DESC, sequence DESC LIMIT 1",
            [],
            |row| {
                let envelope: Vec<u8> = row.get(2)?;
                let envelope_body = String::from_utf8(envelope).map_err(|error| {
                    rusqlite::Error::FromSqlConversionFailure(
                        2,
                        rusqlite::types::Type::Blob,
                        Box::new(error),
                    )
                })?;
                Ok((
                    row.get::<_, String>(0)?,
                    row.get::<_, String>(1)?,
                    envelope_body,
                    row.get::<_, String>(3)?,
                    row.get::<_, String>(4)?,
                    row.get::<_, String>(5)?,
                ))
            },
        )
        .optional()
        .map_err(|error| format!("Agent OS cached receipt를 읽지 못했습니다: {error}"))?;
    let Some((
        projection_json,
        expires_at,
        envelope_body,
        stored_digest,
        stored_envelope_bytes_sha256,
        stored_projection_sha256,
    )) = row
    else {
        return Ok(None);
    };
    if projection_json.len() > MAX_PROJECTION_BYTES || envelope_body.len() > MAX_ENVELOPE_BYTES {
        return Err("Agent OS cached receipt 크기 제한이 손상되었습니다".into());
    }
    let actual_envelope_bytes_sha256 = format!("{:x}", Sha256::digest(envelope_body.as_bytes()));
    let actual_projection_sha256 = format!("{:x}", Sha256::digest(projection_json.as_bytes()));
    if actual_envelope_bytes_sha256 != stored_envelope_bytes_sha256
        || actual_projection_sha256 != stored_projection_sha256
    {
        return Err("Agent OS cached receipt exact-byte digest가 일치하지 않습니다".into());
    }
    reject_duplicate_json_keys(&projection_json, "Agent OS cached projection")?;
    reject_json_string_limits(&projection_json, "Agent OS cached projection")?;
    reject_duplicate_json_keys(&envelope_body, "Agent OS cached envelope")?;
    let envelope: SignedEnvelope = serde_json::from_str(&envelope_body)
        .map_err(|error| format!("Agent OS cached envelope 형식이 손상되었습니다: {error}"))?;
    if export_digest(&envelope)? != stored_digest {
        return Err("Agent OS cached envelope digest가 receipt DB와 일치하지 않습니다".into());
    }
    Ok(Some(CachedReceipt {
        projection_json,
        expires_at,
        #[cfg(test)]
        envelope_body,
    }))
}

#[cfg(test)]
pub(crate) mod tests {
    use super::{
        accept_verified_receipt_at, ensure_receipt_schema, load_latest_cached_receipt_at,
        reject_duplicate_json_keys, verify_envelope_at, verify_envelope_with_pin_at,
    };
    use base64::{
        engine::general_purpose::{STANDARD, URL_SAFE_NO_PAD},
        Engine,
    };
    use chrono::{TimeZone, Utc};
    use ed25519_dalek::{pkcs8::EncodePublicKey, Signer, SigningKey};
    use rusqlite::Connection;
    use serde_json::{json, Value};
    use sha2::{Digest, Sha256};
    use std::{
        fs,
        path::PathBuf,
        sync::atomic::{AtomicU64, Ordering},
        time::{SystemTime, UNIX_EPOCH},
    };

    const DOMAIN: &[u8] = b"AGENT_OS_AIBRAIN_EXPORT\0";
    static TEST_NONCE: AtomicU64 = AtomicU64::new(0);
    const ORDER: [&str; 19] = [
        "envelopeVersion",
        "exportId",
        "sequence",
        "previousExportDigest",
        "instanceId",
        "epoch",
        "mode",
        "includedThroughEventSequence",
        "policyVersion",
        "issuerPrincipalId",
        "keyId",
        "algorithm",
        "audience",
        "issuedAt",
        "notBefore",
        "expiresAt",
        "nonce",
        "payloadSha256",
        "payloadBase64",
    ];

    fn temp(label: &str) -> PathBuf {
        let nonce = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        let unique = TEST_NONCE.fetch_add(1, Ordering::Relaxed);
        std::env::temp_dir().join(format!(
            "aibrain-signature-{label}-{}-{nonce}-{unique}.json",
            std::process::id()
        ))
    }

    fn value_as_frame(value: &Value) -> String {
        match value {
            Value::String(value) => value.clone(),
            Value::Number(value) => value.to_string(),
            Value::Null => String::new(),
            other => panic!("unsupported signing field {other}"),
        }
    }

    fn signing_input(envelope: &Value) -> Vec<u8> {
        let mut output = DOMAIN.to_vec();
        for field in ORDER {
            let bytes = value_as_frame(&envelope[field]).into_bytes();
            output.extend_from_slice(&(bytes.len() as u32).to_be_bytes());
            output.extend_from_slice(&bytes);
        }
        output
    }

    pub(crate) fn resign(mut envelope: Value) -> String {
        envelope["signatureBase64"] = Value::String(String::new());
        let signing_key = SigningKey::from_bytes(&[7_u8; 32]);
        let signature = signing_key.sign(&signing_input(&envelope));
        envelope["signatureBase64"] = Value::String(STANDARD.encode(signature.to_bytes()));
        serde_json::to_string(&envelope).unwrap()
    }

    fn full_envelope_digest(body: &str) -> String {
        let envelope: super::SignedEnvelope = serde_json::from_str(body).unwrap();
        super::export_digest(&envelope).unwrap()
    }

    pub(crate) fn fixture_with_payload(
        trust_class: &str,
        payload: Value,
    ) -> (String, PathBuf, PathBuf) {
        let signing_key = SigningKey::from_bytes(&[7_u8; 32]);
        let payload_bytes = serde_json::to_vec(&payload).unwrap();
        let payload_digest = format!("{:x}", Sha256::digest(&payload_bytes));
        let mut envelope = json!({
            "envelopeVersion":"agent-os-signed-export/v1",
            "exportId":"export-1",
            "sequence":1,
            "previousExportDigest":null,
            "instanceId":"instance-a",
            "epoch":1,
            "mode":"full",
            "includedThroughEventSequence":0,
            "policyVersion":"agent-os-policy/v1",
            "issuerPrincipalId":"agent-os-exporter",
            "keyId":"key-a",
            "algorithm":"Ed25519",
            "audience":"aibrain:team-intelligence:v1",
            "issuedAt":"2026-08-29T00:00:00Z",
            "notBefore":"2026-08-28T23:59:00Z",
            "expiresAt":"2026-08-29T00:10:00Z",
            "nonce":URL_SAFE_NO_PAD.encode([9_u8; 16]),
            "payloadSha256":payload_digest,
            "payloadBase64":STANDARD.encode(&payload_bytes),
            "signatureBase64":""
        });
        let signature = signing_key.sign(&signing_input(&envelope));
        envelope["signatureBase64"] = Value::String(STANDARD.encode(signature.to_bytes()));

        let registry = temp("registry");
        let replay = temp("replay");
        let public_der = signing_key.verifying_key().to_public_key_der().unwrap();
        let fingerprint = format!("{:x}", Sha256::digest(public_der.as_bytes()));
        fs::write(
            &registry,
            serde_json::to_vec_pretty(&json!({
                "schemaVersion":"aibrain-trusted-agent-os-keys/v1",
                "keys":[{
                    "keyId":"key-a", "algorithm":"Ed25519",
                    "publicKeyDerBase64":STANDARD.encode(public_der.as_bytes()),
                    "trustClass":trust_class,
                    "allowedInstanceId":"instance-a", "allowedEpoch":1,
                    "audiences":["aibrain:team-intelligence:v1"], "status":"enabled",
                    "notBefore":"2026-08-28T00:00:00Z", "expiresAt":"2027-01-01T00:00:00Z",
                    "fingerprintSha256":fingerprint
                }]
            }))
            .unwrap(),
        )
        .unwrap();
        (serde_json::to_string(&envelope).unwrap(), registry, replay)
    }

    fn fixture(trust_class: &str) -> (String, PathBuf, PathBuf) {
        fixture_with_payload(
            trust_class,
            json!({
                "schemaVersion":"aibrain-team-intelligence/v1",
                "generatedAt":"2026-08-29T00:00:00Z",
                "source":{"kind":"agent-os-export","label":"Agent OS"},
                "teams":[],"knowledge":[],"evidence":[],"reviewQueue":[]
            }),
        )
    }

    fn now() -> chrono::DateTime<Utc> {
        Utc.with_ymd_and_hms(2026, 8, 29, 0, 1, 0).unwrap()
    }

    pub(crate) fn registry_fingerprint(registry: &PathBuf) -> String {
        let value: Value = serde_json::from_slice(&fs::read(registry).unwrap()).unwrap();
        value["keys"][0]["fingerprintSha256"]
            .as_str()
            .unwrap()
            .to_string()
    }

    fn verify_trusted(
        body: &str,
        registry: &PathBuf,
        replay: &PathBuf,
    ) -> super::VerificationReceipt {
        verify_trusted_result(body, registry, replay).unwrap()
    }

    fn verify_trusted_result(
        body: &str,
        registry: &PathBuf,
        replay: &PathBuf,
    ) -> Result<super::VerificationReceipt, String> {
        let fingerprint = registry_fingerprint(registry);
        verify_envelope_with_pin_at(body, registry, replay, now(), Some(&fingerprint))
    }

    #[test]
    fn service_isolated_registry_without_out_of_band_pin_stays_untrusted() {
        let (body, registry, replay) = fixture("service-isolated");
        let receipt = verify_envelope_at(&body, &registry, &replay, now()).unwrap();
        assert_eq!(receipt.trust_status, "signed-untrusted");
        assert_eq!(receipt.sequence, 1);
        assert_eq!(receipt.key_id, "key-a");
        accept_verified_receipt_at(&receipt, &replay, "{}", now()).unwrap();
        assert!(replay.exists());
        fs::remove_file(registry).unwrap();
        fs::remove_file(replay).unwrap();
    }

    #[test]
    fn exact_out_of_band_pin_is_trusted_and_wrong_pin_is_rejected() {
        let (body, registry, replay) = fixture("service-isolated");
        let fingerprint = registry_fingerprint(&registry);
        let receipt =
            verify_envelope_with_pin_at(&body, &registry, &replay, now(), Some(&fingerprint))
                .unwrap();
        assert_eq!(receipt.trust_status, "trusted-baseline");

        let wrong = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
        let error =
            verify_envelope_with_pin_at(&body, &registry, &replay, now(), Some(wrong)).unwrap_err();
        assert!(error.contains("out-of-band") || error.contains("빌드 핀"));
        fs::remove_file(registry).unwrap();
    }

    #[test]
    fn untrusted_observation_cannot_preempt_the_future_trusted_replay_namespace() {
        let (body, registry, replay) = fixture("service-isolated");
        let observed = verify_envelope_at(&body, &registry, &replay, now()).unwrap();
        accept_verified_receipt_at(&observed, &replay, "{}", now()).unwrap();

        let fingerprint = registry_fingerprint(&registry);
        let trusted =
            verify_envelope_with_pin_at(&body, &registry, &replay, now(), Some(&fingerprint))
                .unwrap();
        assert!(!trusted.idempotent_replay);
        accept_verified_receipt_at(&trusted, &replay, "{}", now()).unwrap();

        let connection = Connection::open(&replay).unwrap();
        let mut statement = connection
            .prepare("SELECT trust_domain FROM replay_streams ORDER BY trust_domain")
            .unwrap();
        let domains: Vec<String> = statement
            .query_map([], |row| row.get(0))
            .unwrap()
            .collect::<Result<_, _>>()
            .unwrap();
        assert_eq!(domains.len(), 2);
        assert!(domains.contains(&"observed-untrusted".to_string()));
        assert!(domains.contains(&"trusted".to_string()));
        drop(statement);
        drop(connection);
        fs::remove_file(registry).unwrap();
        fs::remove_file(replay).unwrap();
    }

    #[test]
    fn development_key_is_signed_but_never_trusted() {
        let (body, registry, replay) = fixture("development");
        let receipt = verify_envelope_at(&body, &registry, &replay, now()).unwrap();
        assert_eq!(receipt.trust_status, "signed-untrusted");
        fs::remove_file(registry).unwrap();
    }

    #[test]
    fn unknown_key_algorithm_audience_and_unknown_fields_are_rejected() {
        for (name, mutation) in [
            ("unknown key", ("keyId", json!("other"))),
            ("wrong algorithm", ("algorithm", json!("RSA"))),
            ("wrong audience", ("audience", json!("other"))),
            ("wrong mode", ("mode", json!("delta"))),
        ] {
            let (body, registry, _replay) = fixture("service-isolated");
            let mut envelope: Value = serde_json::from_str(&body).unwrap();
            envelope[mutation.0] = mutation.1;
            let error =
                verify_envelope_at(&resign(envelope), &registry, &temp(name), now()).unwrap_err();
            assert!(!error.is_empty(), "{name}");
            fs::remove_file(registry).unwrap();
        }
        let (body, registry, replay) = fixture("service-isolated");
        let mut envelope: Value = serde_json::from_str(&body).unwrap();
        envelope["ambiguous"] = json!(true);
        let error = verify_envelope_at(
            &serde_json::to_string(&envelope).unwrap(),
            &registry,
            &replay,
            now(),
        )
        .unwrap_err();
        assert!(error.contains("unknown") || error.contains("알 수 없는"));
        fs::remove_file(registry).unwrap();
    }

    #[test]
    fn duplicate_envelope_fields_are_rejected_even_when_values_match() {
        let (body, registry, replay) = fixture("service-isolated");
        let duplicate = body.replace(
            "\"keyId\":\"key-a\"",
            "\"keyId\":\"key-a\",\"keyId\":\"key-a\"",
        );

        let error = verify_envelope_at(&duplicate, &registry, &replay, now()).unwrap_err();
        assert!(error.contains("중복"));
        fs::remove_file(registry).unwrap();
    }

    #[test]
    fn tampered_payload_and_digest_mismatch_are_rejected() {
        let (body, registry, replay) = fixture("service-isolated");
        let mut envelope: Value = serde_json::from_str(&body).unwrap();
        envelope["payloadBase64"] = json!(STANDARD.encode(b"{}"));
        assert!(verify_envelope_at(&resign(envelope), &registry, &replay, now()).is_err());

        let mut envelope: Value = serde_json::from_str(&body).unwrap();
        envelope["payloadSha256"] =
            json!("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");
        assert!(verify_envelope_at(&resign(envelope), &registry, &replay, now()).is_err());
        fs::remove_file(registry).unwrap();
    }

    #[test]
    fn time_window_nonce_scope_and_fingerprint_are_enforced() {
        for (field, value) in [
            ("notBefore", json!("2026-08-29T00:02:00Z")),
            ("expiresAt", json!("2026-08-29T00:00:30Z")),
            ("nonce", json!(URL_SAFE_NO_PAD.encode([1_u8; 15]))),
            ("epoch", json!(2)),
            ("instanceId", json!("other")),
        ] {
            let (body, registry, replay) = fixture("service-isolated");
            let mut envelope: Value = serde_json::from_str(&body).unwrap();
            envelope[field] = value;
            assert!(
                verify_envelope_at(&resign(envelope), &registry, &replay, now()).is_err(),
                "{field}"
            );
            fs::remove_file(registry).unwrap();
        }
        let (body, registry, replay) = fixture("service-isolated");
        let mut value: Value = serde_json::from_slice(&fs::read(&registry).unwrap()).unwrap();
        value["keys"][0]["fingerprintSha256"] =
            json!("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");
        fs::write(&registry, serde_json::to_vec(&value).unwrap()).unwrap();
        assert!(verify_envelope_at(&body, &registry, &replay, now()).is_err());
        fs::remove_file(registry).unwrap();
    }

    #[test]
    fn idempotent_replay_is_allowed_but_nonce_rollback_and_chain_breaks_are_rejected() {
        let (body, registry, replay) = fixture("service-isolated");
        let first = verify_trusted(&body, &registry, &replay);
        accept_verified_receipt_at(&first, &replay, "{}", now()).unwrap();
        let same = verify_trusted(&body, &registry, &replay);
        assert!(same.idempotent_replay);

        let first_digest = full_envelope_digest(&body);
        let mut broken: Value = serde_json::from_str(&body).unwrap();
        broken["sequence"] = json!(2);
        broken["previousExportDigest"] =
            json!("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");
        broken["nonce"] = json!(URL_SAFE_NO_PAD.encode([10_u8; 16]));
        assert!(verify_trusted_result(&resign(broken), &registry, &replay).is_err());

        let mut reused_nonce: Value = serde_json::from_str(&body).unwrap();
        reused_nonce["sequence"] = json!(2);
        reused_nonce["previousExportDigest"] = json!(first_digest.clone());
        assert!(verify_trusted_result(&resign(reused_nonce), &registry, &replay).is_err());

        let mut second: Value = serde_json::from_str(&body).unwrap();
        second["sequence"] = json!(2);
        second["previousExportDigest"] = json!(first_digest);
        second["nonce"] = json!(URL_SAFE_NO_PAD.encode([10_u8; 16]));
        let second_body = resign(second);
        let second_receipt = verify_trusted(&second_body, &registry, &replay);
        accept_verified_receipt_at(&second_receipt, &replay, "{}", now()).unwrap();

        let mut equal_changed: Value = serde_json::from_str(&second_body).unwrap();
        equal_changed["exportId"] = json!("changed");
        assert!(verify_trusted_result(&resign(equal_changed), &registry, &replay).is_err());

        let mut lower: Value = serde_json::from_str(&body).unwrap();
        lower["exportId"] = json!("lower-changed");
        assert!(verify_trusted_result(&resign(lower), &registry, &replay).is_err());
        fs::remove_file(registry).unwrap();
        fs::remove_file(replay).unwrap();
    }

    #[test]
    fn unsupported_receipt_schema_is_rejected() {
        let (body, registry, replay) = fixture("service-isolated");
        let first = verify_trusted(&body, &registry, &replay);
        accept_verified_receipt_at(&first, &replay, "{}", now()).unwrap();
        let connection = Connection::open(&replay).unwrap();
        connection
            .execute(
                "UPDATE receipt_metadata SET value='999' WHERE key='schema_version'",
                [],
            )
            .unwrap();

        let error = verify_envelope_at(&body, &registry, &replay, now()).unwrap_err();
        assert!(error.contains("DB 버전"));
        drop(connection);
        fs::remove_file(registry).unwrap();
        fs::remove_file(replay).unwrap();
    }

    #[test]
    fn non_sqlite_legacy_body_is_never_treated_as_receipt_db() {
        let (body, registry, replay) = fixture("service-isolated");
        fs::write(
            &replay,
            r#"{"schemaVersion":"aibrain-agent-os-replay-state/v1","streams":[]}"#,
        )
        .unwrap();

        let error = verify_trusted_result(&body, &registry, &replay).unwrap_err();
        assert!(error.contains("receipt DB") || error.contains("database"));
        fs::remove_file(registry).unwrap();
        fs::remove_file(replay).unwrap();
    }

    #[test]
    fn receipt_and_cursor_commit_atomically_and_cas_rejects_a_racing_projection() {
        let (body, registry, receipt_db) = fixture("service-isolated");
        let first = verify_trusted(&body, &registry, &receipt_db);

        let mut rival_envelope: Value = serde_json::from_str(&body).unwrap();
        rival_envelope["exportId"] = json!("export-rival");
        rival_envelope["nonce"] = json!(URL_SAFE_NO_PAD.encode([11_u8; 16]));
        let rival_body = resign(rival_envelope);
        let rival = verify_trusted(&rival_body, &registry, &receipt_db);

        accept_verified_receipt_at(&first, &receipt_db, r#"{"projection":"first"}"#, now())
            .unwrap();
        let error =
            accept_verified_receipt_at(&rival, &receipt_db, r#"{"projection":"rival"}"#, now())
                .unwrap_err();
        assert!(error.contains("경쟁") || error.contains("CAS") || error.contains("변경"));

        let cached = load_latest_cached_receipt_at(&receipt_db).unwrap().unwrap();
        assert_eq!(cached.projection_json, r#"{"projection":"first"}"#);
        assert_eq!(cached.envelope_body, body);

        fs::remove_file(registry).unwrap();
        fs::remove_file(receipt_db).unwrap();
    }

    #[test]
    fn acceptance_rolls_back_receipt_nonce_and_cursor_on_each_late_write_failure() {
        for table in ["accepted_receipts", "replay_nonces", "replay_streams"] {
            let (body, registry, receipt_db) = fixture("service-isolated");
            let receipt = verify_trusted(&body, &registry, &receipt_db);
            let connection = Connection::open(&receipt_db).unwrap();
            ensure_receipt_schema(&connection).unwrap();
            connection
                .execute_batch(&format!(
                    "CREATE TRIGGER fail_write BEFORE INSERT ON {table} BEGIN SELECT RAISE(ABORT, 'failpoint'); END;"
                ))
                .unwrap();
            drop(connection);

            let error = accept_verified_receipt_at(
                &receipt,
                &receipt_db,
                r#"{"projection":"must-rollback"}"#,
                now(),
            )
            .unwrap_err();
            assert!(error.contains("failpoint"), "{table}: {error}");

            let connection = Connection::open(&receipt_db).unwrap();
            for table in ["accepted_receipts", "replay_nonces", "replay_streams"] {
                let count: i64 = connection
                    .query_row(&format!("SELECT COUNT(*) FROM {table}"), [], |row| {
                        row.get(0)
                    })
                    .unwrap();
                assert_eq!(count, 0, "{table} must roll back as one unit");
            }
            drop(connection);
            fs::remove_file(registry).unwrap();
            fs::remove_file(receipt_db).unwrap();
        }
    }

    #[test]
    fn invalid_or_oversized_projection_never_creates_or_advances_a_cursor() {
        let (body, registry, receipt_db) = fixture("service-isolated");
        let receipt = verify_trusted(&body, &registry, &receipt_db);
        assert!(accept_verified_receipt_at(&receipt, &receipt_db, "{", now()).is_err());
        assert!(!receipt_db.exists());

        let oversized = format!(
            r#"{{"value":"{}"}}"#,
            "x".repeat(super::MAX_PROJECTION_BYTES)
        );
        assert!(accept_verified_receipt_at(&receipt, &receipt_db, &oversized, now()).is_err());
        assert!(!receipt_db.exists());
        fs::remove_file(registry).unwrap();
    }

    #[test]
    fn idempotent_replay_preserves_original_envelope_projection_and_acceptance() {
        let (body, registry, receipt_db) = fixture("service-isolated");
        let first = verify_trusted(&body, &registry, &receipt_db);
        accept_verified_receipt_at(&first, &receipt_db, r#"{"projection":"original"}"#, now())
            .unwrap();

        let whitespace_body = format!("  {body}\r\n");
        let same = verify_trusted(&whitespace_body, &registry, &receipt_db);
        assert!(same.idempotent_replay);
        accept_verified_receipt_at(
            &same,
            &receipt_db,
            r#"{"projection":"replacement"}"#,
            now() + chrono::Duration::seconds(30),
        )
        .unwrap();

        let cached = load_latest_cached_receipt_at(&receipt_db).unwrap().unwrap();
        assert_eq!(cached.envelope_body, body);
        assert_eq!(cached.projection_json, r#"{"projection":"original"}"#);
        let connection = Connection::open(&receipt_db).unwrap();
        let receipts: i64 = connection
            .query_row("SELECT COUNT(*) FROM accepted_receipts", [], |row| {
                row.get(0)
            })
            .unwrap();
        assert_eq!(receipts, 1);
        drop(connection);
        fs::remove_file(registry).unwrap();
        fs::remove_file(receipt_db).unwrap();
    }

    #[test]
    fn cached_receipt_rejects_one_byte_envelope_or_projection_tampering() {
        for column in ["envelope_body", "projection_json"] {
            let (body, registry, receipt_db) = fixture("service-isolated");
            let receipt = verify_trusted(&body, &registry, &receipt_db);
            accept_verified_receipt_at(
                &receipt,
                &receipt_db,
                r#"{"projection":"original"}"#,
                now(),
            )
            .unwrap();
            let connection = Connection::open(&receipt_db).unwrap();
            if column == "envelope_body" {
                let mut value: Vec<u8> = connection
                    .query_row("SELECT envelope_body FROM accepted_receipts", [], |row| {
                        row.get(0)
                    })
                    .unwrap();
                value.push(b' ');
                connection
                    .execute("UPDATE accepted_receipts SET envelope_body=?1", [value])
                    .unwrap();
            } else {
                let mut value: String = connection
                    .query_row("SELECT projection_json FROM accepted_receipts", [], |row| {
                        row.get(0)
                    })
                    .unwrap();
                value.push(' ');
                connection
                    .execute("UPDATE accepted_receipts SET projection_json=?1", [value])
                    .unwrap();
            }
            drop(connection);

            let error = load_latest_cached_receipt_at(&receipt_db).unwrap_err();
            assert!(error.contains("exact-byte"), "{column}: {error}");
            fs::remove_file(registry).unwrap();
            fs::remove_file(receipt_db).unwrap();
        }
    }

    #[test]
    fn envelope_registry_payload_depth_string_and_ttl_limits_are_enforced() {
        let (body, registry, receipt_db) = fixture("service-isolated");
        let oversized_envelope = format!("{body}{}", " ".repeat(super::MAX_ENVELOPE_BYTES));
        assert!(verify_envelope_at(&oversized_envelope, &registry, &receipt_db, now()).is_err());

        let original_registry = fs::read(&registry).unwrap();
        fs::write(&registry, vec![b' '; super::MAX_REGISTRY_BYTES + 1]).unwrap();
        let error = verify_envelope_at(&body, &registry, &receipt_db, now()).unwrap_err();
        assert!(error.contains("bytes"));
        fs::write(&registry, original_registry).unwrap();

        let mut long_ttl: Value = serde_json::from_str(&body).unwrap();
        long_ttl["expiresAt"] = json!("2026-08-29T00:14:00.001Z");
        let error =
            verify_envelope_at(&resign(long_ttl), &registry, &receipt_db, now()).unwrap_err();
        assert!(error.contains("TTL"));

        let depth_33 = format!("{}0{}", "[".repeat(33), "]".repeat(33));
        assert!(reject_duplicate_json_keys(&depth_33, "depth").is_err());

        let mut long_string_payload: Value = serde_json::from_str(&body).unwrap();
        let payload = serde_json::to_vec(&json!({"value":"한".repeat(6000)})).unwrap();
        long_string_payload["payloadSha256"] = json!(format!("{:x}", Sha256::digest(&payload)));
        long_string_payload["payloadBase64"] = json!(STANDARD.encode(&payload));
        let error = verify_envelope_at(&resign(long_string_payload), &registry, &receipt_db, now())
            .unwrap_err();
        assert!(error.contains("문자열"));
        fs::remove_file(registry).unwrap();
    }

    #[test]
    fn actual_node_exporter_golden_sequence_and_digest_match_rust_verifier() {
        let contracts = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../contracts");
        let first_body =
            fs::read_to_string(contracts.join("agent-os-node-seq1.golden.json")).unwrap();
        let second_body =
            fs::read_to_string(contracts.join("agent-os-node-seq2.golden.json")).unwrap();
        let registry = contracts.join("agent-os-development-registry.golden.json");
        assert_eq!(
            format!("{:x}", Sha256::digest(first_body.as_bytes())),
            "96964aa9cb360795f171b0cff6e5c7f6358a629a2cd5460a802dcba329836e73"
        );
        assert_eq!(
            format!("{:x}", Sha256::digest(second_body.as_bytes())),
            "2c52ee48a2cf12f6c495d85748d34f592500482fb355ae258e07c9236524693f"
        );
        let receipt_db = temp("node-golden-receipts");
        let golden_now = Utc.with_ymd_and_hms(2026, 8, 28, 16, 22, 0).unwrap();
        let first = verify_envelope_at(&first_body, &registry, &receipt_db, golden_now).unwrap();
        assert_eq!(first.sequence, 1);
        assert_eq!(first.trust_status, "signed-untrusted");
        assert_eq!(
            first.export_digest,
            "5f45507a450c6cc84af8dfaca38a39caaddd849fdd36993bf6f7f46d291fbfe1"
        );
        accept_verified_receipt_at(&first, &receipt_db, "{}", golden_now).unwrap();

        let second = verify_envelope_at(&second_body, &registry, &receipt_db, golden_now).unwrap();
        assert_eq!(second.sequence, 2);
        assert!(!second.idempotent_replay);
        accept_verified_receipt_at(&second, &receipt_db, "{}", golden_now).unwrap();
        let connection = Connection::open(&receipt_db).unwrap();
        let cursor: i64 = connection
            .query_row("SELECT last_sequence FROM replay_streams", [], |row| {
                row.get(0)
            })
            .unwrap();
        assert_eq!(cursor, 2);
        drop(connection);
        fs::remove_file(receipt_db).unwrap();
    }

    #[test]
    fn untrusted_stream_flood_is_capped_without_consuming_trusted_capacity() {
        let (body, registry, receipt_db) = fixture("service-isolated");
        for index in 0..super::MAX_UNTRUSTED_STREAMS {
            let mut receipt = verify_envelope_at(&body, &registry, &receipt_db, now()).unwrap();
            receipt.next_stream.instance_id = format!("untrusted-{index}");
            receipt.next_stream.key_fingerprint = format!("{index:064x}");
            receipt.expected_stream = None;
            receipt.nonce = URL_SAFE_NO_PAD.encode((index as u128).to_be_bytes());
            accept_verified_receipt_at(&receipt, &receipt_db, "{}", now()).unwrap();
        }
        let mut overflow = verify_envelope_at(&body, &registry, &receipt_db, now()).unwrap();
        overflow.next_stream.instance_id = "untrusted-overflow".into();
        overflow.next_stream.key_fingerprint = "f".repeat(64);
        overflow.expected_stream = None;
        let error = accept_verified_receipt_at(&overflow, &receipt_db, "{}", now()).unwrap_err();
        assert!(error.contains("32"));

        let fingerprint = registry_fingerprint(&registry);
        let trusted =
            verify_envelope_with_pin_at(&body, &registry, &receipt_db, now(), Some(&fingerprint))
                .unwrap();
        accept_verified_receipt_at(&trusted, &receipt_db, "{}", now()).unwrap();
        let connection = Connection::open(&receipt_db).unwrap();
        let trusted_count: i64 = connection
            .query_row(
                "SELECT COUNT(*) FROM replay_streams WHERE trust_domain='trusted'",
                [],
                |row| row.get(0),
            )
            .unwrap();
        assert_eq!(trusted_count, 1);
        drop(connection);
        fs::remove_file(registry).unwrap();
        fs::remove_file(receipt_db).unwrap();
    }

    #[test]
    fn nonce_history_saturates_fail_closed_and_requires_epoch_rotation() {
        let (body, registry, receipt_db) = fixture("service-isolated");
        let first = verify_trusted(&body, &registry, &receipt_db);
        accept_verified_receipt_at(&first, &receipt_db, "{}", now()).unwrap();
        let mut connection = Connection::open(&receipt_db).unwrap();
        let transaction = connection.transaction().unwrap();
        for index in 1..super::MAX_NONCES_PER_STREAM {
            transaction
                .execute(
                    "INSERT INTO replay_nonces(instance_id,epoch,key_fingerprint,trust_domain,nonce,sequence)
                     VALUES(?1,?2,?3,?4,?5,?6)",
                    rusqlite::params![
                        &first.next_stream.instance_id,
                        first.next_stream.epoch as i64,
                        &first.next_stream.key_fingerprint,
                        &first.next_stream.trust_domain,
                        format!("retained-{index}"),
                        1_i64
                    ],
                )
                .unwrap();
        }
        transaction.commit().unwrap();
        drop(connection);

        let mut next = verify_trusted(&body, &registry, &receipt_db);
        next.idempotent_replay = false;
        next.sequence = 2;
        next.nonce = URL_SAFE_NO_PAD.encode([12_u8; 16]);
        next.next_stream.last_sequence = 2;
        next.next_stream.last_export_digest = "b".repeat(64);
        let error = accept_verified_receipt_at(&next, &receipt_db, "{}", now()).unwrap_err();
        assert!(error.contains("새 epoch"));
        let connection = Connection::open(&receipt_db).unwrap();
        let cursor: i64 = connection
            .query_row("SELECT last_sequence FROM replay_streams", [], |row| {
                row.get(0)
            })
            .unwrap();
        assert_eq!(cursor, 1);
        drop(connection);
        fs::remove_file(registry).unwrap();
        fs::remove_file(receipt_db).unwrap();
    }
}
