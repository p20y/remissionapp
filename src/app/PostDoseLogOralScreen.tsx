import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import PostDoseLogOralForm from '../features/medications/PostDoseLogOralForm';
import type { MoreStackParamList } from './types';

type Props = NativeStackScreenProps<MoreStackParamList, 'PostDoseLogOral'>;

export default function PostDoseLogOralScreen({ navigation, route }: Props) {
  return (
    <PostDoseLogOralForm
      medicationId={route.params.medicationId}
      doseId={route.params.doseId}
      onDone={() => navigation.goBack()}
    />
  );
}
