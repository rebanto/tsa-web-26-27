/**
 * Quest illustrations. Plain SVG drawn with design tokens, so they follow light
 * and dark mode. Everything here is a made-up scene, not a photo or real data.
 * Item shapes live in a 40 × 40 box; `Item` places one at (x, y).
 */
import type { ReactNode } from "react";

const line = { stroke: "var(--muted-foreground)", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" } as const;

type Kind = "backpack" | "bottle" | "lunch" | "pencil";

function shape(kind: Kind): ReactNode {
  switch (kind) {
    case "backpack":
      return (
        <>
          <path d="M16 9a4 4 0 0 1 8 0" fill="none" {...line} />
          <path d="M10 17a8 8 0 0 1 8-8h4a8 8 0 0 1 8 8v16a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill="var(--card)" {...line} />
          <rect x={14} y={25} width="12" height="8" rx="2.5" fill="var(--muted)" {...line} />
        </>
      );
    case "bottle":
      return (
        <>
          <rect x={17} y={3} width="6" height="5" rx="1.5" fill="var(--card)" {...line} />
          <rect x={14} y={8} width="12" height="29" rx="4.5" fill="var(--card)" {...line} />
          <rect x={14} y={18} width="12" height="9" fill="var(--muted)" {...line} />
        </>
      );
    case "lunch":
      return (
        <>
          <path d="M9 15l3-6h16l3 6" fill="var(--muted)" {...line} />
          <path d="M9 15h22l2.5 18a3 3 0 0 1-3 3.5h-21a3 3 0 0 1-3-3.5z" fill="var(--card)" {...line} />
          <path d="M16 22v5M24 22v5" fill="none" {...line} />
        </>
      );
    case "pencil":
      return (
        <>
          <rect x={3} y={14} width="34" height="15" rx="7" fill="var(--card)" {...line} />
          <path d="M9 21.5h22" fill="none" strokeDasharray="2 3.5" {...line} />
        </>
      );
  }
}

function Item({ kind, x, y, scale = 1, dim = false }: { kind: Kind; x: number; y: number; scale?: number; dim?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={dim ? 0.45 : 1}>
      {shape(kind)}
    </g>
  );
}

/** A small tag with a pointer, used for labels. */
function Tag({ x, y, w, text, active = false }: { x: number; y: number; w: number; text: string; active?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="26" rx="13" fill={active ? "var(--primary-wash)" : "var(--card)"} stroke={active ? "var(--primary)" : "var(--muted-foreground)"} strokeWidth="1.75" />
      <text x={x + w / 2} y={y + 17.5} textAnchor="middle" fontSize="12.5" fontWeight="600" fill={active ? "var(--primary)" : "var(--foreground)"} style={{ fontFamily: "inherit" }}>
        {text}
      </text>
    </g>
  );
}

function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 320 200" role="img" aria-label={label} className="quest-art" fill="none">
      {children}
    </svg>
  );
}

function Photo({ x, y, size = 76, children }: { x: number; y: number; size?: number; children: ReactNode }) {
  return (
    <g>
      <rect x={x} y={y} width={size} height={size} rx="10" fill="var(--background)" stroke="var(--border-strong)" strokeWidth="1.75" />
      {children}
    </g>
  );
}

function LabelsArt() {
  return (
    <Frame label="A photo of a lunch bag with two possible labels: bags, or lunch gear.">
      <Photo x={30} y={62} size={84}>
        <Item kind="lunch" x={52} y={84} scale={1.05} />
      </Photo>
      <path d="M118 104C150 104 156 70 190 70M118 104C150 104 156 138 190 138" stroke="var(--primary)" strokeWidth="1.75" strokeDasharray="3 5" strokeLinecap="round" />
      <Tag x={190} y={57} w={82} text="Bags" active />
      <Tag x={190} y={125} w={102} text="Lunch gear" />
      <circle cx="36" cy="154" r="3" fill="var(--border-strong)" />
      <circle cx="48" cy="154" r="3" fill="var(--border-strong)" />
      <circle cx="60" cy="154" r="3" fill="var(--border-strong)" />
    </Frame>
  );
}

function TrainArt() {
  const dark: [number, number][] = [[40, 40], [92, 40], [144, 40], [40, 92], [92, 92], [144, 92]];
  return (
    <Frame label="A pile of dark bags used for training, and one bright backpack that does not match the rest.">
      <rect x={24} y={24} width="176" height="148" rx="14" fill="var(--background)" stroke="var(--border-strong)" strokeWidth="1.75" />
      {dark.map(([x, y]) => (
        <g key={`${x}-${y}`} opacity="0.9">
          <rect x={x} y={y} width="40" height="40" rx="8" fill="var(--muted)" />
          <Item kind="backpack" x={x} y={y} scale={1} />
        </g>
      ))}
      <path d="M40 144h152" stroke="var(--border-strong)" strokeWidth="1.75" strokeDasharray="3 6" strokeLinecap="round" />
      <g>
        <rect x={236} y={66} width="62" height="62" rx="14" fill="var(--primary-wash)" stroke="var(--primary)" strokeWidth="1.75" strokeDasharray="4 5" />
        <g transform="translate(247 77) scale(1.05)">
          <path d="M16 9a4 4 0 0 1 8 0" fill="none" stroke="var(--primary)" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M10 17a8 8 0 0 1 8-8h4a8 8 0 0 1 8 8v16a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill="var(--background)" stroke="var(--primary)" strokeWidth="1.75" strokeLinejoin="round" />
          <rect x={14} y={25} width="12" height="8" rx="2.5" fill="var(--primary-wash)" stroke="var(--primary)" strokeWidth="1.75" />
        </g>
      </g>
      <path d="M208 97h20m-7-7 7 7-7 7" stroke="var(--primary)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
  );
}

function CheckArt() {
  return (
    <Frame label="A shelf where the sorter put a pencil case with the bags and missed a gray backpack.">
      <rect x={24} y={30} width="136" height="140" rx="14" fill="var(--background)" stroke="var(--border-strong)" strokeWidth="1.75" />
      <rect x={160} y={30} width="136" height="140" rx="14" fill="var(--muted)" stroke="var(--border-strong)" strokeWidth="1.75" />
      <text x={92} y={54} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--foreground)" style={{ fontFamily: "inherit" }}>Sorted as bags</text>
      <text x={228} y={54} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--foreground)" style={{ fontFamily: "inherit" }}>Sorted as other</text>
      <Item kind="backpack" x={38} y={76} />
      <Item kind="lunch" x={86} y={76} />
      <g>
        <rect x={108} y={118} width="46" height="40" rx="10" fill="var(--primary-wash)" stroke="var(--primary)" strokeWidth="1.75" />
        <Item kind="pencil" x={111} y={119} scale={0.95} />
      </g>
      <Item kind="bottle" x={38} y={120} dim />
      <g>
        <rect x={204} y={76} width="46" height="46" rx="10" fill="var(--primary-wash)" stroke="var(--primary)" strokeWidth="1.75" strokeDasharray="4 4" />
        <Item kind="backpack" x={207} y={79} scale={1.05} />
      </g>
      <Item kind="bottle" x={256} y={80} dim />
      <Item kind="pencil" x={210} y={130} scale={0.9} dim />
    </Frame>
  );
}

function RulesArt() {
  return (
    <Frame label="A photo of a water bottle with a name on its label, covered by a bar before it goes to the sorter.">
      <Photo x={40} y={40} size={120}>
        <g transform="translate(60 56) scale(2)">
          <rect x={17} y={3} width="6" height="5" rx="1.5" fill="var(--card)" {...line} />
          <rect x={14} y={8} width="12" height="29" rx="4.5" fill="var(--card)" {...line} />
          <rect x={14} y={18} width="12" height="9" fill="var(--muted)" {...line} />
        </g>
        <rect x={82} y={104} width="36" height="12" rx="4" fill="var(--foreground)" opacity="0.88" />
      </Photo>
      <path d="M168 100h40m-8-8 8 8-8 8" stroke="var(--primary)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <g>
        <rect x={222} y={64} width="62" height="72" rx="14" fill="var(--primary-wash)" stroke="var(--primary)" strokeWidth="1.75" />
        <rect x={240} y={96} width="26" height="22" rx="5" fill="var(--background)" stroke="var(--primary)" strokeWidth="1.75" />
        <path d="M245 96v-6a8 8 0 0 1 16 0v6" stroke="var(--primary)" strokeWidth="1.75" strokeLinecap="round" />
        <circle cx="253" cy="107" r="2.5" fill="var(--primary)" />
      </g>
    </Frame>
  );
}

function FinaleArt() {
  return (
    <Frame label="A tidy shelf with every item in its place and a flag on top.">
      <rect x={44} y={76} width="232" height="92" rx="14" fill="var(--background)" stroke="var(--border-strong)" strokeWidth="1.75" />
      <path d="M160 76v92" stroke="var(--border-strong)" strokeWidth="1.75" />
      <path d="M44 122h232" stroke="var(--border-strong)" strokeWidth="1.75" />
      <Item kind="backpack" x={62} y={82} scale={0.95} />
      <Item kind="lunch" x={104} y={82} scale={0.95} />
      <Item kind="bottle" x={190} y={82} scale={0.95} />
      <Item kind="pencil" x={226} y={86} scale={0.9} />
      <Item kind="backpack" x={62} y={127} scale={0.95} />
      <Item kind="lunch" x={104} y={127} scale={0.95} />
      <Item kind="bottle" x={190} y={127} scale={0.95} />
      <Item kind="pencil" x={226} y={132} scale={0.9} />
      <path d="M160 76V28" stroke="var(--muted-foreground)" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M160 30h46l-10 15 10 15h-46z" fill="var(--reward-wash)" stroke="var(--reward)" strokeWidth="1.75" strokeLinejoin="round" />
    </Frame>
  );
}

const scenes = { labels: LabelsArt, train: TrainArt, test: CheckArt, pilot: RulesArt, finale: FinaleArt } as const;
export type QuestArtId = keyof typeof scenes;

export function QuestScene({ id }: { id: QuestArtId }) {
  const Art = scenes[id];
  return <Art />;
}

/** The cover: a lost-and-found shelf with one item picked out. */
export function QuestCover() {
  return (
    <svg viewBox="0 0 360 230" role="img" aria-label="A lost-and-found shelf with a backpack, a bottle, a lunch bag and a pencil case." className="quest-cover__art" fill="none">
      <rect x={24} y={22} width="312" height="190" rx="18" fill="var(--background)" stroke="var(--border-strong)" strokeWidth="1.75" />
      <path d="M128 22v190M232 22v190M24 117h312" stroke="var(--border-strong)" strokeWidth="1.75" />
      <Item kind="backpack" x={47} y={42} scale={1.5} />
      <Item kind="lunch" x={152} y={42} scale={1.5} />
      <Item kind="bottle" x={264} y={40} scale={1.5} />
      <Item kind="pencil" x={42} y={138} scale={1.7} />
      <Item kind="backpack" x={154} y={138} scale={1.5} dim />
      <Item kind="lunch" x={262} y={138} scale={1.5} dim />
      <path d="M137 32h-3a6 6 0 0 0-6 6v3M223 32h3a6 6 0 0 1 6 6v3M137 108h-3a6 6 0 0 1-6-6v-3M223 108h3a6 6 0 0 0 6-6v-3" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" transform="translate(0 0)" />
    </svg>
  );
}
