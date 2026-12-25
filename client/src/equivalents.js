// Relatable things a meeting cost could buy. Amounts are in the chosen currency
// and are only rough, friendly comparisons.
import { convertFromInr } from './currency.js';

const ITEMS = {
  INR: [
    { price: 15, one: 'cup of cutting chai', many: 'cups of cutting chai' },
    { price: 280, one: 'artisanal latte', many: 'artisanal lattes' },
    { price: 850, one: 'team lunch', many: 'team lunches' },
    { price: 90, one: 'auto ride', many: 'auto rides' },
  ],
  USD: [
    { price: 4, one: 'cup of coffee', many: 'cups of coffee' },
    { price: 6.5, one: 'artisanal latte', many: 'artisanal lattes' },
    { price: 16, one: 'team lunch', many: 'team lunches' },
    { price: 2.9, one: 'subway ride', many: 'subway rides' },
  ],
  EUR: [
    { price: 3.2, one: 'cup of coffee', many: 'cups of coffee' },
    { price: 5, one: 'artisanal latte', many: 'artisanal lattes' },
    { price: 14, one: 'team lunch', many: 'team lunches' },
    { price: 2.4, one: 'tram ride', many: 'tram rides' },
  ],
};

// costInr is the amount on the page. Returns up to three short strings.
export function getEquivalents(costInr, currency = 'INR') {
  const items = ITEMS[currency] ?? ITEMS.INR;
  const amount = convertFromInr(costInr, currency);
  if (!(amount >= 1)) return ['Just getting started…'];

  const results = items
    .map(({ price, one, many }) => {
      const count = Math.round(amount / price);
      if (count < 1) return null;
      return `~${count.toLocaleString()} ${count === 1 ? one : many}`;
    })
    .filter(Boolean);

  return results.length > 0 ? results.slice(0, 3) : ['Just getting started…'];
}
