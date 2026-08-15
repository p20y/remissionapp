import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import MedicationForm from '../features/medications/MedicationForm';
import type { MoreStackParamList } from './types';

type Props = NativeStackScreenProps<MoreStackParamList, 'MedicationForm'>;

export default function MedicationFormScreen({ navigation, route }: Props) {
  return (
    <MedicationForm
      medicationId={route.params?.medicationId}
      onDone={() => navigation.goBack()}
      onCancel={() => navigation.goBack()}
    />
  );
}
