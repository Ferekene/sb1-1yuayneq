export const CURRENCY_CONFIG: {
  [key: string]: { symbol: string; position: 'before' | 'after'; decimals: number };
} = {
  USD: { symbol: '$', position: 'before', decimals: 2 },
  EUR: { symbol: '€', position: 'before', decimals: 2 },
  TRY: { symbol: '₺', position: 'after', decimals: 2 },
  GBP: { symbol: '£', position: 'before', decimals: 2 },
  JPY: { symbol: '¥', position: 'before', decimals: 0 },
  BTC: { symbol: '₿', position: 'before', decimals: 8 },
  ETH: { symbol: 'Ξ', position: 'before', decimals: 6 },
  USDT: { symbol: '₮', position: 'before', decimals: 2 },
};

export const formatCurrency = (amount: number, currency: string): string => {
  const value = amount / 1000000;
  const config = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.USD;

  const formatted = value.toLocaleString('en-US', {
    minimumFractionDigits: config.decimals,
    maximumFractionDigits: config.decimals,
  });

  return config.position === 'before'
    ? `${config.symbol}${formatted}`
    : `${formatted}${config.symbol}`;
};

export const delay = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};
