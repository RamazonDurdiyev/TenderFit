import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { writeProfile } from '@/shared/profile/profile-storage';
import { syntheticLot, syntheticProfile, syntheticVerdict } from '@/test/fixtures/synthetic-api';
import { mockApi, renderWithProviders } from '@/test/render';

import { VerdictScreen } from './verdict-screen';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/lots/1001',
  useSearchParams: () => new URLSearchParams(),
}));

describe('VerdictScreen', () => {
  it('renders the verdict, all six signals, evidence, similar deals and the general checklist', async () => {
    writeProfile(syntheticProfile);
    const fetchSpy = mockApi([{ method: 'POST', path: '/lots/1001/verdict', body: syntheticVerdict }]);
    renderWithProviders(<VerdictScreen lotRef="1001" />);

    expect(await screen.findByText("EHTIYOT BO'L")).toBeInTheDocument();

    // The stored profile is the POST body, unchanged.
    const [, init] = fetchSpy.mock.calls[0]!;
    expect(JSON.parse(String(init?.body))).toEqual(syntheticProfile);

    const rows = document.querySelectorAll('[data-signal]');
    expect([...rows].map((r) => r.getAttribute('data-signal'))).toEqual(['category', 'timeLeft', 'budget', 'region', 'competition', 'buyerConcentration']);
    expect(screen.getByText('SYNTHETIC reason: median 3 participants.')).toBeInTheDocument();
    expect(screen.getByText('n = 42')).toBeInTheDocument();
    expect(screen.getByText("Raqobat darajasi: o'rta")).toBeInTheDocument();
    expect(screen.getByText("Ma'lumot yetarli emas")).toBeInTheDocument();

    // Sources collapse after three.
    expect(screen.getByText('SYNTHETIC deal #3')).toBeInTheDocument();
    expect(screen.queryByText('SYNTHETIC deal #4')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Yana 2 ta manba' })).toBeInTheDocument();

    expect(screen.getByText("O'xshash o'tgan bitimlar (42 ta, so'nggi 24 oy)")).toBeInTheDocument();
    expect(screen.getByText('SYNTHETIC deal: cabinets')).toBeInTheDocument();
    expect(screen.getByText("Bu ro'yxat umumiy, aynan shu lotga xos emas.")).toBeInTheDocument();
    expect(screen.getByText('Lot sahifasida tekshiring')).toBeInTheDocument();
    expect(screen.getByText('Bu tavsiya. Yakuniy qaror sizniki.')).toBeInTheDocument();
  });

  it('never shows a probability or percentage chance', async () => {
    writeProfile(syntheticProfile);
    mockApi([{ method: 'POST', path: '/lots/1001/verdict', body: syntheticVerdict }]);
    const { container } = renderWithProviders(<VerdictScreen lotRef="1001" />);
    await screen.findByText("EHTIYOT BO'L");
    expect(container.textContent).not.toMatch(/%|ehtimol|imkoniyat/i);
  });

  it('shows lot details and a profile prompt when no profile is saved', async () => {
    mockApi([
      {
        path: '/lots/1001',
        body: {
          lot: syntheticLot(),
          procedure: { typeId: 1, typeUz: null },
          deposit: { status: 'CHECK_ON_LOT_PAGE', messageUz: 'Lot sahifasida tekshiring', sourceUrl: 'https://example.test/lot/1001' },
          meta: syntheticVerdict.meta,
        },
      },
    ]);
    renderWithProviders(<VerdictScreen lotRef="1001" />);
    expect(await screen.findByText('SYNTHETIC lot: office chairs')).toBeInTheDocument();
    expect(screen.getByText("Hukmni ko'rish uchun avval profilni to'ldiring.")).toBeInTheDocument();
    expect(screen.queryByText("EHTIYOT BO'L")).not.toBeInTheDocument();
  });

  it('shows "not found" for an unknown lot', async () => {
    writeProfile(syntheticProfile);
    mockApi([{ method: 'POST', path: '/lots/999/verdict', status: 404, body: { error: { code: 'LOT_NOT_FOUND', message: 'not found' } } }]);
    renderWithProviders(<VerdictScreen lotRef="999" />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Lot topilmadi.');
    expect(screen.queryByRole('button', { name: 'Qayta urinish' })).not.toBeInTheDocument();
  });

  it('rejects an invalid reference without calling the API', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderWithProviders(<VerdictScreen lotRef="abc" />);
    expect(screen.getByRole('alert')).toHaveTextContent("Havola yoki lot raqami noto'g'ri.");
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
