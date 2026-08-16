import { Alert } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';

import type { DoseRecord } from '../../../data/repos/medicationRepo';
import { DoseRow } from '../DoseRow';

function makeDose(overrides: Partial<DoseRecord> = {}): DoseRecord {
  return {
    id: 'dose-1',
    scheduledFor: { seconds: new Date('2026-08-15T20:00:00').getTime() / 1000, nanoseconds: 0 },
    createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    ...overrides,
  };
}

describe('DoseRow', () => {
  it('shows time-of-day label + formatted time and an "I took it" button when untaken', () => {
    const { getByText, getByLabelText } = render(
      <DoseRow dose={makeDose()} onMarkTaken={jest.fn()} onUndoTaken={jest.fn()} />
    );
    expect(getByText('Evening · 8:00 pm')).toBeTruthy();
    expect(getByLabelText("I took evening's dose")).toBeTruthy();
  });

  it('pressing "I took it" calls onMarkTaken', () => {
    const onMarkTaken = jest.fn();
    const { getByLabelText } = render(<DoseRow dose={makeDose()} onMarkTaken={onMarkTaken} onUndoTaken={jest.fn()} />);

    fireEvent.press(getByLabelText("I took evening's dose"));
    expect(onMarkTaken).toHaveBeenCalledTimes(1);
  });

  it('shows "Evening ✓" and no take button once taken', () => {
    const taken = makeDose({ takenAt: { seconds: 1_755_000_000, nanoseconds: 0 } });
    const { getByText, queryByLabelText } = render(
      <DoseRow dose={taken} onMarkTaken={jest.fn()} onUndoTaken={jest.fn()} />
    );
    expect(getByText('Evening ✓')).toBeTruthy();
    expect(queryByLabelText("I took evening's dose")).toBeNull();
  });

  it('long-pressing a taken dose opens a confirm, and Undo calls onUndoTaken', () => {
    const taken = makeDose({ takenAt: { seconds: 1_755_000_000, nanoseconds: 0 } });
    const onUndoTaken = jest.fn();
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
      const undo = buttons?.find((b) => b.text === 'Undo');
      undo?.onPress?.();
    });

    const { getByLabelText } = render(<DoseRow dose={taken} onMarkTaken={jest.fn()} onUndoTaken={onUndoTaken} />);
    fireEvent(getByLabelText('Evening, taken. Long-press to undo.'), 'longPress');

    expect(alertSpy).toHaveBeenCalledTimes(1);
    expect(onUndoTaken).toHaveBeenCalledTimes(1);
    alertSpy.mockRestore();
  });

  it('choosing Cancel in the undo confirm does not call onUndoTaken', () => {
    const taken = makeDose({ takenAt: { seconds: 1_755_000_000, nanoseconds: 0 } });
    const onUndoTaken = jest.fn();
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    const { getByLabelText } = render(<DoseRow dose={taken} onMarkTaken={jest.fn()} onUndoTaken={onUndoTaken} />);
    fireEvent(getByLabelText('Evening, taken. Long-press to undo.'), 'longPress');

    expect(onUndoTaken).not.toHaveBeenCalled();
    alertSpy.mockRestore();
  });

  it('offers "Edit log" alongside Undo once a post-dose log exists, and wires it', () => {
    const taken = makeDose({ takenAt: { seconds: 1_755_000_000, nanoseconds: 0 }, postDoseLogId: 'log-1' });
    const onEditPostDoseLog = jest.fn();
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
      buttons?.find((b) => b.text === 'Edit log')?.onPress?.();
    });

    const { getByLabelText } = render(
      <DoseRow dose={taken} onMarkTaken={jest.fn()} onUndoTaken={jest.fn()} onEditPostDoseLog={onEditPostDoseLog} />
    );
    fireEvent(getByLabelText('Evening, taken. Long-press to undo.'), 'longPress');

    expect(onEditPostDoseLog).toHaveBeenCalledTimes(1);
    alertSpy.mockRestore();
  });

  it('does not offer "Edit log" when no post-dose log exists yet', () => {
    const taken = makeDose({ takenAt: { seconds: 1_755_000_000, nanoseconds: 0 } });
    const onEditPostDoseLog = jest.fn();
    let capturedButtons: Array<{ text?: string }> | undefined;
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
      capturedButtons = buttons;
    });

    const { getByLabelText } = render(
      <DoseRow dose={taken} onMarkTaken={jest.fn()} onUndoTaken={jest.fn()} onEditPostDoseLog={onEditPostDoseLog} />
    );
    fireEvent(getByLabelText('Evening, taken. Long-press to undo.'), 'longPress');

    expect(capturedButtons?.some((b) => b.text === 'Edit log')).toBe(false);
    alertSpy.mockRestore();
  });
});
