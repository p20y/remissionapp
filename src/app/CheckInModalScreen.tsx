import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { CheckInProvider } from '../features/checkin/CheckInContext';
import CheckInWizard from '../features/checkin/CheckInWizard';
import { todayDateString } from '../lib/dates';
import { useProfile } from './providers/ProfileProvider';
import type { RootStackParamList } from './types';

type CheckInModalScreenProps = NativeStackScreenProps<RootStackParamList, 'CheckInModal'>;

/**
 * Hosts the check-in wizard. Reachable from the flare interstitial's
 * "Log my flare" (`isFlare: true`, via replace so close returns to Main)
 * or Track's "Daily check-in" (`isFlare: false`) — see ARCHITECTURE §10.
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
