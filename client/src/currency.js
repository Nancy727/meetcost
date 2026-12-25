// Display-only currency helpers. The server always stores and sends rupees.
// These multipliers only change how the page shows the same amount.
export const CURRENCIES = {
  INR: { code: 'INR', symbol: '₹', rate: 1, locale: 'en-IN', name: 'Indian rupees' },
  USD: { code: 'USD', symbol: '$', rate: 0.012, locale: 'en-US', name: 'US dollars' },
  EUR: { code: 'EUR', symbol: '€', rate: 0.011, locale: 'en-IE', name: 'euros' },
};

export const CURRENCY_CODES = ['INR', 'USD', 'EUR'];

export function getCurrency(code) {
  return CURRENCIES[code] ?? CURRENCIES.INR;
}

export function convertFromInr(amountInr, code = 'INR') {
  const amount = Number(amountInr);
  if (!Number.isFinite(amount)) return 0;
  return amount * getCurrency(code).rate;
}

export function formatCurrency(amountInr, code = 'INR') {
  const meta = getCurrency(code);
  return new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: meta.code,
  }).format(convertFromInr(amountInr, code));
}
