import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

/**
 * useState, jehož hodnota se průběžně synchronizuje s LocalStorage.
 * - při poškozeném JSON nebo neplatném tvaru dat se použije `initial`,
 * - změny z jiné záložky prohlížeče se propíšou přes událost `storage`.
 * `isValid` by měla být stabilní reference (např. funkce definovaná na úrovni modulu).
 */
export function useLocalStorage<T>(
  key: string,
  initial: T,
  isValid?: (value: unknown) => value is T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return initial;
      const parsed: unknown = JSON.parse(raw);
      if (isValid && !isValid(parsed)) return initial;
      return parsed as T;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // plné úložiště / privátní režim – aplikace funguje dál jen v paměti
    }
  }, [key, value]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key || e.newValue === null) return;
      try {
        const parsed: unknown = JSON.parse(e.newValue);
        if (!isValid || isValid(parsed)) setValue(parsed as T);
      } catch {
        // ignorujeme neplatná data z jiné záložky
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key, isValid]);

  return [value, setValue];
}
