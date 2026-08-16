import { fireEvent, render } from '@testing-library/react-native';

import { MealLogForm, type MealLogFormProps } from '../MealLogForm';
import { createDefaultDraft, type MealLogDraft } from '../MealLogDraft';

function renderForm(overrides: Partial<MealLogFormProps> = {}) {
  let draft: MealLogDraft = overrides.draft ?? createDefaultDraft(new Date('2026-08-15T09:00:00'));
  const onChangeDraft = jest.fn((patch: Partial<MealLogDraft>) => {
    draft = { ...draft, ...patch };
  });
  const props: MealLogFormProps = {
    draft,
    onChangeDraft,
    onSave: jest.fn(),
    onCancel: jest.fn(),
    saving: false,
    saveError: null,
    freeTextError: null,
    ...overrides,
  };
  const utils = render(<MealLogForm {...props} />);
  return { ...utils, props, onChangeDraft };
}

describe('MealLogForm', () => {
  it('renders the title and the default meal type selected', () => {
    const { getByText, getByLabelText } = renderForm();
    expect(getByText('Log a meal')).toBeTruthy();
    expect(getByLabelText('Breakfast').props.accessibilityState.selected).toBe(true);
  });

  it('selecting a different meal type calls onChangeDraft with the new value', () => {
    const { getByText, onChangeDraft } = renderForm();
    fireEvent.press(getByText('Lunch'));
    expect(onChangeDraft).toHaveBeenCalledWith({ mealType: 'lunch' });
  });

  it('typing "What did you eat?" calls onChangeDraft', () => {
    const { getByLabelText, onChangeDraft } = renderForm();
    fireEvent.changeText(getByLabelText('What did you eat?'), 'Oatmeal');
    expect(onChangeDraft).toHaveBeenCalledWith({ freeText: 'Oatmeal' });
  });

  it('shows the freeTextError when given', () => {
    const { getByText } = renderForm({ freeTextError: 'Tell us what you ate.' });
    expect(getByText('Tell us what you ate.')).toBeTruthy();
  });

  it('toggling the Water chip calls onChangeDraft with the flipped value', () => {
    const { getByText, onChangeDraft } = renderForm();
    fireEvent.press(getByText('Water'));
    expect(onChangeDraft).toHaveBeenCalledWith({ withWater: true });
  });

  it('changing portion calls onChangeDraft', () => {
    const { getByLabelText, onChangeDraft } = renderForm();
    fireEvent.press(getByLabelText('Large'));
    expect(onChangeDraft).toHaveBeenCalledWith({ portion: 'large' });
  });

  it('Save and Cancel call their respective handlers', () => {
    const { getByLabelText, props } = renderForm();
    fireEvent.press(getByLabelText('Save meal'));
    expect(props.onSave).toHaveBeenCalledTimes(1);

    fireEvent.press(getByLabelText('Cancel'));
    expect(props.onCancel).toHaveBeenCalledTimes(1);
  });

  it('shows "Saving…" and disables Save while saving', () => {
    const { getByLabelText, getByText } = renderForm({ saving: true });
    expect(getByText('Saving…')).toBeTruthy();
    expect(getByLabelText('Save meal').props.accessibilityState.disabled).toBe(true);
  });

  it('shows the save error card', () => {
    const { getByText } = renderForm({ saveError: 'Could not save. Try again.' });
    expect(getByText('Could not save. Try again.')).toBeTruthy();
  });
});
