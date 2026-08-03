export type DepositExchangeRateView = {
  baseCurrency: "EUR";
  quoteCurrency: "USDT";
  rate: number;
  provider: string;
  effectiveAt: string;
  expiresAt: string | null;
};

export type DepositExchangeRateResponse = {
  success: boolean;
  exchangeRate?: DepositExchangeRateView;
  message?: string;
  code?: string;
};

export type DepositCryptoConversion = {
  amountEur: number;
  currency: "EUR";
  exchangeRate: number;
  amountUsdt: number;
  asset: "USDT";
  network: "TRC20";
  provider: string;
  effectiveAt: string;
};

export type DepositCryptoConversionResponse = {
  success: boolean;
  conversion?: DepositCryptoConversion;
  message?: string;
  code?: string;
};
