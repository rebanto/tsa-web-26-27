import { useSyncExternalStore } from "react";
import { accountServerSnapshot, accountSnapshot, subscribeAccounts } from "../../core/accounts";

export function useAccount() {
  return useSyncExternalStore(subscribeAccounts, accountSnapshot, accountServerSnapshot);
}
