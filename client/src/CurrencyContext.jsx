import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CURRENCIES, formatCurrency } from './currency.js';

const STORAGE_KEY = 'meetcost-currency';
const CurrencyContext = createContext(null);

function readSaved() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return CURRENCIES[saved] ? saved : 'INR';
  } catch {
    return 'INR';
  }
}

// The chosen currency lives only in this browser. No request changes.
export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(readSaved);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, currency);
    } catch {
      // The switch still works for this visit when storage is blocked.
    }
  }, [currency]);

  const setCurrency = useCallback((code) => {
    if (CURRENCIES[code]) setCurrencyState(code);
  }, []);

  // Stable for each currency, so counters do not restart on every render.
  const format = useCallback((amountInr) => formatCurrency(amountInr, currency), [currency]);

  const value = useMemo(
    () => ({ currency, setCurrency, meta: CURRENCIES[currency], format }),
    [currency, setCurrency, format]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const value = useContext(CurrencyContext);
  if (!value) throw new Error('useCurrency must be used inside CurrencyProvider');
  return value;
}
