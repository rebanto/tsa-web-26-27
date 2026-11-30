/**
 * Engine islands that load their code with a dynamic import, so the engine
 * stays outside every page's up-front JavaScript budget: the corner panel on
 * every page, and Home's live engine section. A same-size box holds the space
 * until the code arrives.
 */
import { useEffect, useState, type ComponentType } from "react";

function lazyIsland(load: () => Promise<ComponentType>, minHeight?: string) {
  return function LazyIsland() {
    const [Island, setIsland] = useState<ComponentType | null>(null);
    useEffect(() => {
      let live = true;
      void load().then((c) => { if (live) setIsland(() => c); }).catch(() => {
        // Without it the rest of the page still works, in the plain course order.
      });
      return () => { live = false; };
    }, []);
    if (Island) return <Island />;
    return minHeight ? <div style={{ minHeight }} aria-hidden="true" /> : null;
  };
}

export const EngineRailLoader = lazyIsland(() => import("./EngineRail").then((m) => m.EngineRail));
export const LazyHomeEngine = lazyIsland(() => import("./HomeEngineSection").then((m) => m.HomeEngineSection), "36rem");
