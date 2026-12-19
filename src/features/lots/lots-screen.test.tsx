import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { writeProfile } from '@/shared/profile/profile-storage';
import { syntheticLotList, syntheticProfile, syntheticReference } from '@/test/fixtures/synthetic-api';
import { mockApi, renderWithProviders } from '@/test/render';

import { LotsScreen } from './lots-screen';

const push = vi.fn();
const replace = vi.fn();
let search = '';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  usePathname: () => '/lots',
  useSearchParams: () => new URLSearchParams(search),
}));

beforeEach(() => {
  push.mockReset();
  replace.mockReset();
  search = '';
});

describe('LotsScreen', () => {
  it('renders lot cards with verdict badges when a profile is saved', async () => {
    writeProfile(syntheticProfile);
    const fetchSpy = mockApi([
      { path: '/reference', body: syntheticReference },
      { path: '/lots', body: syntheticLotList },
    ]);
    renderWithProviders(<LotsScreen />);

    const cards = await screen.findAllByRole('article');
    expect(cards).toHaveLength(2);
    expect(within(cards[0]!).getByText('SYNTHETIC lot: office chairs')).toBeInTheDocument();
    expect(within(cards[0]!).getByText("EHTIYOT BO'L")).toBeInTheDocument();
    expect(within(cards[1]!).getByText('KIR')).toBeInTheDocument();
    expect(within(cards[1]!).getByText('SYNTHETIC district')).toBeInTheDocument();
    expect(screen.getByText('2 ta lot')).toBeInTheDocument();
    expect(screen.queryByText(/profilni to'ldiring/i)).not.toBeInTheDocument();

    const lotsCall = fetchSpy.mock.calls.map(([u]) => new URL(String(u))).find((u) => u.pathname === '/api/lots')!;
    expect(lotsCall.searchParams.get('profileCategories')).toBe('furniture');
  });

  it('asks for a profile and hides badges when none is saved', async () => {
    mockApi([
      { path: '/reference', body: syntheticReference },
      { path: '/lots', body: { ...syntheticLotList, items: syntheticLotList.items.map((i) => ({ ...i, verdict: null })) } },
    ]);
    renderWithProviders(<LotsScreen />);

    await screen.findAllByRole('article');
    expect(screen.getByText(/hukmni ko'rish uchun profilni to'ldiring/i)).toBeInTheDocument();
    expect(screen.queryByText('KIR')).not.toBeInTheDocument();
  });

  it('sends sort and filters from the URL to the backend', async () => {
    writeProfile(syntheticProfile);
    search = 'sort=match&verdict=KIR&closingInDays=7';
    const fetchSpy = mockApi([
      { path: '/reference', body: syntheticReference },
      { path: '/lots', body: syntheticLotList },
    ]);
    renderWithProviders(<LotsScreen />);
    await screen.findAllByRole('article');

    const query = fetchSpy.mock.calls.map(([u]) => new URL(String(u))).find((u) => u.pathname === '/api/lots')!.searchParams;
    expect(query.get('sort')).toBe('match');
    expect(query.get('verdict')).toBe('KIR');
    expect(query.get('closingInDays')).toBe('7');
  });

  it('leaves match sorting and the verdict filter out without a profile, and ignores bad values', async () => {
    search = 'sort=match&verdict=KIR&closingInDays=999';
    const fetchSpy = mockApi([
      { path: '/reference', body: syntheticReference },
      { path: '/lots', body: syntheticLotList },
    ]);
    renderWithProviders(<LotsScreen />);
    await screen.findAllByRole('article');

    const query = fetchSpy.mock.calls.map(([u]) => new URL(String(u))).find((u) => u.pathname === '/api/lots')!.searchParams;
    expect(query.get('sort')).toBe('endAt');
    expect(query.has('verdict')).toBe(false);
    expect(query.has('closingInDays')).toBe(false);
    expect(screen.queryByRole('combobox', { name: 'Hukm' })).not.toBeInTheDocument();
  });

  it('writes a chosen sort to the URL', async () => {
    mockApi([
      { path: '/reference', body: syntheticReference },
      { path: '/lots', body: syntheticLotList },
    ]);
    const user = userEvent.setup();
    renderWithProviders(<LotsScreen />);
    await screen.findAllByRole('article');

    expect(screen.getByRole('button', { name: 'Muddati yaqin' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('button', { name: 'Menga mos' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Qiymati katta' }));
    expect(replace).toHaveBeenCalledWith('/lots?sort=budget', { scroll: false });
  });

  it('shows the empty state', async () => {
    mockApi([
      { path: '/reference', body: syntheticReference },
      { path: '/lots', body: { ...syntheticLotList, items: [], total: 0 } },
    ]);
    renderWithProviders(<LotsScreen />);
    expect(await screen.findByText('Mos lot topilmadi')).toBeInTheDocument();
  });

  it('shows a retryable error state when the backend is unreachable', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithProviders(<LotsScreen />);
    expect(await screen.findByRole('alert')).toHaveTextContent("Server bilan aloqa yo'q");
    expect(screen.getByRole('button', { name: 'Qayta urinish' })).toBeInTheDocument();
  });

  it('opens a pasted lot URL and rejects garbage without calling the API', async () => {
    mockApi([
      { path: '/reference', body: syntheticReference },
      { path: '/lots', body: syntheticLotList },
    ]);
    const user = userEvent.setup();
    renderWithProviders(<LotsScreen />);
    const input = screen.getByLabelText('Lot havolasi yoki raqami');

    await user.type(input, 'not a lot');
    await user.click(screen.getByRole('button', { name: "Ko'rish" }));
    expect(screen.getByText("Havola yoki lot raqami noto'g'ri")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();

    await user.clear(input);
    await user.type(input, 'https://etender.uzex.uz/lot/529731');
    await user.click(screen.getByRole('button', { name: "Ko'rish" }));
    expect(push).toHaveBeenCalledWith('/lots/529731');
  });
});
