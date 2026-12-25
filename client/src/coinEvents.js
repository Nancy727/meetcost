// A tiny in-page signal for the coin moment. Any page can ask the coin to pop.
// It only fires a browser event. Nothing leaves the page.
const EVENT = 'meetcost:coin-pop';

// kind: 'start' | 'save' | 'milestone' | 'flip'
export function popCoin(kind = 'flip') {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { kind } }));
}

export function onCoinPop(handler) {
  const listener = (event) => handler(event.detail?.kind ?? 'flip');
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
