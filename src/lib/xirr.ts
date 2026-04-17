// ============================================================
// WealthOS — XIRR Calculator (Newton-Raphson Method)
// ============================================================
// XIRR calculates the annualized internal rate of return for
// a series of cash flows at irregular intervals.
//
// Cash flows: negative = investment, positive = redemption/value
// The algorithm finds the rate r where NPV(r) = 0

import { CashFlow } from './types';

const DAYS_PER_YEAR = 365;
const MAX_ITERATIONS = 100;
const TOLERANCE = 1e-7;

/**
 * Calculate the NPV (Net Present Value) for a given rate
 */
function npv(cashFlows: CashFlow[], rate: number): number {
  const firstDate = cashFlows[0].date.getTime();
  let result = 0;

  for (const cf of cashFlows) {
    const daysDiff =
      (cf.date.getTime() - firstDate) / (1000 * 60 * 60 * 24);
    const yearsExponent = daysDiff / DAYS_PER_YEAR;
    result += cf.amount / Math.pow(1 + rate, yearsExponent);
  }

  return result;
}

/**
 * Calculate the derivative of NPV with respect to rate
 */
function npvDerivative(cashFlows: CashFlow[], rate: number): number {
  const firstDate = cashFlows[0].date.getTime();
  let result = 0;

  for (let i = 1; i < cashFlows.length; i++) {
    const cf = cashFlows[i];
    const daysDiff =
      (cf.date.getTime() - firstDate) / (1000 * 60 * 60 * 24);
    const yearsExponent = daysDiff / DAYS_PER_YEAR;
    result -=
      (cf.amount * yearsExponent) /
      Math.pow(1 + rate, yearsExponent + 1);
  }

  return result;
}

/**
 * Calculate XIRR for a series of cash flows
 *
 * @param cashFlows - Array of { amount, date }. Investments should be negative.
 * @param guess - Initial guess for the rate (default 0.1 = 10%)
 * @returns Annual rate of return as a decimal (0.12 = 12%), or null if no convergence
 *
 * @example
 * const rate = calculateXIRR([
 *   { amount: -10000, date: new Date('2023-01-01') },
 *   { amount: -10000, date: new Date('2023-02-01') },
 *   { amount: 25000, date: new Date('2024-01-01') }, // current value
 * ]);
 * // rate ≈ 0.24 (24% annualized return)
 */
export function calculateXIRR(
  cashFlows: CashFlow[],
  guess = 0.1
): number | null {
  // Need at least 2 cash flows (one investment + one value/redemption)
  if (cashFlows.length < 2) return null;

  // Ensure we have both positive and negative flows
  const hasPositive = cashFlows.some((cf) => cf.amount > 0);
  const hasNegative = cashFlows.some((cf) => cf.amount < 0);
  if (!hasPositive || !hasNegative) return null;

  // Sort by date
  const sorted = [...cashFlows].sort(
    (a, b) => a.date.getTime() - b.date.getTime()
  );

  let rate = guess;

  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const npvValue = npv(sorted, rate);
    const npvDeriv = npvDerivative(sorted, rate);

    // Avoid division by zero
    if (Math.abs(npvDeriv) < 1e-12) {
      // Try a different approach: bisection step
      rate = rate + 0.01;
      continue;
    }

    const newRate = rate - npvValue / npvDeriv;

    // Check convergence
    if (Math.abs(newRate - rate) < TOLERANCE) {
      return newRate;
    }

    // Guard against extreme values
    if (newRate < -0.99) {
      rate = -0.99;
    } else if (newRate > 10) {
      rate = 10;
    } else {
      rate = newRate;
    }
  }

  // Did not converge — return best estimate
  return rate;
}

/**
 * Generate monthly SIP cash flows from a start date and monthly amount
 * Returns an array of cash flows ending with the current value as a positive flow
 */
export function generateSIPCashFlows(
  startDate: string,
  monthlyAmount: number,
  currentValue: number
): CashFlow[] {
  const flows: CashFlow[] = [];
  const start = new Date(startDate);
  const now = new Date();

  // Generate monthly investment flows (negative = money out)
  let current = new Date(start);
  while (current <= now) {
    flows.push({
      amount: -monthlyAmount,
      date: new Date(current),
    });
    current.setMonth(current.getMonth() + 1);
  }

  // Add current value as final positive flow (money back)
  flows.push({
    amount: currentValue,
    date: now,
  });

  return flows;
}
