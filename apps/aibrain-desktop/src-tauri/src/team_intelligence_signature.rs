use base64::{
    engine::general_purpose::{STANDARD, URL_SAFE_NO_PAD},
    Engine,
};
use chrono::{DateTime, Utc};
use ed25519_dalek::{pkcs8::DecodePublicKey, Signature, Verifier, VerifyingKey};
use serde::{
    de::{DeserializeSeed, Error as DeError, MapAccess, SeqAccess, Visitor},
    Deserialize, Serialize,
};
use sha2::{Digest, Sha256};
use std::{
    fs,
    fs::OpenOptions,
    io::Write,
    path::{Path, PathBuf},
    sync::atomic::{AtomicU64, Ordering},
    time::{SystemTime, UNIX_EPOCH},
};

const ENVELOPE_VERSION: &str = "agent-os-signed-export/v1";
const REGISTRY_VERSION: &str = "aibrain-trusted-agent-os-keys/v1";
const REPLAY_VERSION: &str = "aibrain-agent-os-replay-state/v1";
const ALGORITHM: &str = "Ed25519";
const AUDIENCE: &str = "aibrain:team-intelligence:v1";
const MODE: &str = "full";
const DOMAIN: &[u8] = b"AGENT_OS_AIBRAIN_EXPORT\0";
static TEMP_NONCE: AtomicU64 = AtomicU64::new(0);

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

#[derive(Debug, Default, Deserialize, Serialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct ReplayState {
    schema_version: String,
    streams: Vec<ReplayStream>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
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
    expected_replay_digest: Option<String>,
    next_replay_body: Option<String>,
}

struct NoDuplicateSeed;

struct NoDuplicateVisitor;

impl<'de> DeserializeSeed<'de> for NoDuplicateSeed {
    type Value = ();

    fn deserialize<D>(self, deserializer: D) -> Result<Self::Value, D::Error>
    where
        D: serde::Deserializer<'de>,
    {
        deserializer.deserialize_any(NoDuplicateVisitor)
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
            map.next_value_seed(NoDuplicateSeed)?;
        }
        Ok(())
    }

    fn visit_seq<A>(self, mut sequence: A) -> Result<Self::Value, A::Error>
    where
        A: SeqAccess<'de>,
    {
        while sequence.next_element_seed(NoDuplicateSeed)?.is_some() {}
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
    fn visit_str<E>(self, _value: &str) -> Result<Self::Value, E> {
        Ok(())
    }
    fn visit_string<E>(self, _value: String) -> Result<Self::Value, E> {
        Ok(())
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
    NoDuplicateSeed
        .deserialize(&mut deserializer)
        .map_err(|error| format!("{context} JSON 중복/형식 오류: {error}"))?;
    deserializer
        .end()
        .map_err(|error| format!("{context} JSON 뒤에 허용되지 않은 데이터가 있습니다: {error}"))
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

fn read_replay(path: &Path) -> Result<(ReplayState, Option<String>), String> {
    if !path.exists() {
        return Ok((
            ReplayState {
                schema_version: REPLAY_VERSION.into(),
                streams: Vec::new(),
            },
            None,
        ));
    }
    let body = fs::read_to_string(path)
        .map_err(|error| format!("Agent OS 재전송 상태를 읽지 못했습니다: {error}"))?;
    reject_duplicate_json_keys(&body, "Agent OS 재전송 상태")?;
    let state: ReplayState = serde_json::from_str(&body)
        .map_err(|error| format!("Agent OS 재전송 상태가 손상되었습니다: {error}"))?;
    if state.schema_version != REPLAY_VERSION {
        return Err(format!(
            "지원하지 않는 재전송 상태 스키마입니다: {}",
            state.schema_version
        ));
    }
    let mut stream_ids = std::collections::HashSet::new();
    for stream in &state.streams {
        if stream.instance_id.trim().is_empty()
            || stream.epoch == 0
            || stream.last_sequence == 0
            || !matches!(
                stream.trust_domain.as_str(),
                "trusted" | "observed-untrusted"
            )
            || !stream_ids.insert((
                stream.instance_id.as_str(),
                stream.epoch,
                stream.key_fingerprint.as_str(),
                stream.trust_domain.as_str(),
            ))
        {
            return Err("재전송 상태에 비어 있거나 중복된 stream이 있습니다".into());
        }
        strict_lower_sha256(&stream.key_fingerprint, "keyFingerprint")?;
        strict_lower_sha256(&stream.last_export_digest, "lastExportDigest")?;
        if stream.seen_nonces.is_empty() {
            return Err("재전송 stream의 nonce 이력이 비었습니다".into());
        }
        let mut stream_nonces = std::collections::HashSet::new();
        for nonce in &stream.seen_nonces {
            let decoded = URL_SAFE_NO_PAD
                .decode(nonce.as_bytes())
                .map_err(|error| format!("재전송 상태 nonce가 잘못되었습니다: {error}"))?;
            if decoded.len() < 16 || !stream_nonces.insert(nonce.as_str()) {
                return Err("재전송 상태의 nonce가 짧거나 중복되었습니다".into());
            }
        }
    }
    let digest = format!("{:x}", Sha256::digest(body.as_bytes()));
    Ok((state, Some(digest)))
}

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

pub fn verify_envelope_with_pin_at(
    body: &str,
    registry_path: &Path,
    replay_path: &Path,
    now: DateTime<Utc>,
    out_of_band_service_fingerprint: Option<&str>,
) -> Result<VerificationReceipt, String> {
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
        || envelope.export_id.trim().is_empty()
        || envelope.instance_id.trim().is_empty()
        || envelope.policy_version.trim().is_empty()
        || envelope.issuer_principal_id.trim().is_empty()
    {
        return Err("서명 봉투 식별자·sequence·epoch·정책 필드가 유효하지 않습니다".into());
    }
    strict_lower_sha256(&envelope.payload_sha256, "payloadSha256")?;
    if let Some(previous) = envelope.previous_export_digest.as_deref() {
        strict_lower_sha256(previous, "previousExportDigest")?;
    }
    let issued_at = parse_time(&envelope.issued_at, "issuedAt")?;
    let not_before = parse_time(&envelope.not_before, "notBefore")?;
    let expires_at = parse_time(&envelope.expires_at, "expiresAt")?;
    if issued_at < not_before
        || issued_at >= expires_at
        || now < not_before
        || now >= expires_at
        || issued_at > now
    {
        return Err("Agent OS export 시간 창이 현재 시각에 유효하지 않습니다".into());
    }
    let nonce = URL_SAFE_NO_PAD
        .decode(envelope.nonce.as_bytes())
        .map_err(|error| format!("nonce는 base64url(no padding)이어야 합니다: {error}"))?;
    if nonce.len() < 16 {
        return Err("nonce는 최소 128비트여야 합니다".into());
    }

    let registry_body = fs::read_to_string(registry_path)
        .map_err(|error| format!("Agent OS 공개키 핀 레지스트리를 읽지 못했습니다: {error}"))?;
    reject_duplicate_json_keys(&registry_body, "Agent OS 공개키 핀 레지스트리")?;
    let registry: KeyRegistry = serde_json::from_str(&registry_body)
        .map_err(|error| format!("Agent OS 공개키 핀 레지스트리가 잘못되었습니다: {error}"))?;
    if registry.schema_version != REGISTRY_VERSION {
        return Err(format!(
            "지원하지 않는 키 레지스트리입니다: {}",
            registry.schema_version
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
    let fingerprint = format!("{:x}", Sha256::digest(&public_der));
    if fingerprint != key.fingerprint_sha256 {
        return Err("공개키 fingerprint가 핀 레지스트리와 일치하지 않습니다".into());
    }
    let verifying_key = VerifyingKey::from_public_key_der(&public_der)
        .map_err(|error| format!("Ed25519 공개키 DER를 읽지 못했습니다: {error}"))?;
    let signature_bytes = STANDARD
        .decode(envelope.signature_base64.as_bytes())
        .map_err(|error| format!("서명 base64가 잘못되었습니다: {error}"))?;
    let signature = Signature::from_slice(&signature_bytes)
        .map_err(|error| format!("Ed25519 서명 길이가 잘못되었습니다: {error}"))?;
    let signed_message = signing_input(&envelope)?;
    verifying_key
        .verify(&signed_message, &signature)
        .map_err(|_| "Agent OS export 서명이 유효하지 않습니다".to_string())?;

    let payload = STANDARD
        .decode(envelope.payload_base64.as_bytes())
        .map_err(|error| format!("payloadBase64가 잘못되었습니다: {error}"))?;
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

    let (mut replay, expected_replay_digest) = read_replay(replay_path)?;
    let stream_index = replay.streams.iter().position(|stream| {
        stream.instance_id == envelope.instance_id
            && stream.epoch == envelope.epoch
            && stream.key_fingerprint == fingerprint
            && stream.trust_domain == trust_domain
    });
    let mut idempotent_replay = false;
    match stream_index {
        None => {
            if envelope.sequence != 1 || envelope.previous_export_digest.is_some() {
                return Err(
                    "새 Agent OS epoch는 sequence 1과 빈 previousExportDigest로 시작해야 합니다"
                        .into(),
                );
            }
            replay.streams.push(ReplayStream {
                instance_id: envelope.instance_id.clone(),
                epoch: envelope.epoch,
                key_fingerprint: fingerprint.clone(),
                trust_domain: trust_domain.into(),
                last_sequence: envelope.sequence,
                last_export_digest: export_digest.clone(),
                seen_nonces: vec![envelope.nonce.clone()],
            });
        }
        Some(index) => {
            let stream = &mut replay.streams[index];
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
                stream.last_sequence = envelope.sequence;
                stream.last_export_digest = export_digest;
                stream.seen_nonces.push(envelope.nonce.clone());
            }
        }
    }
    let next_replay_body = if idempotent_replay {
        None
    } else {
        Some(
            serde_json::to_string_pretty(&replay)
                .map_err(|error| format!("재전송 상태를 직렬화하지 못했습니다: {error}"))?,
        )
    };
    Ok(VerificationReceipt {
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
        expected_replay_digest,
        next_replay_body,
    })
}

fn temporary_path(path: &Path) -> PathBuf {
    let timestamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_nanos();
    let nonce = TEMP_NONCE.fetch_add(1, Ordering::Relaxed);
    path.with_extension(format!(
        "replay-{}-{timestamp}-{nonce}.tmp",
        std::process::id()
    ))
}

#[cfg(windows)]
fn replace_file(source: &Path, destination: &Path) -> std::io::Result<()> {
    use std::{iter, os::windows::ffi::OsStrExt};
    #[link(name = "Kernel32")]
    unsafe extern "system" {
        fn MoveFileExW(existing: *const u16, new: *const u16, flags: u32) -> i32;
    }
    let source: Vec<u16> = source
        .as_os_str()
        .encode_wide()
        .chain(iter::once(0))
        .collect();
    let destination: Vec<u16> = destination
        .as_os_str()
        .encode_wide()
        .chain(iter::once(0))
        .collect();
    let result = unsafe { MoveFileExW(source.as_ptr(), destination.as_ptr(), 0x1 | 0x8) };
    if result == 0 {
        Err(std::io::Error::last_os_error())
    } else {
        Ok(())
    }
}

#[cfg(not(windows))]
fn replace_file(source: &Path, destination: &Path) -> std::io::Result<()> {
    fs::rename(source, destination)
}

pub fn commit_replay_state_at(
    receipt: &VerificationReceipt,
    replay_path: &Path,
) -> Result<(), String> {
    let Some(body) = receipt.next_replay_body.as_deref() else {
        return Ok(());
    };
    let current_digest = if replay_path.exists() {
        let current = fs::read(replay_path)
            .map_err(|error| format!("재전송 상태를 다시 읽지 못했습니다: {error}"))?;
        Some(format!("{:x}", Sha256::digest(&current)))
    } else {
        None
    };
    if current_digest != receipt.expected_replay_digest {
        return Err("재전송 상태가 검증 이후 변경되어 승격을 중단했습니다".into());
    }
    if let Some(parent) = replay_path.parent() {
        fs::create_dir_all(parent)
            .map_err(|error| format!("재전송 상태 폴더를 만들지 못했습니다: {error}"))?;
    }
    let temporary = temporary_path(replay_path);
    let mut file = OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(&temporary)
        .map_err(|error| format!("재전송 임시 상태를 만들지 못했습니다: {error}"))?;
    if let Err(error) = file
        .write_all(body.as_bytes())
        .and_then(|_| file.sync_all())
    {
        let _ = fs::remove_file(&temporary);
        return Err(format!("재전송 임시 상태를 확정하지 못했습니다: {error}"));
    }
    drop(file);
    replace_file(&temporary, replay_path).map_err(|error| {
        let _ = fs::remove_file(&temporary);
        format!("재전송 상태를 원자적으로 교체하지 못했습니다: {error}")
    })
}

#[cfg(test)]
pub(crate) mod tests {
    use super::{commit_replay_state_at, verify_envelope_at, verify_envelope_with_pin_at};
    use base64::{
        engine::general_purpose::{STANDARD, URL_SAFE_NO_PAD},
        Engine,
    };
    use chrono::{TimeZone, Utc};
    use ed25519_dalek::{pkcs8::EncodePublicKey, Signer, SigningKey};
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

    fn resign(mut envelope: Value) -> String {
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
        commit_replay_state_at(&receipt, &replay).unwrap();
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
        commit_replay_state_at(&observed, &replay).unwrap();

        let fingerprint = registry_fingerprint(&registry);
        let trusted =
            verify_envelope_with_pin_at(&body, &registry, &replay, now(), Some(&fingerprint))
                .unwrap();
        assert!(!trusted.idempotent_replay);
        commit_replay_state_at(&trusted, &replay).unwrap();

        let state: Value = serde_json::from_slice(&fs::read(&replay).unwrap()).unwrap();
        let domains: Vec<&str> = state["streams"]
            .as_array()
            .unwrap()
            .iter()
            .map(|stream| stream["trustDomain"].as_str().unwrap())
            .collect();
        assert_eq!(domains.len(), 2);
        assert!(domains.contains(&"observed-untrusted"));
        assert!(domains.contains(&"trusted"));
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
        commit_replay_state_at(&first, &replay).unwrap();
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
        commit_replay_state_at(&second_receipt, &replay).unwrap();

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
    fn corrupt_duplicate_replay_stream_is_rejected() {
        let (body, registry, replay) = fixture("service-isolated");
        let first = verify_trusted(&body, &registry, &replay);
        commit_replay_state_at(&first, &replay).unwrap();
        let mut state: Value = serde_json::from_slice(&fs::read(&replay).unwrap()).unwrap();
        let duplicate = state["streams"][0].clone();
        state["streams"].as_array_mut().unwrap().push(duplicate);
        fs::write(&replay, serde_json::to_vec(&state).unwrap()).unwrap();

        let error = verify_envelope_at(&body, &registry, &replay, now()).unwrap_err();
        assert!(error.contains("중복"));
        fs::remove_file(registry).unwrap();
        fs::remove_file(replay).unwrap();
    }

    #[test]
    fn replay_commit_uses_compare_and_swap() {
        let (body, registry, replay) = fixture("service-isolated");
        let receipt = verify_trusted(&body, &registry, &replay);
        fs::write(
            &replay,
            r#"{"schemaVersion":"aibrain-agent-os-replay-state/v1","streams":[]}"#,
        )
        .unwrap();

        let error = commit_replay_state_at(&receipt, &replay).unwrap_err();
        assert!(error.contains("변경"));
        fs::remove_file(registry).unwrap();
        fs::remove_file(replay).unwrap();
    }
}
