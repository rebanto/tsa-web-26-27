/**
 * F37: a leaky column.
 *
 * Made-up library records. The model predicts, on the day a student checks
 * out books, whether they will be returned late. Two honest columns are known
 * on that day: how many earlier loans came back late, and how many books are
 * being borrowed. A third column, "late fee charged", is filled in only after
 * the books come back, so it leaks the answer.
 *
 * The model is Lesson 2's logistic regression, trained with the same gradient
 * descent (`fitWeights`). It is scored twice: on held-back records as they sit
 * in the file, and on the same records as they look on checkout day, when no
 * fee has been charged yet.
 */
import { TRAIN_SETTINGS, fitWeights, seededRandom, sigmoid, type Label } from "./classifier";

export interface Loan {
  /** Earlier loans returned late, 0–4. */
  pastLate: number;
  /** Books borrowed this time, 1–8. */
  books: number;
  /** 1 if a late fee was charged. Known only after the books come back. */
  fee: 0 | 1;
  /** 1 = returned late. */
  late: Label;
}

export const LOAN_COUNT = 300;
export const TRAIN_COUNT = 200;
/** A few late returns are let off without a fee. */
export const FEE_WAIVED = 0.05;

function makeLoans(): Loan[] {
  const random = seededRandom(37);
  return Array.from({ length: LOAN_COUNT }, () => {
    const pastLate = Math.floor(random() * 5);
    const books = 1 + Math.floor(random() * 8);
    // The made-up rule behind the data: more past late returns and more books make lateness likelier.
    const late: Label = random() < sigmoid(-2.2 + 0.9 * pastLate + 0.15 * books) ? 1 : 0;
    const fee: 0 | 1 = late === 1 && random() >= FEE_WAIVED ? 1 : 0;
    return { pastLate, books, fee, late };
  });
}

export const LOANS: readonly Loan[] = makeLoans();
export const TRAIN: readonly Loan[] = LOANS.slice(0, TRAIN_COUNT);
export const HELD_BACK: readonly Loan[] = LOANS.slice(TRAIN_COUNT);

/** The model's inputs, scaled to 0–1. The fee column is added only when `useFee` is on. */
export function inputs(loan: Loan, useFee: boolean): number[] {
  const base = [1, loan.pastLate / 4, loan.books / 8];
  return useFee ? [...base, loan.fee] : base;
}

export function trainModel(useFee: boolean): number[] {
  const rows = TRAIN.map((loan) => ({ f: inputs(loan, useFee), label: loan.late }));
  return fitWeights(rows, rows[0]!.f.length, TRAIN_SETTINGS[1]);
}

export function predictLate(weights: readonly number[], loan: Loan, useFee: boolean): Label {
  const f = inputs(loan, useFee);
  const z = f.reduce((sum, value, i) => sum + value * weights[i]!, 0);
  return sigmoid(z) >= 0.5 ? 1 : 0;
}

export const percentRight = (weights: readonly number[], loans: readonly Loan[], useFee: boolean) =>
  Math.round((100 * loans.filter((loan) => predictLate(weights, loan, useFee) === loan.late).length) / loans.length);

/** On checkout day nothing has come back yet, so no fee has been charged. */
export const onCheckoutDay = (loan: Loan): Loan => ({ ...loan, fee: 0 });

export interface LeakReport {
  weights: number[];
  /** Held-back records as stored in the file. */
  testScore: number;
  /** The same records with the fee column as it is on checkout day. */
  checkoutScore: number;
}

export function leakReport(useFee: boolean): LeakReport {
  const weights = trainModel(useFee);
  return {
    weights,
    testScore: percentRight(weights, HELD_BACK, useFee),
    checkoutScore: percentRight(weights, HELD_BACK.map(onCheckoutDay), useFee),
  };
}

/** Share of held-back loans that came back late, as a percent. */
export const LATE_SHARE = Math.round((100 * HELD_BACK.filter((l) => l.late === 1).length) / HELD_BACK.length);
