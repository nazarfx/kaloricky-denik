import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react';
import { STORAGE_KEY } from '../constants';
import { generateDemoData } from '../data/demo';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { AppData, Entry, Profile } from '../types';
import { todayISO } from '../utils/date';
import { DEFAULT_DATA, isAppData, makeId } from '../utils/storage';

interface AppContextValue {
  data: AppData;
  addEntry: (entry: Omit<Entry, 'id'>) => void;
  deleteEntry: (id: string) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  /** Uloží hmotnost (v kg) pro daný den (výchozí dnes) a aktualizuje aktuální hmotnost v profilu. */
  logWeight: (weightKg: number, date?: string) => void;
  importData: (data: AppData) => void;
  loadDemo: () => void;
  resetData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useLocalStorage<AppData>(STORAGE_KEY, DEFAULT_DATA, isAppData);

  // Světlý / tmavý motiv se nastavuje atributem na <html>
  useEffect(() => {
    document.documentElement.dataset.theme = data.profile.theme;
  }, [data.profile.theme]);

  const addEntry = useCallback(
    (entry: Omit<Entry, 'id'>) =>
      setData((prev) => ({ ...prev, entries: [...prev.entries, { ...entry, id: makeId() }] })),
    [setData],
  );

  const deleteEntry = useCallback(
    (id: string) =>
      setData((prev) => ({ ...prev, entries: prev.entries.filter((e) => e.id !== id) })),
    [setData],
  );

  const updateProfile = useCallback(
    (patch: Partial<Profile>) =>
      setData((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } })),
    [setData],
  );

  const logWeight = useCallback(
    (weightKg: number, date: string = todayISO()) =>
      setData((prev) => {
        const weights = [...prev.weights.filter((w) => w.date !== date), { date, weight: weightKg }];
        weights.sort((a, b) => a.date.localeCompare(b.date));
        const latest = weights[weights.length - 1];
        return {
          ...prev,
          weights,
          profile: { ...prev.profile, currentWeight: latest.weight },
        };
      }),
    [setData],
  );

  const importData = useCallback((incoming: AppData) => setData(incoming), [setData]);

  const loadDemo = useCallback(
    () =>
      setData((prev) => {
        const demo = generateDemoData(todayISO());
        return { ...prev, entries: demo.entries, weights: demo.weights };
      }),
    [setData],
  );

  const resetData = useCallback(
    // zachováme vybraný motiv, ať se obrazovka při resetu „nepřepne“
    () => setData((prev) => ({ ...DEFAULT_DATA, profile: { ...DEFAULT_DATA.profile, theme: prev.profile.theme } })),
    [setData],
  );

  const value = useMemo<AppContextValue>(
    () => ({ data, addEntry, deleteEntry, updateProfile, logWeight, importData, loadDemo, resetData }),
    [data, addEntry, deleteEntry, updateProfile, logWeight, importData, loadDemo, resetData],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp musí být použit uvnitř <AppProvider>');
  return ctx;
}
