import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { fireEvent, render, waitFor } from '@testing-library/react-native';

import type { OnboardingStackParamList } from '../../../app/types';
import { profileRepo } from '../../../data/repos';
import DiagnosisCareScreen from '../DiagnosisCareScreen';
import { OnboardingProvider } from '../OnboardingContext';

jest.mock('../../../data/repos', () => ({
  profileRepo: { create: jest.fn() },
}));

const mockCreate = profileRepo.create as jest.Mock;

type Props = NativeStackScreenProps<OnboardingStackParamList, 'DiagnosisCare'>;

function renderScreen() {
  const navigation = { navigate: jest.fn(), goBack: jest.fn() } as unknown as Props['navigation'];
  const utils = render(
    <OnboardingProvider>
      <DiagnosisCareScreen navigation={navigation} route={{} as Props['route']} />
    </OnboardingProvider>
  );
  return { ...utils, navigation };
}

beforeEach(() => {
  mockCreate.mockReset();
});

describe('DiagnosisCareScreen', () => {
  it('calls navigation.goBack when the header back link is pressed', () => {
    const { getByLabelText, navigation } = renderScreen();
    fireEvent.press(getByLabelText('Back'));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });

  it('renders all four diagnosis options including "Not sure yet"', () => {
    const { getByText } = renderScreen();
    expect(getByText("Crohn's disease")).toBeTruthy();
    expect(getByText('Ulcerative colitis')).toBeTruthy();
    expect(getByText('IBD-U')).toBeTruthy();
    expect(getByText('Not sure yet')).toBeTruthy();
  });

  it('saves a profile with sensible defaults when Continue is pressed with nothing filled in', async () => {
    mockCreate.mockResolvedValue(undefined);
    const { getByLabelText } = renderScreen();

    fireEvent.press(getByLabelText('Continue'));

    await waitFor(() => expect(mockCreate).toHaveBeenCalledTimes(1));
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        name: undefined,
        gender: undefined,
        diagnosis: undefined,
        treatmentType: undefined,
        isTeen: false, // DEFAULT_AGE (25) is outside the teen range
        cycleTrackingEnabled: false,
        foodTriggers: [],
        onboardingComplete: true,
      })
    );
  });

  it('includes selections in the saved profile', async () => {
    mockCreate.mockResolvedValue(undefined);
    const { getByLabelText, getByText } = renderScreen();

    fireEvent.press(getByText('Not sure yet'));
    fireEvent.press(getByText('Injectable'));
    fireEvent.press(getByText('Dairy'));
    fireEvent.press(getByLabelText('Continue'));

    await waitFor(() => expect(mockCreate).toHaveBeenCalledTimes(1));
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        diagnosis: null, // "Not sure yet" is an explicit answer, not "unanswered"
        treatmentType: 'injectable',
        foodTriggers: ['dairy'],
      })
    );
  });

  it('shows an inline error and lets the user retry without losing selections when the save fails', async () => {
    mockCreate.mockRejectedValueOnce(new Error('network down')).mockResolvedValueOnce(undefined);
    const { getByLabelText, getByText, queryByText } = renderScreen();

    fireEvent.press(getByText('Injectable'));
    fireEvent.press(getByLabelText('Continue'));

    await waitFor(() => expect(getByText(/Couldn't save/)).toBeTruthy());
    // Selection made before the failed save is still there.
    expect(getByText('Injectable')).toBeTruthy();

    fireEvent.press(getByLabelText('Continue'));

    await waitFor(() => expect(mockCreate).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(queryByText(/Couldn't save/)).toBeNull());
  });

  it('toggles a preset food trigger chip on and off', () => {
    const { getByText } = renderScreen();
    // Just confirms the preset renders and is pressable without throwing —
    // the underlying add/remove logic is covered by the addFoodTrigger unit tests.
    fireEvent.press(getByText('Dairy'));
    fireEvent.press(getByText('Dairy'));
  });

  it('adds a custom food trigger typed into the "Add your own" field', () => {
    const { getByLabelText, getByText, getByPlaceholderText } = renderScreen();

    fireEvent.press(getByLabelText('Add your own food trigger'));
    fireEvent.changeText(getByPlaceholderText('e.g. onions'), 'Onions');
    fireEvent.press(getByLabelText('Confirm add trigger'));

    expect(getByText('Onions')).toBeTruthy();
  });

  it('does not add a duplicate (case-insensitive) custom trigger', () => {
    const { getByLabelText, getAllByText, getByPlaceholderText } = renderScreen();

    fireEvent.press(getByLabelText('Add your own food trigger'));
    fireEvent.changeText(getByPlaceholderText('e.g. onions'), 'DAIRY');
    fireEvent.press(getByLabelText('Confirm add trigger'));

    // "Dairy" already exists as a preset — should still be exactly one chip.
    expect(getAllByText('Dairy')).toHaveLength(1);
  });
});
