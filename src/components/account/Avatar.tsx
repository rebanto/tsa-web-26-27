import type { LearningProfile } from "../../core/account-data";

export function Avatar({ variant, small = false }: { variant: LearningProfile["avatar"]; small?: boolean }) {
  return <svg className={`learner-avatar${small ? " learner-avatar--small" : ""}`} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <rect x="1" y="1" width="62" height="62" rx="15" fill="var(--accent-wash)" />
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {variant === "orbit" && <><ellipse cx="32" cy="32" rx="22" ry="10" transform="rotate(-35 32 32)" /><circle cx="32" cy="32" r="5" /><circle cx="49" cy="21" r="3" fill="var(--paper)" /></>}
      {variant === "spark" && <><path d="m32 12 5 15 15 5-15 5-5 15-5-15-15-5 15-5Z" /><path d="m46 13 3 3m-34 31 3 3" /></>}
      {variant === "grid" && <><rect x="15" y="15" width="34" height="34" rx="5" /><path d="M26 15v34m12-34v34M15 26h34M15 38h34" /><circle cx="32" cy="32" r="3" fill="currentColor" /></>}
      {variant === "wave" && <><path d="M12 32q10-24 20 0t20 0M12 43q10-24 20 0t20 0M12 21q10-24 20 0t20 0" /></>}
    </g>
  </svg>;
}
