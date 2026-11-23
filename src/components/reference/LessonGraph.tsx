import { useId, useState } from "react";
import { buildLessonGraph, graphNeighbors, type GraphLesson } from "../../core/lesson-graph";

const COLUMNS = ["foundation", "mechanism", "application"] as const;
const HEADINGS = ["Understand the mechanism", "The connecting idea", "Use it. Question it."];
const WIDTH = 960;
const NODE_WIDTH = 248;
const ROW = 98;

export function LessonGraph({ lessons }: { lessons: GraphLesson[] }) {
  const id = useId();
  const [selected, setSelected] = useState<string | null>(null);
  const { nodes, edges } = buildLessonGraph(lessons);
  const selectedNode = nodes.find((node) => node.id === selected);
  const neighbors = selectedNode ? graphNeighbors(selectedNode.id, edges) : null;
  const groups = COLUMNS.map((kind) => nodes.filter((node) => node.kind === kind));
  const height = Math.max(1, ...groups.map((group) => group.length)) * ROW + 70;
  const position = new Map<string, { x: number; y: number }>();
  groups.forEach((group, column) => group.forEach((node, row) => position.set(node.id, { x: 24 + column * 332, y: 76 + row * ROW })));
  const connections = selectedNode ? edges.filter((edge) => edge.source === selectedNode.id || edge.target === selectedNode.id) : [];
  const nodeName = (nodeId: string) => nodes.find((node) => node.id === nodeId)?.label ?? nodeId;

  return (
    <section className="lesson-graph" aria-labelledby={`${id}-title`}>
      <div className="lesson-graph__intro"><p className="mono">The course, connected</p><h2 id={`${id}-title`}>Follow an idea across the site.</h2><p>Select a lesson or concept to follow its declared connections. Draft lessons are marked ~; a connection alone is not evidence that a lesson has passed review.</p></div>
      <dl className="lesson-graph__stats">
        <div><dt>Lessons on this build</dt><dd>{lessons.length}</dd></div>
        <div><dt>Connected concepts</dt><dd>{nodes.filter((node) => node.kind === "mechanism").length}</dd></div>
        <div><dt>Declared connections</dt><dd>{edges.length}</dd></div>
      </dl>
      {lessons.length === 0 ? <p>Connections appear here as reviewed lessons ship.</p> : <>
        <p className="lesson-graph__hint">On a phone, scroll the diagram sideways or use the connection list below.</p>
        <div className="lesson-graph__scroll" role="region" aria-label="Course connection diagram; scroll horizontally">
          <div className="lesson-graph__canvas" style={{ width: WIDTH, height }}>
            <svg width={WIDTH} height={height} aria-hidden="true">
              {edges.map((edge) => {
                const from = position.get(edge.source);
                const to = position.get(edge.target);
                if (!from || !to) return null;
                const startX = from.x + NODE_WIDTH;
                const endX = to.x;
                const active = !selectedNode || edge.source === selectedNode.id || edge.target === selectedNode.id;
                return <path key={`${edge.source}:${edge.target}`} className="lesson-graph__edge" data-active={active || undefined} d={`M${startX} ${from.y} C${startX + 44} ${from.y}, ${endX - 44} ${to.y}, ${endX} ${to.y}`} />;
              })}
            </svg>
            {HEADINGS.map((heading, column) => <p key={heading} className="lesson-graph__column" style={{ left: 24 + column * 332 }}>{heading}</p>)}
            {nodes.map((node) => {
              const point = position.get(node.id)!;
              return <button key={node.id} type="button" className="lesson-graph__node" data-kind={node.kind} data-muted={neighbors && !neighbors.has(node.id) || undefined} aria-pressed={selected === node.id} onClick={() => setSelected(selected === node.id ? null : node.id)} style={{ left: point.x, top: point.y - 30, width: NODE_WIDTH }}>
                <span>{node.label}</span>{node.lesson?.status === "draft" && <small>~ Draft</small>}
              </button>;
            })}
          </div>
        </div>
        <div className="lesson-graph__detail" aria-live="polite">
          {selectedNode ? <>
            <h3>{selectedNode.label}</h3>
            {selectedNode.lesson && <p><a href={selectedNode.lesson.url}>Open {selectedNode.lesson.status === "draft" ? "draft lesson" : "lesson"}</a></p>}
            {connections.length ? <ul>{connections.map((edge) => <li key={`${edge.source}:${edge.target}`}>{nodeName(edge.source)} <strong>{edge.relation}</strong> {nodeName(edge.target)}</li>)}</ul> : <p>No concept connections are declared for this lesson yet.</p>}
            <button type="button" className="button" onClick={() => setSelected(null)}>Show all connections</button>
          </> : <p>Select any node to trace it. Blue concept nodes connect Fundamentals with practical and ethical applications.</p>}
        </div>
        <details className="how"><summary className="how__summary">Read every connection as a list</summary><ul className="lesson-graph__list">{edges.map((edge) => <li key={`${edge.source}:${edge.target}`}>{nodeName(edge.source)} <strong>{edge.relation}</strong> {nodeName(edge.target)}</li>)}</ul></details>
      </>}
    </section>
  );
}
