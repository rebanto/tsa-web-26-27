import { useState, useSyncExternalStore, type SubmitEvent } from "react";
import { BookOpen, Leaf, Rocket, Star, type LucideIcon } from "lucide-react";
import { useCanSaveProgress, useDemoAccount } from "../../core/client-store";
import { PROFILE_AVATARS, PROFILE_COLORS, type ProfileIdentity, type ProgressStore } from "../../core/store";
import { Button } from "../ui/button";
import { typeClass } from "../ui/type";
import { cn } from "@/lib/utils";

// The reader's own time zone, so it renders only in the browser.
const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });
const valueOnServer = () => undefined;
const noSubscribe = () => () => {};
const avatarColors: Record<ProfileIdentity["color"], string> = {
  Slate: "bg-muted text-foreground",
  Blue: "bg-primary-wash text-primary",
  Green: "bg-ok-wash text-ok",
  Ink: "bg-foreground text-background",
};
// Avatar colors are personal choices, independent of lesson status colors.
// Icons, not emoji (design-system.md, "Avoid").
const avatarIcon: Record<ProfileIdentity["avatar"], LucideIcon | null> = {
  Initials: null, Star, Book: BookOpen, Leaf, Rocket,
};
const field = "min-h-11 w-full min-w-0 rounded-md border border-input bg-card px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function ProfileHeader({ store, sample, firstAt }: { store: ProgressStore; sample: boolean; firstAt?: number }) {
  const demo = useDemoAccount();
  const canSave = useCanSaveProgress();
  const ready = useSyncExternalStore(noSubscribe, () => true, () => false);
  const saved = useSyncExternalStore(store.subscribe, store.identity, valueOnServer);
  const joined = useSyncExternalStore(store.subscribe, store.joinedAt, valueOnServer);
  const [message, setMessage] = useState("");
  const profile: ProfileIdentity = sample
    ? { name: "Sample student", color: "Slate", avatar: "Initials" }
    : saved ?? { name: demo ? "Demo Student" : "Guest", color: "Blue", avatar: "Initials" };
  const initials = profile.name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toLocaleUpperCase();
  const since = (sample ? undefined : joined) ?? firstAt;

  const save = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const color = PROFILE_COLORS.find((option) => option === data.get("color"));
    const avatar = PROFILE_AVATARS.find((option) => option === data.get("avatar"));
    if (!name || !color || !avatar) {
      setMessage("Enter a display name to save your profile.");
      return;
    }
    store.saveIdentity({ name, color, avatar });
    const details = form.closest("details");
    if (details) {
      details.open = false;
      details.querySelector("summary")?.focus();
    }
    setMessage(canSave ? "Profile saved in this browser." : "Profile updated for this visit.");
  };

  return (
    <header className="grid gap-4">
      <h1 className={typeClass.title}>My profile</h1>
      <div className="grid min-w-0 gap-4 rounded-xl bg-card p-5 shadow-card sm:p-6">
        <div className="flex min-w-0 items-center gap-4">
          <span data-profile-avatar aria-hidden="true" className={cn("grid size-16 shrink-0 place-items-center overflow-hidden rounded-full text-xl font-bold", avatarColors[profile.color])}>
            {(() => {
              const Icon = avatarIcon[profile.avatar];
              return Icon ? <Icon className="size-7" strokeWidth={1.75} aria-hidden="true" /> : initials;
            })()}
          </span>
          <div className="grid min-w-0 gap-1">
            <p className="text-xl font-bold break-words" data-profile-name>{profile.name}</p>
            <p className="text-sm text-muted-foreground" data-account-line>
              {sample ? "Sample progress" : demo ? "Demo account" : "Guest account"}
              {since !== undefined && ready && <> · {sample ? "First activity" : "Joined"} <time dateTime={new Date(since).toISOString().slice(0, 10)}>{date.format(since)}</time></>}
            </p>
          </div>
        </div>
        {!sample && <details>
          <summary className="flex min-h-11 w-fit cursor-pointer items-center rounded-md border border-input px-4 text-sm font-semibold hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">Edit profile</summary>
          <form onSubmit={save} key={JSON.stringify(profile)} className="mt-4 max-w-2xl">
            <fieldset disabled={!ready} className="flex min-w-0 flex-wrap items-end gap-4">
              <label className="grid min-w-0 basis-full gap-1 text-sm font-semibold sm:flex-1">
                Display name
                <input className={field} name="name" required maxLength={48} defaultValue={profile.name} />
              </label>
              <label className="grid flex-1 gap-1 text-sm font-semibold sm:flex-none">
                Color
                <select name="color" className={field} defaultValue={profile.color}>
                  {PROFILE_COLORS.map((color) => <option key={color}>{color}</option>)}
                </select>
              </label>
              <label className="grid flex-1 gap-1 text-sm font-semibold sm:flex-none">
                Avatar
                <select name="avatar" className={field} defaultValue={profile.avatar}>
                  {PROFILE_AVATARS.map((avatar) => <option key={avatar} value={avatar}>{avatar}</option>)}
                </select>
              </label>
              <Button variant="outline" type="submit">Save profile</Button>
            </fieldset>
          </form>
        </details>}
        <p role="status" className={cn("text-sm text-muted-foreground", !message && "sr-only")}>{message}</p>
      </div>
    </header>
  );
}
