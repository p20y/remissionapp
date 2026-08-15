import { fireEvent, render } from '@testing-library/react-native';

import { checkInRepo, type CheckInRecord } from '../../../data/repos/checkInRepo';
import HomeScreen from '../HomeScreen';

const mockUseProfile = jest.fn();
jest.mock('../../../app/providers/ProfileProvider', () => ({
  useProfile: () => mockUseProfile(),
}));

const mockSubscribe = checkInRepo.subscribeByDateRange as jest.Mock;

function makeRecord(overrides: Partial<CheckInRecord> = {}): CheckInRecord {
  return {
    id: 'checkin-1',
    date: '2026-08-15',
    isFlare: false,
    pain: 4,
    fatigue: 1,
    bodyMap: { zones: [] },
    descriptors: [],
    stool: {
      wentToday: true,
      frequencyCount: 3,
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

function renderHome(records: CheckInRecord[] = []) {
  mockSubscribe.mockImplementation((_start: string, _end: string, onNext: (r: CheckInRecord[]) => void) => {
    onNext(records);
    return jest.fn();
  });
  const onOpenFlare = jest.fn();
  const onOpenCheckIn = jest.fn();
  const onOpenComingSoon = jest.fn();
  const utils = render(
    <HomeScreen onOpenFlare={onOpenFlare} onOpenCheckIn={onOpenCheckIn} onOpenComingSoon={onOpenComingSoon} />
  );
  return { ...utils, onOpenFlare, onOpenCheckIn, onOpenComingSoon };
}

beforeEach(() => {
  jest.useFakeTimers({ advanceTimers: true });
  jest.setSystemTime(new Date('2026-08-15T15:00:00'));
  mockUseProfile.mockReturnValue({ profile: { name: 'Anisha' }, loading: false });
  mockSubscribe.mockReset();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('HomeScreen', () => {
  it('greets the user by profile name', () => {
    const { getByText } = renderHome([]);
    expect(getByText('Hey Anisha')).toBeTruthy();
  });

  it('shows the gentle streak count from countLoggedDays', () => {
    const { getByText } = renderHome([makeRecord({ date: '2026-08-15' }), makeRecord({ id: 'c2', date: '2026-08-13' })]);
    expect(getByText('2 of your last 14 days')).toBeTruthy();
  });

  it('with no check-in today: shows the CTA banner and em-dash stat tiles', () => {
    const { getByText, getAllByText, getByLabelText, onOpenCheckIn } = renderHome([]);

    expect(getByText('No check-in yet today')).toBeTruthy();
    expect(getAllByText('—')).toHaveLength(3); // Mood, Pain, Bathroom all placeholders

    fireEvent.press(getByLabelText("No check-in yet today. Do today's check-in."));
    expect(onOpenCheckIn).toHaveBeenCalledTimes(1);
  });

  it('with a good check-in today: shows status copy and real stat values', () => {
    const record = makeRecord({ date: '2026-08-15', pain: 3, mood: 'okay', dayStatus: 'good' });
    const { getByText, queryByText } = renderHome([record]);

    expect(getByText('Today looks steady. Nice.')).toBeTruthy();
    expect(getByText('Okay')).toBeTruthy();
    expect(getByText('3/10')).toBeTruthy();
    expect(getByText('3×')).toBeTruthy();
    expect(queryByText('No check-in yet today')).toBeNull();
  });

  it('shows "—" for mood specifically when today\'s check-in has no mood, but real pain/bathroom values', () => {
    const record = makeRecord({ date: '2026-08-15', mood: undefined, pain: 4 });
    const { getByText, getAllByText } = renderHome([record]);

    expect(getAllByText('—')).toHaveLength(1); // just the Mood tile
    expect(getByText('4/10')).toBeTruthy();
    expect(getByText('3×')).toBeTruthy();
  });

  it('shows flare/maybeFlare banner copy for those dayStatuses', () => {
    const flareResult = renderHome([makeRecord({ date: '2026-08-15', dayStatus: 'flare' })]);
    expect(flareResult.getByText('Sounds like a rough day. Take it easy on yourself.')).toBeTruthy();
    flareResult.unmount();

    const maybeResult = renderHome([makeRecord({ date: '2026-08-15', dayStatus: 'maybeFlare' })]);
    expect(maybeResult.getByText('Might be worth keeping an eye on today.')).toBeTruthy();
  });

  it('"Edit today\'s check-in" opens the wizard when a check-in exists', () => {
    const record = makeRecord({ date: '2026-08-15' });
    const { getByLabelText, onOpenCheckIn } = renderHome([record]);

    fireEvent.press(getByLabelText("Edit today's check-in"));
    expect(onOpenCheckIn).toHaveBeenCalledTimes(1);
  });

  it('quick links open the Coming soon stub with their own title/subtitle', () => {
    const { getByLabelText, onOpenComingSoon } = renderHome([]);

    fireEvent.press(getByLabelText('Breathe'));
    expect(onOpenComingSoon).toHaveBeenCalledWith('Breathe', expect.stringContaining('ST-401'));

    fireEvent.press(getByLabelText('Recipes'));
    expect(onOpenComingSoon).toHaveBeenCalledWith('Recipes', expect.stringContaining('ST-402'));

    fireEvent.press(getByLabelText('For my doctor'));
    expect(onOpenComingSoon).toHaveBeenCalledWith('For my doctor', expect.stringContaining('ST-313'));
  });

  it('the flare button calls onOpenFlare', () => {
    const { getByLabelText, onOpenFlare } = renderHome([]);

    fireEvent.press(getByLabelText("I'm having a flare"));
    expect(onOpenFlare).toHaveBeenCalledTimes(1);
  });
});
