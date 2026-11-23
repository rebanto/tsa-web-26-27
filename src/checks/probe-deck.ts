import { registerCheckType } from "../core/contracts/checks";
import { MultipleChoicePayload } from "./generic";

// The deck is Fig. 4.9. Its transfer check uses the standard choice renderer,
// including first-attempt scoring and lesson completion.
registerCheckType({
  type: "probe-deck",
  grading: "factual",
  payload: MultipleChoicePayload,
  description: "Choose the conclusion warranted by a set of recorded model probes.",
});
