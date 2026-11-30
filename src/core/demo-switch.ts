/**
 * Switch this browser to one of the two demo accounts: a new student (empty,
 * the intake comes next) or a returning student (the seeded week). Kept tiny
 * because the account menu on every page imports it.
 */
import { getClientStore, PLAN_KEY } from "./client-store";

export function switchDemo(mode: "new" | "returning"): void {
  getClientStore().resetAccount(mode === "returning");
  try {
    window.localStorage.removeItem(PLAN_KEY);
  } catch {
    // Storage blocked: the account switch above still happened in memory.
  }
}
