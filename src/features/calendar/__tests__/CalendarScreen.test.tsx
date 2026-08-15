import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { checkInRepo, type CheckInRecord } from '../../../data/repos/checkInRepo';
import CalendarScreen from '../CalendarScreen';

const mockListByDateRange = checkInRepo.listByDateRange as jest.Mock;

function makeRecord(overrides: Partial<CheckInRecord> = {}): CheckInRecord {
  return {
    id: 'checkin-1',
    date: '2026-08-15',
    isFlare: false,
    pain: 6,
    fatigue: 1,
    bodyMap: { zones: [] },
    descriptors: [],
    stool: {
      wentToday: true,
      frequencyCount: 5,
      frequency: 'normal',
      bristolType: 4,
      observed: true,
      bloodOrMucus: false,
      urgency: 'none',
      happening: [],
    },
    symptoms: { fever: false, nausea: false, medsTaken: true, appetite: 'ok', chips: [] },
    waterGlasses: 4,
    dayStatus: 'good',
    createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    ...overrides,
  };
}

beforeEach(() => {
  jest.useFakeTimers({ advanceTimers: true });
  jest.setSystemTime(new Date('2026-08-15T12:00:00'));
  mockListByDateRange.mockReset();
  mockListByDateRange.mockResolvedValue([]);
});

afterEach(() => {
  jest.useRealTimers();
});

describe('CalendarScreen', () => {
  it('renders the visible month title and fetches its range on mount', async () => {
    const { getByText } = render(<CalendarScreen />);
    expect(getByText('August 2026')).toBeTruthy();

    await waitFor(() => expect(mockListByDateRange).toHaveBeenCalledWith('2026-08-01', '2026-08-31'));
  });

  it('tapping a day with a check-in shows its status Pill and summary line', async () => {
    mockListByDateRange.mockResolvedValue([makeRecord({ date: '2026-08-10', pain: 6, dayStatus: 'good' })]);
    const { getByLabelText, getByText } = render(<CalendarScreen />);

    await waitFor(() => expect(getByLabelText('10, Good')).toBeTruthy());
    fireEvent.press(getByLabelText('10, Good'));

    expect(getByText('Mon, Aug 10')).toBeTruthy();
    expect(getByText('Pain 6 · 5 bathroom visits')).toBeTruthy();
  });

  it('tapping a day with no check-in shows "Nothing logged."', async () => {
    mockListByDateRange.mockResolvedValue([]);
    const { getByLabelText, getByText } = render(<CalendarScreen />);

    await waitFor(() => expect(getByLabelText('12')).toBeTruthy());
    fireEvent.press(getByLabelText('12'));

    expect(getByText('Nothing logged.')).toBeTruthy();
  });

  it('a flare check-in appends "flare logged" to the summary', async () => {
    mockListByDateRange.mockResolvedValue([makeRecord({ date: '2026-08-07', isFlare: true, dayStatus: 'flare' })]);
    const { getByLabelText, getByText } = render(<CalendarScreen />);

    await waitFor(() => expect(getByLabelText('7, Flare')).toBeTruthy());
    fireEvent.press(getByLabelText('7, Flare'));

    expect(getByText('Pain 6 · 5 bathroom visits · flare logged')).toBeTruthy();
  });

  it('shows the Good / Iffy / Flare legend (v2 wording)', async () => {
    const { getByText } = render(<CalendarScreen />);
    expect(getByText('Good')).toBeTruthy();
    expect(getByText('Iffy')).toBeTruthy();
    expect(getByText('Flare')).toBeTruthy();
  });

  it('shows the "Your patterns" empty-state placeholder', () => {
    const { getByText } = render(<CalendarScreen />);
    expect(getByText('Your patterns')).toBeTruthy();
    expect(getByText('Patterns appear after about two weeks of check-ins.')).toBeTruthy();
  });

  it('paging fetches the new month, and paging back reuses the cache without refetching', async () => {
    const { getByText, getByLabelText } = render(<CalendarScreen />);
    await waitFor(() => expect(mockListByDateRange).toHaveBeenCalledTimes(1));

    fireEvent.press(getByLabelText('Next month'));
    await waitFor(() => expect(getByText('September 2026')).toBeTruthy());
    await waitFor(() => expect(mockListByDateRange).toHaveBeenCalledTimes(2));
    expect(mockListByDateRange).toHaveBeenLastCalledWith('2026-09-01', '2026-09-30');

    fireEvent.press(getByLabelText('Previous month'));
    await waitFor(() => expect(getByText('August 2026')).toBeTruthy());
    // Still 2 calls total — August was already cached from the initial mount.
    expect(mockListByDateRange).toHaveBeenCalledTimes(2);
  });
});
