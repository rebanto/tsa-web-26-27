/** Shared radio and checkbox cards for the intake (/start/). */
import { useId, type ReactNode } from "react";

export const optionClass = "flex min-h-14 cursor-pointer items-start gap-3 rounded-lg border border-border bg-card p-4 transition-colors duration-[120ms] hover:bg-accent has-[:checked]:border-primary has-[:checked]:bg-primary-wash has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring has-[:disabled]:cursor-default has-[:disabled]:hover:bg-card active:scale-[0.98]";
export const inputClass = "mt-1 size-4 shrink-0 accent-[var(--primary)]";

interface ChoiceProps {
  type: "radio" | "checkbox";
  name: string;
  checked: boolean;
  onChange: () => void;
  label: ReactNode;
  detail?: ReactNode;
  disabled?: boolean;
  className?: string;
  /** Shape and text that sit after the label, such as "✓ Right". */
  mark?: ReactNode;
}

export function Choice({ type, name, checked, onChange, label, detail, disabled, className, mark }: ChoiceProps) {
  const id = useId();
  return (
    <label className={`${optionClass} ${className ?? ""}`}>
      <input className={inputClass} type={type} name={name} checked={checked} disabled={disabled} onChange={onChange}
        aria-labelledby={`${id}-label`} aria-describedby={detail ? `${id}-detail` : undefined} />
      <span className="flex flex-col gap-0.5">
        <span id={`${id}-label`} className="font-semibold">{label}{mark}</span>
        {detail && <span id={`${id}-detail`} className="text-sm text-muted-foreground">{detail}</span>}
      </span>
    </label>
  );
}
