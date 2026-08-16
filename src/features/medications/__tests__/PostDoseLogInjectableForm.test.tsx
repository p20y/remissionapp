import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { medicationRepo } from '../../../data/repos/medicationRepo';
import PostDoseLogInjectableForm from '../PostDoseLogInjectableForm';
import { pickPostDosePhoto } from '../postDosePhoto';

jest.mock('../../../data/repos/medicationRepo', () => ({
  medicationRepo: {
    get: jest.fn(),
    getDose: jest.fn(),
    getPostDoseLog: jest.fn(),
    newPostDoseLogId: jest.fn(),
    createPostDoseLogWithId: jest.fn(),
    updatePostDoseLog: jest.fn(),
    updateDose: jest.fn(),
    update: jest.fn(),
    uploadPostDoseLogPhoto: jest.fn(),
  },
}));

jest.mock('../postDosePhoto', () => ({
  pickPostDosePhoto: jest.fn(),
}));

const mockGet = medicationRepo.get as jest.Mock;
const mockGetDose = medicationRepo.getDose as jest.Mock;
const mockGetPostDoseLog = medicationRepo.getPostDoseLog as jest.Mock;
const mockNewLogId = medicationRepo.newPostDoseLogId as jest.Mock;
const mockCreateWithId = medicationRepo.createPostDoseLogWithId as jest.Mock;
const mockUpdatePostDoseLog = medicationRepo.updatePostDoseLog as jest.Mock;
const mockUpdateDose = medicationRepo.updateDose as jest.Mock;
const mockUpdateMed = medicationRepo.update as jest.Mock;
const mockUploadPhoto = medicationRepo.uploadPostDoseLogPhoto as jest.Mock;
const mockPickPhoto = pickPostDosePhoto as jest.Mock;

const humira = {
  id: 'med-1',
  name: 'Humira',
  type: 'injectable' as const,
  dose: '40 mg',
  schedule: { frequency: 'every_n_days' as const, times: ['18:00'], everyNDays: 14 },
  reminderEnabled: true,
  nextSite: 'left_thigh',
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
  mockGet.mockReset().mockResolvedValue(humira);
  mockGetDose.mockReset().mockResolvedValue(doseWithoutLog);
  mockGetPostDoseLog.mockReset();
  mockNewLogId.mockReset().mockReturnValue('log-1');
  mockCreateWithId.mockReset().mockResolvedValue(undefined);
  mockUpdatePostDoseLog.mockReset().mockResolvedValue(undefined);
  mockUpdateDose.mockReset().mockResolvedValue(undefined);
  mockUpdateMed.mockReset().mockResolvedValue(undefined);
  mockUploadPhoto.mockReset().mockResolvedValue('users/alice/postDose/log-1.jpg');
  mockPickPhoto.mockReset();
});

function renderForm() {
  const onDone = jest.fn();
  const onCancel = jest.fn();
  const utils = render(
    <PostDoseLogInjectableForm medicationId="med-1" doseId="dose-1" onDone={onDone} onCancel={onCancel} />
  );
  return { ...utils, onDone, onCancel };
}

describe('PostDoseLogInjectableForm', () => {
  it('defaults the site selection to the medication\'s nextSite', async () => {
    const { getByLabelText } = renderForm();
    await waitFor(() => expect(getByLabelText('Left thigh, selected')).toBeTruthy());
    expect(getByLabelText('Right thigh, not selected')).toBeTruthy();
  });

  it('changing the site selection updates which option is selected', async () => {
    const { getByLabelText } = renderForm();
    await waitFor(() => expect(getByLabelText('Left thigh, selected')).toBeTruthy());

    fireEvent.press(getByLabelText('Right arm, not selected'));

    expect(getByLabelText('Right arm, selected')).toBeTruthy();
    expect(getByLabelText('Left thigh, not selected')).toBeTruthy();
  });

  it('saving with nothing else touched still works (AC #5 — only site is ever non-empty)', async () => {
    const { getByLabelText, onDone } = renderForm();
    await waitFor(() => expect(getByLabelText('Left thigh, selected')).toBeTruthy());

    fireEvent.press(getByLabelText('Save post-dose log'));

    await waitFor(() =>
      expect(mockCreateWithId).toHaveBeenCalledWith('med-1', 'log-1', {
        injectable: {
          location: 'left_thigh',
          painAtSite: 0,
          reactions: [],
          otherText: undefined,
          durationText: undefined,
          photoPath: undefined,
        },
      })
    );
    expect(mockUpdateDose).toHaveBeenCalledWith('med-1', 'dose-1', { postDoseLogId: 'log-1' });
    // left_thigh -> right_thigh is the next site in rotation order.
    expect(mockUpdateMed).toHaveBeenCalledWith('med-1', { nextSite: 'right_thigh' });
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
  });

  it('selecting "Other" among reactions reveals free text and includes it on save', async () => {
    const { getByLabelText, getByText, getByPlaceholderText } = renderForm();
    await waitFor(() => expect(getByLabelText('Left thigh, selected')).toBeTruthy());

    fireEvent.press(getByText('Swelling'));
    // "Other" as plain text is ambiguous — it's also one of the 7 injection
    // sites — so disambiguate via accessibilityLabel: the site button reads
    // "Other, not selected" while the reaction chip's is the exact label,
    // "Other" (Chip's own accessibilityLabel defaults to its label).
    fireEvent.press(getByLabelText('Other'));
    fireEvent.changeText(getByPlaceholderText('Describe it in your own words…'), 'A little warm to the touch');

    fireEvent.press(getByLabelText('Save post-dose log'));

    await waitFor(() =>
      expect(mockCreateWithId).toHaveBeenCalledWith(
        'med-1',
        'log-1',
        expect.objectContaining({
          injectable: expect.objectContaining({
            reactions: ['swelling', 'other'],
            otherText: 'A little warm to the touch',
          }),
        })
      )
    );
  });

  it('a successful photo upload shows "Uploaded ✓" and includes the path on save', async () => {
    mockPickPhoto.mockResolvedValue({ uri: 'file://local.jpg' });
    const { getByLabelText, getByText } = renderForm();
    await waitFor(() => expect(getByLabelText('Left thigh, selected')).toBeTruthy());

    fireEvent.press(getByLabelText('Add a photo'));
    await waitFor(() => expect(getByText('Uploaded ✓')).toBeTruthy());
    expect(mockUploadPhoto).toHaveBeenCalledWith('log-1', 'file://local.jpg');

    fireEvent.press(getByLabelText('Save post-dose log'));
    await waitFor(() =>
      expect(mockCreateWithId).toHaveBeenCalledWith(
        'med-1',
        'log-1',
        expect.objectContaining({
          injectable: expect.objectContaining({ photoPath: 'users/alice/postDose/log-1.jpg' }),
        })
      )
    );
  });

  it('a failed photo upload is retryable and the log is still savable without it', async () => {
    mockPickPhoto.mockResolvedValue({ uri: 'file://local.jpg' });
    mockUploadPhoto.mockRejectedValueOnce(new Error('network'));
    const { getByLabelText, getByText, onDone } = renderForm();
    await waitFor(() => expect(getByLabelText('Left thigh, selected')).toBeTruthy());

    fireEvent.press(getByLabelText('Add a photo'));
    await waitFor(() => expect(getByLabelText('Retry photo upload')).toBeTruthy());

    // Save works even though the photo never uploaded.
    fireEvent.press(getByLabelText('Save post-dose log'));
    await waitFor(() =>
      expect(mockCreateWithId).toHaveBeenCalledWith(
        'med-1',
        'log-1',
        expect.objectContaining({ injectable: expect.objectContaining({ photoPath: undefined }) })
      )
    );
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));

    // And retry succeeds on the second attempt.
    mockUploadPhoto.mockResolvedValue('users/alice/postDose/log-1.jpg');
    fireEvent.press(getByLabelText('Retry photo upload'));
    await waitFor(() => expect(getByText('Uploaded ✓')).toBeTruthy());
  });

  it('loads and pre-fills an existing log when the dose already has one (AC #4 — editing reopens it)', async () => {
    mockGetDose.mockResolvedValue({ ...doseWithoutLog, postDoseLogId: 'log-1' });
    mockGetPostDoseLog.mockResolvedValue({
      injectable: {
        location: 'right_arm',
        painAtSite: 4,
        reactions: ['swelling'],
        durationText: '2 hours',
      },
      createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
      updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    });

    const { getByLabelText } = renderForm();

    await waitFor(() => expect(getByLabelText('Right arm, selected')).toBeTruthy());
    expect(getByLabelText('Reaction duration').props.value).toBe('2 hours');
  });

  it('saving an edit calls updatePostDoseLog (not create) and does not re-advance nextSite', async () => {
    mockGetDose.mockResolvedValue({ ...doseWithoutLog, postDoseLogId: 'log-1' });
    mockGetPostDoseLog.mockResolvedValue({
      injectable: { location: 'right_arm', painAtSite: 4, reactions: [] },
      createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
      updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    });

    const { getByLabelText, onDone } = renderForm();
    await waitFor(() => expect(getByLabelText('Right arm, selected')).toBeTruthy());

    fireEvent.press(getByLabelText('Save post-dose log'));

    await waitFor(() =>
      expect(mockUpdatePostDoseLog).toHaveBeenCalledWith(
        'med-1',
        'log-1',
        expect.objectContaining({ injectable: expect.objectContaining({ location: 'right_arm' }) })
      )
    );
    expect(mockCreateWithId).not.toHaveBeenCalled();
    expect(mockUpdateMed).not.toHaveBeenCalled();
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
  });
});
