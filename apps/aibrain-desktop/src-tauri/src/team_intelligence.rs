use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use std::{
    collections::{HashMap, HashSet},
    fs,
    path::{Path, PathBuf},
};

pub const SCHEMA_VERSION: &str = "aibrain-team-intelligence/v1";

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TeamIntelligenceSource {
    pub kind: String,
    pub label: String,
    pub snapshot_path: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Coverage {
    pub validated: usize,
    pub total: usize,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TeamSummary {
    pub id: String,
    pub name: String,
    pub purpose: String,
    pub capabilities: Vec<String>,
    pub knowledge_count: usize,
    pub candidate_count: usize,
    pub verified_count: usize,
    pub applied_count: usize,
    pub revalidation_due_count: usize,
    pub rejected_count: usize,
    pub cross_project_adoption_count: usize,
    pub recurrence_prevented_count: usize,
    pub last_verified_at: Option<String>,
    pub latest_learning: Option<KnowledgeView>,
    pub coverage: Coverage,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct KnowledgeView {
    pub id: String,
    pub team_id: String,
    pub title: String,
    pub summary: String,
    pub status: String,
    pub capability_ids: Vec<String>,
    pub project_ids: Vec<String>,
    pub evidence_ids: Vec<String>,
    pub producer_actor: String,
    pub reviewer_actor: Option<String>,
    pub reviewer_independent: bool,
    pub verified_at: Option<String>,
    pub revalidate_after: Option<String>,
    pub observed_outcome: Option<String>,
    pub recurrence_prevented: bool,
    pub evidence_validated: bool,
    pub revalidation_due: bool,
    pub validation_issues: Vec<String>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Evidence {
    pub id: String,
    pub knowledge_id: String,
    pub kind: String,
    pub uri: String,
    pub sha256: Option<String>,
    pub captured_at: String,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ReviewQueueItem {
    pub id: String,
    pub knowledge_id: String,
    pub reason: String,
    pub priority: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TeamIntelligenceResponse {
    pub schema_version: String,
    pub generated_at: Option<String>,
    pub source: TeamIntelligenceSource,
    pub teams: Vec<TeamSummary>,
    pub knowledge: Vec<KnowledgeView>,
    pub evidence: Vec<Evidence>,
    pub review_queue: Vec<ReviewQueueItem>,
    pub warnings: Vec<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Snapshot {
    schema_version: String,
    generated_at: String,
    source: SnapshotSource,
    teams: Vec<TeamDefinition>,
    knowledge: Vec<KnowledgeItem>,
    evidence: Vec<Evidence>,
    review_queue: Vec<ReviewQueueItem>,
}

#[derive(Debug, Deserialize)]
struct SnapshotSource {
    kind: String,
    label: String,
}

#[derive(Debug, Deserialize)]
struct TeamDefinition {
    id: String,
    name: String,
    purpose: String,
    capabilities: Vec<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
struct KnowledgeItem {
    id: String,
    team_id: String,
    title: String,
    summary: String,
    status: String,
    capability_ids: Vec<String>,
    project_ids: Vec<String>,
    evidence_ids: Vec<String>,
    producer_actor: String,
    reviewer_actor: Option<String>,
    #[serde(default)]
    reviewer_independent: bool,
    verified_at: Option<String>,
    revalidate_after: Option<String>,
    observed_outcome: Option<String>,
    #[serde(default)]
    recurrence_prevented: bool,
}

pub fn snapshot_path() -> Result<PathBuf, String> {
    dirs::data_local_dir()
        .map(|directory| directory.join("aibrain").join("team-intelligence-v1.json"))
        .ok_or_else(|| "Windows LocalAppData 경로를 찾지 못했습니다".to_string())
}

#[tauri::command]
pub fn team_intelligence() -> Result<TeamIntelligenceResponse, String> {
    let path = snapshot_path()?;
    load_snapshot_from(&path)
}

pub fn load_snapshot_from(path: &Path) -> Result<TeamIntelligenceResponse, String> {
    if !path.is_file() {
        return Ok(TeamIntelligenceResponse {
            schema_version: SCHEMA_VERSION.into(),
            generated_at: None,
            source: TeamIntelligenceSource {
                kind: "unavailable".into(),
                label: "Agent OS 연결 대기".into(),
                snapshot_path: path.to_string_lossy().to_string(),
            },
            teams: Vec::new(),
            knowledge: Vec::new(),
            evidence: Vec::new(),
            review_queue: Vec::new(),
            warnings: Vec::new(),
        });
    }

    let body = fs::read_to_string(path)
        .map_err(|error| format!("Team Intelligence 원장을 읽지 못했습니다: {error}"))?;
    let snapshot: Snapshot = serde_json::from_str(&body)
        .map_err(|error| format!("Team Intelligence 원장 형식이 잘못되었습니다: {error}"))?;
    if snapshot.schema_version != SCHEMA_VERSION {
        return Err(format!(
            "지원하지 않는 Team Intelligence 스키마입니다: {}",
            snapshot.schema_version
        ));
    }
    let generated_at = DateTime::parse_from_rfc3339(&snapshot.generated_at)
        .map_err(|error| format!("generatedAt이 RFC3339 형식이 아닙니다: {error}"))?
        .with_timezone(&Utc);
    if !matches!(
        snapshot.source.kind.as_str(),
        "agent-os-export" | "manual-baseline"
    ) {
        return Err(format!(
            "지원하지 않는 Team Intelligence source.kind입니다: {}",
            snapshot.source.kind
        ));
    }

    let evidence_by_id: HashMap<&str, &Evidence> = snapshot
        .evidence
        .iter()
        .map(|item| (item.id.as_str(), item))
        .collect();
    let team_ids: HashSet<&str> = snapshot.teams.iter().map(|team| team.id.as_str()).collect();
    let mut warnings = Vec::new();
    let mut knowledge = Vec::with_capacity(snapshot.knowledge.len());

    for item in &snapshot.knowledge {
        let mut issues = Vec::new();
        if !team_ids.contains(item.team_id.as_str()) {
            issues.push("등록되지 않은 팀을 참조합니다".to_string());
        }
        let verified_like = matches!(item.status.as_str(), "verified" | "applied");
        if verified_like {
            if item.evidence_ids.is_empty() {
                issues.push("검증 근거가 없습니다".to_string());
            }
            for evidence_id in &item.evidence_ids {
                match evidence_by_id.get(evidence_id.as_str()) {
                    Some(evidence) if evidence.knowledge_id == item.id => {
                        if evidence.uri.trim().is_empty() || evidence.captured_at.trim().is_empty()
                        {
                            issues.push(format!("근거 {evidence_id}의 필수 필드가 비었습니다"));
                        }
                        if DateTime::parse_from_rfc3339(&evidence.captured_at).is_err() {
                            issues.push(format!(
                                "근거 {evidence_id}의 capturedAt이 RFC3339 형식이 아닙니다"
                            ));
                        }
                        if let Some(hash) = &evidence.sha256 {
                            if hash.len() != 64
                                || !hash.chars().all(|character| character.is_ascii_hexdigit())
                            {
                                issues
                                    .push(format!("근거 {evidence_id}의 SHA-256이 잘못되었습니다"));
                            }
                        }
                    }
                    Some(_) => issues.push(format!("근거 {evidence_id}가 다른 지식을 가리킵니다")),
                    None => issues.push(format!("근거 {evidence_id}를 찾을 수 없습니다")),
                }
            }
            if !item.reviewer_independent {
                issues.push("독립 검수가 아닙니다".to_string());
            }
            match item.reviewer_actor.as_deref() {
                Some(reviewer) if reviewer != item.producer_actor => {}
                Some(_) => issues.push("생산자와 검수자가 같습니다".to_string()),
                None => issues.push("검수자가 없습니다".to_string()),
            }
            if item.verified_at.is_none() {
                issues.push("검증 시각이 없습니다".to_string());
            }
        }
        let revalidation_due = item
            .revalidate_after
            .as_deref()
            .and_then(|value| DateTime::parse_from_rfc3339(value).ok())
            .map(|deadline| deadline.with_timezone(&Utc) <= generated_at)
            .unwrap_or(false);
        let evidence_validated = verified_like && issues.is_empty();
        if verified_like && !evidence_validated {
            warnings.push(format!(
                "{}는 성장 지표에서 제외했습니다: {}",
                item.id,
                issues.join(", ")
            ));
        }
        knowledge.push(KnowledgeView {
            id: item.id.clone(),
            team_id: item.team_id.clone(),
            title: item.title.clone(),
            summary: item.summary.clone(),
            status: item.status.clone(),
            capability_ids: item.capability_ids.clone(),
            project_ids: item.project_ids.clone(),
            evidence_ids: item.evidence_ids.clone(),
            producer_actor: item.producer_actor.clone(),
            reviewer_actor: item.reviewer_actor.clone(),
            reviewer_independent: item.reviewer_independent,
            verified_at: item.verified_at.clone(),
            revalidate_after: item.revalidate_after.clone(),
            observed_outcome: item.observed_outcome.clone(),
            recurrence_prevented: item.recurrence_prevented,
            evidence_validated,
            revalidation_due,
            validation_issues: issues,
        });
    }

    let teams = snapshot
        .teams
        .into_iter()
        .map(|team| summarize_team(team, &knowledge))
        .collect();

    Ok(TeamIntelligenceResponse {
        schema_version: snapshot.schema_version,
        generated_at: Some(snapshot.generated_at),
        source: TeamIntelligenceSource {
            kind: snapshot.source.kind,
            label: snapshot.source.label,
            snapshot_path: path.to_string_lossy().to_string(),
        },
        teams,
        knowledge,
        evidence: snapshot.evidence,
        review_queue: snapshot.review_queue,
        warnings,
    })
}

fn summarize_team(team: TeamDefinition, knowledge: &[KnowledgeView]) -> TeamSummary {
    let items: Vec<&KnowledgeView> = knowledge
        .iter()
        .filter(|item| item.team_id == team.id)
        .collect();
    let fresh = |item: &&KnowledgeView| item.evidence_validated && !item.revalidation_due;
    let validated_capabilities: HashSet<&str> = items
        .iter()
        .filter(|item| fresh(item))
        .flat_map(|item| item.capability_ids.iter().map(String::as_str))
        .collect();
    let mut latest: Vec<&KnowledgeView> = items
        .iter()
        .copied()
        .filter(|item| fresh(&item) && item.verified_at.is_some())
        .collect();
    latest.sort_by(|left, right| right.verified_at.cmp(&left.verified_at));

    TeamSummary {
        id: team.id,
        name: team.name,
        purpose: team.purpose,
        capabilities: team.capabilities.clone(),
        knowledge_count: items.len(),
        candidate_count: items
            .iter()
            .filter(|item| item.status == "candidate")
            .count(),
        verified_count: items
            .iter()
            .filter(|item| item.status == "verified" && fresh(item))
            .count(),
        applied_count: items
            .iter()
            .filter(|item| item.status == "applied" && item.evidence_validated)
            .count(),
        revalidation_due_count: items
            .iter()
            .filter(|item| item.evidence_validated && item.revalidation_due)
            .count(),
        rejected_count: items
            .iter()
            .filter(|item| item.status == "rejected")
            .count(),
        cross_project_adoption_count: items
            .iter()
            .filter(|item| {
                item.status == "applied"
                    && item.evidence_validated
                    && item.project_ids.iter().collect::<HashSet<_>>().len() >= 2
            })
            .count(),
        recurrence_prevented_count: items
            .iter()
            .filter(|item| {
                item.status == "applied"
                    && item.evidence_validated
                    && item.recurrence_prevented
                    && item
                        .observed_outcome
                        .as_deref()
                        .is_some_and(|value| !value.trim().is_empty())
            })
            .count(),
        last_verified_at: latest.first().and_then(|item| item.verified_at.clone()),
        latest_learning: latest.first().map(|item| (*item).clone()),
        coverage: Coverage {
            validated: team
                .capabilities
                .iter()
                .filter(|capability| validated_capabilities.contains(capability.as_str()))
                .count(),
            total: team.capabilities.len(),
        },
    }
}

#[cfg(test)]
mod tests {
    use super::load_snapshot_from;
    use std::{
        path::PathBuf,
        time::{SystemTime, UNIX_EPOCH},
    };

    fn missing_snapshot_path() -> PathBuf {
        let nonce = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        std::env::temp_dir().join(format!(
            "aibrain-team-intelligence-missing-{}-{nonce}.json",
            std::process::id()
        ))
    }

    fn write_snapshot(label: &str, body: &str) -> PathBuf {
        let path = missing_snapshot_path().with_file_name(format!(
            "aibrain-team-intelligence-{label}-{}-{}.json",
            std::process::id(),
            SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        std::fs::write(&path, body).unwrap();
        path
    }

    #[test]
    fn missing_snapshot_reports_agent_os_unavailable() {
        let path = missing_snapshot_path();
        assert!(!path.exists());
        let response = load_snapshot_from(&path).unwrap();
        assert_eq!(response.source.kind, "unavailable");
        assert_eq!(response.source.label, "Agent OS 연결 대기");
        assert!(response.teams.is_empty());
    }

    #[test]
    fn unverified_claim_is_not_counted_as_growth() {
        let path = write_snapshot(
            "unverified",
            r#"{"schemaVersion":"aibrain-team-intelligence/v1","generatedAt":"2026-08-28T13:00:00Z","source":{"kind":"manual-baseline","label":"수동 기준선"},"teams":[{"id":"coding","name":"코딩팀","purpose":"구현","capabilities":["implementation"]}],"knowledge":[{"id":"K-1","teamId":"coding","title":"근거 없는 주장","summary":"검증되지 않음","status":"verified","capabilityIds":["implementation"],"projectIds":["crypto"],"evidenceIds":[],"producerActor":"coder-a","reviewerActor":"coder-a","reviewerIndependent":false,"verifiedAt":"2026-08-28T12:00:00Z","revalidateAfter":null,"observedOutcome":null,"recurrencePrevented":false}],"evidence":[],"reviewQueue":[]}"#,
        );
        let response = load_snapshot_from(&path).unwrap();
        std::fs::remove_file(path).unwrap();
        assert_eq!(response.teams[0].verified_count, 0);
        assert_eq!(response.teams[0].coverage.validated, 0);
        assert!(response
            .warnings
            .iter()
            .any(|warning| warning.contains("K-1")));
    }

    #[test]
    fn malformed_evidence_timestamp_is_rejected() {
        let path = write_snapshot(
            "bad-timestamp",
            r#"{"schemaVersion":"aibrain-team-intelligence/v1","generatedAt":"2026-08-28T13:00:00Z","source":{"kind":"agent-os-export","label":"Agent OS"},"teams":[{"id":"coding","name":"코딩팀","purpose":"구현","capabilities":["implementation"]}],"knowledge":[{"id":"K-2","teamId":"coding","title":"잘못된 시간 근거","summary":"형식 오류","status":"verified","capabilityIds":["implementation"],"projectIds":["crypto"],"evidenceIds":["E-2"],"producerActor":"coder-a","reviewerActor":"reviewer-a","reviewerIndependent":true,"verifiedAt":"2026-08-28T12:00:00Z","revalidateAfter":null,"observedOutcome":null,"recurrencePrevented":false}],"evidence":[{"id":"E-2","knowledgeId":"K-2","kind":"test","uri":"artifact://test","sha256":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","capturedAt":"not-a-time"}],"reviewQueue":[]}"#,
        );
        let response = load_snapshot_from(&path).unwrap();
        std::fs::remove_file(path).unwrap();
        assert_eq!(response.teams[0].verified_count, 0);
        assert!(response.knowledge[0]
            .validation_issues
            .iter()
            .any(|issue| issue.contains("capturedAt")));
    }

    #[test]
    fn independently_verified_application_drives_evidence_metrics() {
        let path = write_snapshot(
            "valid-applied",
            r#"{"schemaVersion":"aibrain-team-intelligence/v1","generatedAt":"2026-08-28T13:00:00Z","source":{"kind":"agent-os-export","label":"Agent OS"},"teams":[{"id":"coding","name":"코딩팀","purpose":"구현","capabilities":["implementation","refactoring"]}],"knowledge":[{"id":"K-3","teamId":"coding","title":"검증된 재사용 패턴","summary":"두 프로젝트에서 재발 방지 확인","status":"applied","capabilityIds":["implementation"],"projectIds":["crypto","stockbot"],"evidenceIds":["E-3"],"producerActor":"coder-a","reviewerActor":"reviewer-a","reviewerIndependent":true,"verifiedAt":"2026-08-28T12:00:00Z","revalidateAfter":"2026-12-01T00:00:00Z","observedOutcome":"같은 결함이 후속 릴리스에서 재발하지 않음","recurrencePrevented":true}],"evidence":[{"id":"E-3","knowledgeId":"K-3","kind":"test","uri":"artifact://test/K-3","sha256":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","capturedAt":"2026-08-28T12:10:00Z"}],"reviewQueue":[]}"#,
        );
        let response = load_snapshot_from(&path).unwrap();
        std::fs::remove_file(path).unwrap();
        let team = &response.teams[0];
        assert_eq!(team.applied_count, 1);
        assert_eq!(team.coverage.validated, 1);
        assert_eq!(team.coverage.total, 2);
        assert_eq!(team.cross_project_adoption_count, 1);
        assert_eq!(team.recurrence_prevented_count, 1);
        assert_eq!(team.latest_learning.as_ref().unwrap().id, "K-3");
        assert!(response.knowledge[0].evidence_validated);
        assert!(response.warnings.is_empty());
    }
}
