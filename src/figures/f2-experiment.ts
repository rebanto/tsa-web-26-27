import { DRAWS_PER_RUN, type BreakOption, type Outcome } from "./classifier";

type Experiment = {
  option: BreakOption | null;
  prediction: Outcome | null;
  firstDraw: number;
  ran: boolean;
};

type Action =
  | { type: "choose"; option: BreakOption }
  | { type: "predict"; prediction: Outcome }
  | { type: "run" | "next" | "edit-data" | "undo" };

export const initialExperiment: Experiment = { option: null, prediction: null, firstDraw: 1, ran: false };

export function experimentReducer(state: Experiment, action: Action): Experiment {
  switch (action.type) {
    case "choose":
      return { ...initialExperiment, option: action.option };
    case "predict":
      return state.option && !state.ran ? { ...state, prediction: action.prediction } : state;
    case "run":
      return state.option && state.prediction && !state.ran ? { ...state, ran: true } : state;
    case "next":
      return state.ran
        ? { ...state, prediction: null, ran: false, firstDraw: state.firstDraw + DRAWS_PER_RUN }
        : state;
    case "edit-data":
      return { ...initialExperiment, option: state.option };
    case "undo":
      return initialExperiment;
  }
}
