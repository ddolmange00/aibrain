import { useEffect, useMemo, useState } from "react"
import dagre from "@dagrejs/dagre"
import {
  Background, Controls, Edge, MiniMap, Node, ReactFlow,
  useEdgesState, useNodesState,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { FileText, Folder, FolderTree, LoaderCircle } from "lucide-react"
import { api } from "@/lib/api"
import type { FolderSummary } from "@/lib/types"

const width = 210
const height = 82

function buildGraph(folders: FolderSummary[]) {
  const graph = new dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}))
  graph.setGraph({ rankdir: "LR", ranksep: 92, nodesep: 28, marginx: 34, marginy: 34 })
  const nodes: Node[] = folders.map((folder) => {
    const id = folder.path || "__root__"
    graph.setNode(id, { width, height })
    return {
      id,
      position: { x: 0, y: 0 },
      data: {
        label: <div className="folder-node-content"><Folder size={18} /><div><strong>{folder.name}</strong><span>{folder.totalDocumentCount}개 문서 · 하위 폴더 {folder.childFolderCount}</span></div></div>,
      },
      className: folder.path ? "folder-map-node" : "folder-map-node root",
      draggable: true,
      connectable: false,
      selectable: true,
    }
  })
  const edges: Edge[] = folders
    .filter((folder) => folder.parentPath !== undefined)
    .map((folder) => {
      const source = folder.parentPath || "__root__"
      const target = folder.path || "__root__"
      graph.setEdge(source, target)
      return { id: `${source}->${target}`, source, target, type: "smoothstep", animated: false }
    })
  dagre.layout(graph)
  return {
    nodes: nodes.map((node) => {
      const point = graph.node(node.id)
      return { ...node, position: { x: point.x - width / 2, y: point.y - height / 2 } }
    }),
    edges,
  }
}

export function KnowledgeMap({ onOpen }: { onOpen: (path: string) => void }) {
  const [folders, setFolders] = useState<FolderSummary[]>([])
  const [selectedId, setSelectedId] = useState("__root__")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const layout = useMemo(() => buildGraph(folders), [folders])
  const [nodes, setNodes, onNodesChange] = useNodesState(layout.nodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(layout.edges)

  useEffect(() => {
    api.map().then(setFolders).catch((reason) => setError(String(reason))).finally(() => setLoading(false))
  }, [])
  useEffect(() => { setNodes(layout.nodes); setEdges(layout.edges) }, [layout, setEdges, setNodes])

  const selected = folders.find((folder) => (folder.path || "__root__") === selectedId) ?? folders[0]
  if (loading) return <div className="map-loading"><LoaderCircle className="animate-spin" />폴더 구조를 읽는 중입니다</div>
  if (error) return <div className="error-banner">{error}</div>

  return (
    <section className="map-layout">
      <div className="map-stage">
        <div className="map-heading"><div><span>FOLDER ATLAS</span><h2>지식 폴더 지도</h2><p>선을 따라 구조를 읽고, 노드를 끌어서 원하는 배치로 살펴보세요.</p></div><div className="map-legend"><FolderTree size={17} />{folders.length}개 폴더</div></div>
        <div className="knowledge-map-canvas">
          <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onNodeClick={(_, node) => setSelectedId(node.id)} fitView fitViewOptions={{ padding: 0.16 }} minZoom={0.18} maxZoom={1.8} nodesConnectable={false} elementsSelectable>
            <Background gap={24} size={1} />
            <MiniMap pannable zoomable nodeStrokeWidth={2} />
            <Controls showInteractive={false} />
          </ReactFlow>
        </div>
      </div>
      <aside className="map-detail">
        <div className="map-detail-heading"><Folder size={19} /><div><strong>{selected?.name ?? "aibrain"}</strong><span>{selected?.path || "최상위"}</span></div></div>
        <div className="map-detail-count"><strong>{selected?.totalDocumentCount ?? 0}</strong><span>이 폴더 아래 전체 문서</span></div>
        <div className="map-documents">
          <h3>바로 들어 있는 문서</h3>
          {selected?.directDocuments.map((document) => <button key={document.path} onClick={() => onOpen(document.path)}><FileText size={15} /><span><strong>{document.title}</strong><small>{document.kind}</small></span></button>)}
          {selected?.directDocuments.length === 0 && <p>이 단계에는 문서가 없고 하위 폴더만 있습니다.</p>}
        </div>
      </aside>
    </section>
  )
}
