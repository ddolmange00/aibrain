import { useState } from "react"
import { Plug, ScrollText, Wrench } from "lucide-react"
import { InstructionsPanel, McpPanel, SkillDeckPanel } from "./OperatingManual"

type Section = "instructions" | "skills" | "connections"
export function ManagementRoom({ onOpen }: { onOpen: (path: string) => void }) {
  const [section, setSection] = useState<Section>("instructions")
  const tabs = [
    { id: "instructions" as const, label: "지침", icon: ScrollText },
    { id: "skills" as const, label: "스킬", icon: Wrench },
    { id: "connections" as const, label: "연결 도구", icon: Plug },
  ]
  return <section className="management-room">
    <header className="management-intro"><h2>내 AI의 작업 도구.</h2><p>지식을 읽는 서재와, 실제 작업에 사용하는 규칙·도구를 나눕니다.<br />여기서는 저장된 정본과 등록 기록을 읽습니다. 설치·활성화·실행은 변경하지 않습니다.</p></header>
    <nav className="management-tabs" aria-label="관리실 섹션">{tabs.map(({ id, label, icon: Icon }) => <button key={id} aria-pressed={section === id} onClick={() => setSection(id)}><Icon size={17} />{label}</button>)}</nav>
    <div className="management-panel">
      {section === "instructions" ? <InstructionsPanel onOpen={onOpen} /> : section === "skills" ? <SkillDeckPanel onOpen={onOpen} /> : <McpPanel onOpen={onOpen} />}
    </div>
  </section>
}
