import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import PostDoseLogInjectableForm from '../features/medications/PostDoseLogInjectableForm';
import type { MoreStackParamList } from './types';

type Props = NativeStackScreenProps<MoreStackParamList, 'PostDoseLogInjectable'>;

export default function PostDoseLogInjectableScreen({ navigation, route }: Props) {
  return (
    <PostDoseLogInjectableForm
      medicationId={route.params.medicationId}
      doseId={route.params.doseId}
      onDone={() => navigation.goBack()}
      onCancel={() => navigation.goBack()}
    />
  );
}
