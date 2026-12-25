import { CURRENCIES, CURRENCY_CODES } from '../currency.js';
import { useCurrency } from '../CurrencyContext.jsx';

// Changes only how amounts are shown. The server keeps sending rupees.
export default function CurrencySwitcher() {
  const { currency, setCurrency } = useCurrency();

  return (
    <div className="currency-switcher" role="group" aria-label="Currency">
      {CURRENCY_CODES.map((code) => (
        <button
          key={code}
          type="button"
          className="currency-option"
          aria-pressed={currency === code}
          title={`Show costs in ${CURRENCIES[code].name}`}
          onClick={() => setCurrency(code)}
        >
          {CURRENCIES[code].symbol} {code}
        </button>
      ))}
    </div>
  );
}
