import { useState, type ChangeEvent, type FormEvent } from 'react';
import Field from '../components/Field';
import { useApp } from '../context/AppContext';
import type { Profile, Theme, Units } from '../types';
import { kgToLb, lbToKg, round1 } from '../utils/calc';
import { todayISO } from '../utils/date';
import { DEFAULT_PROFILE, isAppData } from '../utils/storage';
import { parseNumber, validateProfileForm, type ProfileForm } from '../utils/validation';

const fmtWeight = (kg: number, units: Units): string => String(round1(units === 'metric' ? kg : kgToLb(kg)));

const toForm = (p: Profile): ProfileForm => ({
  currentWeight: fmtWeight(p.currentWeight, p.units),
  targetWeight: fmtWeight(p.targetWeight, p.units),
  calorieGoal: String(p.calorieGoal),
  proteinGoal: String(p.proteinGoal),
});

type Message = { type: 'ok' | 'error'; text: string } | null;

export default function ProfilePage() {
  const { data, updateProfile, logWeight, importData, loadDemo, resetData } = useApp();
  const { profile } = data;
  const unitLabel = profile.units === 'metric' ? 'kg' : 'lb';

  const [form, setForm] = useState<ProfileForm>(() => toForm(profile));
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  const errors = submitted ? validateProfileForm(form, profile.units) : {};
  const setField = (key: keyof ProfileForm) => (value: string) => {
    setMessage(null);
    setForm((f) => ({ ...f, [key]: value }));
  };

  const toKg = (value: string): number => {
    const n = parseNumber(value);
    return Math.round((profile.units === 'metric' ? n : lbToKg(n)) * 100) / 100;
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(validateProfileForm(form, profile.units)).length > 0) {
      setMessage(null);
      return;
    }
    updateProfile({
      targetWeight: toKg(form.targetWeight),
      calorieGoal: Math.round(parseNumber(form.calorieGoal)),
      proteinGoal: Math.round(parseNumber(form.proteinGoal)),
    });
    logWeight(toKg(form.currentWeight)); // uloží i dnešní záznam do grafu hmotnosti
    setMessage({ type: 'ok', text: 'Profil byl uložen.' });
  };

  const changeUnits = (next: Units) => {
    if (next === profile.units) return;
    const convert = (v: string): string => {
      const n = parseNumber(v);
      if (Number.isNaN(n)) return v;
      const kg = profile.units === 'metric' ? n : lbToKg(n);
      return fmtWeight(kg, next);
    };
    setForm((f) => ({ ...f, currentWeight: convert(f.currentWeight), targetWeight: convert(f.targetWeight) }));
    updateProfile({ units: next });
  };

  const changeTheme = (theme: Theme) => updateProfile({ theme });

  const onExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kaloricky-denik-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ type: 'ok', text: 'Data byla exportována do JSON souboru.' });
  };

  const onImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isAppData(parsed)) throw new Error('Neplatná struktura dat');
      importData(parsed);
      setForm(toForm(parsed.profile));
      setSubmitted(false);
      setMessage({ type: 'ok', text: 'Data byla úspěšně importována.' });
    } catch {
      setMessage({ type: 'error', text: 'Soubor se nepodařilo načíst – neplatný JSON nebo struktura dat.' });
    }
    input.value = '';
  };

  const onReset = () => {
    if (!window.confirm('Opravdu chcete smazat všechna data (záznamy, hmotnost i nastavení)?')) return;
    resetData();
    setForm(toForm({ ...DEFAULT_PROFILE, theme: profile.theme }));
    setSubmitted(false);
    setMessage({ type: 'ok', text: 'Data byla resetována.' });
  };

  const onDemo = () => {
    if (data.entries.length > 0 && !window.confirm('Načtení ukázkových dat nahradí stávající záznamy a hmotnost. Pokračovat?')) return;
    loadDemo();
    setMessage({ type: 'ok', text: 'Ukázková data byla načtena (14 dní jídel, 30 dní hmotnosti).' });
  };

  return (
    <>
      <h1>Profil a nastavení</h1>

      {message && (
        <p className={message.type === 'ok' ? 'success' : 'error'} role={message.type === 'ok' ? 'status' : 'alert'}>
          {message.text}
        </p>
      )}

      <form className="card" onSubmit={onSubmit} noValidate aria-labelledby="profile-title">
        <h2 id="profile-title">Osobní cíle</h2>
        <div className="form-grid">
          <Field id="currentWeight" label="Aktuální hmotnost" suffix={unitLabel} required inputMode="decimal" value={form.currentWeight} onChange={setField('currentWeight')} error={errors.currentWeight} />
          <Field id="targetWeight" label="Cílová hmotnost" suffix={unitLabel} required inputMode="decimal" value={form.targetWeight} onChange={setField('targetWeight')} error={errors.targetWeight} />
          <Field id="calorieGoal" label="Denní cíl kalorií" suffix="kcal" required inputMode="decimal" value={form.calorieGoal} onChange={setField('calorieGoal')} error={errors.calorieGoal} />
          <Field id="proteinGoal" label="Denní cíl bílkovin" suffix="g" required inputMode="decimal" value={form.proteinGoal} onChange={setField('proteinGoal')} error={errors.proteinGoal} />
        </div>
        <button type="submit" className="btn btn-primary">
          Uložit profil
        </button>
      </form>

      <section className="card" aria-labelledby="prefs-title">
        <h2 id="prefs-title">Předvolby</h2>
        <div className="prefs">
          <div>
            <p className="label">Jednotky hmotnosti</p>
            <div className="segmented" role="group" aria-label="Jednotky hmotnosti">
              <button type="button" aria-pressed={profile.units === 'metric'} onClick={() => changeUnits('metric')}>
                Kilogramy (kg)
              </button>
              <button type="button" aria-pressed={profile.units === 'imperial'} onClick={() => changeUnits('imperial')}>
                Libry (lb)
              </button>
            </div>
          </div>
          <div>
            <p className="label">Vzhled</p>
            <div className="segmented" role="group" aria-label="Vzhled aplikace">
              <button type="button" aria-pressed={profile.theme === 'light'} onClick={() => changeTheme('light')}>
                Světlý
              </button>
              <button type="button" aria-pressed={profile.theme === 'dark'} onClick={() => changeTheme('dark')}>
                Tmavý
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="card" aria-labelledby="data-title">
        <h2 id="data-title">Data</h2>
        <p className="muted small">Všechna data jsou uložena pouze ve vašem prohlížeči (LocalStorage).</p>
        <div className="toolbar">
          <button type="button" className="btn" onClick={onExport}>
            Exportovat do JSON
          </button>
          <label className="btn" htmlFor="import-file">
            Importovat z JSON
          </label>
          <input id="import-file" className="sr-only" type="file" accept="application/json,.json" onChange={onImport} />
          <button type="button" className="btn" onClick={onDemo}>
            Načíst ukázková data
          </button>
          <button type="button" className="btn btn-danger" onClick={onReset}>
            Smazat všechna data
          </button>
        </div>
      </section>
    </>
  );
}
