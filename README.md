# Kalorický deník

Frontendová SPA aplikace pro sledování denního příjmu kalorií, makroživin (bílkoviny, tuky, sacharidy) a vývoje hmotnosti. Semestrální práce z předmětu BTWA2. Backend se nepoužívá, data se ukládají do `LocalStorage` prohlížeče.

## Funkce

- **Přehled** – kalorie vs. denní cíl, poměr makroživin, dnešní záznamy s možností smazání
- **Deník** – výběr dne, seskupení podle jídel (snídaně, oběd, večeře, svačina), hledání a filtr
- **Přidat záznam** – formulář s validací na klientovi a rychlé přidání ze šablon potravin
- **Statistiky** – graf vývoje hmotnosti (14 / 30 dní) a průměrný příjem kalorií podle dne v týdnu
- **Profil** – osobní cíle, jednotky (kg / lb), světlý a tmavý motiv, export / import / reset dat (JSON)

## Technologie

- [Vite](https://vitejs.dev/) + [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [react-router-dom v6](https://reactrouter.com/) – routování, lazy loading obrazovek
- React Context API + vlastní hook `useLocalStorage` – stav a persistence
- [Recharts](https://recharts.org/) – grafy
- [Vitest](https://vitest.dev/) + React Testing Library – testy

## Spuštění

Požadavky: Node.js 18 nebo novější a npm.

```bash
npm install
npm run dev
```

Aplikace poběží na http://localhost:5173.

Pro rychlé vyzkoušení otevřete **Profil → Načíst ukázková data** (14 dní jídel a 30 dní hmotnosti).

## Příkazy

| Příkaz               | Popis                                           |
| -------------------- | ----------------------------------------------- |
| `npm run dev`        | vývojový server                                 |
| `npm run build`      | kontrola typů (tsc) + produkční build do `dist` |
| `npm run preview`    | lokální spuštění produkčního buildu             |
| `npm test`           | jednorázové spuštění všech testů                |
| `npm run test:watch` | testy v režimu sledování změn                   |

## Struktura projektu

```
src/
├── components/   # Layout, Field, ProgressBar, EntryList
├── context/      # AppContext (globální stav + akce)
├── data/         # šablony potravin, generátor ukázkových dat
├── hooks/        # useLocalStorage
├── pages/        # 5 obrazovek (Dashboard, Diary, AddEntry, Analytics, Profile)
├── utils/        # výpočty, validace, práce s datumy a úložištěm
├── types.ts      # sdílené typy
└── test/         # nastavení testů
```

Testy leží vedle testovaného kódu (`*.test.ts` / `*.test.tsx`).

## Obrazovky (routy)

| Cesta        | Obrazovka                                    |
| ------------ | -------------------------------------------- |
| `/`          | Přehled                                      |
| `/diary`     | Deník                                        |
| `/add-entry` | Přidat záznam                                |
| `/analytics` | Statistiky a grafy                           |
| `/profile`   | Profil a nastavení                           |

## Dokumentace

Stručná technická dokumentace: [`docs/DOCUMENTATION.md`](docs/DOCUMENTATION.md) ([PDF](docs/DOCUMENTATION.pdf)).

## Autor

Nazar Kushnir
