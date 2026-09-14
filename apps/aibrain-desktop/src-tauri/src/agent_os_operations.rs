use crate::{scanner, store::Store, team_archives, team_rooms::TEAM_IDS};
use chrono::{DateTime, Duration, SecondsFormat, Utc};
use reqwest::{blocking::Client, redirect::Policy, Url};
use serde::{
    de::{self, MapAccess, SeqAccess, Visitor},
    ser::SerializeMap,
    Deserialize, Deserializer, Serialize, Serializer,
};
use serde_json::{Map, Number, Value};
use sha2::{Digest, Sha256};
use std::{
    cmp::Ordering,
    collections::{BTreeMap, BTreeSet, HashMap, HashSet},
    env, fmt, fs,
    io::Read,
    path::{Path, PathBuf},
    time::Duration as StdDuration,
};

const OPERATIONS_CACHE_KEY: &str = "agent-os-operations/v1";
const OPERATIONS_SCHEMA: &str = "agent-os-operations/v1";
const ROUTE_SCHEMA: &str = "agent-os-route/v1";
const PACKET_SCHEMA: &str = "agent-os-work-packet/v1";
const MAX_BODY_BYTES: usize = 8 * 1024 * 1024;
const JS_SAFE_INTEGER: u64 = 9_007_199_254_740_991;
const STALE_AFTER_SECONDS: i64 = 90;
const MAX_FUTURE_SECONDS: i64 = 300;
const WORK_STATUSES: [&str; 10] = [
    "OPEN",
    "ROUTED",
    "IN_PROGRESS",
    "FAILED",
    "CANCELLED",
    "EVIDENCE_SEALED",
    "REVIEW_ACCEPTED",
    "COMPLETED",
    "PROMOTION_PROPOSED",
    "KNOWLEDGE_PROMOTED",
];
const EVENT_TYPES: [&str; 14] = [
    "WorkItemOpened",
    "WorkRouted",
    "WorkStarted",
    "WorkFailed",
    "WorkRetried",
    "WorkCancelled",
    "EvidenceSealed",
    "ReviewAccepted",
    "ReviewRejected",
    "WorkCompleted",
    "PromotionProposed",
    "RepresentativeApproved",
    "WorkExecutionApproved",
    "KnowledgePromoted",
];

fn required_nullable<'de, D, T>(deserializer: D) -> Result<Option<T>, D::Error>
where
    D: Deserializer<'de>,
    T: Deserialize<'de>,
{
    Option::<T>::deserialize(deserializer)
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct OperationsProjection {
    pub schema_version: String,
    pub generated_at: String,
    pub included_through_event_sequence: u64,
    pub registry_revision: String,
    pub teams: Vec<OperationsTeam>,
    pub work_items: Vec<OperationsWorkItem>,
    pub review_queue: Vec<OperationsReviewQueueItem>,
    pub provider_data: ProviderData,
    pub providers: Vec<ProviderAssignmentSnapshot>,
    pub archive_items: Vec<OperationsArchiveItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct OperationsTeam {
    pub id: String,
    pub name: String,
    pub purpose: String,
    pub capability_ids: Vec<String>,
    pub counts: OperationsTeamCounts,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct OperationsTeamCounts {
    pub active: u64,
    pub blocked: u64,
    pub review: u64,
    pub review_accepted: u64,
    pub promotion_pending: u64,
    pub completed: u64,
    pub cancelled: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct OperationsWorkItem {
    pub work_id: String,
    #[serde(deserialize_with = "required_nullable")]
    pub project_id: Option<String>,
    pub title: String,
    pub status: String,
    pub risk_level: String,
    pub scope: String,
    #[serde(deserialize_with = "required_nullable")]
    pub team_id: Option<String>,
    pub required_team_ids: Vec<String>,
    pub event_count: u64,
    #[serde(deserialize_with = "required_nullable")]
    pub packet_digest: Option<String>,
    #[serde(deserialize_with = "required_nullable")]
    pub packet: Option<WorkPacket>,
    #[serde(deserialize_with = "required_nullable")]
    pub producer_principal_id: Option<String>,
    #[serde(deserialize_with = "required_nullable")]
    pub started_at: Option<String>,
    pub updated_at: String,
    #[serde(deserialize_with = "required_nullable")]
    pub route: Option<OperationsRoute>,
    #[serde(deserialize_with = "required_nullable")]
    pub evidence: Option<OperationsEvidence>,
    #[serde(deserialize_with = "required_nullable")]
    pub review: Option<OperationsReview>,
    #[serde(deserialize_with = "required_nullable")]
    pub rejection: Option<OperationsReviewRejection>,
    #[serde(deserialize_with = "required_nullable")]
    pub failure: Option<OperationsFailure>,
    #[serde(deserialize_with = "required_nullable")]
    pub cancellation: Option<OperationsCancellation>,
    #[serde(deserialize_with = "required_nullable")]
    pub promotion: Option<OperationsPromotion>,
    #[serde(deserialize_with = "required_nullable")]
    pub approval: Option<PromotionApproval>,
    #[serde(deserialize_with = "required_nullable")]
    pub execution_approval: Option<ExecutionApproval>,
    #[serde(deserialize_with = "required_nullable")]
    pub completed_at: Option<String>,
    pub history: Vec<OperationsHistoryEvent>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct WorkPacket {
    pub schema_version: String,
    pub work_id: String,
    pub project_id: String,
    pub title: String,
    pub objective: String,
    pub team_id: String,
    pub required_capability_ids: Vec<String>,
    pub deliverables: Vec<WorkDeliverable>,
    pub acceptance_criteria: Vec<String>,
    pub provider_policy: String,
    pub risk_level: String,
    pub scope: String,
    pub constraints: WorkConstraints,
    pub archive_targets: Vec<ArchiveTarget>,
    pub packet_digest: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct WorkDeliverable {
    pub id: String,
    pub kind: String,
    pub required: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct WorkConstraints {
    pub network: String,
    pub external_writes: bool,
    pub live_state: bool,
    pub secrets: String,
    pub data_policy: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct OperationsRoute {
    #[serde(deserialize_with = "required_nullable")]
    pub schema_version: Option<String>,
    pub provenance_status: String,
    pub packet_digest: String,
    pub attempt: u64,
    pub registry_revision: String,
    pub inventory_digest: String,
    #[serde(deserialize_with = "required_nullable")]
    pub availability_observed_at: Option<String>,
    pub primary_team_id: String,
    pub team_ids: Vec<String>,
    #[serde(deserialize_with = "required_nullable")]
    pub locality_policy: Option<String>,
    #[serde(deserialize_with = "required_nullable")]
    pub review_policy: Option<String>,
    pub assignments: Vec<OperationsAssignment>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct OperationsAssignment {
    pub team_id: String,
    pub role: String,
    pub role_id: String,
    pub principal_id: String,
    pub delegation_lineage: String,
    pub profile_id: String,
    pub adapter: String,
    pub provider_family: String,
    pub model: String,
    pub locality: String,
    pub capability_ids: Vec<String>,
    pub reasons: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct OperationsEvidence {
    pub bundle_id: String,
    pub revision: u64,
    pub manifest_digest: String,
    pub artifact_count: u64,
    pub artifacts: Vec<OperationsEvidenceArtifact>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct OperationsEvidenceArtifact {
    pub artifact_id: String,
    pub kind: String,
    pub uri: String,
    pub media_type: String,
    pub size: u64,
    pub sha256: String,
    pub captured_at: String,
    pub environment: String,
    sealing: OperationsEvidenceArtifactSealing,
}

#[derive(Debug, Clone, PartialEq, Eq)]
enum OperationsEvidenceArtifactSealing {
    LegacyV1,
    CurrentV2 {
        verification_command: String,
        archive_targets: Vec<ArchiveTarget>,
        source_relative_path: String,
        sealed_relative_path: String,
    },
}

#[derive(Default)]
enum WireField<T> {
    #[default]
    Missing,
    Present(T),
}

impl<'de, T> Deserialize<'de> for WireField<T>
where
    T: Deserialize<'de>,
{
    fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
    where
        D: Deserializer<'de>,
    {
        T::deserialize(deserializer).map(Self::Present)
    }
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct OperationsEvidenceArtifactWire {
    artifact_id: String,
    kind: String,
    uri: String,
    media_type: String,
    size: u64,
    sha256: String,
    captured_at: String,
    environment: String,
    #[serde(default)]
    verification_command: WireField<String>,
    #[serde(default)]
    archive_targets: WireField<Vec<ArchiveTarget>>,
    #[serde(default)]
    source_relative_path: WireField<String>,
    #[serde(default)]
    sealed_relative_path: WireField<String>,
}

impl<'de> Deserialize<'de> for OperationsEvidenceArtifact {
    fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
    where
        D: Deserializer<'de>,
    {
        let wire = OperationsEvidenceArtifactWire::deserialize(deserializer)?;
        let sealing = match (
            wire.verification_command,
            wire.archive_targets,
            wire.source_relative_path,
            wire.sealed_relative_path,
        ) {
            (
                WireField::Present(verification_command),
                WireField::Present(archive_targets),
                WireField::Present(source_relative_path),
                WireField::Present(sealed_relative_path),
            ) => OperationsEvidenceArtifactSealing::CurrentV2 {
                verification_command,
                archive_targets,
                source_relative_path,
                sealed_relative_path,
            },
            (
                WireField::Missing,
                WireField::Missing,
                WireField::Missing,
                WireField::Missing,
            ) => OperationsEvidenceArtifactSealing::LegacyV1,
            _ => {
                return Err(de::Error::custom(
                    "evidence artifact sealing metadata must be either complete current-v2 or absent legacy-v1",
                ))
            }
        };
        Ok(Self {
            artifact_id: wire.artifact_id,
            kind: wire.kind,
            uri: wire.uri,
            media_type: wire.media_type,
            size: wire.size,
            sha256: wire.sha256,
            captured_at: wire.captured_at,
            environment: wire.environment,
            sealing,
        })
    }
}

impl Serialize for OperationsEvidenceArtifact {
    fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: Serializer,
    {
        let field_count = match &self.sealing {
            OperationsEvidenceArtifactSealing::LegacyV1 => 8,
            OperationsEvidenceArtifactSealing::CurrentV2 { .. } => 12,
        };
        let mut map = serializer.serialize_map(Some(field_count))?;
        map.serialize_entry("artifactId", &self.artifact_id)?;
        map.serialize_entry("kind", &self.kind)?;
        map.serialize_entry("uri", &self.uri)?;
        map.serialize_entry("mediaType", &self.media_type)?;
        map.serialize_entry("size", &self.size)?;
        map.serialize_entry("sha256", &self.sha256)?;
        map.serialize_entry("capturedAt", &self.captured_at)?;
        map.serialize_entry("environment", &self.environment)?;
        if let OperationsEvidenceArtifactSealing::CurrentV2 {
            verification_command,
            archive_targets,
            source_relative_path,
            sealed_relative_path,
        } = &self.sealing
        {
            map.serialize_entry("verificationCommand", verification_command)?;
            map.serialize_entry("archiveTargets", archive_targets)?;
            map.serialize_entry("sourceRelativePath", source_relative_path)?;
            map.serialize_entry("sealedRelativePath", sealed_relative_path)?;
        }
        map.end()
    }
}

impl OperationsEvidenceArtifact {
    fn current_sealing(&self) -> Option<(&str, &[ArchiveTarget], &str, &str)> {
        match &self.sealing {
            OperationsEvidenceArtifactSealing::LegacyV1 => None,
            OperationsEvidenceArtifactSealing::CurrentV2 {
                verification_command,
                archive_targets,
                source_relative_path,
                sealed_relative_path,
            } => Some((
                verification_command,
                archive_targets,
                source_relative_path,
                sealed_relative_path,
            )),
        }
    }

    fn archive_targets(&self) -> &[ArchiveTarget] {
        self.current_sealing()
            .map(|(_, archive_targets, _, _)| archive_targets)
            .unwrap_or(&[])
    }

    #[cfg(test)]
    fn current_archive_targets_mut(&mut self) -> Option<&mut Vec<ArchiveTarget>> {
        match &mut self.sealing {
            OperationsEvidenceArtifactSealing::LegacyV1 => None,
            OperationsEvidenceArtifactSealing::CurrentV2 {
                archive_targets, ..
            } => Some(archive_targets),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct OperationsReview {
    pub reviewer_principal_id: String,
    pub bundle_id: String,
    pub revision: u64,
    pub manifest_digest: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub reviewer_provider_family: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub producer_provider_family: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub independent_of_producer: Option<bool>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct OperationsReviewRejection {
    pub reviewer_principal_id: String,
    pub bundle_id: String,
    pub revision: u64,
    pub manifest_digest: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub reviewer_provider_family: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub producer_provider_family: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub independent_of_producer: Option<bool>,
    pub reason: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct OperationsFailure {
    pub code: String,
    pub message: String,
    pub failed_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct OperationsCancellation {
    pub reason: String,
    pub cancelled_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct OperationsPromotion {
    pub proposal: Value,
    pub promotion_digest: String,
    pub bundle_id: String,
    pub revision: u64,
    pub manifest_digest: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct PromotionApproval {
    pub representative_principal_id: String,
    pub promotion_digest: String,
    pub audience: String,
    pub nonce: String,
    pub expires_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ExecutionApproval {
    pub approval_id: String,
    pub packet_digest: String,
    pub action_kinds: Vec<String>,
    pub target_digests: Vec<String>,
    pub audience: String,
    pub nonce: String,
    pub expires_at: String,
    pub representative_principal_id: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct OperationsHistoryEvent {
    pub event_id: String,
    pub sequence: u64,
    pub event_type: String,
    pub occurred_at: String,
    pub actor_principal_id: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct OperationsReviewQueueItem {
    pub work_id: String,
    pub title: String,
    pub team_id: String,
    pub risk_level: String,
    pub evidence: OperationsEvidence,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ProviderData {
    pub kind: String,
    pub live_availability: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ProviderAssignmentSnapshot {
    pub profile_id: String,
    pub provider_family: String,
    pub model: String,
    pub locality: String,
    pub inventory_digest: String,
    #[serde(deserialize_with = "required_nullable")]
    pub availability_observed_at: Option<String>,
    pub assignment_count: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ArchiveTarget {
    pub team_id: String,
    pub node_id: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct OperationsArchiveItem {
    pub id: String,
    pub work_id: String,
    #[serde(deserialize_with = "required_nullable")]
    pub project_id: Option<String>,
    pub bundle_id: String,
    pub revision: u64,
    pub artifact_id: String,
    pub title: String,
    pub kind: String,
    pub media_type: String,
    pub size: u64,
    pub sha256: String,
    pub uri: String,
    pub captured_at: String,
    pub environment: String,
    pub evidence_event_id: String,
    pub manifest_digest: String,
    pub verification_command: String,
    pub archive_target: ArchiveTarget,
}

struct UniqueJson(Value);

impl<'de> Deserialize<'de> for UniqueJson {
    fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
    where
        D: Deserializer<'de>,
    {
        deserializer.deserialize_any(UniqueJsonVisitor)
    }
}

struct UniqueJsonVisitor;

impl<'de> Visitor<'de> for UniqueJsonVisitor {
    type Value = UniqueJson;

    fn expecting(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str("JSON without duplicate object keys")
    }

    fn visit_bool<E>(self, value: bool) -> Result<Self::Value, E> {
        Ok(UniqueJson(Value::Bool(value)))
    }
    fn visit_i64<E>(self, value: i64) -> Result<Self::Value, E> {
        Ok(UniqueJson(Value::Number(Number::from(value))))
    }
    fn visit_u64<E>(self, value: u64) -> Result<Self::Value, E> {
        Ok(UniqueJson(Value::Number(Number::from(value))))
    }
    fn visit_f64<E>(self, value: f64) -> Result<Self::Value, E>
    where
        E: de::Error,
    {
        Number::from_f64(value)
            .map(|number| UniqueJson(Value::Number(number)))
            .ok_or_else(|| E::custom("JSON number must be finite"))
    }
    fn visit_str<E>(self, value: &str) -> Result<Self::Value, E> {
        Ok(UniqueJson(Value::String(value.to_string())))
    }
    fn visit_string<E>(self, value: String) -> Result<Self::Value, E> {
        Ok(UniqueJson(Value::String(value)))
    }
    fn visit_none<E>(self) -> Result<Self::Value, E> {
        Ok(UniqueJson(Value::Null))
    }
    fn visit_unit<E>(self) -> Result<Self::Value, E> {
        Ok(UniqueJson(Value::Null))
    }
    fn visit_some<D>(self, deserializer: D) -> Result<Self::Value, D::Error>
    where
        D: Deserializer<'de>,
    {
        UniqueJson::deserialize(deserializer)
    }
    fn visit_seq<A>(self, mut sequence: A) -> Result<Self::Value, A::Error>
    where
        A: SeqAccess<'de>,
    {
        let mut values = Vec::new();
        while let Some(value) = sequence.next_element::<UniqueJson>()? {
            values.push(value.0);
        }
        Ok(UniqueJson(Value::Array(values)))
    }
    fn visit_map<A>(self, mut object: A) -> Result<Self::Value, A::Error>
    where
        A: MapAccess<'de>,
    {
        let mut values = Map::new();
        while let Some(key) = object.next_key::<String>()? {
            if values.contains_key(&key) {
                return Err(de::Error::custom(format!("duplicate JSON key: {key}")));
            }
            values.insert(key, object.next_value::<UniqueJson>()?.0);
        }
        Ok(UniqueJson(Value::Object(values)))
    }
}

fn parse_projection(bytes: &[u8]) -> Result<OperationsProjection, String> {
    if bytes.is_empty() || bytes.len() > MAX_BODY_BYTES {
        return Err("Agent OS operations payload size is invalid".into());
    }
    let mut deserializer = serde_json::Deserializer::from_slice(bytes);
    let value = UniqueJson::deserialize(&mut deserializer).map_err(|error| error.to_string())?;
    deserializer.end().map_err(|error| error.to_string())?;
    serde_json::from_value(value.0).map_err(|error| error.to_string())
}

/// 길이는 생산자(Agent OS Node CLI `requiredText`)와 같은 단위로 센다 —
/// JavaScript `String.prototype.length` = UTF-16 코드 유닛.
/// 바이트로 세면 한글 제목(1자 = 3바이트)이 생산자를 통과하고 소비자에서만 거부된다.
fn bounded_text(value: &str, label: &str, maximum: usize) -> Result<(), String> {
    if value.trim().is_empty() || value.encode_utf16().count() > maximum || value.contains('\0') {
        Err(format!("{label} must be a bounded non-empty string"))
    } else {
        Ok(())
    }
}

fn safe_id(value: &str, label: &str) -> Result<(), String> {
    bounded_text(value, label, 128)?;
    if !value.chars().enumerate().all(|(index, character)| {
        character.is_ascii_alphanumeric()
            || (index > 0 && matches!(character, '.' | '_' | ':' | '-'))
    }) {
        return Err(format!("{label} must be a safe identifier"));
    }
    Ok(())
}

fn utf16_ordinal_cmp(left: &str, right: &str) -> Ordering {
    left.encode_utf16().cmp(right.encode_utf16())
}

fn archive_target_cmp(left: &ArchiveTarget, right: &ArchiveTarget) -> Ordering {
    utf16_ordinal_cmp(&left.team_id, &right.team_id)
        .then_with(|| utf16_ordinal_cmp(&left.node_id, &right.node_id))
}

fn provider_snapshot_cmp(
    left: &ProviderAssignmentSnapshot,
    right: &ProviderAssignmentSnapshot,
) -> Ordering {
    utf16_ordinal_cmp(&left.profile_id, &right.profile_id)
        .then_with(|| utf16_ordinal_cmp(&left.provider_family, &right.provider_family))
        .then_with(|| utf16_ordinal_cmp(&left.model, &right.model))
        .then_with(|| utf16_ordinal_cmp(&left.locality, &right.locality))
        .then_with(|| utf16_ordinal_cmp(&left.inventory_digest, &right.inventory_digest))
        .then_with(|| {
            utf16_ordinal_cmp(
                left.availability_observed_at.as_deref().unwrap_or(""),
                right.availability_observed_at.as_deref().unwrap_or(""),
            )
        })
}

fn digest(value: &str, label: &str) -> Result<(), String> {
    if value.len() != 64
        || !value
            .bytes()
            .all(|byte| byte.is_ascii_digit() || (b'a'..=b'f').contains(&byte))
    {
        return Err(format!("{label} must be lowercase SHA-256"));
    }
    Ok(())
}

fn js_safe(value: u64, label: &str) -> Result<(), String> {
    if value > JS_SAFE_INTEGER {
        Err(format!("{label} exceeds the JavaScript safe integer range"))
    } else {
        Ok(())
    }
}

fn canonical_timestamp(value: &str, label: &str) -> Result<DateTime<Utc>, String> {
    if value.len() != 24
        || value.as_bytes().get(4) != Some(&b'-')
        || value.as_bytes().get(7) != Some(&b'-')
        || value.as_bytes().get(10) != Some(&b'T')
        || value.as_bytes().get(13) != Some(&b':')
        || value.as_bytes().get(16) != Some(&b':')
        || value.as_bytes().get(19) != Some(&b'.')
        || !value.ends_with('Z')
    {
        return Err(format!(
            "{label} must be canonical RFC3339 UTC with milliseconds"
        ));
    }
    let parsed = DateTime::parse_from_rfc3339(value)
        .map_err(|_| format!("{label} must be canonical RFC3339 UTC with milliseconds"))?
        .with_timezone(&Utc);
    if parsed.to_rfc3339_opts(SecondsFormat::Millis, true) != value {
        return Err(format!(
            "{label} must be canonical RFC3339 UTC with milliseconds"
        ));
    }
    Ok(parsed)
}

fn unique_strings(values: &[String], label: &str, allow_empty: bool) -> Result<(), String> {
    if (!allow_empty && values.is_empty()) || values.len() > 200 {
        return Err(format!("{label} must be a bounded array"));
    }
    let mut unique = HashSet::new();
    for value in values {
        bounded_text(value, label, 2_000)?;
        if !unique.insert(value) {
            return Err(format!("{label} contains a duplicate"));
        }
    }
    Ok(())
}

fn is_team_id(value: &str) -> bool {
    TEAM_IDS.contains(&value)
}

fn canonical_json(value: &Value) -> Result<String, String> {
    match value {
        Value::Null => Ok("null".into()),
        Value::Bool(value) => Ok(value.to_string()),
        Value::Number(value) => Ok(value.to_string()),
        Value::String(value) => serde_json::to_string(value).map_err(|error| error.to_string()),
        Value::Array(values) => Ok(format!(
            "[{}]",
            values
                .iter()
                .map(canonical_json)
                .collect::<Result<Vec<_>, _>>()?
                .join(",")
        )),
        Value::Object(values) => {
            let mut entries = values.iter().collect::<Vec<_>>();
            entries.sort_by(|left, right| utf16_ordinal_cmp(left.0, right.0));
            Ok(format!(
                "{{{}}}",
                entries
                    .into_iter()
                    .map(|(key, value)| {
                        Ok(format!(
                            "{}:{}",
                            serde_json::to_string(key).map_err(|error| error.to_string())?,
                            canonical_json(value)?
                        ))
                    })
                    .collect::<Result<Vec<_>, String>>()?
                    .join(",")
            ))
        }
    }
}

fn canonical_digest(value: &Value) -> Result<String, String> {
    Ok(format!(
        "{:x}",
        Sha256::digest(canonical_json(value)?.as_bytes())
    ))
}

#[derive(Default)]
struct DerivedHistory {
    status: String,
    started_at: Option<String>,
    completed_at: Option<String>,
    route_transitions: u64,
    route_occurred_at: Option<String>,
    evidence_event_id: Option<String>,
    evidence_present: bool,
    review_present: bool,
    review_actor: Option<String>,
    rejection_present: bool,
    rejection_actor: Option<String>,
    failure_present: bool,
    failure_occurred_at: Option<String>,
    cancellation_present: bool,
    cancellation_occurred_at: Option<String>,
    promotion_present: bool,
    approval_present: bool,
    approval_actor: Option<String>,
    approval_occurred_at: Option<String>,
    execution_approval_present: bool,
    execution_approval_actor: Option<String>,
    execution_approval_occurred_at: Option<String>,
    knowledge_promoted_at: Option<String>,
}

fn replay_history(
    work: &OperationsWorkItem,
    producer: &str,
    generated_at: DateTime<Utc>,
) -> Result<DerivedHistory, String> {
    if work.history.is_empty() {
        return Err(format!("work {} has no history", work.work_id));
    }
    let mut derived = DerivedHistory::default();
    let packet_routed = work.packet_digest.is_some();
    let mut previous_sequence = 0;
    let mut previous_time = None;
    for (index, event) in work.history.iter().enumerate() {
        safe_id(&event.event_id, "history eventId")?;
        safe_id(&event.actor_principal_id, "history actorPrincipalId")?;
        js_safe(event.sequence, "history sequence")?;
        let occurred_at = canonical_timestamp(&event.occurred_at, "history occurredAt")?;
        if occurred_at > generated_at {
            return Err(format!(
                "work {} history occurs after projection generation",
                work.work_id
            ));
        }
        if previous_time.is_some_and(|previous| occurred_at < previous) {
            return Err(format!("work {} history time regressed", work.work_id));
        }
        previous_time = Some(occurred_at);
        if !EVENT_TYPES.contains(&event.event_type.as_str()) {
            return Err(format!("unknown history eventType: {}", event.event_type));
        }
        if index > 0 && event.sequence <= previous_sequence {
            return Err(format!(
                "work {} history is not strictly ordered",
                work.work_id
            ));
        }
        previous_sequence = event.sequence;
        if matches!(
            event.event_type.as_str(),
            "WorkItemOpened"
                | "WorkRouted"
                | "WorkStarted"
                | "WorkFailed"
                | "WorkRetried"
                | "WorkCancelled"
                | "EvidenceSealed"
                | "WorkCompleted"
        ) && event.actor_principal_id != producer
        {
            return Err(format!(
                "work {} {} actor is not the producer",
                work.work_id, event.event_type
            ));
        }
        match event.event_type.as_str() {
            "WorkItemOpened" => {
                if index != 0 || !derived.status.is_empty() {
                    return Err("WorkItemOpened must be the first and only open event".into());
                }
                derived.status = "OPEN".into();
            }
            "WorkRouted" => {
                if derived.status != "OPEN" {
                    return Err("WorkRouted must follow OPEN".into());
                }
                derived.status = "ROUTED".into();
                derived.route_transitions += 1;
                derived.route_occurred_at = Some(event.occurred_at.clone());
            }
            "WorkStarted" => {
                let allowed =
                    derived.status == "ROUTED" || (!packet_routed && derived.status == "OPEN");
                if !allowed {
                    return Err("WorkStarted has an invalid predecessor".into());
                }
                derived.status = "IN_PROGRESS".into();
                derived.started_at = Some(event.occurred_at.clone());
            }
            "WorkFailed" => {
                if !["ROUTED", "IN_PROGRESS"].contains(&derived.status.as_str()) {
                    return Err("WorkFailed has an invalid predecessor".into());
                }
                derived.status = "FAILED".into();
                derived.failure_present = true;
                derived.failure_occurred_at = Some(event.occurred_at.clone());
            }
            "WorkRetried" => {
                if derived.status != "FAILED" {
                    return Err("WorkRetried must follow FAILED".into());
                }
                derived.status = "ROUTED".into();
                derived.route_transitions += 1;
                derived.route_occurred_at = Some(event.occurred_at.clone());
                derived.failure_present = false;
                derived.failure_occurred_at = None;
            }
            "WorkCancelled" => {
                if !["OPEN", "ROUTED", "IN_PROGRESS", "FAILED"].contains(&derived.status.as_str()) {
                    return Err("WorkCancelled has an invalid predecessor".into());
                }
                derived.status = "CANCELLED".into();
                derived.cancellation_present = true;
                derived.cancellation_occurred_at = Some(event.occurred_at.clone());
            }
            "EvidenceSealed" => {
                if derived.status != "IN_PROGRESS" {
                    return Err("EvidenceSealed must follow IN_PROGRESS".into());
                }
                derived.status = "EVIDENCE_SEALED".into();
                derived.evidence_present = true;
                derived.evidence_event_id = Some(event.event_id.clone());
            }
            "ReviewAccepted" => {
                if derived.status != "EVIDENCE_SEALED" {
                    return Err("ReviewAccepted must follow EVIDENCE_SEALED".into());
                }
                derived.status = "REVIEW_ACCEPTED".into();
                derived.review_present = true;
                derived.review_actor = Some(event.actor_principal_id.clone());
            }
            "ReviewRejected" => {
                if derived.status != "EVIDENCE_SEALED" {
                    return Err("ReviewRejected must follow EVIDENCE_SEALED".into());
                }
                derived.status = "IN_PROGRESS".into();
                derived.rejection_present = true;
                derived.rejection_actor = Some(event.actor_principal_id.clone());
            }
            "WorkCompleted" => {
                if derived.status != "REVIEW_ACCEPTED" {
                    return Err("WorkCompleted must follow REVIEW_ACCEPTED".into());
                }
                derived.status = "COMPLETED".into();
                derived.completed_at = Some(event.occurred_at.clone());
            }
            "PromotionProposed" => {
                if !["REVIEW_ACCEPTED", "COMPLETED"].contains(&derived.status.as_str()) {
                    return Err("PromotionProposed has an invalid predecessor".into());
                }
                derived.status = "PROMOTION_PROPOSED".into();
                derived.promotion_present = true;
            }
            "RepresentativeApproved" => {
                if derived.status != "PROMOTION_PROPOSED" {
                    return Err("RepresentativeApproved must follow PROMOTION_PROPOSED".into());
                }
                derived.approval_present = true;
                derived.approval_actor = Some(event.actor_principal_id.clone());
                derived.approval_occurred_at = Some(event.occurred_at.clone());
            }
            "WorkExecutionApproved" => {
                if !["OPEN", "ROUTED"].contains(&derived.status.as_str()) {
                    return Err("WorkExecutionApproved has an invalid predecessor".into());
                }
                derived.execution_approval_present = true;
                derived.execution_approval_actor = Some(event.actor_principal_id.clone());
                derived.execution_approval_occurred_at = Some(event.occurred_at.clone());
            }
            "KnowledgePromoted" => {
                if derived.status != "PROMOTION_PROPOSED" {
                    return Err("KnowledgePromoted must follow PROMOTION_PROPOSED".into());
                }
                derived.status = "KNOWLEDGE_PROMOTED".into();
                if derived.completed_at.is_none() {
                    derived.completed_at = Some(event.occurred_at.clone());
                }
                derived.knowledge_promoted_at = Some(event.occurred_at.clone());
            }
            _ => unreachable!(),
        }
        if ["CANCELLED", "KNOWLEDGE_PROMOTED"].contains(&derived.status.as_str())
            && index + 1 < work.history.len()
        {
            return Err(format!("{} is terminal", derived.status));
        }
    }
    Ok(derived)
}

fn validate_packet(packet: &WorkPacket) -> Result<(), String> {
    if packet.schema_version != PACKET_SCHEMA {
        return Err("unsupported WorkPacket schemaVersion".into());
    }
    safe_id(&packet.work_id, "packet workId")?;
    safe_id(&packet.project_id, "packet projectId")?;
    bounded_text(&packet.title, "packet title", 300)?;
    bounded_text(&packet.objective, "packet objective", 4_000)?;
    if packet.team_id != "auto" && !is_team_id(&packet.team_id) {
        return Err("packet teamId is unknown".into());
    }
    unique_strings(
        &packet.required_capability_ids,
        "packet requiredCapabilityIds",
        false,
    )?;
    if packet
        .required_capability_ids
        .windows(2)
        .any(|pair| utf16_ordinal_cmp(&pair[0], &pair[1]) == Ordering::Greater)
    {
        return Err("packet requiredCapabilityIds must be sorted".into());
    }
    if packet.deliverables.is_empty() || packet.deliverables.len() > 100 {
        return Err("packet deliverables must be bounded and non-empty".into());
    }
    let mut deliverables = HashSet::new();
    for deliverable in &packet.deliverables {
        safe_id(&deliverable.id, "deliverable id")?;
        safe_id(&deliverable.kind, "deliverable kind")?;
        if !deliverables.insert(&deliverable.id) {
            return Err("packet contains duplicate deliverable IDs".into());
        }
    }
    unique_strings(
        &packet.acceptance_criteria,
        "packet acceptanceCriteria",
        false,
    )?;
    if ![
        "dynamic",
        "local-preferred",
        "cloud-required",
        "independent-local",
        "independent-cloud",
        "independent-dynamic",
    ]
    .contains(&packet.provider_policy.as_str())
    {
        return Err("packet providerPolicy is invalid".into());
    }
    if !["low", "medium", "high", "critical"].contains(&packet.risk_level.as_str())
        || !["project", "global"].contains(&packet.scope.as_str())
    {
        return Err("packet risk or scope is invalid".into());
    }
    if !["denied", "allowed", "required"].contains(&packet.constraints.network.as_str())
        || !["none", "environment"].contains(&packet.constraints.secrets.as_str())
        || !["local-only", "project-confidential", "public"]
            .contains(&packet.constraints.data_policy.as_str())
    {
        return Err("packet constraints are invalid".into());
    }
    if packet.archive_targets.len() > 100 {
        return Err("packet archiveTargets exceed the limit".into());
    }
    if packet
        .archive_targets
        .windows(2)
        .any(|pair| archive_target_cmp(&pair[0], &pair[1]) != Ordering::Less)
    {
        return Err("packet archiveTargets must be uniquely sorted by teamId and nodeId".into());
    }
    for target in &packet.archive_targets {
        if !is_team_id(&target.team_id) {
            return Err("packet archive target team is unknown".into());
        }
        safe_id(&target.node_id, "packet archive target nodeId")?;
    }
    digest(&packet.packet_digest, "packet digest")?;
    let mut value = serde_json::to_value(packet).map_err(|error| error.to_string())?;
    value
        .as_object_mut()
        .ok_or_else(|| "packet serialization is not an object".to_string())?
        .remove("packetDigest");
    if canonical_digest(&value)? != packet.packet_digest {
        return Err("packet digest does not match its canonical payload".into());
    }
    Ok(())
}

fn validate_route(
    work: &OperationsWorkItem,
    route: &OperationsRoute,
    expected_attempt: u64,
    route_occurred_at: Option<&str>,
    generated_at: DateTime<Utc>,
) -> Result<bool, String> {
    digest(&route.packet_digest, "route packetDigest")?;
    digest(&route.registry_revision, "route registryRevision")?;
    digest(&route.inventory_digest, "route inventoryDigest")?;
    js_safe(route.attempt, "route attempt")?;
    if route.attempt == 0 || route.attempt != expected_attempt {
        return Err("route attempt does not match route history".into());
    }
    if work.packet_digest.as_deref() != Some(route.packet_digest.as_str()) {
        return Err("route packetDigest does not match work".into());
    }
    if !is_team_id(&route.primary_team_id) {
        return Err("route primary team is unknown".into());
    }
    unique_strings(&route.team_ids, "route teamIds", false)?;
    if route.team_ids.iter().any(|team| !is_team_id(team))
        || !route.team_ids.contains(&route.primary_team_id)
        || route.team_ids != work.required_team_ids
        || work.team_id.as_deref() != Some(route.primary_team_id.as_str())
    {
        return Err("route team assembly does not match work".into());
    }
    let complete = route.schema_version.as_deref() == Some(ROUTE_SCHEMA)
        && route.provenance_status == "complete";
    let legacy = route.schema_version.is_none() && route.provenance_status == "legacy-incomplete";
    if !complete && !legacy {
        return Err("route provenance contract is invalid".into());
    }
    if complete {
        let availability_observed_at = canonical_timestamp(
            route
                .availability_observed_at
                .as_deref()
                .ok_or_else(|| "complete route lacks availabilityObservedAt".to_string())?,
            "route availabilityObservedAt",
        )?;
        let routed_at = canonical_timestamp(
            route_occurred_at
                .ok_or_else(|| "complete route lacks a routed event time".to_string())?,
            "route event occurredAt",
        )?;
        if availability_observed_at > routed_at || availability_observed_at > generated_at {
            return Err("route availability snapshot occurs after routing".into());
        }
        if ![
            "dynamic",
            "local-preferred",
            "local-required",
            "cloud-required",
        ]
        .contains(
            &route
                .locality_policy
                .as_deref()
                .ok_or_else(|| "complete route lacks localityPolicy".to_string())?,
        ) || !["independent-lineage", "independent-provider-family"].contains(
            &route
                .review_policy
                .as_deref()
                .ok_or_else(|| "complete route lacks reviewPolicy".to_string())?,
        ) {
            return Err("complete route policy is invalid".into());
        }
        if ["high", "critical"].contains(&work.risk_level.as_str())
            && route.review_policy.as_deref() != Some("independent-provider-family")
        {
            return Err("high-risk route lacks provider-family-independent review".into());
        }
        if route.primary_team_id == "independent-review"
            || !route
                .team_ids
                .iter()
                .any(|team| team == "independent-review")
        {
            return Err("complete route must separate production from independent review".into());
        }
    } else if route.availability_observed_at.is_some()
        || route.locality_policy.is_some()
        || route.review_policy.is_some()
    {
        return Err("legacy route cannot claim partial provenance".into());
    }
    if route.assignments.len() != route.team_ids.len() {
        return Err("route assignments do not exactly cover teamIds".into());
    }
    let mut assignment_teams = HashSet::new();
    let mut producer = None;
    let mut reviewer = None;
    for assignment in &route.assignments {
        if !route.team_ids.contains(&assignment.team_id)
            || !assignment_teams.insert(&assignment.team_id)
        {
            return Err("route assignment team coverage is invalid".into());
        }
        for (value, label) in [
            (&assignment.team_id, "assignment teamId"),
            (&assignment.role_id, "assignment roleId"),
            (&assignment.principal_id, "assignment principalId"),
            (
                &assignment.delegation_lineage,
                "assignment delegationLineage",
            ),
            (&assignment.profile_id, "assignment profileId"),
            (&assignment.adapter, "assignment adapter"),
            (&assignment.provider_family, "assignment providerFamily"),
        ] {
            safe_id(value, label)?;
        }
        bounded_text(&assignment.model, "assignment model", 512)?;
        if !["producer", "collaborator", "independent-reviewer"].contains(&assignment.role.as_str())
            || !["local", "cloud"].contains(&assignment.locality.as_str())
        {
            return Err("route assignment role or locality is invalid".into());
        }
        if complete {
            let expected_role = if assignment.team_id == "independent-review" {
                "independent-reviewer"
            } else if assignment.team_id == route.primary_team_id {
                "producer"
            } else {
                "collaborator"
            };
            if assignment.role != expected_role {
                return Err("route assignment role does not match its team responsibility".into());
            }
        }
        unique_strings(&assignment.capability_ids, "assignment capabilityIds", true)?;
        unique_strings(&assignment.reasons, "assignment reasons", false)?;
        if assignment.role == "producer" {
            if producer.replace(assignment).is_some() {
                return Err("route has multiple producer assignments".into());
            }
        }
        if assignment.role == "independent-reviewer" {
            if reviewer.replace(assignment).is_some() {
                return Err("route has multiple independent reviewers".into());
            }
        }
    }
    if assignment_teams.len() != route.team_ids.len() {
        return Err("route assignment coverage is incomplete".into());
    }
    if route.primary_team_id != "independent-review" {
        let producer = producer.ok_or_else(|| "route lacks a producer assignment".to_string())?;
        if producer.team_id != route.primary_team_id
            || work.producer_principal_id.as_deref() != Some(producer.principal_id.as_str())
        {
            return Err("route producer does not match the work producer".into());
        }
    }
    if complete && reviewer.is_none() {
        return Err("complete route lacks an independent reviewer assignment".into());
    }
    if let (Some(producer), Some(reviewer)) = (producer, reviewer) {
        let requires_provider_family_independence = ["high", "critical"]
            .contains(&work.risk_level.as_str())
            || route.review_policy.as_deref() == Some("independent-provider-family");
        if producer.principal_id == reviewer.principal_id
            || producer.delegation_lineage == reviewer.delegation_lineage
            || (requires_provider_family_independence
                && producer.provider_family == reviewer.provider_family)
        {
            return Err("route independent review boundary is invalid".into());
        }
    }
    if let Some(packet) = &work.packet {
        if (packet.team_id != "auto" && packet.team_id != route.primary_team_id)
            || packet.constraints.external_writes
            || packet.constraints.live_state
            || packet
                .archive_targets
                .iter()
                .any(|target| !route.team_ids.contains(&target.team_id))
        {
            return Err("route does not satisfy its WorkPacket boundary".into());
        }
        let requires_local = packet.provider_policy == "independent-local"
            || packet.constraints.network == "denied"
            || packet.constraints.data_policy == "local-only";
        let requires_cloud =
            ["cloud-required", "independent-cloud"].contains(&packet.provider_policy.as_str());
        if requires_local && requires_cloud {
            return Err("WorkPacket has conflicting local-only and cloud-required policies".into());
        }
        if complete {
            let expected_locality_policy = if requires_local {
                "local-required"
            } else if ["cloud-required", "independent-cloud"]
                .contains(&packet.provider_policy.as_str())
            {
                "cloud-required"
            } else if packet.provider_policy == "local-preferred" {
                "local-preferred"
            } else {
                "dynamic"
            };
            if route.locality_policy.as_deref() != Some(expected_locality_policy) {
                return Err(format!(
                    "WorkPacket requires route localityPolicy {expected_locality_policy}"
                ));
            }
            let expected_review_policy = if packet.provider_policy.starts_with("independent-")
                || ["high", "critical"].contains(&packet.risk_level.as_str())
            {
                "independent-provider-family"
            } else {
                "independent-lineage"
            };
            if route.review_policy.as_deref() != Some(expected_review_policy) {
                return Err(format!(
                    "WorkPacket requires route reviewPolicy {expected_review_policy}"
                ));
            }
        }
        if requires_local
            && route
                .assignments
                .iter()
                .any(|assignment| assignment.locality != "local")
        {
            return Err("local-only WorkPacket requires every route assignment to be local".into());
        }
        if complete
            && requires_cloud
            && route
                .assignments
                .iter()
                .any(|assignment| assignment.locality != "cloud")
        {
            return Err(
                "cloud-required WorkPacket requires every route assignment to be cloud".into(),
            );
        }
        let covered = route
            .assignments
            .iter()
            .flat_map(|assignment| assignment.capability_ids.iter())
            .collect::<HashSet<_>>();
        if packet
            .required_capability_ids
            .iter()
            .any(|capability| !covered.contains(capability))
        {
            return Err("route assignments do not cover WorkPacket capabilities".into());
        }
    }
    Ok(legacy)
}

fn has_explicit_legacy_provenance(work: &OperationsWorkItem) -> bool {
    if work.packet.is_some() {
        return false;
    }
    match &work.route {
        None => true,
        Some(route) => {
            route.schema_version.is_none() && route.provenance_status == "legacy-incomplete"
        }
    }
}

struct ReviewOutcome<'a> {
    reviewer_principal_id: &'a str,
    bundle_id: &'a str,
    revision: u64,
    manifest_digest: &'a str,
    reviewer_provider_family: Option<&'a str>,
    producer_provider_family: Option<&'a str>,
    independent_of_producer: Option<bool>,
}

fn requires_independent_provider_family(work: &OperationsWorkItem) -> bool {
    ["high", "critical"].contains(&work.risk_level.as_str())
        || work
            .route
            .as_ref()
            .and_then(|route| route.review_policy.as_deref())
            == Some("independent-provider-family")
}

fn validate_review_outcome(
    work: &OperationsWorkItem,
    producer: &str,
    derived_actor: Option<&str>,
    outcome: &ReviewOutcome,
) -> Result<(), String> {
    safe_id(outcome.reviewer_principal_id, "reviewerPrincipalId")?;
    safe_id(outcome.bundle_id, "review bundleId")?;
    digest(outcome.manifest_digest, "review manifestDigest")?;
    js_safe(outcome.revision, "review revision")?;
    if outcome.revision == 0 {
        return Err(format!("work {} review revision is invalid", work.work_id));
    }
    let routed_reviewer = work.route.as_ref().and_then(|route| {
        route
            .assignments
            .iter()
            .find(|assignment| assignment.role == "independent-reviewer")
    });
    let routed_producer = work.route.as_ref().and_then(|route| {
        route
            .assignments
            .iter()
            .find(|assignment| assignment.role == "producer")
    });
    let attributed = routed_reviewer.is_some() && routed_producer.is_some();
    if attributed {
        let reviewer_family = outcome.reviewer_provider_family.ok_or_else(|| {
            format!(
                "work {} review is missing reviewerProviderFamily",
                work.work_id
            )
        })?;
        let producer_family = outcome.producer_provider_family.ok_or_else(|| {
            format!(
                "work {} review is missing producerProviderFamily",
                work.work_id
            )
        })?;
        safe_id(reviewer_family, "review reviewerProviderFamily")?;
        safe_id(producer_family, "review producerProviderFamily")?;
        if reviewer_family != routed_reviewer.unwrap().provider_family
            || producer_family != routed_producer.unwrap().provider_family
        {
            return Err(format!(
                "work {} review grading attribution does not match its route",
                work.work_id
            ));
        }
        let independent = reviewer_family != producer_family;
        let required = requires_independent_provider_family(work);
        if required && !independent {
            return Err(format!(
                "work {} review requires a reviewer from an independent provider family",
                work.work_id
            ));
        }
        // The ledger is append-only and every event digest binds the state the event derived, so
        // reviews recorded before provider families were compared cannot be re-derived. Such an
        // over-claim stays replayable only where independence was not required.
        let legacy_independence_overclaim = outcome.independent_of_producer == Some(true) && !required;
        if outcome.independent_of_producer != Some(independent) && !legacy_independence_overclaim {
            return Err(format!(
                "work {} review independentOfProducer does not match its routed provider families",
                work.work_id
            ));
        }
    } else if outcome.reviewer_provider_family.is_some()
        || outcome.producer_provider_family.is_some()
        || outcome.independent_of_producer.is_some()
    {
        return Err(format!(
            "work {} review carries grading attribution without a routed reviewer and producer",
            work.work_id
        ));
    }
    if outcome.reviewer_principal_id == producer
        || derived_actor != Some(outcome.reviewer_principal_id)
        || work.route.is_some()
            && routed_reviewer.map(|assignment| assignment.principal_id.as_str())
                != Some(outcome.reviewer_principal_id)
    {
        return Err(format!(
            "work {} independent review binding mismatch",
            work.work_id
        ));
    }
    Ok(())
}

fn validate_work(
    work: &OperationsWorkItem,
    generated_at: DateTime<Utc>,
) -> Result<(DerivedHistory, bool), String> {
    safe_id(&work.work_id, "workId")?;
    if let Some(project_id) = &work.project_id {
        safe_id(project_id, "projectId")?;
    }
    bounded_text(&work.title, "work title", 300)?;
    if !WORK_STATUSES.contains(&work.status.as_str())
        || !["low", "medium", "high", "critical"].contains(&work.risk_level.as_str())
        || !["project", "global"].contains(&work.scope.as_str())
    {
        return Err(format!(
            "work {} status, risk or scope is invalid",
            work.work_id
        ));
    }
    js_safe(work.event_count, "work eventCount")?;
    if work.event_count as usize != work.history.len() {
        return Err(format!("work {} eventCount mismatch", work.work_id));
    }
    let producer = work
        .producer_principal_id
        .as_deref()
        .ok_or_else(|| format!("work {} lacks producerPrincipalId", work.work_id))?;
    safe_id(producer, "producerPrincipalId")?;
    let explicit_legacy = has_explicit_legacy_provenance(work);
    let derived = replay_history(work, producer, generated_at)?;
    if derived.status != work.status {
        return Err(format!(
            "work {} status does not match history",
            work.work_id
        ));
    }
    if work.history[0].actor_principal_id != producer {
        return Err(format!(
            "work {} producer does not match open event",
            work.work_id
        ));
    }
    if work.updated_at != work.history.last().unwrap().occurred_at {
        return Err(format!(
            "work {} updatedAt does not match history",
            work.work_id
        ));
    }
    canonical_timestamp(&work.updated_at, "work updatedAt")?;
    let legacy_missing_started_at = explicit_legacy && work.started_at.is_none();
    if (work.started_at != derived.started_at && !legacy_missing_started_at)
        || work.completed_at != derived.completed_at
    {
        return Err(format!(
            "work {} lifecycle timestamps do not match history",
            work.work_id
        ));
    }
    if let Some(started_at) = &work.started_at {
        canonical_timestamp(started_at, "work startedAt")?;
    }
    if let Some(completed_at) = &work.completed_at {
        canonical_timestamp(completed_at, "work completedAt")?;
    }
    unique_strings(&work.required_team_ids, "work requiredTeamIds", true)?;
    if work.required_team_ids.iter().any(|team| !is_team_id(team)) {
        return Err(format!("work {} references an unknown team", work.work_id));
    }
    match &work.team_id {
        None => {
            if work.status != "OPEN"
                || !work.required_team_ids.is_empty()
                || work.route.is_some()
                || work.packet.as_ref().map(|packet| packet.team_id.as_str()) != Some("auto")
            {
                return Err(format!(
                    "work {} has an invalid unrouted state",
                    work.work_id
                ));
            }
        }
        Some(team_id) => {
            if !is_team_id(team_id) || !work.required_team_ids.contains(team_id) {
                return Err(format!("work {} has an invalid primary team", work.work_id));
            }
        }
    }
    if let Some(packet_digest) = &work.packet_digest {
        digest(packet_digest, "work packetDigest")?;
    }
    if let Some(packet) = &work.packet {
        validate_packet(packet)?;
        if packet.work_id != work.work_id
            || Some(packet.project_id.as_str()) != work.project_id.as_deref()
            || packet.title != work.title
            || packet.risk_level != work.risk_level
            || packet.scope != work.scope
            || Some(packet.packet_digest.as_str()) != work.packet_digest.as_deref()
        {
            return Err(format!(
                "work {} does not match its WorkPacket",
                work.work_id
            ));
        }
    }
    let legacy_packet = work.packet.is_none() && work.packet_digest.is_some();
    let legacy_route = match (&work.route, derived.route_transitions) {
        (Some(route), transitions) if transitions > 0 => validate_route(
            work,
            route,
            transitions,
            derived.route_occurred_at.as_deref(),
            generated_at,
        )?,
        (None, 0) => false,
        _ => {
            return Err(format!(
                "work {} route does not match history",
                work.work_id
            ))
        }
    };
    if derived.evidence_present != work.evidence.is_some()
        || derived.review_present != work.review.is_some()
        || derived.rejection_present != work.rejection.is_some()
        || derived.failure_present != work.failure.is_some()
        || derived.cancellation_present != work.cancellation.is_some()
        || derived.promotion_present != work.promotion.is_some()
        || derived.approval_present != work.approval.is_some()
        || derived.execution_approval_present != work.execution_approval.is_some()
    {
        return Err(format!(
            "work {} state payloads do not match history",
            work.work_id
        ));
    }
    if let Some(evidence) = &work.evidence {
        safe_id(&evidence.bundle_id, "evidence bundleId")?;
        js_safe(evidence.revision, "evidence revision")?;
        js_safe(evidence.artifact_count, "evidence artifactCount")?;
        if evidence.revision == 0
            || evidence.artifacts.is_empty()
            || evidence.artifacts.len() > 100
            || evidence.artifact_count != evidence.artifacts.len() as u64
        {
            return Err("evidence revision/artifact count is invalid".into());
        }
        digest(&evidence.manifest_digest, "evidence manifestDigest")?;
        let mut artifact_ids = HashSet::new();
        for artifact in &evidence.artifacts {
            safe_id(&artifact.artifact_id, "evidence artifactId")?;
            safe_id(&artifact.kind, "evidence artifact kind")?;
            bounded_text(&artifact.uri, "evidence artifact URI", 256)?;
            bounded_text(&artifact.media_type, "evidence artifact mediaType", 256)?;
            bounded_text(&artifact.environment, "evidence artifact environment", 256)?;
            js_safe(artifact.size, "evidence artifact size")?;
            digest(&artifact.sha256, "evidence artifact sha256")?;
            if !artifact_ids.insert(artifact.artifact_id.as_str()) {
                return Err("evidence manifest contains duplicate artifact IDs".into());
            }
            let expected_sealed_path = format!(
                ".agent-os-artifacts/sha256/{}/{}",
                &artifact.sha256[..2],
                artifact.sha256
            );
            let captured_at =
                canonical_timestamp(&artifact.captured_at, "evidence artifact capturedAt")?;
            if captured_at > generated_at {
                return Err(
                    "evidence artifact capturedAt cannot follow projection generation".into(),
                );
            }
            let Some((
                verification_command,
                archive_targets,
                source_relative_path,
                sealed_relative_path,
            )) = artifact.current_sealing()
            else {
                if !explicit_legacy {
                    return Err(
                        "legacy-v1 evidence artifact metadata is not allowed on a current complete work projection"
                            .into(),
                    );
                }
                if !artifact.uri.starts_with("artifact://")
                    || artifact.uri.contains("..")
                    || artifact.uri.contains('\\')
                {
                    return Err(
                        "legacy-v1 evidence artifact URI must be traversal-free artifact://".into(),
                    );
                }
                continue;
            };
            if artifact.uri != format!("artifact://sha256/{}", artifact.sha256) {
                return Err("evidence artifact URI is not bound to its SHA-256".into());
            }
            bounded_text(
                verification_command,
                "evidence artifact verificationCommand",
                2_000,
            )?;
            bounded_text(
                source_relative_path,
                "evidence artifact sourceRelativePath",
                2_000,
            )?;
            bounded_text(
                sealed_relative_path,
                "evidence artifact sealedRelativePath",
                2_000,
            )?;
            if sealed_relative_path != expected_sealed_path
                || source_relative_path.starts_with('/')
                || source_relative_path.contains('\\')
                || source_relative_path
                    .split('/')
                    .any(|part| part.is_empty() || part == "." || part == "..")
            {
                return Err("evidence artifact relative path is invalid".into());
            }
            if archive_targets
                .windows(2)
                .any(|pair| archive_target_cmp(&pair[0], &pair[1]) != Ordering::Less)
            {
                return Err("evidence artifact archiveTargets must be uniquely sorted".into());
            }
            for target in archive_targets {
                if !is_team_id(&target.team_id) {
                    return Err("evidence artifact archive target team is unknown".into());
                }
                safe_id(&target.node_id, "evidence artifact archive target nodeId")?;
            }
            if let Some(packet) = &work.packet {
                let deliverable = packet
                    .deliverables
                    .iter()
                    .find(|deliverable| deliverable.id == artifact.artifact_id)
                    .ok_or_else(|| {
                        "evidence artifact is not declared by the WorkPacket".to_string()
                    })?;
                if deliverable.kind != artifact.kind
                    || archive_targets.iter().any(|target| {
                        !packet
                            .archive_targets
                            .iter()
                            .any(|declared| declared == target)
                    })
                {
                    return Err(
                        "evidence artifact does not match its WorkPacket deliverable/target".into(),
                    );
                }
            }
        }
        let manifest = serde_json::json!({
            "bundleId": &evidence.bundle_id,
            "revision": evidence.revision,
            "artifacts": &evidence.artifacts,
        });
        if canonical_digest(&manifest)? != evidence.manifest_digest {
            return Err("evidence manifest digest does not match its canonical payload".into());
        }
    }
    if let Some(review) = &work.review {
        let evidence = work.evidence.as_ref().unwrap();
        validate_review_outcome(
            work,
            producer,
            derived.review_actor.as_deref(),
            &ReviewOutcome {
                reviewer_principal_id: &review.reviewer_principal_id,
                bundle_id: &review.bundle_id,
                revision: review.revision,
                manifest_digest: &review.manifest_digest,
                reviewer_provider_family: review.reviewer_provider_family.as_deref(),
                producer_provider_family: review.producer_provider_family.as_deref(),
                independent_of_producer: review.independent_of_producer,
            },
        )?;
        if review.bundle_id != evidence.bundle_id
            || review.revision != evidence.revision
            || review.manifest_digest != evidence.manifest_digest
        {
            return Err(format!(
                "work {} independent review binding mismatch",
                work.work_id
            ));
        }
    }
    if let Some(rejection) = &work.rejection {
        let evidence = work.evidence.as_ref().unwrap();
        bounded_text(&rejection.reason, "review rejection reason", 2_000)?;
        validate_review_outcome(
            work,
            producer,
            derived.rejection_actor.as_deref(),
            &ReviewOutcome {
                reviewer_principal_id: &rejection.reviewer_principal_id,
                bundle_id: &rejection.bundle_id,
                revision: rejection.revision,
                manifest_digest: &rejection.manifest_digest,
                reviewer_provider_family: rejection.reviewer_provider_family.as_deref(),
                producer_provider_family: rejection.producer_provider_family.as_deref(),
                independent_of_producer: rejection.independent_of_producer,
            },
        )?;
        // A rejection binds to the revision it refused, which the producer then supersedes, so it
        // matches the current evidence only while no newer bundle has been sealed.
        let supersedes = rejection.revision < evidence.revision;
        if rejection.revision > evidence.revision
            || (!supersedes
                && (rejection.bundle_id != evidence.bundle_id
                    || rejection.manifest_digest != evidence.manifest_digest))
        {
            return Err(format!(
                "work {} review rejection binding mismatch",
                work.work_id
            ));
        }
    }
    if let Some(failure) = &work.failure {
        bounded_text(&failure.code, "failure code", 128)?;
        bounded_text(&failure.message, "failure message", 4_000)?;
        canonical_timestamp(&failure.failed_at, "failure failedAt")?;
        if derived.failure_occurred_at.as_deref() != Some(failure.failed_at.as_str()) {
            return Err(format!(
                "work {} failure time does not match its event",
                work.work_id
            ));
        }
    }
    if let Some(cancellation) = &work.cancellation {
        bounded_text(&cancellation.reason, "cancellation reason", 2_000)?;
        canonical_timestamp(&cancellation.cancelled_at, "cancellation cancelledAt")?;
        if derived.cancellation_occurred_at.as_deref() != Some(cancellation.cancelled_at.as_str()) {
            return Err(format!(
                "work {} cancellation time does not match its event",
                work.work_id
            ));
        }
    }
    if let Some(promotion) = &work.promotion {
        digest(&promotion.promotion_digest, "promotion digest")?;
        digest(&promotion.manifest_digest, "promotion manifestDigest")?;
        js_safe(promotion.revision, "promotion revision")?;
        let evidence = work.evidence.as_ref().unwrap();
        if promotion.bundle_id != evidence.bundle_id
            || promotion.revision != evidence.revision
            || promotion.manifest_digest != evidence.manifest_digest
        {
            return Err(format!(
                "work {} promotion evidence binding mismatch",
                work.work_id
            ));
        }
        let payload = serde_json::json!({
            "workId": work.work_id,
            "bundleId": promotion.bundle_id,
            "revision": promotion.revision,
            "manifestDigest": promotion.manifest_digest,
            "proposal": promotion.proposal,
            "riskLevel": work.risk_level,
            "scope": work.scope,
        });
        if canonical_digest(&payload)? != promotion.promotion_digest {
            return Err(format!("work {} promotion digest mismatch", work.work_id));
        }
    }
    if let Some(approval) = &work.approval {
        safe_id(
            &approval.representative_principal_id,
            "approval representativePrincipalId",
        )?;
        safe_id(&approval.nonce, "approval nonce")?;
        digest(&approval.promotion_digest, "approval promotionDigest")?;
        let expires_at = canonical_timestamp(&approval.expires_at, "approval expiresAt")?;
        let approved_at = canonical_timestamp(
            derived
                .approval_occurred_at
                .as_deref()
                .ok_or_else(|| "promotion approval lacks an event time".to_string())?,
            "approval event occurredAt",
        )?;
        if approval.audience != "agent-os-promotion"
            || work
                .promotion
                .as_ref()
                .map(|value| value.promotion_digest.as_str())
                != Some(approval.promotion_digest.as_str())
            || derived.approval_actor.as_deref()
                != Some(approval.representative_principal_id.as_str())
            || expires_at <= approved_at
            || expires_at.signed_duration_since(approved_at) > Duration::minutes(15)
        {
            return Err(format!("work {} promotion approval mismatch", work.work_id));
        }
        if let Some(promoted_at) = &derived.knowledge_promoted_at {
            if canonical_timestamp(promoted_at, "promotion event occurredAt")? >= expires_at {
                return Err(format!(
                    "work {} used an expired promotion approval",
                    work.work_id
                ));
            }
        }
    }
    if let Some(approval) = &work.execution_approval {
        safe_id(&approval.approval_id, "execution approvalId")?;
        safe_id(&approval.nonce, "execution approval nonce")?;
        safe_id(
            &approval.representative_principal_id,
            "execution representativePrincipalId",
        )?;
        digest(&approval.packet_digest, "execution packetDigest")?;
        let expires_at = canonical_timestamp(&approval.expires_at, "execution expiresAt")?;
        let approved_at = canonical_timestamp(
            derived
                .execution_approval_occurred_at
                .as_deref()
                .ok_or_else(|| "execution approval lacks an event time".to_string())?,
            "execution approval event occurredAt",
        )?;
        unique_strings(&approval.action_kinds, "execution actionKinds", false)?;
        unique_strings(&approval.target_digests, "execution targetDigests", false)?;
        for target in &approval.target_digests {
            digest(target, "execution targetDigest")?;
        }
        if approval.audience != "agent-os-work-execution"
            || approval
                .action_kinds
                .iter()
                .any(|action| !["external-write", "live-state"].contains(&action.as_str()))
            || work.packet_digest.as_deref() != Some(approval.packet_digest.as_str())
            || derived.execution_approval_actor.as_deref()
                != Some(approval.representative_principal_id.as_str())
            || expires_at <= approved_at
            || expires_at.signed_duration_since(approved_at) > Duration::minutes(15)
        {
            return Err(format!("work {} execution approval mismatch", work.work_id));
        }
    }
    if derived.knowledge_promoted_at.is_some()
        && (["high", "critical"].contains(&work.risk_level.as_str()) || work.scope == "global")
        && work.approval.is_none()
    {
        return Err(format!(
            "work {} promoted without required representative approval",
            work.work_id
        ));
    }
    Ok((
        derived,
        work.packet.is_none() || legacy_packet || legacy_route,
    ))
}

#[derive(Debug)]
struct ValidationMeta {
    generated_at: DateTime<Utc>,
    legacy_degraded: bool,
    archive_profile_mismatch: bool,
}

fn increment_team_count(counts: &mut OperationsTeamCounts, status: &str) -> Result<(), String> {
    let target = match status {
        "OPEN" | "ROUTED" | "IN_PROGRESS" => &mut counts.active,
        "FAILED" => &mut counts.blocked,
        "EVIDENCE_SEALED" => &mut counts.review,
        "REVIEW_ACCEPTED" => &mut counts.review_accepted,
        "PROMOTION_PROPOSED" => &mut counts.promotion_pending,
        "COMPLETED" | "KNOWLEDGE_PROMOTED" => &mut counts.completed,
        "CANCELLED" => &mut counts.cancelled,
        _ => return Err("unknown work status for team counts".into()),
    };
    *target = target
        .checked_add(1)
        .ok_or_else(|| "team count overflow".to_string())?;
    Ok(())
}

fn validate_projection(
    projection: &OperationsProjection,
    now: DateTime<Utc>,
    archive_nodes: Option<&BTreeMap<String, BTreeSet<String>>>,
) -> Result<ValidationMeta, String> {
    if projection.schema_version != OPERATIONS_SCHEMA {
        return Err("unsupported Agent OS operations schemaVersion".into());
    }
    let generated_at = canonical_timestamp(&projection.generated_at, "operations generatedAt")?;
    if generated_at > now + Duration::seconds(MAX_FUTURE_SECONDS) {
        return Err("operations generatedAt is too far in the future".into());
    }
    js_safe(
        projection.included_through_event_sequence,
        "includedThroughEventSequence",
    )?;
    digest(&projection.registry_revision, "registryRevision")?;

    if projection.teams.len() != TEAM_IDS.len()
        || projection
            .teams
            .iter()
            .map(|team| team.id.as_str())
            .collect::<Vec<_>>()
            != TEAM_IDS
    {
        return Err("operations projection must contain the registered teams in order".into());
    }
    let mut declared_counts = BTreeMap::new();
    for team in &projection.teams {
        bounded_text(&team.name, "team name", 200)?;
        bounded_text(&team.purpose, "team purpose", 1_000)?;
        unique_strings(&team.capability_ids, "team capabilityIds", false)?;
        for value in [
            team.counts.active,
            team.counts.blocked,
            team.counts.review,
            team.counts.review_accepted,
            team.counts.promotion_pending,
            team.counts.completed,
            team.counts.cancelled,
        ] {
            js_safe(value, "team count")?;
        }
        declared_counts.insert(team.id.clone(), team.counts.clone());
    }

    if projection
        .work_items
        .windows(2)
        .any(|pair| utf16_ordinal_cmp(&pair[0].work_id, &pair[1].work_id) != Ordering::Less)
    {
        return Err("workItems must be uniquely sorted by workId".into());
    }
    let mut legacy_degraded = false;
    let mut sequences = Vec::new();
    let mut event_ids = HashSet::new();
    let mut work_ids = HashSet::new();
    let mut derived_by_work = HashMap::new();
    let mut calculated_counts = TEAM_IDS
        .iter()
        .map(|team_id| ((*team_id).to_string(), OperationsTeamCounts::default()))
        .collect::<BTreeMap<_, _>>();
    for work in &projection.work_items {
        if !work_ids.insert(work.work_id.clone()) {
            return Err("operations projection contains duplicate work IDs".into());
        }
        let (derived, legacy) = validate_work(work, generated_at)?;
        legacy_degraded |= legacy;
        for event in &work.history {
            if !event_ids.insert(event.event_id.clone()) {
                return Err("operations projection contains duplicate event IDs".into());
            }
            sequences.push(event.sequence);
        }
        for team_id in &work.required_team_ids {
            increment_team_count(calculated_counts.get_mut(team_id).unwrap(), &work.status)?;
        }
        derived_by_work.insert(work.work_id.as_str(), derived);
    }
    sequences.sort_unstable();
    if projection.included_through_event_sequence as usize != sequences.len() {
        return Err("includedThroughEventSequence does not match history coverage".into());
    }
    for (index, sequence) in sequences.iter().enumerate() {
        if *sequence != (index + 1) as u64 {
            return Err("operations history sequence must cover exactly 1..=cutoff".into());
        }
    }
    if declared_counts != calculated_counts {
        return Err("team counts do not match the work projection".into());
    }

    let expected_review_queue = projection
        .work_items
        .iter()
        .filter(|work| work.status == "EVIDENCE_SEALED")
        .map(|work| {
            Ok(OperationsReviewQueueItem {
                work_id: work.work_id.clone(),
                title: work.title.clone(),
                team_id: work
                    .team_id
                    .clone()
                    .ok_or_else(|| "review queue work lacks a team".to_string())?,
                risk_level: work.risk_level.clone(),
                evidence: work
                    .evidence
                    .clone()
                    .ok_or_else(|| "review queue work lacks evidence".to_string())?,
                updated_at: work.updated_at.clone(),
            })
        })
        .collect::<Result<Vec<_>, String>>()?;
    if projection.review_queue != expected_review_queue {
        return Err("reviewQueue does not match EVIDENCE_SEALED work".into());
    }

    if projection.provider_data.kind != "latest-recorded-route-assignments"
        || projection.provider_data.live_availability
    {
        return Err("providerData must declare recorded assignments, not live availability".into());
    }
    let mut calculated_providers = BTreeMap::<
        (String, String, String, String, String, Option<String>),
        ProviderAssignmentSnapshot,
    >::new();
    for work in &projection.work_items {
        let Some(route) = &work.route else { continue };
        for assignment in &route.assignments {
            let key = (
                assignment.profile_id.clone(),
                assignment.provider_family.clone(),
                assignment.model.clone(),
                assignment.locality.clone(),
                route.inventory_digest.clone(),
                route.availability_observed_at.clone(),
            );
            let entry =
                calculated_providers
                    .entry(key)
                    .or_insert_with(|| ProviderAssignmentSnapshot {
                        profile_id: assignment.profile_id.clone(),
                        provider_family: assignment.provider_family.clone(),
                        model: assignment.model.clone(),
                        locality: assignment.locality.clone(),
                        inventory_digest: route.inventory_digest.clone(),
                        availability_observed_at: route.availability_observed_at.clone(),
                        assignment_count: 0,
                    });
            entry.assignment_count += 1;
        }
    }
    let mut expected_providers = calculated_providers.into_values().collect::<Vec<_>>();
    expected_providers.sort_by(provider_snapshot_cmp);
    if projection.providers != expected_providers {
        return Err("providers do not match latest recorded route assignments".into());
    }
    for provider in &projection.providers {
        safe_id(&provider.profile_id, "provider profileId")?;
        safe_id(&provider.provider_family, "provider family")?;
        bounded_text(&provider.model, "provider model", 512)?;
        if !["local", "cloud"].contains(&provider.locality.as_str()) {
            return Err("provider locality is invalid".into());
        }
        digest(&provider.inventory_digest, "provider inventoryDigest")?;
        js_safe(provider.assignment_count, "provider assignmentCount")?;
        if provider.assignment_count == 0 {
            return Err("provider assignmentCount must be positive".into());
        }
        if let Some(observed_at) = &provider.availability_observed_at {
            canonical_timestamp(observed_at, "provider availabilityObservedAt")?;
        } else {
            legacy_degraded = true;
        }
    }

    if projection
        .archive_items
        .windows(2)
        .any(|pair| utf16_ordinal_cmp(&pair[0].id, &pair[1].id) != Ordering::Less)
    {
        return Err("archiveItems must be uniquely sorted by id".into());
    }
    let work_by_id = projection
        .work_items
        .iter()
        .map(|work| (work.work_id.as_str(), work))
        .collect::<HashMap<_, _>>();
    let expected_archive_ids = projection
        .work_items
        .iter()
        .flat_map(|work| {
            work.evidence.iter().flat_map(move |evidence| {
                evidence.artifacts.iter().flat_map(move |artifact| {
                    artifact.archive_targets().iter().map(move |target| {
                        format!(
                            "{}:{}:{}:{}:{}:{}",
                            work.work_id,
                            evidence.bundle_id,
                            evidence.revision,
                            artifact.artifact_id,
                            target.team_id,
                            target.node_id
                        )
                    })
                })
            })
        })
        .collect::<HashSet<_>>();
    let mut archive_ids = HashSet::new();
    let mut archive_profile_mismatch = false;
    let mut artifact_signatures = HashMap::<String, String>::new();
    let mut archived_artifacts = HashMap::<&str, HashSet<String>>::new();
    for item in &projection.archive_items {
        if !archive_ids.insert(item.id.as_str()) {
            return Err("archiveItems contain duplicate IDs".into());
        }
        safe_id(&item.work_id, "archive workId")?;
        safe_id(&item.bundle_id, "archive bundleId")?;
        safe_id(&item.artifact_id, "archive artifactId")?;
        bounded_text(&item.title, "archive title", 300)?;
        bounded_text(&item.kind, "archive kind", 128)?;
        bounded_text(&item.media_type, "archive mediaType", 256)?;
        bounded_text(&item.environment, "archive environment", 256)?;
        bounded_text(
            &item.verification_command,
            "archive verificationCommand",
            2_000,
        )?;
        js_safe(item.revision, "archive revision")?;
        js_safe(item.size, "archive size")?;
        if item.revision == 0 {
            return Err("archive revision must be positive".into());
        }
        digest(&item.sha256, "archive sha256")?;
        digest(&item.manifest_digest, "archive manifestDigest")?;
        let captured_at = canonical_timestamp(&item.captured_at, "archive capturedAt")?;
        if captured_at > generated_at {
            return Err("archive capturedAt cannot be after projection generation".into());
        }
        let expected_uri = format!("artifact://sha256/{}", item.sha256);
        if item.uri != expected_uri {
            return Err("archive URI is not bound to its SHA-256".into());
        }
        if !is_team_id(&item.archive_target.team_id) {
            return Err("archive target team is unknown".into());
        }
        safe_id(&item.archive_target.node_id, "archive target nodeId")?;
        if let Some(nodes) = archive_nodes {
            if !nodes
                .get(&item.archive_target.team_id)
                .is_some_and(|values| values.contains(&item.archive_target.node_id))
            {
                archive_profile_mismatch = true;
            }
        }
        let work = work_by_id
            .get(item.work_id.as_str())
            .ok_or_else(|| "archive item references missing work".to_string())?;
        let evidence = work
            .evidence
            .as_ref()
            .ok_or_else(|| "archive item references work without evidence".to_string())?;
        let derived = derived_by_work.get(item.work_id.as_str()).unwrap();
        if item.project_id != work.project_id
            || item.title != work.title
            || item.bundle_id != evidence.bundle_id
            || item.revision != evidence.revision
            || item.manifest_digest != evidence.manifest_digest
            || derived.evidence_event_id.as_deref() != Some(item.evidence_event_id.as_str())
            || !work
                .required_team_ids
                .contains(&item.archive_target.team_id)
        {
            return Err("archive item work/evidence binding mismatch".into());
        }
        let manifest_artifact = evidence
            .artifacts
            .iter()
            .find(|artifact| artifact.artifact_id == item.artifact_id)
            .ok_or_else(|| {
                "archive item is absent from the sealed evidence manifest".to_string()
            })?;
        let (manifest_verification_command, manifest_archive_targets, _, _) =
            manifest_artifact.current_sealing().ok_or_else(|| {
                "archive item cannot claim current-v2 metadata for a legacy-v1 evidence artifact"
                    .to_string()
            })?;
        if item.kind != manifest_artifact.kind
            || item.media_type != manifest_artifact.media_type
            || item.size != manifest_artifact.size
            || item.sha256 != manifest_artifact.sha256
            || item.uri != manifest_artifact.uri
            || item.captured_at != manifest_artifact.captured_at
            || item.environment != manifest_artifact.environment
            || item.verification_command != manifest_verification_command
            || !manifest_archive_targets.contains(&item.archive_target)
        {
            return Err("archive item does not match the sealed evidence manifest".into());
        }
        if let Some(packet) = &work.packet {
            let deliverable = packet
                .deliverables
                .iter()
                .find(|deliverable| deliverable.id == item.artifact_id)
                .ok_or_else(|| "archive item is not declared by the WorkPacket".to_string())?;
            if deliverable.kind != item.kind
                || !packet.archive_targets.iter().any(|target| {
                    target.team_id == item.archive_target.team_id
                        && target.node_id == item.archive_target.node_id
                })
            {
                return Err("archive item does not match its WorkPacket deliverable/target".into());
            }
        }
        let expected_id = format!(
            "{}:{}:{}:{}:{}:{}",
            item.work_id,
            item.bundle_id,
            item.revision,
            item.artifact_id,
            item.archive_target.team_id,
            item.archive_target.node_id
        );
        if item.id != expected_id {
            return Err("archive item ID is not canonical".into());
        }
        let artifact_key = format!(
            "{}:{}:{}:{}",
            item.work_id, item.bundle_id, item.revision, item.artifact_id
        );
        let signature = serde_json::to_string(&(
            &item.sha256,
            item.size,
            &item.uri,
            &item.kind,
            &item.media_type,
            &item.captured_at,
            &item.environment,
            &item.verification_command,
        ))
        .map_err(|error| error.to_string())?;
        if artifact_signatures
            .insert(artifact_key.clone(), signature.clone())
            .is_some_and(|previous| previous != signature)
        {
            return Err("archive targets disagree about the same artifact".into());
        }
        archived_artifacts
            .entry(item.work_id.as_str())
            .or_default()
            .insert(artifact_key);
    }
    for (work_id, artifacts) in archived_artifacts {
        let evidence_count = work_by_id[work_id]
            .evidence
            .as_ref()
            .unwrap()
            .artifact_count;
        if artifacts.len() as u64 > evidence_count {
            return Err("archive artifact count exceeds sealed evidence".into());
        }
    }
    if archive_ids.len() != expected_archive_ids.len()
        || expected_archive_ids
            .iter()
            .any(|id| !archive_ids.contains(id.as_str()))
    {
        return Err("archiveItems do not exactly cover sealed evidence archive targets".into());
    }

    Ok(ValidationMeta {
        generated_at,
        legacy_degraded,
        archive_profile_mismatch,
    })
}

fn validate_append_only(
    previous: &OperationsProjection,
    candidate: &OperationsProjection,
) -> Result<(), String> {
    if candidate.included_through_event_sequence < previous.included_through_event_sequence {
        return Err("Agent OS operations sequence regressed".into());
    }
    let previous_generated = canonical_timestamp(&previous.generated_at, "cached generatedAt")?;
    let candidate_generated =
        canonical_timestamp(&candidate.generated_at, "candidate generatedAt")?;
    if candidate_generated < previous_generated {
        return Err("Agent OS projection generation time regressed".into());
    }
    if candidate.included_through_event_sequence == previous.included_through_event_sequence {
        if candidate.work_items != previous.work_items
            || candidate.review_queue != previous.review_queue
            || candidate.provider_data != previous.provider_data
            || candidate.providers != previous.providers
            || candidate.archive_items != previous.archive_items
        {
            return Err("Agent OS ledger core changed at the same sequence".into());
        }
        return Ok(());
    }
    let candidate_work = candidate
        .work_items
        .iter()
        .map(|work| (work.work_id.as_str(), work))
        .collect::<HashMap<_, _>>();
    for old in &previous.work_items {
        let new = candidate_work
            .get(old.work_id.as_str())
            .ok_or_else(|| format!("existing work disappeared: {}", old.work_id))?;
        if old.project_id != new.project_id
            || old.title != new.title
            || old.risk_level != new.risk_level
            || old.scope != new.scope
            || old.packet_digest != new.packet_digest
            || old.packet != new.packet
            || old.producer_principal_id != new.producer_principal_id
            || new.history.len() < old.history.len()
            || new.history[..old.history.len()] != old.history
        {
            return Err(format!(
                "existing work history was rewritten: {}",
                old.work_id
            ));
        }
        if new.history.len() == old.history.len() {
            if old != *new {
                return Err(format!(
                    "existing work snapshot was rewritten: {}",
                    old.work_id
                ));
            }
            continue;
        }
        let suffix = &new.history[old.history.len()..];
        let has = |event_type: &str| suffix.iter().any(|event| event.event_type == event_type);
        if ((!has("WorkRouted") && !has("WorkRetried"))
            && (old.team_id != new.team_id
                || old.required_team_ids != new.required_team_ids
                || old.route != new.route))
            || (!has("WorkStarted") && old.started_at != new.started_at)
            || (!has("EvidenceSealed") && old.evidence != new.evidence)
            || (!has("ReviewAccepted") && old.review != new.review)
            || (!has("WorkFailed") && !has("WorkRetried") && old.failure != new.failure)
            || (!has("WorkCancelled") && old.cancellation != new.cancellation)
            || (!has("PromotionProposed") && old.promotion != new.promotion)
            || (!has("RepresentativeApproved") && old.approval != new.approval)
            || (!has("WorkExecutionApproved") && old.execution_approval != new.execution_approval)
            || (!has("WorkCompleted")
                && !has("KnowledgePromoted")
                && old.completed_at != new.completed_at)
        {
            return Err(format!(
                "existing work state changed without a matching event: {}",
                old.work_id
            ));
        }
    }
    let candidate_archives = candidate
        .archive_items
        .iter()
        .map(|item| (item.id.as_str(), item))
        .collect::<HashMap<_, _>>();
    for old in &previous.archive_items {
        if candidate_archives.get(old.id.as_str()).copied() != Some(old) {
            return Err(format!("existing archive item was rewritten: {}", old.id));
        }
    }
    Ok(())
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OperationsReadState {
    pub health: String,
    pub data_origin: String,
    pub trust_status: String,
    pub message: String,
    pub source_label: String,
    pub generated_at: Option<String>,
    pub included_through_event_sequence: Option<u64>,
    pub registry_revision: Option<String>,
    pub warnings: Vec<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OperationsOverviewResponse {
    pub schema_version: String,
    pub state: OperationsReadState,
    pub is_empty: bool,
    pub teams: Vec<OperationsTeam>,
    pub work_items: Vec<OperationsWorkItem>,
    pub review_queue: Vec<OperationsReviewQueueItem>,
    pub provider_data: Option<ProviderData>,
    pub providers: Vec<ProviderAssignmentSnapshot>,
    pub archive_item_count: usize,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OperationsWorkDetailResponse {
    pub schema_version: String,
    pub state: OperationsReadState,
    pub item: Option<OperationsWorkItem>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OperationsProvidersResponse {
    pub schema_version: String,
    pub state: OperationsReadState,
    pub provider_data: Option<ProviderData>,
    pub providers: Vec<ProviderAssignmentSnapshot>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OperationsArchiveResponse {
    pub schema_version: String,
    pub state: OperationsReadState,
    pub team_id: String,
    pub node_id: Option<String>,
    pub items: Vec<OperationsArchiveItem>,
}

enum OperationsSource {
    Endpoint(Url),
    File(PathBuf),
}

impl OperationsSource {
    fn data_origin(&self) -> &'static str {
        match self {
            Self::Endpoint(_) => "live",
            Self::File(_) => "file-snapshot",
        }
    }
}

struct OperationsRuntimeConfig {
    source: OperationsSource,
    label: String,
}

impl OperationsRuntimeConfig {
    fn load() -> Result<Self, String> {
        let path = env::var("AIBRAIN_AGENT_OS_OPERATIONS_PATH").ok();
        let endpoint = env::var("AIBRAIN_AGENT_OS_OPERATIONS_URL").ok();
        if path.is_some() && endpoint.is_some() {
            return Err("Agent OS operations path and URL cannot both be configured".into());
        }
        if let Some(path) = path {
            let path = PathBuf::from(path);
            if !path.is_absolute() {
                return Err("Agent OS operations path must be absolute".into());
            }
            return Ok(Self {
                label: format!(
                    "로컬 파일 · {}",
                    path.file_name()
                        .and_then(|value| value.to_str())
                        .unwrap_or("operations.json")
                ),
                source: OperationsSource::File(path),
            });
        }
        let raw = endpoint.unwrap_or_else(|| "http://127.0.0.1:8787/api/operations".to_string());
        let url = Url::parse(&raw).map_err(|_| "Agent OS operations URL is invalid")?;
        if url.scheme() != "http"
            || url.host_str() != Some("127.0.0.1")
            || url.port().is_none()
            || url.path() != "/api/operations"
            || url.query().is_some()
            || url.fragment().is_some()
            || !url.username().is_empty()
            || url.password().is_some()
        {
            return Err(
                "Agent OS operations URL must be exact loopback HTTP /api/operations".into(),
            );
        }
        Ok(Self {
            label: format!("Agent OS localhost · {}", url.port().unwrap()),
            source: OperationsSource::Endpoint(url),
        })
    }
}

enum FetchFailure {
    Unavailable(String),
    Invalid(String),
}

fn fetch_operations(source: &OperationsSource) -> Result<Vec<u8>, FetchFailure> {
    match source {
        OperationsSource::File(path) => {
            let metadata = fs::metadata(path).map_err(|_| {
                FetchFailure::Unavailable("Agent OS operations 파일을 읽을 수 없습니다".into())
            })?;
            if !metadata.is_file() {
                return Err(FetchFailure::Invalid(
                    "Agent OS operations source is not a file".into(),
                ));
            }
            if metadata.len() == 0 || metadata.len() > MAX_BODY_BYTES as u64 {
                return Err(FetchFailure::Invalid(
                    "Agent OS operations file size is invalid".into(),
                ));
            }
            fs::read(path).map_err(|_| {
                FetchFailure::Unavailable("Agent OS operations 파일을 읽을 수 없습니다".into())
            })
        }
        OperationsSource::Endpoint(url) => {
            let client = Client::builder()
                .no_proxy()
                .redirect(Policy::none())
                .connect_timeout(StdDuration::from_millis(500))
                .timeout(StdDuration::from_secs(2))
                .build()
                .map_err(|_| {
                    FetchFailure::Unavailable("Agent OS localhost client unavailable".into())
                })?;
            let response = client
                .get(url.clone())
                .send()
                .map_err(|_| FetchFailure::Unavailable("Agent OS에 연결할 수 없습니다".into()))?;
            if response.status() != reqwest::StatusCode::OK {
                return Err(FetchFailure::Unavailable(format!(
                    "Agent OS가 HTTP {}를 반환했습니다",
                    response.status().as_u16()
                )));
            }
            if response
                .content_length()
                .is_some_and(|length| length == 0 || length > MAX_BODY_BYTES as u64)
            {
                return Err(FetchFailure::Invalid(
                    "Agent OS operations response size is invalid".into(),
                ));
            }
            let mut bytes = Vec::new();
            response
                .take((MAX_BODY_BYTES + 1) as u64)
                .read_to_end(&mut bytes)
                .map_err(|_| {
                    FetchFailure::Unavailable("Agent OS operations 응답을 읽지 못했습니다".into())
                })?;
            if bytes.is_empty() || bytes.len() > MAX_BODY_BYTES {
                return Err(FetchFailure::Invalid(
                    "Agent OS operations response size is invalid".into(),
                ));
            }
            Ok(bytes)
        }
    }
}

fn archive_node_map(root: &Path) -> Result<BTreeMap<String, BTreeSet<String>>, String> {
    let profiles = team_archives::load_archive_profiles_at(root)
        .map_err(|error| format!("팀 아카이브 프로필을 검증할 수 없습니다: {error}"))?;
    Ok(profiles
        .into_iter()
        .map(|profile| {
            (
                profile.team_id,
                profile.nodes.into_iter().map(|node| node.id).collect(),
            )
        })
        .collect())
}

struct LoadOutcome {
    health: String,
    data_origin: String,
    message: String,
    source_label: String,
    projection: Option<OperationsProjection>,
    warnings: Vec<String>,
}

impl LoadOutcome {
    fn state(&self) -> OperationsReadState {
        OperationsReadState {
            health: self.health.clone(),
            data_origin: self.data_origin.clone(),
            trust_status: "local-unsigned-operational".into(),
            message: self.message.clone(),
            source_label: self.source_label.clone(),
            generated_at: self
                .projection
                .as_ref()
                .map(|projection| projection.generated_at.clone()),
            included_through_event_sequence: self
                .projection
                .as_ref()
                .map(|projection| projection.included_through_event_sequence),
            registry_revision: self
                .projection
                .as_ref()
                .map(|projection| projection.registry_revision.clone()),
            warnings: self.warnings.clone(),
        }
    }

    fn fallback(
        health: &str,
        message: String,
        source_label: String,
        cached: Option<OperationsProjection>,
        mut warnings: Vec<String>,
    ) -> Self {
        if cached.is_some() {
            warnings.push(
                "마지막 검증 캐시를 표시하지만 현재 Agent OS 상태로 간주하지 않습니다".into(),
            );
        }
        Self {
            health: health.into(),
            data_origin: if cached.is_some() { "cache" } else { "none" }.into(),
            message,
            source_label,
            projection: cached,
            warnings,
        }
    }
}

fn validated_cached_projection(
    bytes: Option<&[u8]>,
    now: DateTime<Utc>,
    archive_nodes: &BTreeMap<String, BTreeSet<String>>,
) -> Result<Option<OperationsProjection>, String> {
    let Some(bytes) = bytes else { return Ok(None) };
    let projection = parse_projection(bytes)
        .map_err(|error| format!("durable Agent OS cache JSON is invalid: {error}"))?;
    validate_projection(&projection, now, Some(archive_nodes))
        .map_err(|error| format!("durable Agent OS cache contract is invalid: {error}"))?;
    Ok(Some(projection))
}

enum SnapshotReceiptOutcome {
    Stored,
    Conflict {
        reason: String,
        latest: Option<OperationsProjection>,
    },
}

fn persist_operations_snapshot(
    store: &mut Store,
    mut expected_bytes: Option<Vec<u8>>,
    candidate: &OperationsProjection,
    now: DateTime<Utc>,
    archive_nodes: &BTreeMap<String, BTreeSet<String>>,
) -> Result<SnapshotReceiptOutcome, String> {
    const MAX_CAS_ATTEMPTS: usize = 4;
    let candidate_bytes = serde_json::to_vec(candidate).map_err(|error| error.to_string())?;
    let accepted_at = now.to_rfc3339_opts(SecondsFormat::Millis, true);
    let mut latest_projection = None;

    for _ in 0..MAX_CAS_ATTEMPTS {
        if store
            .compare_and_swap_external_snapshot(
                OPERATIONS_CACHE_KEY,
                expected_bytes.as_deref(),
                &candidate_bytes,
                &accepted_at,
            )
            .map_err(|error| error.to_string())?
        {
            return Ok(SnapshotReceiptOutcome::Stored);
        }

        let latest_bytes = store
            .external_snapshot(OPERATIONS_CACHE_KEY)
            .map_err(|error| error.to_string())?;
        if latest_bytes.as_deref() == Some(candidate_bytes.as_slice()) {
            return Ok(SnapshotReceiptOutcome::Stored);
        }
        let latest = match validated_cached_projection(latest_bytes.as_deref(), now, archive_nodes)
        {
            Ok(value) => value,
            Err(error) => {
                return Ok(SnapshotReceiptOutcome::Conflict {
                    reason: format!("경쟁 중 durable Agent OS 기준 캐시가 손상되었습니다: {error}"),
                    latest: None,
                })
            }
        };
        if let Some(latest) = &latest {
            if let Err(error) = validate_append_only(latest, candidate) {
                return Ok(SnapshotReceiptOutcome::Conflict {
                    reason: format!(
                        "경쟁 중 갱신된 Agent OS 기준점에 대한 append-only 검증 실패: {error}"
                    ),
                    latest: Some(latest.clone()),
                });
            }
        }
        latest_projection = latest;
        expected_bytes = latest_bytes;
    }

    Ok(SnapshotReceiptOutcome::Conflict {
        reason: "Agent OS durable receipt가 반복적인 동시 갱신으로 저장되지 않았습니다".into(),
        latest: latest_projection,
    })
}

fn load_operations(
    store: &mut Store,
    now: DateTime<Utc>,
    archive_nodes: &BTreeMap<String, BTreeSet<String>>,
) -> Result<LoadOutcome, String> {
    let cached_bytes = store
        .external_snapshot(OPERATIONS_CACHE_KEY)
        .map_err(|error| error.to_string())?;
    let cached = match validated_cached_projection(cached_bytes.as_deref(), now, archive_nodes) {
        Ok(value) => value,
        Err(error) => {
            return Ok(LoadOutcome::fallback(
                "invalid",
                format!("Agent OS append-only 기준 캐시가 손상되었습니다: {error}"),
                "aibrain durable receipt".into(),
                None,
                vec!["과거 기준점을 복구하거나 명시적으로 재기준화하기 전에는 새 원장을 신뢰하지 않습니다".into()],
            ))
        }
    };
    let config = match OperationsRuntimeConfig::load() {
        Ok(value) => value,
        Err(error) => {
            return Ok(LoadOutcome::fallback(
                "invalid",
                error,
                "Agent OS 구성 오류".into(),
                cached,
                vec![],
            ))
        }
    };
    let bytes = match fetch_operations(&config.source) {
        Ok(value) => value,
        Err(FetchFailure::Unavailable(error)) => {
            return Ok(LoadOutcome::fallback(
                "unavailable",
                error,
                config.label,
                cached,
                vec![],
            ))
        }
        Err(FetchFailure::Invalid(error)) => {
            return Ok(LoadOutcome::fallback(
                "invalid",
                error,
                config.label,
                cached,
                vec![],
            ))
        }
    };
    let data_origin = config.source.data_origin().to_string();
    let projection = match parse_projection(&bytes) {
        Ok(value) => value,
        Err(error) => {
            return Ok(LoadOutcome::fallback(
                "invalid",
                format!("Agent OS operations JSON이 유효하지 않습니다: {error}"),
                config.label,
                cached,
                vec![],
            ))
        }
    };
    let meta = match validate_projection(&projection, now, Some(archive_nodes)) {
        Ok(value) => value,
        Err(error) => {
            return Ok(LoadOutcome::fallback(
                "invalid",
                format!("Agent OS operations 계약 검증 실패: {error}"),
                config.label,
                cached,
                vec![],
            ))
        }
    };
    if let Some(previous) = &cached {
        if let Err(error) = validate_append_only(previous, &projection) {
            return Ok(LoadOutcome::fallback(
                "invalid",
                format!("Agent OS append-only 검증 실패: {error}"),
                config.label,
                cached,
                vec![],
            ));
        }
    }
    match persist_operations_snapshot(
        store,
        cached_bytes,
        &projection,
        now,
        archive_nodes,
    ) {
        Ok(SnapshotReceiptOutcome::Stored) => {}
        Ok(SnapshotReceiptOutcome::Conflict { reason, latest }) => {
            return Ok(LoadOutcome::fallback(
                "invalid",
                reason,
                config.label,
                latest.or(cached),
                vec!["경쟁 중 최신 durable 기준점을 보존했으며 현재 응답은 정상 상태로 승격하지 않았습니다".into()],
            ))
        }
        Err(error) => {
            return Ok(LoadOutcome {
                health: "invalid".into(),
                data_origin: "live".into(),
                message: format!("검증 결과의 durable receipt를 저장하지 못했습니다: {error}"),
                source_label: config.label,
                projection: Some(projection),
                warnings: vec!["현재 데이터는 정상 상태로 승격되지 않았습니다".into()],
            })
        }
    }
    let stale = now.signed_duration_since(meta.generated_at).num_seconds() > STALE_AFTER_SECONDS;
    let mut warnings = vec![
        "이 원장은 로컬 unsigned 운영 관측이며 지식 승격이나 실행 권한으로 사용하지 않습니다"
            .into(),
        "provider 목록은 최신 기록 라우트의 배정 스냅샷이며 실시간 가용성이 아닙니다".into(),
    ];
    if meta.legacy_degraded {
        warnings.push("레거시 WorkPacket 또는 라우트 provenance가 포함되어 있습니다".into());
    }
    if meta.archive_profile_mismatch {
        warnings.push("일부 Agent OS archive target이 현재 aibrain 탐색 분류에 없어 원장 상세에서만 표시됩니다".into());
    }
    Ok(LoadOutcome {
        health: if stale || meta.legacy_degraded || meta.archive_profile_mismatch {
            "stale"
        } else {
            "healthy"
        }
        .into(),
        data_origin,
        message: if meta.legacy_degraded || meta.archive_profile_mismatch {
            "검증된 원장이지만 provenance 또는 archive 분류 불일치가 있어 저하 상태로 표시합니다"
                .into()
        } else if stale {
            "Agent OS 원장이 90초 이상 갱신되지 않았습니다".into()
        } else if projection.work_items.is_empty() {
            "Agent OS가 정상이며 아직 기록된 작업이 없습니다".into()
        } else {
            "Agent OS 원장과 아카이브 참조를 검증했습니다".into()
        },
        source_label: config.label,
        projection: Some(projection),
        warnings,
    })
}

fn runtime_outcome() -> Result<LoadOutcome, String> {
    let root = scanner::repo_root().map_err(|error| error.to_string())?;
    let nodes = archive_node_map(&root)?;
    let mut store = Store::open().map_err(|error| error.to_string())?;
    load_operations(&mut store, Utc::now(), &nodes)
}

#[tauri::command]
pub fn agent_os_operations_overview() -> Result<OperationsOverviewResponse, String> {
    let outcome = runtime_outcome()?;
    let state = outcome.state();
    let projection = outcome.projection;
    Ok(OperationsOverviewResponse {
        schema_version: "aibrain-agent-os-operations/v1".into(),
        is_empty: projection
            .as_ref()
            .is_none_or(|value| value.work_items.is_empty()),
        teams: projection
            .as_ref()
            .map(|value| value.teams.clone())
            .unwrap_or_default(),
        work_items: projection
            .as_ref()
            .map(|value| value.work_items.clone())
            .unwrap_or_default(),
        review_queue: projection
            .as_ref()
            .map(|value| value.review_queue.clone())
            .unwrap_or_default(),
        provider_data: projection.as_ref().map(|value| value.provider_data.clone()),
        providers: projection
            .as_ref()
            .map(|value| value.providers.clone())
            .unwrap_or_default(),
        archive_item_count: projection
            .as_ref()
            .map(|value| value.archive_items.len())
            .unwrap_or(0),
        state,
    })
}

#[tauri::command]
pub fn agent_os_work_detail(work_id: String) -> Result<OperationsWorkDetailResponse, String> {
    safe_id(&work_id, "workId")?;
    let outcome = runtime_outcome()?;
    let state = outcome.state();
    let item = outcome.projection.and_then(|projection| {
        projection
            .work_items
            .into_iter()
            .find(|item| item.work_id == work_id)
    });
    Ok(OperationsWorkDetailResponse {
        schema_version: "aibrain-agent-os-work-detail/v1".into(),
        state,
        item,
    })
}

#[tauri::command]
pub fn agent_os_provider_assignments() -> Result<OperationsProvidersResponse, String> {
    let outcome = runtime_outcome()?;
    let state = outcome.state();
    let projection = outcome.projection;
    Ok(OperationsProvidersResponse {
        schema_version: "aibrain-agent-os-provider-assignments/v1".into(),
        state,
        provider_data: projection.as_ref().map(|value| value.provider_data.clone()),
        providers: projection.map(|value| value.providers).unwrap_or_default(),
    })
}

#[tauri::command]
pub fn agent_os_archive_items(
    team_id: String,
    node_id: Option<String>,
) -> Result<OperationsArchiveResponse, String> {
    if !is_team_id(&team_id) {
        return Err("알 수 없는 팀입니다".into());
    }
    if let Some(node_id) = &node_id {
        safe_id(node_id, "archive nodeId")?;
    }
    let outcome = runtime_outcome()?;
    let state = outcome.state();
    let items = outcome
        .projection
        .map(|projection| {
            projection
                .archive_items
                .into_iter()
                .filter(|item| {
                    item.archive_target.team_id == team_id
                        && node_id
                            .as_ref()
                            .is_none_or(|node| item.archive_target.node_id == *node)
                })
                .collect()
        })
        .unwrap_or_default();
    Ok(OperationsArchiveResponse {
        schema_version: "aibrain-agent-os-archive-items/v1".into(),
        state,
        team_id,
        node_id,
        items,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{SystemTime, UNIX_EPOCH};

    #[test]
    fn bounded_text_counts_utf16_units_like_the_node_producer() {
        // 생산자(Node `requiredText`)가 통과시키는 한글 300자는 소비자도 통과해야 한다.
        // 바이트로 세던 구현에서는 900바이트라 거부돼 운영 화면 전체가 실패했다.
        let korean = "가".repeat(300);
        assert_eq!(korean.encode_utf16().count(), 300);
        assert!(korean.len() > 300, "한글 300자는 바이트로는 300을 넘는다");
        assert!(bounded_text(&korean, "work title", 300).is_ok());

        let too_long = "가".repeat(301);
        assert!(bounded_text(&too_long, "work title", 300).is_err());
        assert!(bounded_text("   ", "work title", 300).is_err());
        assert!(bounded_text("제목\0", "work title", 300).is_err());
    }

    fn golden_path() -> PathBuf {
        PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .join("../../../../agent-os/test/agent-os-operations-v1.golden.json")
    }

    fn golden_bytes() -> Vec<u8> {
        fs::read(golden_path()).expect("Agent OS operations golden fixture must exist")
    }

    fn golden() -> OperationsProjection {
        parse_projection(&golden_bytes()).expect("golden projection must parse")
    }

    fn legacy_golden_path() -> PathBuf {
        PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .join("../../../../agent-os/test/agent-os-operations-legacy-v1.golden.json")
    }

    fn legacy_golden_bytes() -> Vec<u8> {
        fs::read(legacy_golden_path())
            .expect("Agent OS legacy operations golden fixture must exist")
    }

    fn legacy_golden() -> OperationsProjection {
        parse_projection(&legacy_golden_bytes()).expect("legacy golden projection must parse")
    }

    fn validation_context() -> (DateTime<Utc>, BTreeMap<String, BTreeSet<String>>) {
        let now = canonical_timestamp("2026-08-31T00:00:00.000Z", "test now").unwrap();
        let root = scanner::repo_root().unwrap();
        (now, archive_node_map(&root).unwrap())
    }

    fn refresh_packet_digest(work: &mut OperationsWorkItem) {
        let digest_value = {
            let packet = work.packet.as_ref().unwrap();
            let mut value = serde_json::to_value(packet).unwrap();
            value.as_object_mut().unwrap().remove("packetDigest");
            canonical_digest(&value).unwrap()
        };
        work.packet.as_mut().unwrap().packet_digest = digest_value.clone();
        work.packet_digest = Some(digest_value.clone());
        work.route.as_mut().unwrap().packet_digest = digest_value;
    }

    fn refresh_evidence_manifest(projection: &mut OperationsProjection, work_id: &str) {
        let manifest_digest = {
            let work = projection
                .work_items
                .iter_mut()
                .find(|work| work.work_id == work_id)
                .unwrap();
            let evidence = work.evidence.as_mut().unwrap();
            evidence.artifact_count = evidence.artifacts.len() as u64;
            let manifest = serde_json::json!({
                "bundleId": &evidence.bundle_id,
                "revision": evidence.revision,
                "artifacts": &evidence.artifacts,
            });
            let digest = canonical_digest(&manifest).unwrap();
            evidence.manifest_digest = digest.clone();
            if let Some(review) = &mut work.review {
                review.manifest_digest = digest.clone();
            }
            if let Some(promotion) = &mut work.promotion {
                promotion.manifest_digest = digest.clone();
            }
            digest
        };
        for item in projection
            .archive_items
            .iter_mut()
            .filter(|item| item.work_id == work_id)
        {
            item.manifest_digest = manifest_digest.clone();
        }
    }

    fn append_independent_open_work(projection: &mut OperationsProjection) {
        let occurred_at = "2026-08-31T00:00:01.000Z".to_string();
        projection.work_items.push(OperationsWorkItem {
            work_id: "work-2".into(),
            project_id: None,
            title: "Independent new work".into(),
            status: "OPEN".into(),
            risk_level: "low".into(),
            scope: "project".into(),
            team_id: Some("coding".into()),
            required_team_ids: vec!["coding".into()],
            event_count: 1,
            packet_digest: None,
            packet: None,
            producer_principal_id: Some("producer-b".into()),
            started_at: None,
            updated_at: occurred_at.clone(),
            route: None,
            evidence: None,
            review: None,
            rejection: None,
            failure: None,
            cancellation: None,
            promotion: None,
            approval: None,
            execution_approval: None,
            completed_at: None,
            history: vec![OperationsHistoryEvent {
                event_id: "event-open-2".into(),
                sequence: 7,
                event_type: "WorkItemOpened".into(),
                occurred_at,
                actor_principal_id: "producer-b".into(),
            }],
        });
        projection.included_through_event_sequence = 7;
        projection.generated_at = "2026-08-31T00:00:01.000Z".into();
        projection
            .teams
            .iter_mut()
            .find(|team| team.id == "coding")
            .unwrap()
            .counts
            .active += 1;
    }

    #[test]
    fn current_agent_os_golden_is_strict_complete_and_cross_runtime_valid() {
        let (now, nodes) = validation_context();
        let projection = golden();
        let meta = validate_projection(&projection, now, Some(&nodes)).unwrap();
        assert!(!meta.legacy_degraded);
        assert_eq!(projection.teams.len(), TEAM_IDS.len());
        assert_eq!(projection.included_through_event_sequence, 6);
        assert_eq!(projection.archive_items.len(), 1);
    }

    #[test]
    fn legacy_schema_v1_evidence_fixture_round_trips_as_explicit_degraded_data() {
        let (now, nodes) = validation_context();
        let bytes = legacy_golden_bytes();
        let value: Value = serde_json::from_slice(&bytes).unwrap();
        let artifact = value["workItems"][0]["evidence"]["artifacts"][0]
            .as_object()
            .unwrap();
        for current_only in [
            "verificationCommand",
            "archiveTargets",
            "sourceRelativePath",
            "sealedRelativePath",
        ] {
            assert!(!artifact.contains_key(current_only));
        }

        let parsed = parse_projection(&bytes).expect("official legacy fixture must deserialize");
        let meta = validate_projection(&parsed, now, Some(&nodes))
            .expect("official legacy fixture must validate in degraded mode");
        assert!(meta.legacy_degraded);
        assert!(parsed.work_items[0].route.is_none());
        assert!(parsed.work_items[0].packet.is_none());
        assert_eq!(parsed.work_items[0].status, "EVIDENCE_SEALED");
        assert_eq!(
            parsed.work_items[0]
                .history
                .iter()
                .map(|event| event.event_type.as_str())
                .collect::<Vec<_>>(),
            ["WorkItemOpened", "WorkStarted", "EvidenceSealed"]
        );
        assert_eq!(
            parsed.work_items[0].evidence.as_ref().unwrap().artifacts[0].uri,
            "artifact://tests/result.json"
        );
        assert!(matches!(
            parsed.work_items[0].evidence.as_ref().unwrap().artifacts[0].sealing,
            OperationsEvidenceArtifactSealing::LegacyV1
        ));

        for uri in [
            "https://example.test/result.json",
            "artifact://../secret",
            "artifact://tests\\secret",
        ] {
            let mut invalid = legacy_golden();
            invalid.work_items[0].evidence.as_mut().unwrap().artifacts[0].uri = uri.into();
            refresh_evidence_manifest(&mut invalid, "legacy-work-1");
            invalid.review_queue[0].evidence = invalid.work_items[0].evidence.clone().unwrap();
            assert!(validate_projection(&invalid, now, Some(&nodes))
                .unwrap_err()
                .contains("traversal-free artifact://"));
        }
    }

    #[test]
    fn partial_or_current_projection_legacy_evidence_metadata_fails_closed() {
        let mut partial: Value = serde_json::from_slice(&golden_bytes()).unwrap();
        partial["workItems"][0]["evidence"]["artifacts"][0]
            .as_object_mut()
            .unwrap()
            .remove("sealedRelativePath");
        assert!(parse_projection(&serde_json::to_vec(&partial).unwrap())
            .unwrap_err()
            .contains("either complete current-v2 or absent legacy-v1"));

        let (now, nodes) = validation_context();
        let mut current = golden();
        current.work_items[0].evidence.as_mut().unwrap().artifacts[0].sealing =
            OperationsEvidenceArtifactSealing::LegacyV1;
        current.archive_items.clear();
        refresh_evidence_manifest(&mut current, "work-1");
        assert!(validate_projection(&current, now, Some(&nodes))
            .unwrap_err()
            .contains("not allowed on a current complete work projection"));

        let mut current_missing_started_at = golden();
        current_missing_started_at.work_items[0].started_at = None;
        assert!(
            validate_projection(&current_missing_started_at, now, Some(&nodes))
                .unwrap_err()
                .contains("lifecycle timestamps")
        );
    }

    #[test]
    fn producer_utf16_ordinal_and_provider_tuple_order_are_enforced() {
        assert_eq!(utf16_ordinal_cmp("B", "a"), Ordering::Less);
        assert_eq!(utf16_ordinal_cmp("😀", "\u{e000}"), Ordering::Less);
        assert_eq!(
            canonical_json(&serde_json::json!({"\u{e000}": 1, "😀": 2})).unwrap(),
            "{\"😀\":2,\"\u{e000}\":1}"
        );

        let (now, nodes) = validation_context();
        let mut mixed_work_ids = golden();
        append_independent_open_work(&mut mixed_work_ids);
        mixed_work_ids.work_items[1].work_id = "Work-2".into();
        mixed_work_ids.work_items.swap(0, 1);
        validate_projection(&mixed_work_ids, now, Some(&nodes)).unwrap();
        mixed_work_ids.work_items.swap(0, 1);
        assert!(validate_projection(&mixed_work_ids, now, Some(&nodes))
            .unwrap_err()
            .contains("sorted by workId"));

        let mut provider_order = golden();
        let route = provider_order.work_items[0].route.as_mut().unwrap();
        route.assignments[0].profile_id = "shared-profile".into();
        route.assignments[0].provider_family = "z-family".into();
        route.assignments[0].model = "A-model".into();
        route.assignments[1].profile_id = "shared-profile".into();
        route.assignments[1].provider_family = "B-family".into();
        route.assignments[1].model = "z-model".into();
        provider_order.providers = route
            .assignments
            .iter()
            .map(|assignment| ProviderAssignmentSnapshot {
                profile_id: assignment.profile_id.clone(),
                provider_family: assignment.provider_family.clone(),
                model: assignment.model.clone(),
                locality: assignment.locality.clone(),
                inventory_digest: route.inventory_digest.clone(),
                availability_observed_at: route.availability_observed_at.clone(),
                assignment_count: 1,
            })
            .collect();
        provider_order.providers.sort_by(provider_snapshot_cmp);
        assert_eq!(provider_order.providers[0].provider_family, "B-family");
        let review = provider_order.work_items[0].review.as_mut().unwrap();
        review.producer_provider_family = Some("z-family".into());
        review.reviewer_provider_family = Some("B-family".into());
        validate_projection(&provider_order, now, Some(&nodes)).unwrap();
        provider_order.providers.reverse();
        assert!(validate_projection(&provider_order, now, Some(&nodes))
            .unwrap_err()
            .contains("latest recorded route assignments"));
    }

    #[test]
    fn duplicate_keys_and_missing_required_nullable_fields_are_rejected() {
        let raw = String::from_utf8(golden_bytes()).unwrap();
        let duplicate = raw.replacen('{', "{\"schemaVersion\":\"agent-os-operations/v1\",", 1);
        assert!(parse_projection(duplicate.as_bytes())
            .unwrap_err()
            .contains("duplicate JSON key"));

        let mut value: Value = serde_json::from_str(&raw).unwrap();
        value["workItems"][0]
            .as_object_mut()
            .unwrap()
            .remove("failure");
        assert!(parse_projection(&serde_json::to_vec(&value).unwrap()).is_err());
    }

    #[test]
    fn schema_team_state_and_archive_mutations_fail_closed() {
        let (now, nodes) = validation_context();

        let mut wrong_schema = golden();
        wrong_schema.schema_version = "agent-os-operations/v2".into();
        assert!(validate_projection(&wrong_schema, now, Some(&nodes)).is_err());

        let mut duplicate_work = golden();
        duplicate_work
            .work_items
            .push(duplicate_work.work_items[0].clone());
        assert!(validate_projection(&duplicate_work, now, Some(&nodes)).is_err());

        let mut unknown_team = golden();
        unknown_team.teams[0].id = "unknown-team".into();
        assert!(validate_projection(&unknown_team, now, Some(&nodes)).is_err());

        let mut invalid_state = golden();
        invalid_state.work_items[0].status = "OPEN".into();
        assert!(validate_projection(&invalid_state, now, Some(&nodes)).is_err());

        let mut unsafe_uri = golden();
        unsafe_uri.archive_items[0].uri = "file:///C:/secret.txt".into();
        assert!(validate_projection(&unsafe_uri, now, Some(&nodes)).is_err());

        let mut unknown_node = golden();
        unknown_node.archive_items[0].archive_target.node_id = "not-a-real-node".into();
        unknown_node.archive_items[0].id = "work-1:bundle-1:1:result:coding:not-a-real-node".into();
        unknown_node.work_items[0]
            .packet
            .as_mut()
            .unwrap()
            .archive_targets[0]
            .node_id = "not-a-real-node".into();
        unknown_node.work_items[0]
            .evidence
            .as_mut()
            .unwrap()
            .artifacts[0]
            .current_archive_targets_mut()
            .unwrap()[0]
            .node_id = "not-a-real-node".into();
        refresh_packet_digest(&mut unknown_node.work_items[0]);
        refresh_evidence_manifest(&mut unknown_node, "work-1");
        assert!(
            validate_projection(&unknown_node, now, Some(&nodes))
                .unwrap()
                .archive_profile_mismatch
        );
    }

    #[test]
    fn actor_route_packet_and_timeline_boundaries_fail_closed() {
        let (now, nodes) = validation_context();

        let mut self_review = golden();
        let producer = self_review.work_items[0]
            .producer_principal_id
            .clone()
            .unwrap();
        self_review.work_items[0]
            .review
            .as_mut()
            .unwrap()
            .reviewer_principal_id = producer.clone();
        self_review.work_items[0]
            .history
            .iter_mut()
            .find(|event| event.event_type == "ReviewAccepted")
            .unwrap()
            .actor_principal_id = producer;
        assert!(validate_projection(&self_review, now, Some(&nodes))
            .unwrap_err()
            .contains("independent review"));

        let mut forged_grader = golden();
        forged_grader.work_items[0]
            .review
            .as_mut()
            .unwrap()
            .reviewer_provider_family = Some("qwen".into());
        assert!(validate_projection(&forged_grader, now, Some(&nodes))
            .unwrap_err()
            .contains("grading attribution"));

        let mut unattributed_review = golden();
        {
            let review = unattributed_review.work_items[0].review.as_mut().unwrap();
            review.reviewer_provider_family = None;
            review.producer_provider_family = None;
            review.independent_of_producer = None;
        }
        assert!(validate_projection(&unattributed_review, now, Some(&nodes))
            .unwrap_err()
            .contains("reviewerProviderFamily"));

        let mut missing_reviewer = golden();
        missing_reviewer.work_items[0]
            .route
            .as_mut()
            .unwrap()
            .assignments
            .iter_mut()
            .find(|assignment| assignment.team_id == "independent-review")
            .unwrap()
            .role = "collaborator".into();
        assert!(validate_projection(&missing_reviewer, now, Some(&nodes))
            .unwrap_err()
            .contains("responsibility"));

        let mut missing_capability = golden();
        missing_capability.work_items[0]
            .route
            .as_mut()
            .unwrap()
            .assignments
            .iter_mut()
            .find(|assignment| assignment.team_id == "coding")
            .unwrap()
            .capability_ids
            .clear();
        assert!(validate_projection(&missing_capability, now, Some(&nodes))
            .unwrap_err()
            .contains("WorkPacket capabilities"));

        let mut unsafe_route = golden();
        unsafe_route.work_items[0]
            .packet
            .as_mut()
            .unwrap()
            .constraints
            .external_writes = true;
        refresh_packet_digest(&mut unsafe_route.work_items[0]);
        assert!(validate_projection(&unsafe_route, now, Some(&nodes))
            .unwrap_err()
            .contains("WorkPacket boundary"));

        let mut future_event = golden();
        future_event.work_items[0].history[0].occurred_at = "2026-08-31T00:00:01.000Z".into();
        assert!(validate_projection(&future_event, now, Some(&nodes))
            .unwrap_err()
            .contains("after projection generation"));
    }

    #[test]
    fn provider_and_locality_policies_are_enforced_from_the_packet() {
        let (now, _) = validation_context();

        let mut independent_dynamic = golden().work_items.remove(0);
        independent_dynamic.packet.as_mut().unwrap().provider_policy = "independent-dynamic".into();
        refresh_packet_digest(&mut independent_dynamic);
        validate_packet(independent_dynamic.packet.as_ref().unwrap()).unwrap();

        let route_time = independent_dynamic
            .history
            .iter()
            .find(|event| event.event_type == "WorkRouted")
            .unwrap()
            .occurred_at
            .clone();
        independent_dynamic.route.as_mut().unwrap().review_policy =
            Some("independent-provider-family".into());
        validate_route(
            &independent_dynamic,
            independent_dynamic.route.as_ref().unwrap(),
            1,
            Some(&route_time),
            now,
        )
        .unwrap();

        let mut wrong_review_policy = independent_dynamic.clone();
        wrong_review_policy.route.as_mut().unwrap().review_policy =
            Some("independent-lineage".into());
        assert!(validate_route(
            &wrong_review_policy,
            wrong_review_policy.route.as_ref().unwrap(),
            1,
            Some(&route_time),
            now,
        )
        .unwrap_err()
        .contains("reviewPolicy"));

        let producer_family = independent_dynamic
            .route
            .as_ref()
            .unwrap()
            .assignments
            .iter()
            .find(|assignment| assignment.role == "producer")
            .unwrap()
            .provider_family
            .clone();
        independent_dynamic
            .route
            .as_mut()
            .unwrap()
            .assignments
            .iter_mut()
            .find(|assignment| assignment.role == "independent-reviewer")
            .unwrap()
            .provider_family = producer_family;
        assert!(validate_route(
            &independent_dynamic,
            independent_dynamic.route.as_ref().unwrap(),
            1,
            Some(&route_time),
            now,
        )
        .unwrap_err()
        .contains("independent review boundary"));

        let mut non_local = golden().work_items.remove(0);
        let route_time = non_local
            .history
            .iter()
            .find(|event| event.event_type == "WorkRouted")
            .unwrap()
            .occurred_at
            .clone();
        non_local.route.as_mut().unwrap().locality_policy = Some("local-preferred".into());
        assert!(validate_route(
            &non_local,
            non_local.route.as_ref().unwrap(),
            1,
            Some(&route_time),
            now,
        )
        .unwrap_err()
        .contains("local-required"));

        non_local.route.as_mut().unwrap().locality_policy = Some("local-required".into());
        non_local
            .route
            .as_mut()
            .unwrap()
            .assignments
            .iter_mut()
            .find(|assignment| assignment.role == "independent-reviewer")
            .unwrap()
            .locality = "cloud".into();
        assert!(validate_route(
            &non_local,
            non_local.route.as_ref().unwrap(),
            1,
            Some(&route_time),
            now,
        )
        .unwrap_err()
        .contains("every route assignment"));

        for provider_policy in ["cloud-required", "independent-cloud"] {
            let mut cloud = golden().work_items.remove(0);
            let packet = cloud.packet.as_mut().unwrap();
            packet.provider_policy = provider_policy.into();
            packet.constraints.network = "allowed".into();
            packet.constraints.data_policy = "project-confidential".into();
            refresh_packet_digest(&mut cloud);
            let route = cloud.route.as_mut().unwrap();
            route.locality_policy = Some("cloud-required".into());
            route.review_policy = Some(
                if provider_policy == "independent-cloud" {
                    "independent-provider-family"
                } else {
                    "independent-lineage"
                }
                .into(),
            );
            for assignment in &mut route.assignments {
                assignment.locality = "cloud".into();
            }
            let route_time = cloud
                .history
                .iter()
                .find(|event| event.event_type == "WorkRouted")
                .unwrap()
                .occurred_at
                .clone();
            validate_route(
                &cloud,
                cloud.route.as_ref().unwrap(),
                1,
                Some(&route_time),
                now,
            )
            .unwrap();

            cloud.route.as_mut().unwrap().assignments[0].locality = "local".into();
            assert!(validate_route(
                &cloud,
                cloud.route.as_ref().unwrap(),
                1,
                Some(&route_time),
                now,
            )
            .unwrap_err()
            .contains("every route assignment to be cloud"));
        }
    }

    #[test]
    fn packet_archive_targets_are_composite_unique_and_sorted() {
        let mut duplicate = golden().work_items.remove(0);
        let target = duplicate.packet.as_ref().unwrap().archive_targets[0].clone();
        duplicate
            .packet
            .as_mut()
            .unwrap()
            .archive_targets
            .push(target);
        refresh_packet_digest(&mut duplicate);
        assert!(validate_packet(duplicate.packet.as_ref().unwrap())
            .unwrap_err()
            .contains("uniquely sorted"));

        let mut unsorted = golden().work_items.remove(0);
        unsorted.packet.as_mut().unwrap().archive_targets.insert(
            0,
            ArchiveTarget {
                team_id: "research".into(),
                node_id: "source-validation".into(),
            },
        );
        refresh_packet_digest(&mut unsorted);
        assert!(validate_packet(unsorted.packet.as_ref().unwrap())
            .unwrap_err()
            .contains("uniquely sorted"));
    }

    #[test]
    fn promotion_and_archive_must_remain_bound_to_approval_and_packet() {
        let (now, nodes) = validation_context();

        let mut undeclared = golden();
        undeclared.archive_items[0].artifact_id = "undeclared".into();
        undeclared.archive_items[0].id = "work-1:bundle-1:1:undeclared:coding:testing".into();
        assert!(validate_projection(&undeclared, now, Some(&nodes))
            .unwrap_err()
            .contains("sealed evidence manifest"));

        let mut wrong_target = golden();
        wrong_target.archive_items[0].archive_target.node_id = "architecture".into();
        wrong_target.archive_items[0].id = "work-1:bundle-1:1:result:coding:architecture".into();
        assert!(validate_projection(&wrong_target, now, Some(&nodes))
            .unwrap_err()
            .contains("sealed evidence manifest"));

        let mut tampered_manifest = golden();
        tampered_manifest.work_items[0]
            .evidence
            .as_mut()
            .unwrap()
            .artifacts[0]
            .size += 1;
        assert!(validate_projection(&tampered_manifest, now, Some(&nodes))
            .unwrap_err()
            .contains("manifest digest"));

        let mut archive_manifest_mismatch = golden();
        archive_manifest_mismatch.archive_items[0].size += 1;
        assert!(
            validate_projection(&archive_manifest_mismatch, now, Some(&nodes))
                .unwrap_err()
                .contains("sealed evidence manifest")
        );

        let mut missing_archive_target = golden();
        missing_archive_target.archive_items.clear();
        assert!(
            validate_projection(&missing_archive_target, now, Some(&nodes))
                .unwrap_err()
                .contains("exactly cover")
        );

        let mut high_risk = golden();
        high_risk.work_items[0].risk_level = "high".into();
        high_risk.work_items[0].packet.as_mut().unwrap().risk_level = "high".into();
        high_risk.work_items[0]
            .route
            .as_mut()
            .unwrap()
            .review_policy = Some("independent-provider-family".into());
        refresh_packet_digest(&mut high_risk.work_items[0]);
        let promotion_payload = serde_json::json!({
            "workId": "work-1",
            "bundleId": "bundle-1",
            "revision": 1,
            "manifestDigest": high_risk.work_items[0].evidence.as_ref().unwrap().manifest_digest,
            "proposal": {"target": "domains/code"},
            "riskLevel": "high",
            "scope": "project",
        });
        let promotion_digest = canonical_digest(&promotion_payload).unwrap();
        high_risk.work_items[0].promotion = Some(OperationsPromotion {
            proposal: serde_json::json!({"target": "domains/code"}),
            promotion_digest,
            bundle_id: "bundle-1".into(),
            revision: 1,
            manifest_digest: high_risk.work_items[0]
                .evidence
                .as_ref()
                .unwrap()
                .manifest_digest
                .clone(),
        });
        high_risk.work_items[0].status = "KNOWLEDGE_PROMOTED".into();
        high_risk.work_items[0].event_count = 8;
        high_risk.work_items[0].history.extend([
            OperationsHistoryEvent {
                event_id: "event-propose".into(),
                sequence: 7,
                event_type: "PromotionProposed".into(),
                occurred_at: "2026-08-31T00:00:00.000Z".into(),
                actor_principal_id: "steward-a".into(),
            },
            OperationsHistoryEvent {
                event_id: "event-promote".into(),
                sequence: 8,
                event_type: "KnowledgePromoted".into(),
                occurred_at: "2026-08-31T00:00:00.000Z".into(),
                actor_principal_id: "steward-a".into(),
            },
        ]);
        high_risk.work_items[0].updated_at = "2026-08-31T00:00:00.000Z".into();
        high_risk.included_through_event_sequence = 8;
        assert!(validate_projection(&high_risk, now, Some(&nodes))
            .unwrap_err()
            .contains("representative approval"));
    }

    fn rejected_review_projection() -> OperationsProjection {
        let mut projection = golden();
        let work = &mut projection.work_items[0];
        let review = work.review.take().unwrap();
        work.history.truncate(4);
        work.history.push(OperationsHistoryEvent {
            event_id: "event-reject".into(),
            sequence: 5,
            event_type: "ReviewRejected".into(),
            occurred_at: "2026-08-31T00:00:00.000Z".into(),
            actor_principal_id: review.reviewer_principal_id.clone(),
        });
        work.rejection = Some(OperationsReviewRejection {
            reviewer_principal_id: review.reviewer_principal_id,
            bundle_id: review.bundle_id,
            revision: review.revision,
            manifest_digest: review.manifest_digest,
            reviewer_provider_family: review.reviewer_provider_family,
            producer_provider_family: review.producer_provider_family,
            independent_of_producer: review.independent_of_producer,
            reason: "the verification command was never executed".into(),
        });
        work.status = "IN_PROGRESS".into();
        work.completed_at = None;
        work.event_count = 5;
        projection.included_through_event_sequence = 5;
        for team in projection.teams.iter_mut() {
            if team.counts.completed > 0 {
                team.counts.completed -= 1;
                team.counts.active += 1;
            }
        }
        projection
    }

    #[test]
    fn a_rejected_review_returns_the_work_to_its_producer_and_binds_to_the_refused_bundle() {
        let (now, nodes) = validation_context();
        let projection = rejected_review_projection();
        validate_projection(&projection, now, Some(&nodes))
            .expect("a rejected review must project as work in progress");
        assert_eq!(projection.work_items[0].status, "IN_PROGRESS");
        assert!(projection.work_items[0].review.is_none());
        assert_eq!(projection.archive_items.len(), 1);

        let mut blank_reason = rejected_review_projection();
        blank_reason.work_items[0].rejection.as_mut().unwrap().reason = String::new();
        assert!(validate_projection(&blank_reason, now, Some(&nodes)).is_err());

        let mut future_revision = rejected_review_projection();
        future_revision
            .work_items[0]
            .rejection
            .as_mut()
            .unwrap()
            .revision = 9;
        assert!(validate_projection(&future_revision, now, Some(&nodes))
            .unwrap_err()
            .contains("review rejection binding mismatch"));

        let mut self_rejection = rejected_review_projection();
        {
            let work = &mut self_rejection.work_items[0];
            work.rejection.as_mut().unwrap().reviewer_principal_id = "producer-a".into();
            work.history.last_mut().unwrap().actor_principal_id = "producer-a".into();
        }
        assert!(validate_projection(&self_rejection, now, Some(&nodes)).is_err());

        let mut completed_without_reseal = rejected_review_projection();
        completed_without_reseal.work_items[0]
            .history
            .push(OperationsHistoryEvent {
                event_id: "event-complete".into(),
                sequence: 6,
                event_type: "WorkCompleted".into(),
                occurred_at: "2026-08-31T00:00:00.000Z".into(),
                actor_principal_id: "producer-a".into(),
            });
        assert!(validate_projection(&completed_without_reseal, now, Some(&nodes)).is_err());
    }

    #[test]
    fn review_independence_is_derived_from_the_routed_provider_families() {
        let (now, nodes) = validation_context();
        let same_family = |claim: bool| {
            let mut projection = golden();
            let work = &mut projection.work_items[0];
            work.route
                .as_mut()
                .unwrap()
                .assignments
                .iter_mut()
                .for_each(|assignment| assignment.provider_family = "qwen".into());
            let review = work.review.as_mut().unwrap();
            review.reviewer_provider_family = Some("qwen".into());
            review.producer_provider_family = Some("qwen".into());
            review.independent_of_producer = Some(claim);
            projection
                .providers
                .iter_mut()
                .for_each(|provider| provider.provider_family = "qwen".into());
            projection.providers.sort_by(provider_snapshot_cmp);
            projection
        };
        // Honest recording, and the append-only over-claim that predates the comparison, both stay
        // valid while the route policy and risk level do not require provider-family independence.
        for claim in [false, true] {
            validate_projection(&same_family(claim), now, Some(&nodes)).unwrap();
        }

        let mut mismatch = golden();
        mismatch.work_items[0]
            .review
            .as_mut()
            .unwrap()
            .independent_of_producer = Some(false);
        assert!(validate_projection(&mismatch, now, Some(&nodes))
            .unwrap_err()
            .contains("independentOfProducer does not match"));

        let mut high_risk = same_family(true);
        high_risk.work_items[0].risk_level = "high".into();
        high_risk.work_items[0].packet.as_mut().unwrap().risk_level = "high".into();
        high_risk.work_items[0]
            .route
            .as_mut()
            .unwrap()
            .review_policy = Some("independent-provider-family".into());
        refresh_packet_digest(&mut high_risk.work_items[0]);
        // The route boundary is the first gate; the review guard mirrors the Agent OS reducer, which
        // validates the review event separately from the route event.
        assert!(validate_projection(&high_risk, now, Some(&nodes))
            .unwrap_err()
            .contains("route independent review boundary is invalid"));
    }

    #[test]
    fn sequence_regression_same_cutoff_rewrite_and_archive_deletion_are_rejected() {
        let previous = golden();

        let mut same_cutoff_rewrite = previous.clone();
        same_cutoff_rewrite.work_items[0].title = "rewritten".into();
        assert!(validate_append_only(&previous, &same_cutoff_rewrite).is_err());

        let mut regression = previous.clone();
        regression.included_through_event_sequence = 0;
        regression.work_items.clear();
        regression.review_queue.clear();
        regression.providers.clear();
        regression.archive_items.clear();
        for team in &mut regression.teams {
            team.counts = OperationsTeamCounts::default();
        }
        assert!(validate_append_only(&previous, &regression).is_err());

        let mut archive_deleted = previous.clone();
        archive_deleted.included_through_event_sequence = 7;
        archive_deleted.archive_items.clear();
        archive_deleted.generated_at = "2026-08-31T00:00:01.000Z".into();
        assert!(validate_append_only(&previous, &archive_deleted).is_err());

        let mut same_core = previous.clone();
        same_core.generated_at = "2026-08-31T00:00:01.000Z".into();
        same_core.registry_revision = "a".repeat(64);
        assert!(validate_append_only(&previous, &same_core).is_ok());

        let mut later_cutoff_rewrite = previous.clone();
        append_independent_open_work(&mut later_cutoff_rewrite);
        let assignment = later_cutoff_rewrite.work_items[0]
            .route
            .as_mut()
            .unwrap()
            .assignments
            .iter_mut()
            .find(|assignment| assignment.role == "producer")
            .unwrap();
        assignment.model = "rewritten@test".into();
        later_cutoff_rewrite
            .providers
            .iter_mut()
            .find(|provider| provider.profile_id == assignment.profile_id)
            .unwrap()
            .model = "rewritten@test".into();
        let (now, nodes) = validation_context();
        validate_projection(&later_cutoff_rewrite, now, Some(&nodes)).unwrap();
        assert!(validate_append_only(&previous, &later_cutoff_rewrite)
            .unwrap_err()
            .contains("snapshot was rewritten"));
    }

    #[test]
    fn corrupted_durable_cache_is_not_treated_as_a_missing_baseline() {
        let (now, nodes) = validation_context();
        assert!(validated_cached_projection(Some(b"{}"), now, &nodes)
            .unwrap_err()
            .contains("durable Agent OS cache"));
        assert!(validated_cached_projection(None, now, &nodes)
            .unwrap()
            .is_none());
    }

    #[test]
    fn operations_cache_uses_one_transactional_aibrain_state_slot() {
        let nonce = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        let root = env::temp_dir().join(format!(
            "aibrain-operations-cache-{}-{nonce}",
            std::process::id()
        ));
        fs::create_dir_all(&root).unwrap();
        let path = root.join("desktop.sqlite3");
        let mut store = Store::open_at(&path).unwrap();
        let body = golden_bytes();
        store
            .replace_external_snapshot(OPERATIONS_CACHE_KEY, &body, "2026-08-31T00:00:00.000Z")
            .unwrap();
        assert_eq!(
            store.external_snapshot(OPERATIONS_CACHE_KEY).unwrap(),
            Some(body.clone())
        );
        assert!(store
            .replace_external_snapshot(OPERATIONS_CACHE_KEY, &[], "2026-08-31T00:00:01.000Z")
            .is_err());
        assert_eq!(
            store.external_snapshot(OPERATIONS_CACHE_KEY).unwrap(),
            Some(body.clone())
        );
        drop(store);
        let reopened = Store::open_at(&path).unwrap();
        assert_eq!(
            reopened.external_snapshot(OPERATIONS_CACHE_KEY).unwrap(),
            Some(body)
        );
        drop(reopened);
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn stale_snapshot_writer_cannot_replace_a_newer_high_water_mark() {
        let nonce = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        let root = env::temp_dir().join(format!(
            "aibrain-operations-cache-cas-{}-{nonce}",
            std::process::id()
        ));
        fs::create_dir_all(&root).unwrap();
        let path = root.join("desktop.sqlite3");
        let mut first = Store::open_at(&path).unwrap();
        let mut second = Store::open_at(&path).unwrap();

        let baseline = serde_json::to_vec(&golden()).unwrap();
        first
            .replace_external_snapshot(OPERATIONS_CACHE_KEY, &baseline, "2026-08-31T00:00:00.000Z")
            .unwrap();
        let stale_expected = first.external_snapshot(OPERATIONS_CACHE_KEY).unwrap();

        let mut newer = golden();
        append_independent_open_work(&mut newer);
        let newer_bytes = serde_json::to_vec(&newer).unwrap();
        assert!(second
            .compare_and_swap_external_snapshot(
                OPERATIONS_CACHE_KEY,
                Some(&baseline),
                &newer_bytes,
                "2026-08-31T00:00:01.000Z",
            )
            .unwrap());

        let (now, nodes) = validation_context();
        let outcome =
            persist_operations_snapshot(&mut first, stale_expected.clone(), &golden(), now, &nodes)
                .unwrap();
        match outcome {
            SnapshotReceiptOutcome::Conflict { reason, latest } => {
                assert!(reason.contains("append-only"));
                assert_eq!(
                    latest.unwrap().included_through_event_sequence,
                    newer.included_through_event_sequence
                );
            }
            SnapshotReceiptOutcome::Stored => {
                panic!("a stale candidate must not replace a newer durable receipt")
            }
        }
        assert!(!first
            .compare_and_swap_external_snapshot(
                OPERATIONS_CACHE_KEY,
                stale_expected.as_deref(),
                &baseline,
                "2026-08-31T00:00:02.000Z",
            )
            .unwrap());
        assert_eq!(
            first.external_snapshot(OPERATIONS_CACHE_KEY).unwrap(),
            Some(newer_bytes)
        );

        drop(first);
        drop(second);
        fs::remove_dir_all(root).unwrap();
    }
}
