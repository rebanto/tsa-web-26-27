/** Home's engine section body: the live engine, then the two demo ways in. */
import { HomeEngine } from "./HomeEngine";
import { DemoSwitch } from "./DemoSwitch";

export function HomeEngineSection() {
  return (
    <div className="flex flex-col gap-8">
      <HomeEngine />
      <div className="flex flex-col gap-3">
        <h3 className="font-semibold">See it two ways</h3>
        <DemoSwitch />
        <p className="text-sm text-muted-foreground">Both are accounts in this browser only. <a className="font-semibold text-primary underline-offset-4 hover:underline" href="/engine/">How the engine works</a></p>
      </div>
    </div>
  );
}
