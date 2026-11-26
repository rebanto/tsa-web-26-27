import { useId, useState } from "react";
import { buildLessonGraph, graphNeighbors, mechanismConnections, type GraphLesson } from "../../core/lesson-graph";
import { MECHANISM_LABELS } from "../../core/mechanisms";

const COLUMNS = ["foundation", "mechanism", "application"] as const;
const HEADINGS = ["Understand the mechanism", "The connecting idea", "Use it. Question it."];
const WIDTH = 960;
const NODE_WIDTH = 248;
const ROW = 98;
const relativeWidth = (pixels: number) => `${pixels / WIDTH * 100}%`;

function LessonLinks({ lessons }: { lessons: readonly GraphLesson[] }) {
  return lessons.map((lesson, index) => (
    <span key={lesson.id}>
      {index > 0 && ", "}
      <a href={lesson.url}>{lesson.title}{lesson.status === "draft" && " (draft)"}</a>
    </span>
  ));
}

export function LessonGraph({ lessons }: { lessons: GraphLesson[] }) {
  const id = useId();
  const [selected, setSelected] = useState<string | null>(null);
  const { nodes, edges } = buildLessonGraph(lessons);
  const rows = mechanismConnections({ nodes, edges });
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
      <h3 id={`${id}-title`}>Mechanisms and their lessons</h3>
      <dl className="lesson-graph__stats">
        <div><dt>Lessons on this build</dt><dd>{lessons.length}</dd></div>
        <div><dt>Connected concepts</dt><dd>{nodes.filter((node) => node.kind === "mechanism").length}</dd></div>
        <div><dt>Declared connections</dt><dd>{edges.length}</dd></div>
      </dl>
      {lessons.length === 0 ? <p>Connections appear here as reviewed lessons ship.</p> : <>
        <div className="lesson-graph__diagram">
          <p>Select a lesson or mechanism to see its connections.</p>
          <div className="lesson-graph__canvas" style={{ height }}>
            <svg width="100%" height={height} viewBox={`0 0 ${WIDTH} ${height}`} preserveAspectRatio="none" aria-hidden="true">
              {edges.map((edge) => {
                const from = position.get(edge.source);
                const to = position.get(edge.target);
                if (!from || !to) return null;
                const backwards = to.x < from.x;
                const startX = from.x + (backwards ? 0 : NODE_WIDTH);
                const endX = to.x + (backwards ? NODE_WIDTH : 0);
                const bend = backwards ? -44 : 44;
                const active = !selectedNode || edge.source === selectedNode.id || edge.target === selectedNode.id;
                return <path key={`${edge.source}:${edge.target}`} className="lesson-graph__edge" data-active={active || undefined} d={`M${startX} ${from.y} C${startX + bend} ${from.y}, ${endX - bend} ${to.y}, ${endX} ${to.y}`} />;
              })}
            </svg>
            {HEADINGS.map((heading, column) => <p key={heading} className="lesson-graph__column" style={{ left: relativeWidth(24 + column * 332) }}>{heading}</p>)}
            {nodes.map((node) => {
              const point = position.get(node.id)!;
              return <button key={node.id} type="button" className="lesson-graph__node" data-kind={node.kind} data-muted={neighbors && !neighbors.has(node.id) || undefined} aria-pressed={selected === node.id} onClick={() => setSelected(selected === node.id ? null : node.id)} style={{ left: relativeWidth(point.x), top: point.y - 30, width: relativeWidth(NODE_WIDTH) }}>
                <span>{node.label}</span>{node.lesson?.status === "draft" && <small>Draft</small>}
              </button>;
            })}
          </div>
          <div className="lesson-graph__detail" aria-live="polite">
            {selectedNode && <>
              <h4>{selectedNode.label}</h4>
              {selectedNode.lesson && <p><a href={selectedNode.lesson.url}>Open {selectedNode.lesson.status === "draft" ? "draft lesson" : "lesson"}</a></p>}
              <ul>{connections.map((edge) => <li key={`${edge.source}:${edge.target}`}>
                {edge.relation === "teaches"
                  ? <>{nodeName(edge.source)} <strong>teaches</strong> {nodeName(edge.target)}</>
                  : <>{nodeName(edge.target)} <strong>uses</strong> {nodeName(edge.source)}</>}
              </li>)}</ul>
              <button type="button" className="button" onClick={() => setSelected(null)}>Show all connections</button>
            </>}
          </div>
        </div>
        <dl className="lesson-graph__list">
          {rows.filter(({ teachers, downstream }) => teachers.length || downstream.length).map(({ mechanism, teachers, downstream }) => (
            <div key={mechanism}>
              <dt>{MECHANISM_LABELS[mechanism]}</dt>
              <dd>
                <p><strong>Taught in</strong> <LessonLinks lessons={teachers} /></p>
                <p>{downstream.length > 0 ? <><strong>Used in</strong> <LessonLinks lessons={downstream} /></> : "No other lesson builds on it yet."}</p>
              </dd>
            </div>
          ))}
        </dl>
      </>}
    </section>
  );
}
