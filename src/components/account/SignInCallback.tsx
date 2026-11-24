import { useEffect, useRef, useState } from "react";
import { completeSignIn } from "../../core/accounts";

export function SignInCallback() {
  const started = useRef(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void completeSignIn().then(() => window.location.replace("/profile/")).catch((error: unknown) => setError(error instanceof Error ? error.message : "Sign-in couldn’t finish."));
  }, []);
  return <div className="learner-profile"><h1>{error ? "Try a new sign-in link" : "Signing you in…"}</h1><p role="status">{error || "Connecting your private learning profile."}</p><a href="/profile/">Return to your profile →</a></div>;
}
