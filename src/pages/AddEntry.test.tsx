import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEY } from '../constants';
import { AppProvider } from '../context/AppContext';
import AddEntry from './AddEntry';

function setup() {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <AppProvider>
        <AddEntry />
      </AppProvider>
    </MemoryRouter>,
  );
  return user;
}

const submitButton = () => screen.getByRole('button', { name: 'Přidat záznam' });

describe('Formulář přidání záznamu', () => {
  beforeEach(() => localStorage.clear());

  it('prázdný formulář zobrazí chyby a nic neuloží', async () => {
    const user = setup();
    await user.click(submitButton());

    expect(await screen.findByText('Zadejte název produktu')).toBeInTheDocument();
    expect(screen.getAllByText('Pole je povinné').length).toBeGreaterThanOrEqual(5);
    expect(localStorage.getItem(STORAGE_KEY)).not.toContain('Zadejte');
  });

  it('zamítne záporné číslo', async () => {
    const user = setup();
    await user.type(screen.getByLabelText(/Název/), 'Test');
    await user.type(screen.getByLabelText(/Hmotnost/), '-5');
    await user.click(submitButton());

    expect(await screen.findAllByText('Hodnota nesmí být záporná')).not.toHaveLength(0);
  });

  it('platný záznam se uloží do LocalStorage a formulář se vyčistí', async () => {
    const user = setup();
    await user.type(screen.getByLabelText(/Název/), 'Ovesná kaše');
    await user.type(screen.getByLabelText(/Hmotnost/), '200');
    await user.type(screen.getByLabelText(/Kalorie/), '350');
    await user.type(screen.getByLabelText(/Bílkoviny/), '12');
    await user.type(screen.getByLabelText(/Tuky/), '6');
    await user.type(screen.getByLabelText(/Sacharidy/), '60');
    await user.click(submitButton());

    expect(await screen.findByRole('status')).toHaveTextContent('byl přidán');
    expect(screen.getByLabelText(/Název/)).toHaveValue('');

    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
      expect(stored.entries).toHaveLength(1);
      expect(stored.entries[0]).toMatchObject({ name: 'Ovesná kaše', grams: 200, calories: 350 });
    });
  });

  it('šablona předvyplní formulář a přepočítá hodnoty podle gramáže', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: 'Kuřecí prsa' }));

    expect(screen.getByLabelText(/Název/)).toHaveValue('Kuřecí prsa');
    expect(screen.getByLabelText(/Hmotnost/)).toHaveValue('150');
    expect(screen.getByLabelText(/Kalorie/)).toHaveValue('248');

    const grams = screen.getByLabelText(/Hmotnost/);
    await user.clear(grams);
    await user.type(grams, '100');
    expect(screen.getByLabelText(/Kalorie/)).toHaveValue('165');
  });
});
