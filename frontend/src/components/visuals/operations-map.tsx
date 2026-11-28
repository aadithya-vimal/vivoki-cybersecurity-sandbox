"use client";

import { Background, Controls, ReactFlow, type Edge, type Node } from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const nodes: Node[] = [
  { id: "identity", position: { x: 12, y: 42 }, data: { label: "IDENTITY" }, type: "input", className: "flow-node" },
  { id: "telemetry", position: { x: 190, y: 10 }, data: { label: "TELEMETRY" }, className: "flow-node" },
  { id: "evidence", position: { x: 190, y: 100 }, data: { label: "EVIDENCE" }, className: "flow-node" },
  { id: "triage", position: { x: 370, y: 55 }, data: { label: "TRIAGE" }, type: "output", className: "flow-node flow-node-active" },
];
const edges: Edge[] = [
  { id: "e1", source: "identity", target: "telemetry", animated: true, style: { stroke: "#4a9b95", strokeWidth: 1.4 } },
  { id: "e2", source: "identity", target: "evidence", style: { stroke: "#3b6867", strokeWidth: 1.2 } },
  { id: "e3", source: "telemetry", target: "triage", animated: true, style: { stroke: "#50c9bd", strokeWidth: 1.4 } },
  { id: "e4", source: "evidence", target: "triage", style: { stroke: "#3b6867", strokeWidth: 1.2 } },
];

export function OperationsMap() {
  return (
    <div className="operations-map" aria-label="Illustrative assessment workflow graph">
      <ReactFlow nodes={nodes} edges={edges} fitView fitViewOptions={{ padding: 0.2 }} nodesDraggable={false} nodesConnectable={false} elementsSelectable={false} proOptions={{ hideAttribution: true }}>
        <Background color="#243536" gap={18} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
