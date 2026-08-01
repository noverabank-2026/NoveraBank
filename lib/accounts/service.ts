import {
  ACCOUNT_QUICK_ACTIONS,
  ACCOUNT_SHORTCUTS,
  ACCOUNTS_DEFAULT_CURRENCY,
  ACCOUNTS_DEFAULT_PERIOD,
  ACCOUNTS_LIST_LIMIT,
  ACCOUNTS_RECENT_TRANSACTION_LIMIT,
} from "@/lib/accounts/constants";
import {
  formatAccountsCurrency,
  formatPercentageChange,
} from "@/lib/accounts/formatters";
import {
  getAccountsRecentTransactions,
  getCompletedTransactionsForPeriod,
  getCustomerAccounts,
} from "@/lib/accounts/queries";
import {
  buildAccountsTotals,
  serializeAccountList,
  serializeAccountTransactions,
} from "@/lib/accounts/serializers";
import type {
  AccountOverviewData,
  AccountsPageData,
  AccountsPageDataInput,
  AccountsPeriod,
} from "@/lib/accounts/types";
import {
  AccountsServiceError,
} from "@/lib/accounts/types";
import {
  accountsOverviewQuerySchema,
} from "@/lib/accounts/validation";

type PeriodRange = {
  currentStart: Date;
  currentEnd: Date;
  previousStart: Date;
  previousEnd: Date;
};

function startOfMonth(value: Date): Date {
  return new Date(
    value.getFullYear(),
    value.getMonth(),
    1,
  );
}

function addMonths(
  value: Date,
  months: number,
): Date {
  return new Date(
    value.getFullYear(),
    value.getMonth() + months,
    1,
  );
}

function getPeriodRange(
  period: AccountsPeriod,
  now = new Date(),
): PeriodRange {
  const currentMonthStart = startOfMonth(now);

  if (period === "LAST_MONTH") {
    return {
      currentStart: addMonths(
        currentMonthStart,
        -1,
      ),
      currentEnd: currentMonthStart,
      previousStart: addMonths(
        currentMonthStart,
        -2,
      ),
      previousEnd: addMonths(
        currentMonthStart,
        -1,
      ),
    };
  }

  if (period === "LAST_3_MONTHS") {
    return {
      currentStart: addMonths(
        currentMonthStart,
        -2,
      ),
      currentEnd: addMonths(
        currentMonthStart,
        1,
      ),
      previousStart: addMonths(
        currentMonthStart,
        -5,
      ),
      previousEnd: addMonths(
        currentMonthStart,
        -2,
      ),
    };
  }

  if (period === "THIS_YEAR") {
    const yearStart = new Date(
      now.getFullYear(),
      0,
      1,
    );
    const nextYearStart = new Date(
      now.getFullYear() + 1,
      0,
      1,
    );
    const previousYearStart = new Date(
      now.getFullYear() - 1,
      0,
      1,
    );

    return {
      currentStart: yearStart,
      currentEnd: nextYearStart,
      previousStart: previousYearStart,
      previousEnd: yearStart,
    };
  }

  return {
    currentStart: currentMonthStart,
    currentEnd: addMonths(
      currentMonthStart,
      1,
    ),
    previousStart: addMonths(
      currentMonthStart,
      -1,
    ),
    previousEnd: currentMonthStart,
  };
}

function sumOverview(
  transactions: Awaited<
    ReturnType<
      typeof getCompletedTransactionsForPeriod
    >
  >,
): {
  inflows: number;
  outflows: number;
  net: number;
} {
  let inflows = 0;
  let outflows = 0;

  for (const transaction of transactions) {
    const amount = Number(transaction.amount);

    if (transaction.direction === "INCOMING") {
      inflows += amount;
    } else if (
      transaction.direction === "OUTGOING"
    ) {
      outflows += amount;
    }
  }

  return {
    inflows,
    outflows,
    net: inflows - outflows,
  };
}

function calculateChange(
  current: number,
  previous: number,
): number | null {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }

  return (
    ((current - previous) /
      Math.abs(previous)) *
    100
  );
}

function buildOverview({
  current,
  previous,
  currency,
}: {
  current: ReturnType<typeof sumOverview>;
  previous: ReturnType<typeof sumOverview>;
  currency: string;
}): AccountOverviewData {
  const inflowChange = calculateChange(
    current.inflows,
    previous.inflows,
  );
  const outflowChange = calculateChange(
    current.outflows,
    previous.outflows,
  );
  const netChange = calculateChange(
    current.net,
    previous.net,
  );

  return {
    currency,
    metrics: [
      {
        kind: "INFLOW",
        label: "Total Inflows",
        amount: current.inflows.toString(),
        formattedAmount:
          formatAccountsCurrency(
            current.inflows,
            currency,
          ),
        comparisonPercentage: inflowChange,
        comparisonLabel:
          formatPercentageChange(inflowChange),
      },
      {
        kind: "OUTFLOW",
        label: "Total Outflows",
        amount: current.outflows.toString(),
        formattedAmount:
          formatAccountsCurrency(
            current.outflows,
            currency,
          ),
        comparisonPercentage: outflowChange,
        comparisonLabel:
          formatPercentageChange(outflowChange),
      },
      {
        kind: "NET",
        label: "Net Change",
        amount: current.net.toString(),
        formattedAmount:
          formatAccountsCurrency(
            current.net,
            currency,
          ),
        comparisonPercentage: netChange,
        comparisonLabel:
          formatPercentageChange(netChange),
      },
    ],
  };
}

export async function getAccountsPageData(
  input: AccountsPageDataInput,
): Promise<AccountsPageData> {
  if (!input.userId?.trim()) {
    throw new AccountsServiceError(
      "USER_ID_REQUIRED",
      "A valid customer identifier is required.",
      400,
    );
  }

  const parsed = accountsOverviewQuerySchema.parse({
    period:
      input.period ?? ACCOUNTS_DEFAULT_PERIOD,
    currency:
      input.currency ?? ACCOUNTS_DEFAULT_CURRENCY,
    transactionLimit:
      input.transactionLimit ??
      ACCOUNTS_RECENT_TRANSACTION_LIMIT,
    accountLimit:
      input.accountLimit ??
      ACCOUNTS_LIST_LIMIT,
  });

  const range = getPeriodRange(parsed.period);

  const [
    accounts,
    recentTransactions,
    currentTransactions,
    previousTransactions,
  ] = await Promise.all([
    getCustomerAccounts({
      userId: input.userId,
      currency: parsed.currency,
      limit: parsed.accountLimit,
    }),
    getAccountsRecentTransactions({
      userId: input.userId,
      currency: parsed.currency,
      limit: parsed.transactionLimit,
    }),
    getCompletedTransactionsForPeriod({
      userId: input.userId,
      currency: parsed.currency,
      start: range.currentStart,
      end: range.currentEnd,
    }),
    getCompletedTransactionsForPeriod({
      userId: input.userId,
      currency: parsed.currency,
      start: range.previousStart,
      end: range.previousEnd,
    }),
  ]);

  return {
    totals: buildAccountsTotals({
      accounts,
      currency: parsed.currency,
    }),
    accounts: serializeAccountList(accounts),
    shortcuts: ACCOUNT_SHORTCUTS,
    quickActions: ACCOUNT_QUICK_ACTIONS,
    overview: buildOverview({
      current: sumOverview(
        currentTransactions,
      ),
      previous: sumOverview(
        previousTransactions,
      ),
      currency: parsed.currency,
    }),
    transactions:
      serializeAccountTransactions({
        records: recentTransactions,
        userId: input.userId,
      }),
    period: parsed.period,
    generatedAt: new Date().toISOString(),
  };
}
