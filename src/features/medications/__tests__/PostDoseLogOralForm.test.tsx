import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { medicationRepo } from '../../../data/repos/medicationRepo';
import PostDoseLogOralForm from '../PostDoseLogOralForm';

jest.mock('../../../data/repos/medicationRepo', () => ({
  medicationRepo: {
    get: jest.fn(),
    getDose: jest.fn(),
    getPostDoseLog: jest.fn(),
    newPostDoseLogId: jest.fn(),
    createPostDoseLogWithId: jest.fn(),
    updatePostDoseLog: jest.fn(),
    updateDose: jest.fn(),
  },
}));

const mockGet = medicationRepo.get as jest.Mock;
const mockGetDose = medicationRepo.getDose as jest.Mock;
const mockGetPostDoseLog = medicationRepo.getPostDoseLog as jest.Mock;
const mockNewLogId = medicationRepo.newPostDoseLogId as jest.Mock;
const mockCreateWithId = medicationRepo.createPostDoseLogWithId as jest.Mock;
const mockUpdatePostDoseLog = medicationRepo.updatePostDoseLog as jest.Mock;
const mockUpdateDose = medicationRepo.updateDose as jest.Mock;

const mesalamine = {
  id: 'med-1',
  name: 'Mesalamine',
  type: 'pill' as const,
  dose: '1.2 g',
  schedule: { frequency: 'daily' as const, times: ['08:00', '20:00'] },
  reminderEnabled: false,
  createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
  updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
};

const doseWithoutLog = {
  id: 'dose-1',
  scheduledFor: { seconds: 1_755_000_000, nanoseconds: 0 },
  takenAt: { seconds: 1_755_000_100, nanoseconds: 0 },
  createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
  updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
};

beforeEach(() => {
  mockGet.mockReset().mockResolvedValue(mesalamine);
  mockGetDose.mockReset().mockResolvedValue(doseWithoutLog);
  mockGetPostDoseLog.mockReset();
  mockNewLogId.mockReset().mockReturnValue('log-1');
  mockCreateWithId.mockReset().mockResolvedValue(undefined);
  mockUpdatePostDoseLog.mockReset().mockResolvedValue(undefined);
  mockUpdateDose.mockReset().mockResolvedValue(undefined);
});

function renderForm() {
  const onDone = jest.fn();
  const utils = render(<PostDoseLogOralForm medicationId="med-1" doseId="dose-1" onDone={onDone} />);
  return { ...utils, onDone };
}

describe('PostDoseLogOralForm', () => {
  it('shows the medication name and defaults onset/overall to Right away / Same', async () => {
    const { getByText, getByLabelText } = renderForm();
    await waitFor(() => expect(getByText('Mesalamine')).toBeTruthy());
    expect(getByLabelText('Right away')).toBeTruthy();
    expect(getByLabelText('Same')).toBeTruthy();
  });

  it('saving with nothing touched still works — boxes/otherText are fully optional', async () => {
    const { getByLabelText, onDone } = renderForm();
    await waitFor(() => expect(getByLabelText('Save post-dose log')).toBeTruthy());

    fireEvent.press(getByLabelText('Save post-dose log'));

    await waitFor(() =>
      expect(mockCreateWithId).toHaveBeenCalledWith('med-1', 'log-1', {
        oral: { boxes: [], otherText: undefined, onset: 'right_away', overall: 'same' },
      })
    );
    expect(mockUpdateDose).toHaveBeenCalledWith('med-1', 'dose-1', { postDoseLogId: 'log-1' });
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
  });

  it('toggling boxes and changing onset/overall carries through to save', async () => {
    const { getByLabelText, getByText } = renderForm();
    await waitFor(() => expect(getByLabelText('Save post-dose log')).toBeTruthy());

    fireEvent.press(getByText('Nausea'));
    fireEvent.press(getByText('Headache'));
    fireEvent.press(getByLabelText('1–2 hours'));
    fireEvent.press(getByLabelText('Worse'));

    fireEvent.press(getByLabelText('Save post-dose log'));

    await waitFor(() =>
      expect(mockCreateWithId).toHaveBeenCalledWith(
        'med-1',
        'log-1',
        expect.objectContaining({
          oral: expect.objectContaining({
            boxes: ['nausea', 'headache'],
            onset: 'hours_1_2',
            overall: 'worse',
          }),
        })
      )
    );
  });

  it('selecting the full-width "Other" box reveals free text and includes it on save', async () => {
    const { getByLabelText, getByPlaceholderText } = renderForm();
    await waitFor(() => expect(getByLabelText('Save post-dose log')).toBeTruthy());

    fireEvent.press(getByLabelText('Other, not selected'));
    fireEvent.changeText(getByPlaceholderText('Describe it in your own words…'), 'Felt a bit foggy');

    fireEvent.press(getByLabelText('Save post-dose log'));

    await waitFor(() =>
      expect(mockCreateWithId).toHaveBeenCalledWith(
        'med-1',
        'log-1',
        expect.objectContaining({
          oral: expect.objectContaining({ boxes: ['other'], otherText: 'Felt a bit foggy' }),
        })
      )
    );
  });

  it('deselecting "Other" clears the free text', async () => {
    const { getByLabelText, getByPlaceholderText, queryByPlaceholderText } = renderForm();
    await waitFor(() => expect(getByLabelText('Save post-dose log')).toBeTruthy());

    fireEvent.press(getByLabelText('Other, not selected'));
    fireEvent.changeText(getByPlaceholderText('Describe it in your own words…'), 'Felt a bit foggy');
    fireEvent.press(getByLabelText('Other, selected'));

    expect(queryByPlaceholderText('Describe it in your own words…')).toBeNull();
  });

  it('Skip records postDoseLogSkipped, writes nothing else, and dismisses', async () => {
    const { getByLabelText, onDone } = renderForm();
    await waitFor(() => expect(getByLabelText('Skip')).toBeTruthy());

    fireEvent.press(getByLabelText('Skip'));

    expect(mockUpdateDose).toHaveBeenCalledWith('med-1', 'dose-1', { postDoseLogSkipped: true });
    expect(mockCreateWithId).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('loads and pre-fills an existing log when the dose already has one (AC #4 — editing reopens it)', async () => {
    mockGetDose.mockResolvedValue({ ...doseWithoutLog, postDoseLogId: 'log-1' });
    mockGetPostDoseLog.mockResolvedValue({
      oral: { boxes: ['fatigue'], onset: 'later', overall: 'better' },
      createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
      updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    });

    const { getByLabelText } = renderForm();

    await waitFor(() => expect(getByLabelText('Fatigue, selected')).toBeTruthy());
    expect(getByLabelText('Later')).toBeTruthy();
    expect(getByLabelText('Better')).toBeTruthy();
    // Editing shows Cancel instead of Skip.
    expect(getByLabelText('Cancel')).toBeTruthy();
  });

  it('saving an edit calls updatePostDoseLog, not create', async () => {
    mockGetDose.mockResolvedValue({ ...doseWithoutLog, postDoseLogId: 'log-1' });
    mockGetPostDoseLog.mockResolvedValue({
      oral: { boxes: ['fatigue'], onset: 'later', overall: 'better' },
      createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
      updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    });

    const { getByLabelText, onDone } = renderForm();
    await waitFor(() => expect(getByLabelText('Fatigue, selected')).toBeTruthy());

    fireEvent.press(getByLabelText('Save post-dose log'));

    await waitFor(() =>
      expect(mockUpdatePostDoseLog).toHaveBeenCalledWith(
        'med-1',
        'log-1',
        expect.objectContaining({ oral: expect.objectContaining({ boxes: ['fatigue'] }) })
      )
    );
    expect(mockCreateWithId).not.toHaveBeenCalled();
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
  });
});
