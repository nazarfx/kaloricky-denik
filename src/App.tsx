import { lazy } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';

// Každá obrazovka je samostatný chunk – načítá se až při prvním otevření (code splitting).
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Diary = lazy(() => import('./pages/Diary'));
const AddEntry = lazy(() => import('./pages/AddEntry'));
const Analytics = lazy(() => import('./pages/Analytics'));
const ProfilePage = lazy(() => import('./pages/Profile'));

function NotFound() {
  return (
    <section className="card">
      <h1>Stránka nenalezena</h1>
      <p>Tato adresa neexistuje.</p>
      <Link className="btn" to="/">
        Zpět na přehled
      </Link>
    </section>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="diary" element={<Diary />} />
        <Route path="add-entry" element={<AddEntry />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
