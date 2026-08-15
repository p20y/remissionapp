import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { CheckInProvider } from '../features/checkin/CheckInContext';
import CheckInWizard from '../features/checkin/CheckInWizard';
import { todayDateString } from '../lib/dates';
import { useProfile } from './providers/ProfileProvider';
import type { RootStackParamList } from './types';

type CheckInModalScreenProps = NativeStackScreenProps<RootStackParamList, 'CheckInModal'>;

/**
 * Hosts the 5-step check-in wizard (ST-111 scaffold; ST-112 onward fill in
 * each step's real content). Reachable from Home's flare button
 * (`isFlare: true`) or Track's "Daily check-in" (`isFlare: false`) — see
 * ARCHITECTURE §10.
 */
export default function CheckInModalScreen({ navigation, route }: CheckInModalScreenProps) {
  const { profile } = useProfile();
  const isFlare = route.params?.isFlare ?? false;
  const initialStep = route.params?.initialStep;

  return (
    <CheckInProvider
      date={todayDateString()}
      isFlare={isFlare}
      isTeen={profile?.isTeen ?? false}
      initialStep={initialStep}
    >
      <CheckInWizard onClose={() => navigation.goBack()} />
    </CheckInProvider>
  );
}
