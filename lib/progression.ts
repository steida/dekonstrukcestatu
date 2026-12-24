/** The two numbers of a proposal: a tax-free minimum per year and a flat rate in percent. */
export interface Proposal {
  readonly xYear: number;
  readonly yRate: number;
}

/** The plot area, the same in both charts except for its lower edge. */
const X0 = 118;
const X1 = 1056;
const Y_TOP = 128;
const MAX_PCT = 70;

export const r2 = (value: number): number => Math.round(value * 100) / 100;

export const fmtPct = (value: number): string => {
  const tenths = Math.round(Number((value * 10).toFixed(8)));
  return `${(tenths / 10).toFixed(1).replace(".", ",")} %`;
};

/** What share of an income a proposal takes, on a logarithmic axis of incomes. */
export const createProgressionPlot = ({
  y0,
  maxIncome,
  logShift,
  periodsPerYear,
  incomes,
}: {
  /** The lower edge, where the share is zero. */
  y0: number;
  maxIncome: number;
  /** The higher it is, the less the axis stretches low incomes. */
  logShift: number;
  /** 12 for monthly incomes. */
  periodsPerYear: 1 | 12;
  /** Incomes that the chart points at, so the curve goes exactly through them. */
  incomes: readonly number[];
}) => {
  const logDenominator = Math.log(1 + maxIncome / logShift);
  const incomeAt = (t: number) => logShift * (Math.exp(t * logDenominator) - 1);
  const sx = (income: number) =>
    r2(X0 + ((X1 - X0) * Math.log(1 + income / logShift)) / logDenominator);
  const exactY = (pct: number) => y0 - (pct / MAX_PCT) * (y0 - Y_TOP);
  const sy = (pct: number) => r2(exactY(pct));

  const pctOf = (income: number, { xYear, yRate }: Proposal): number => {
    const minimum = xYear / periodsPerYear;
    if (minimum <= 0) return yRate;
    if (income <= minimum) return 0;
    return yRate * (1 - minimum / income);
  };

  const curve = (proposal: Proposal): { line: string; area: string } => {
    const samples = new Set<number>([0, ...incomes, maxIncome]);
    const minimum = proposal.xYear / periodsPerYear;
    if (minimum > 0) {
      samples.add(minimum);
      // The curve bends the most right above the minimum.
      for (let k = 1; k <= 16; k++) {
        const income = minimum * (1 + (k / 16) * 1.4);
        if (income <= maxIncome) samples.add(income);
      }
    }
    for (let i = 1; i <= 96; i++) samples.add(incomeAt(i / 96));

    const line = Array.from(samples)
      .toSorted((a, b) => a - b)
      .map(
        (income, i) =>
          `${i === 0 ? "M" : "L"} ${sx(income).toFixed(1)},${sy(pctOf(income, proposal)).toFixed(1)}`,
      )
      .join(" ");
    const area = `${line} L ${X1.toFixed(1)},${y0.toFixed(1)} L ${X0.toFixed(1)},${y0.toFixed(1)} Z`;
    return { line, area };
  };

  /** A point of the curve, from its left end (0) to its right end (1). */
  const pointAt = (t: number, proposal: Proposal) => ({
    x: X0 + t * (X1 - X0),
    y: exactY(pctOf(incomeAt(t), proposal)),
  });

  return { x0: X0, x1: X1, y0, yTop: Y_TOP, sx, sy, pctOf, curve, pointAt };
};

export type ProgressionPlot = ReturnType<typeof createProgressionPlot>;
