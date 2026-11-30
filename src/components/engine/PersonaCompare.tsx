/** Two example profiles, side by side: the first stops the engine plans for each, with reasons. */
export interface PersonaStop { title: string; kind: "lesson" | "practice" | "repair" | "review" | "explore"; reason: string }
export interface Persona { id: string; name: string; summary: string; stops: PersonaStop[] }

export function PersonaCompare({ personas }: { personas: Persona[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {personas.map((p) => (
        <section key={p.id} aria-labelledby={`persona-${p.id}`} className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:p-5">
          <div className="flex flex-col gap-1">
            <h3 id={`persona-${p.id}`} className="font-semibold">{p.name}</h3>
            <p className="text-sm text-muted-foreground">Example profile. {p.summary}</p>
          </div>
          <ol className="flex flex-col">
            {p.stops.map((s, i) => (
              <li key={i} className="flex flex-col gap-0.5 border-t border-border py-2.5 first:border-t-0">
                <span className="text-sm font-semibold">{i + 1}. {s.title}</span>
                <span className="text-sm text-muted-foreground">{s.reason}</span>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
