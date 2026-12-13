# Kalorický deník – technická dokumentace

## 1. Zvolený framework a struktura projektu

Aplikace je jednostránková (SPA) a je postavená na **Reactu 18 s TypeScriptem**. Jako nástroj pro sestavení je použit **Vite** (rychlý vývojový server, tree-shaking a rozdělení kódu do chunků). Navigace mezi obrazovkami využívá **react-router-dom v6**, grafy zajišťuje knihovna **Recharts**.

Zdrojový kód je rozdělen podle odpovědnosti:

- `pages/` – jedna komponenta pro každou obrazovku,
- `components/` – znovupoužitelné prvky (`Layout`, `Field`, `ProgressBar`, `EntryList`),
- `context/` – globální stav aplikace,
- `hooks/` – vlastní hook `useLocalStorage`,
- `utils/` – čisté funkce (výpočty, validace, práce s daty a datumy),
- `data/` – mockovaná databáze potravin a generátor ukázkových dat.

## 2. Architektura komponent

Kořenem je `BrowserRouter` → `AppProvider` → `App`. Komponenta `Layout` (hlavička s navigací, `<main>`, odkaz „Přeskočit na obsah“) obaluje všechny obrazovky přes `<Outlet />`.

| Route         | Komponenta  | Účel                                                    |
| ------------- | ----------- | ------------------------------------------------------- |
| `/`           | `Dashboard` | souhrn dne, progress bar kalorií, makroživiny, mazání   |
| `/diary`      | `Diary`     | výběr dne, seskupení podle jídel, hledání a filtrování  |
| `/add-entry`  | `AddEntry`  | formulář s validací, šablony potravin                   |
| `/analytics`  | `Analytics` | čárový graf hmotnosti, sloupcový graf průměru kalorií   |
| `/profile`    | `Profile`   | cíle, jednotky, motiv, export / import / reset          |

Obrazovky se načítají líně (`React.lazy` + `Suspense`), takže se kód grafů stáhne až při otevření statistik. Komponenty jsou převážně prezentační, logika (výpočty, validace) je vyčleněna do `utils/`, díky čemuž je snadno testovatelná.

## 3. Způsob správy stavu a dat

- **Globální stav** je řešen přes **React Context API** (`AppContext`). Obsahuje objekt `AppData` = `{ entries, weights, profile }` a akce `addEntry`, `deleteEntry`, `updateProfile`, `logWeight`, `importData`, `loadDemo`, `resetData`. Komponenty k němu přistupují přes hook `useApp()`.
- **Lokální stav** (hodnoty formulářů, vybraný den, filtr) zůstává v komponentách pomocí `useState`; odvozené hodnoty se počítají pomocí `useMemo`.
- **Persistence**: hook `useLocalStorage` synchronizuje stav s `LocalStorage`, při poškozených datech použije výchozí hodnoty a propisuje změny z jiné záložky (událost `storage`).
- **Typování**: všechny entity (`Entry`, `WeightRecord`, `Profile`, `AppData`, `FoodTemplate`) mají TypeScript typy. Data načtená z úložiště nebo z importovaného JSON se ověřují type guardem `isAppData`.
- **Validace a bezpečnost**: formuláře jsou validovány na klientovi (povinná pole, zákaz záporných čísel, horní limity, kontrola, že součet makroživin nepřesáhne hmotnost porce, platnost datumu). Výstup je escapován Reactem (žádné `dangerouslySetInnerHTML`), importovaný soubor se před použitím strukturálně ověří.
- **Export / import**: celá data lze stáhnout jako JSON a znovu načíst; hmotnost je interně vždy v kg, jednotky (kg/lb) se mění jen při zobrazení.

## 4. Použité nástroje a metody testování

- **Vitest + React Testing Library** (`npm test`):
  - unit testy výpočtů (součty makroživin, podíl makroživin, průměry podle dne v týdnu, přepočet šablon, rozsah hmotnosti),
  - unit testy validace (platný vstup, prázdná pole, záporná čísla, limity, nečíselné hodnoty),
  - test hooku `useLocalStorage` (výchozí hodnota, poškozený JSON, zápis),
  - komponentní testy formuláře `AddEntry` (chybové hlášky, uložení záznamu do LocalStorage, předvyplnění ze šablony).
- **Optimalizace výkonu**:
  - code splitting obrazovek (`React.lazy`) a ruční rozdělení knihoven do chunků (`vendor`, `charts`) ve `vite.config.ts`,
  - `useMemo` pro filtrování a agregace, stabilní akce přes `useCallback`,
  - žádné externí fonty ani obrázky (systémové písmo), semantické HTML a ARIA atributy pro přístupnost.
- **Profilování**: Lighthouse a React DevTools Profiler (měření se provádí nad produkčním buildem: `npm run build && npm run preview`).

| Kategorie Lighthouse | Výsledek |
| -------------------- |----------|
| Performance          | _100_    |
| Accessibility        | _100_    |
| Best Practices       | _100_    |
| SEO                  | _91_     |
