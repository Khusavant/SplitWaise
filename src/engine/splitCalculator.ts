export type SplitMode = 'EQUAL' | 'EXACT' | 'PERCENT' | 'SHARES' | 'ADJUSTMENT';

export interface ParticipantInput {
  userId: number;
  userName: string;
  paidShare?: number; // what they paid upfront (default 0)
  exactAmount?: number; // for EXACT mode
  percentage?: number; // for PERCENT mode (e.g. 50.0)
  shares?: number; // for SHARES mode (e.g. 1, 2)
  adjustment?: number; // for ADJUSTMENT mode (+/- dollar offset)
}

export interface SplitResultUser {
  userId: number;
  userName: string;
  paidShare: number;
  owedShare: number;
  netBalance: number; // paidShare - owedShare
}

export interface SplitEngineResult {
  isValid: boolean;
  errorMessage?: string;
  totalCost: number;
  splits: SplitResultUser[];
  discrepancy: number; // difference between sum of owed shares and total cost (cents)
}

/**
 * Universal Expense Splitting Calculator
 * Handles Equal, Exact, Percentage, Shares, Adjustments and Multi-Payer setups.
 * Employs deterministic penny remainder distribution to avoid floating point drift.
 */
export function calculateSplits(
  totalCost: number,
  participants: ParticipantInput[],
  splitMode: SplitMode,
  singlePayerId?: number
): SplitEngineResult {
  const totalCents = Math.round(totalCost * 100);
  const N = participants.length;

  if (N === 0) {
    return {
      isValid: false,
      errorMessage: 'At least one participant is required.',
      totalCost,
      splits: [],
      discrepancy: totalCents,
    };
  }

  if (totalCents <= 0) {
    return {
      isValid: false,
      errorMessage: 'Total cost must be greater than zero.',
      totalCost,
      splits: [],
      discrepancy: totalCents,
    };
  }

  // 1. Calculate paid shares
  const paidCentsList: number[] = new Array(N).fill(0);
  if (singlePayerId !== undefined) {
    const payerIdx = participants.findIndex((p) => p.userId === singlePayerId);
    if (payerIdx !== -1) {
      paidCentsList[payerIdx] = totalCents;
    } else {
      paidCentsList[0] = totalCents;
    }
  } else {
    // Multi-payer: check if provided paid shares sum to totalCost
    let sumPaidCents = 0;
    for (let i = 0; i < N; i++) {
      const pCents = Math.round((participants[i].paidShare || 0) * 100);
      paidCentsList[i] = pCents;
      sumPaidCents += pCents;
    }
    if (Math.abs(sumPaidCents - totalCents) > 1) {
      return {
        isValid: false,
        errorMessage: `Total paid ($${(sumPaidCents / 100).toFixed(2)}) does not match total expense cost ($${totalCost.toFixed(2)}).`,
        totalCost,
        splits: [],
        discrepancy: totalCents - sumPaidCents,
      };
    }
  }

  // 2. Calculate owed shares according to splitMode
  const owedCentsList: number[] = new Array(N).fill(0);

  if (splitMode === 'EQUAL') {
    const baseCents = Math.floor(totalCents / N);
    const remainder = totalCents % N;
    for (let i = 0; i < N; i++) {
      owedCentsList[i] = baseCents + (i < remainder ? 1 : 0);
    }
  } else if (splitMode === 'EXACT') {
    let sumOwed = 0;
    for (let i = 0; i < N; i++) {
      const amtCents = Math.round((participants[i].exactAmount || 0) * 100);
      owedCentsList[i] = amtCents;
      sumOwed += amtCents;
    }
    if (sumOwed !== totalCents) {
      const diff = (totalCents - sumOwed) / 100;
      return {
        isValid: false,
        errorMessage:
          diff > 0
            ? `You have $${diff.toFixed(2)} left to allocate.`
            : `You are $${Math.abs(diff).toFixed(2)} over the total amount.`,
        totalCost,
        splits: [],
        discrepancy: totalCents - sumOwed,
      };
    }
  } else if (splitMode === 'PERCENT') {
    let sumPercent = 0;
    for (let i = 0; i < N; i++) {
      sumPercent += participants[i].percentage || 0;
    }
    if (Math.abs(sumPercent - 100.0) > 0.01) {
      return {
        isValid: false,
        errorMessage: `Percentages sum to ${sumPercent.toFixed(1)}%, must equal exactly 100%.`,
        totalCost,
        splits: [],
        discrepancy: Math.round((100 - sumPercent) * 100),
      };
    }

    // Largest remainder method for penny rounding
    let allocatedCents = 0;
    const remainders: { idx: number; frac: number }[] = [];
    for (let i = 0; i < N; i++) {
      const rawCents = (totalCents * (participants[i].percentage || 0)) / 100;
      const floorCents = Math.floor(rawCents);
      owedCentsList[i] = floorCents;
      allocatedCents += floorCents;
      remainders.push({ idx: i, frac: rawCents - floorCents });
    }

    let left = totalCents - allocatedCents;
    remainders.sort((a, b) => b.frac - a.frac);
    for (let i = 0; i < left; i++) {
      owedCentsList[remainders[i].idx] += 1;
    }
  } else if (splitMode === 'SHARES') {
    let totalShares = 0;
    for (let i = 0; i < N; i++) {
      totalShares += Math.max(0, participants[i].shares ?? 1);
    }
    if (totalShares <= 0) {
      return {
        isValid: false,
        errorMessage: 'Total shares must be greater than zero.',
        totalCost,
        splits: [],
        discrepancy: totalCents,
      };
    }

    let allocatedCents = 0;
    const remainders: { idx: number; frac: number }[] = [];
    for (let i = 0; i < N; i++) {
      const s = Math.max(0, participants[i].shares ?? 1);
      const rawCents = (totalCents * s) / totalShares;
      const floorCents = Math.floor(rawCents);
      owedCentsList[i] = floorCents;
      allocatedCents += floorCents;
      remainders.push({ idx: i, frac: rawCents - floorCents });
    }

    let left = totalCents - allocatedCents;
    remainders.sort((a, b) => b.frac - a.frac);
    for (let i = 0; i < left; i++) {
      owedCentsList[remainders[i].idx] += 1;
    }
  } else if (splitMode === 'ADJUSTMENT') {
    let sumAdjustmentsCents = 0;
    for (let i = 0; i < N; i++) {
      sumAdjustmentsCents += Math.round((participants[i].adjustment || 0) * 100);
    }
    const basePoolCents = totalCents - sumAdjustmentsCents;
    if (basePoolCents < 0) {
      return {
        isValid: false,
        errorMessage: 'Sum of positive adjustments exceeds the total bill cost.',
        totalCost,
        splits: [],
        discrepancy: basePoolCents,
      };
    }

    const baseCents = Math.floor(basePoolCents / N);
    const rem = basePoolCents % N;
    for (let i = 0; i < N; i++) {
      const adj = Math.round((participants[i].adjustment || 0) * 100);
      owedCentsList[i] = baseCents + (i < rem ? 1 : 0) + adj;
    }
  }

  // 3. Assemble splits and compute net balances
  const splits: SplitResultUser[] = [];
  for (let i = 0; i < N; i++) {
    const paid = paidCentsList[i] / 100;
    const owed = owedCentsList[i] / 100;
    splits.push({
      userId: participants[i].userId,
      userName: participants[i].userName,
      paidShare: paid,
      owedShare: owed,
      netBalance: Math.round((paid - owed) * 100) / 100,
    });
  }

  return {
    isValid: true,
    totalCost,
    splits,
    discrepancy: 0,
  };
}
