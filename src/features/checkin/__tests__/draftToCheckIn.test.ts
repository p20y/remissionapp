import { createDefaultDraft } from '../CheckInDraft';
import { checkInToDraft, draftToCheckInWrite } from '../draftToCheckIn';

describe('draftToCheckInWrite', () => {
  it('computes dayStatus from the draft (flare path always flare)', () => {
    const draft = createDefaultDraft('2026-08-13', true);
    expect(draftToCheckInWrite(draft).dayStatus).toBe('flare');
  });

  it('computes good for a quiet non-flare draft', () => {
    const draft = createDefaultDraft('2026-08-13', false);
    expect(draftToCheckInWrite(draft).dayStatus).toBe('good');
  });
});

describe('checkInToDraft', () => {
  it('upgrades an existing non-flare check-in when reopened via the flare path', () => {
    const record = {
      ...draftToCheckInWrite(createDefaultDraft('2026-08-13', false)),
      createdAt: { seconds: 1, nanoseconds: 0 },
      updatedAt: { seconds: 1, nanoseconds: 0 },
    };
    expect(checkInToDraft(record, true).isFlare).toBe(true);
    expect(checkInToDraft(record, false).isFlare).toBe(false);
  });
});
