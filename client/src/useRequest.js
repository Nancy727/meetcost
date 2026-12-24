import { useEffect, useState } from 'react';
import { startRequest } from './request.js';

// Runs load() when the component appears, when `key` changes and on reload().
// `key` is text naming everything load() depends on. Each result is kept with
// its key, so an old result is never shown for a new key.
export function useRequest(load, key) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ key: null });
  const currentKey = `${attempt}|${key}`;

  useEffect(
    () =>
      startRequest(
        load,
        (data) => setResult({ key: currentKey, data }),
        (error) => setResult({ key: currentKey, error })
      ),
    [currentKey]
  );

  const isLoading = result.key !== currentKey;
  return {
    isLoading,
    data: isLoading ? undefined : result.data,
    error: isLoading ? undefined : result.error,
    reload: () => setAttempt((count) => count + 1),
  };
}
