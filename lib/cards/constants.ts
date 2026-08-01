export const CARD_DEFAULT_CURRENCY = "EUR";
export const CARD_RECENT_TRANSACTION_LIMIT = 10;
export const CARD_LIST_LIMIT = 20;
export const CARD_ORDER_QUOTE_TTL_SECONDS = 900;

export const CARD_LIMIT_TYPES = {
  purchase: "PURCHASE",
  cashWithdrawal: "CASH_WITHDRAWAL",
  singleTransaction: "SINGLE_TRANSACTION",
} as const;

export const CARD_ROUTES = {
  root: "/cards",
  orderPhysical: "/cards/order-physical",
  settings: "/cards/settings",
  limits: "/cards/limits",
  lock: "/cards/lock",
  security: "/security/cards",
} as const;
