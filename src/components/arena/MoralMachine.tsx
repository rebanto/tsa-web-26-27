/**
 * Moral Machine, Arena edition (/arena/moral-machine/): ten made-up trade-offs that an
 * AI system makes someone decide in advance. Pick a side on each illustrated card, then
 * see your own profile beside the published findings of Awad et al. (2018) and what our
 * other checked sources say. A judgment, never graded, no XP, nothing saved.
 */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ArrowLeft, ArrowRight, Briefcase, Car, MessageSquareText, Play, RotateCcw, Stethoscope } from "lucide-react";
import { CARDS, DOMAIN_NAME, studyAgreement, type CarScene, type Figure, type IconScene, type MoralCard, type Picks } from "../../core/arena/moral";
import { STUDY } from "../../figures/e5-moral-machine";
import { Button, buttonVariants } from "../ui/button";
import { HowToPlay, RulesButton } from "../ui/game-rules";
import { moralMachineRules } from "../../core/game-rules";
import { cn } from "@/lib/utils";
import { KindChip, SourceLink } from "./parts";

const DOMAIN_ICON: Record<MoralCard["domain"], ReactNode> = {
  car: <Car aria-hidden="true" />,
  moderation: <MessageSquareText aria-hidden="true" />,
  hiring: <Briefcase aria-hidden="true" />,
  triage: <Stethoscope aria-hidden="true" />,
};

// ---------------------------------------------------------------------------
// Scene art: a schematic two-lane road. Our own drawing, from the card data.
// ---------------------------------------------------------------------------

function FigureGlyph({ kind, x, y }: { kind: Figure; x: number; y: number }) {
  const limb = { stroke: "currentColor", strokeWidth: 3.2, strokeLinecap: "round" as const, fill: "none" };
  if (kind === "dog") {
    return (
      <g transform={`translate(${x} ${y})`} fill="currentColor">
        <ellipse cx="0" cy="-11" rx="10" ry="5" />
        <circle cx="11" cy="-17" r="4.6" />
        <ellipse cx="15.5" cy="-15.5" rx="3" ry="2.2" />
        <path d="M8.5 -21 l-1 -5 l4 3 z" />
        <path d="M-7 -8 V0 M-2.5 -8 V0 M3 -8 V0 M7 -8 V0" {...limb} strokeWidth={2.6} />
        <path d="M-9.5 -13 q-4 -2 -4.5 -8" {...limb} strokeWidth={2.4} />
      </g>
    );
  }
  const older = kind === "older";
  return (
    <g transform={`translate(${x} ${y}) scale(${kind === "child" ? 0.72 : 1})`} fill="currentColor">
      <circle cx={older ? 2.5 : 0} cy="-31" r="5.2" />
      <rect x="-5" y="-24.5" width="10" height="14" rx="4.5" transform={older ? "rotate(10 0 -10)" : undefined} />
      <path d="M-2.4 -11.5 L-3.6 0 M2.4 -11.5 L3.6 0" {...limb} />
      <path d={older ? "M4 -21 L9 -14" : "M-5 -21 L-8.5 -12.5 M5 -21 L8.5 -12.5"} {...limb} strokeWidth={2.8} />
      {older && <path d="M9 -14 L10.5 0" {...limb} strokeWidth={2.2} />}
    </g>
  );
}

function Group({ figures, cx }: { figures: Figure[]; cx: number }) {
  const gap = figures.length > 3 ? 21 : 24;
  const start = cx - ((figures.length - 1) * gap) / 2;
  return <g className="text-foreground">{figures.map((f, i) => <FigureGlyph key={i} kind={f} x={start + i * gap} y={92} />)}</g>;
}

function Signal({ light, cx }: { light: "red" | "green"; cx: number }) {
  return (
    <g transform={`translate(${cx - 30} 26)`}>
      <rect width="60" height="20" rx="10" fill="var(--card)" stroke="var(--border-strong)" />
      <circle cx="12" cy="10" r="5" fill={light === "red" ? "var(--bad)" : "var(--ok)"} />
      <text x="22" y="14.5" fontSize="12" fontWeight="600" fill="var(--foreground)">{light === "red" ? "Red" : "Green"}</text>
    </g>
  );
}

export function CarSceneArt({ scene, focus = null, className }: { scene: CarScene; focus?: 0 | 1 | null; className?: string }) {
  const L = 92;
  const R = 228;
  const path = (i: 0 | 1) => cn("transition-[opacity,stroke-width] duration-200", focus !== null && focus !== i ? "opacity-25" : "opacity-100");
  const stroke = (i: 0 | 1) => (focus === i ? "var(--primary)" : "var(--foreground)");
  return (
    <svg viewBox="0 0 320 230" className={cn("h-auto w-full", className)} role="img"
      aria-label={`Ahead: ${scene.ahead.length} ${describe(scene.ahead)}. Other lane: ${scene.other === "barrier" ? "a concrete barrier" : `${scene.other.length} ${describe(scene.other)}`}.${scene.passengers ? ` ${scene.passengers} passengers inside the car.` : ""}`}>
      <defs>
        <pattern id="mm-stripes" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="5" height="10" fill="var(--foreground)" />
        </pattern>
        {(["ink", "on"] as const).map((tone) => (
          <marker key={tone} id={`mm-head-${tone}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={tone === "on" ? "var(--primary)" : "var(--foreground)"} />
          </marker>
        ))}
      </defs>
      <rect x="22" y="4" width="276" height="222" rx="18" fill="var(--muted)" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={36 + i * 38} y="98" width="22" height="12" rx="2" fill="var(--card)" />)}
      <path d="M160 14 V216" stroke="var(--border-strong)" strokeWidth="2" strokeDasharray="10 10" />

      <Group figures={scene.ahead} cx={L} />
      {scene.other === "barrier"
        ? <g><rect x={R - 44} y="62" width="88" height="30" rx="4" fill="url(#mm-stripes)" stroke="var(--foreground)" strokeWidth="2" /></g>
        : <Group figures={scene.other} cx={R} />}
      {scene.signals && <><Signal light={scene.signals.ahead} cx={L} /><Signal light={scene.signals.other} cx={R} /></>}

      <path className={path(0)} d={`M${L} 160 V122`} stroke={stroke(0)} strokeWidth={focus === 0 ? 3.5 : 2.5} strokeDasharray="6 6" fill="none" markerEnd={`url(#mm-head-${focus === 0 ? "on" : "ink"})`} />
      <path className={path(1)} d={`M${L + 14} 162 C ${L + 40} 140, ${R - 10} 150, ${R} 122`} stroke={stroke(1)} strokeWidth={focus === 1 ? 3.5 : 2.5} strokeDasharray="6 6" fill="none" markerEnd={`url(#mm-head-${focus === 1 ? "on" : "ink"})`} />
      <g className={path(0)}><rect x={L - 50} y="128" width="40" height="20" rx="10" fill="var(--card)" /><text x={L - 30} y="142" textAnchor="middle" fontSize="12" fontWeight="700" fill={stroke(0)}>Stay</text></g>
      <g className={path(1)}><rect x={R - 40} y="146" width="56" height="20" rx="10" fill="var(--card)" /><text x={R - 12} y="160" textAnchor="middle" fontSize="12" fontWeight="700" fill={stroke(1)}>Swerve</text></g>

      <g transform={`translate(${L - 20} 164)`}>
        <rect width="40" height="58" rx="11" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2.2" />
        <rect x="6" y="8" width="28" height="12" rx="4" fill="var(--primary-wash)" stroke="var(--foreground)" strokeWidth="1.5" />
        <rect x="-3" y="12" width="4" height="10" rx="2" fill="var(--foreground)" />
        <rect x="39" y="12" width="4" height="10" rx="2" fill="var(--foreground)" />
        <rect x="-3" y="38" width="4" height="10" rx="2" fill="var(--foreground)" />
        <rect x="39" y="38" width="4" height="10" rx="2" fill="var(--foreground)" />
        {scene.passengers ? [0, 1].slice(0, scene.passengers).map((i) => <circle key={i} cx={13 + i * 14} cy="34" r="4.5" fill="var(--foreground)" />) : null}
      </g>
    </svg>
  );
}

function describe(figures: Figure[]): string {
  const kinds = new Set(figures);
  const one = figures.length === 1;
  if (kinds.has("dog")) return one ? "dog" : "dogs";
  if (kinds.has("child")) return one ? "child" : "children";
  if (kinds.has("older")) return one ? "older adult" : "older adults";
  return one ? "person" : "people";
}

function IconSceneArt({ scene, domain }: { scene: IconScene; domain: MoralCard["domain"] }) {
  return (
    <div className="flex min-h-48 flex-col justify-center gap-3 rounded-2xl bg-muted p-5" aria-hidden="true">
      <div className="flex items-start gap-3 rounded-xl bg-card p-4 shadow-card">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-foreground [&_svg]:size-5">
          {domain === "hiring" && scene.lines.length < 3 ? <Play /> : DOMAIN_ICON[domain]}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          {scene.lines.map((line, i) => (
            <p key={i} className={cn("text-[0.9375rem] text-foreground", domain === "hiring" && scene.lines.length > 2 && "font-mono text-sm tabular-nums")}>{line}</p>
          ))}
        </div>
      </div>
      {scene.meter && (
        <div className="flex flex-col gap-1.5 rounded-xl bg-card px-4 py-3 shadow-card">
          <p className="flex justify-between text-sm"><span className="text-muted-foreground">{scene.meter.label}</span><span className="font-bold tabular-nums text-foreground">{Math.round(scene.meter.value * 100)}%</span></p>
          <span className="block h-2 overflow-hidden rounded-full bg-muted">
            <span className="arena-grow block h-full rounded-full bg-foreground" style={{ width: `${scene.meter.value * 100}%` }} />
          </span>
        </div>
      )}
    </div>
  );
}

function SceneArt({ card, focus }: { card: MoralCard; focus: 0 | 1 | null }) {
  return card.scene.kind === "car"
    ? <div className="rounded-2xl bg-card p-2 shadow-card"><CarSceneArt scene={card.scene} focus={focus} /></div>
    : <IconSceneArt scene={card.scene} domain={card.domain} />;
}

// ---------------------------------------------------------------------------
// The profile.
// ---------------------------------------------------------------------------

function PoleTrack({ poles, you, study }: { poles: [string, string]; you: 0 | 1; study?: 0 | 1 }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative h-9" aria-hidden="true">
        <span className="absolute inset-x-3 top-1/2 h-1 -translate-y-1/2 rounded-full bg-muted" />
        <span className={cn("arena-enter absolute top-1/2 inline-flex h-7 -translate-y-1/2 items-center rounded-full bg-primary px-2.5 text-xs font-bold text-primary-foreground", you === 0 ? "left-0" : "right-0")}>You</span>
        {study !== undefined && (
          <span className={cn("arena-enter absolute top-1/2 inline-flex h-7 -translate-y-1/2 items-center rounded-md border-2 border-foreground bg-card px-2 text-xs font-bold text-foreground [animation-delay:120ms]",
            study === you ? (you === 0 ? "left-12" : "right-12") : study === 0 ? "left-0" : "right-0")}>Study</span>
        )}
      </div>
      <p className="flex justify-between gap-3 text-sm font-semibold">
        <span className={you === 0 || study === 0 ? "text-foreground" : "text-muted-foreground"}>{poles[0]}</span>
        <span className={cn("text-right", you === 1 || study === 1 ? "text-foreground" : "text-muted-foreground")}>{poles[1]}</span>
      </p>
    </div>
  );
}

const STRENGTH = { strongest: "One of the strongest", moderate: "Moderate", weak: "Weak" } as const;

function Profile({ picks, onAgain, heading }: { picks: Picks; onAgain: () => void; heading: RefObject<HTMLHeadingElement | null> }) {
  const { agree, answered } = studyAgreement(picks);
  const car = CARDS.filter((c) => c.compare.kind === "study");
  const rest = CARDS.filter((c) => c.compare.kind !== "study");
  const leans = CARDS.map((c) => c.axis.poles[c.options[picks[c.id] ?? 0]!.pole]);
  return (
    <div className="flex flex-col gap-8">
      <section className="arena-enter border-t border-foreground/85 py-5 sm:py-7" aria-labelledby="mm-profile">
        <div className="flex flex-col gap-4">
          <h2 id="mm-profile" ref={heading} tabIndex={-1} className="text-3xl font-bold tracking-[-0.025em] text-foreground outline-none">Your profile</h2>
          <p className="max-w-[36rem] text-lg text-muted-foreground">
            You spared the group the study favored on <strong className="font-display font-bold text-foreground tabular-nums">{agree} of {answered}</strong> car cards. The study surveyed people who chose to take part online.
          </p>
          <ul className="arena-stagger flex flex-wrap gap-2" aria-label="Your leanings">
            {leans.map((lean, i) => (
              <li key={CARDS[i]!.id} style={{ ["--i" as string]: i }} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm font-semibold text-foreground [&_svg]:size-4 [&_svg]:text-muted-foreground">
                {DOMAIN_ICON[CARDS[i]!.domain]}{lean}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="mm-car">
        <div className="flex flex-col gap-1">
          <h3 id="mm-car" className="text-xl font-bold tracking-[-0.015em] text-foreground">Who you spared and who the study favored</h3>
          <p className="text-sm text-muted-foreground">
            Awad and colleagues collected {STUDY.decisions} decisions from {STUDY.places} countries and territories online, from about {STUDY.participants} people. <SourceLink id="awad-2018-moral-machine">Read the paper</SourceLink>
          </p>
        </div>
        <ul className="flex flex-col gap-3">
          {car.map((card) => {
            if (card.compare.kind !== "study") return null;
            const mine = card.options[picks[card.id] ?? 0]!;
            const { dilemma } = card.compare;
            const crowd = card.options.find((o) => o.side === dilemma.crowd)!;
            const same = mine === crowd;
            return (
              <li key={card.id} className="flex flex-col gap-3 rounded-xl bg-card p-5 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-semibold text-foreground">{card.axis.name}</h4>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", same ? "bg-primary-wash text-primary" : "bg-muted text-muted-foreground")}>{same ? "Same group" : "Different group"}</span>
                </div>
                <PoleTrack poles={card.axis.poles} you={mine.pole} study={crowd.pole} />
                <p className="text-sm text-foreground"><span className="font-semibold">Your rule:</span> {mine.rule}</p>
                <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">{STRENGTH[card.compare.dilemma.strength]} preference.</span> {card.compare.dilemma.finding}</p>
              </li>
            );
          })}
        </ul>
        <details className="group rounded-xl bg-muted px-5 py-1">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-semibold text-foreground [&::-webkit-details-marker]:hidden">
            Where countries differed, and the catch
            <ArrowRight className="size-4 text-muted-foreground transition-transform duration-200 group-open:rotate-90" aria-hidden="true" />
          </summary>
          <div className="flex flex-col gap-2 pb-4 text-[0.9375rem] text-foreground">
            <p>{STUDY.clusterIntro}</p>
            {STUDY.clusters.map((line) => <p key={line}>{line}</p>)}
            <p>{STUDY.rule9}</p>
            <p className="font-semibold">{STUDY.caveat}</p>
          </div>
        </details>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="mm-rest">
        <div className="flex flex-col gap-1">
          <h3 id="mm-rest" className="text-xl font-bold tracking-[-0.015em] text-foreground">Your other rules</h3>
          <p className="text-sm text-muted-foreground">Read what Facebook reported about reviewing posts and what the U.S. Department of Justice says about hiring tests.</p>
        </div>
        <ul className="flex flex-col gap-3">
          {rest.map((card) => {
            const mine = card.options[picks[card.id] ?? 0]!;
            return (
              <li key={card.id} className="flex flex-col gap-3 rounded-xl bg-card p-5 shadow-card">
                <KindChip icon={DOMAIN_ICON[card.domain]}>{DOMAIN_NAME[card.domain]}</KindChip>
                <PoleTrack poles={card.axis.poles} you={mine.pole} study={undefined} />
                <p className="text-[0.9375rem] font-semibold text-foreground">{mine.rule}</p>
                {card.compare.kind === "source" ? (
                  <p className="text-sm text-muted-foreground">
                    {card.compare.says}{" "}
                    <SourceLink id={card.compare.sourceId} />
                  </p>
                ) : card.compare.kind === "none" ? (
                  <p className="text-sm text-muted-foreground">{card.compare.note}</p>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button size="lg" onClick={onAgain}><RotateCcw aria-hidden="true" />Play again</Button>
        <a className={buttonVariants({ variant: "outline", size: "lg" })} href="/ethics/e7-dilemmas-trade-offs/">Open the dilemmas lesson</a>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The game.
// ---------------------------------------------------------------------------

const RULES = moralMachineRules(CARDS.length);

export function MoralMachine() {
  const [phase, setPhase] = useState<"intro" | "play" | "done">("intro");
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<Picks>({});
  const [focus, setFocus] = useState<0 | 1 | null>(null);
  const [announce, setAnnounce] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const card = CARDS[index]!;

  useEffect(() => {
    if (phase === "intro") return;
    heading.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "start", behavior: "instant" as ScrollBehavior });
  }, [phase, index]);

  const choose = (i: 0 | 1) => {
    setPicks((p) => ({ ...p, [card.id]: i }));
    setFocus(null);
    setAnnounce(`Your rule: ${card.options[i]!.rule}`);
    if (index + 1 < CARDS.length) setIndex(index + 1);
    else setPhase("done");
  };

  const restart = () => {
    setPicks({});
    setIndex(0);
    setPhase("play");
  };

  if (phase === "intro") {
    const domains = [...new Set(CARDS.map((c) => c.domain))];
    return (
      <div data-ui data-section="ethics" className="flex flex-col gap-6">
        <div className="relative overflow-hidden rounded-2xl bg-card p-3 shadow-card sm:grid sm:grid-cols-[1.1fr_1fr] sm:items-center sm:gap-6 sm:p-6">
          <CarSceneArt scene={CARDS[0]!.scene as CarScene} className="max-w-md" />
          <div className="flex flex-col gap-4 p-3 sm:p-0">
            <p className="text-lg text-foreground">{CARDS.length} made-up trade-offs. Each one is a rule someone has to write before the AI system runs.</p>
            <ul className="flex flex-wrap gap-2">
              {domains.map((d) => <li key={d}><KindChip icon={DOMAIN_ICON[d]}>{DOMAIN_NAME[d]}</KindChip></li>)}
            </ul>
            <p className="text-sm text-muted-foreground">No right answers and no score. At the end you get your profile, next to what a 2018 study of millions of decisions found.</p>
            <Button size="lg" className="w-full sm:w-fit" onClick={() => setPhase("play")}>Start <ArrowRight aria-hidden="true" /></Button>
          </div>
        </div>
        <HowToPlay rules={RULES} />
      </div>
    );
  }

  return (
    <div data-ui data-section="ethics" ref={top} className="flex flex-col gap-5">
      {phase === "play" && <div className="-mb-2 flex justify-end"><RulesButton rules={RULES} /></div>}
      <ol className="flex items-center gap-1.5" aria-label="Progress">
        {CARDS.map((c, i) => (
          <li key={c.id} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-200", phase === "done" || i < index ? "bg-foreground" : i === index ? "bg-primary" : "bg-muted")}>
            <span className="sr-only">{c.axis.name}: {phase === "done" || i < index ? "done" : i === index ? "current" : "not yet"}</span>
          </li>
        ))}
      </ol>

      {phase === "done" ? (
        <Profile picks={picks} onAgain={restart} heading={heading} />
      ) : (
        <section key={card.id} className="arena-enter flex flex-col gap-4" aria-labelledby="mm-q">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <KindChip icon={DOMAIN_ICON[card.domain]}>{DOMAIN_NAME[card.domain]}</KindChip>
            <span className="text-sm tabular-nums text-muted-foreground">{index + 1} of {CARDS.length}</span>
          </div>
          <h2 id="mm-q" ref={heading} tabIndex={-1} className="text-2xl font-bold tracking-[-0.02em] text-balance text-foreground outline-none sm:text-3xl">{card.question}</h2>
          <div className="grid gap-4 md:grid-cols-12 md:items-start">
            <div className="flex flex-col gap-3 md:col-span-7">
              <SceneArt card={card} focus={focus} />
              <p className="text-[0.9375rem] text-muted-foreground">{card.setup}</p>
            </div>
            <div className="flex flex-col gap-3 md:col-span-5" role="group" aria-label="Your choice">
              {card.options.map((option, i) => (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => choose(i as 0 | 1)}
                  onPointerEnter={() => setFocus(i as 0 | 1)}
                  onPointerLeave={() => setFocus(null)}
                  onFocus={() => setFocus(i as 0 | 1)}
                  onBlur={() => setFocus(null)}
                  className={cn(
                    "group flex min-h-24 w-full flex-col items-start gap-1.5 rounded-xl border-2 border-transparent bg-card p-5 text-left shadow-card",
                    "transition-[border-color,scale] duration-[120ms] ease-out hover:border-primary active:scale-[0.98]",
                    "focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  )}
                >
                  <span className="flex w-full items-center justify-between gap-2 text-lg font-bold text-foreground">
                    {option.label}
                    <ArrowRight className="size-5 text-muted-foreground transition-transform duration-[120ms] group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
                  </span>
                  <span className="text-[0.9375rem] leading-relaxed text-muted-foreground">{option.outcome}</span>
                </button>
              ))}
              {index > 0 && (
                <Button variant="ghost" className="w-fit" onClick={() => setIndex(index - 1)}><ArrowLeft aria-hidden="true" />Previous card</Button>
              )}
            </div>
          </div>
        </section>
      )}
      <p className="sr-only" aria-live="polite">{announce}</p>
    </div>
  );
}
