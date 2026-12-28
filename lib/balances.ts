export type BalanceEntry = { salePaisa: number; mobilePaisa: number; cashExpensePaisa?: number; mobileExpensePaisa?: number };
export type Balances = { cash: number; mobile: number };

// Sales include mobile receipts. Expense splits are paid amounts, not extra sales.
export function addEntryToBalances(balances: Balances, entry: BalanceEntry): Balances {
  const mobileReceived = entry.mobilePaisa || 0;
  return {
    cash: balances.cash + (entry.salePaisa || 0) - mobileReceived - (entry.cashExpensePaisa || 0),
    mobile: balances.mobile + mobileReceived - (entry.mobileExpensePaisa || 0),
  };
}

export function sumBalances(entries: BalanceEntry[], opening: Balances = { cash: 0, mobile: 0 }): Balances {
  return entries.reduce(addEntryToBalances, opening);
}
