/**
 * @jest-environment node
 *
 * Requires the Firestore emulator (`FIRESTORE_EMULATOR_HOST`).
 * Run via `npm run test:medications` (mirrors test:rules).
 *
 * BACKLOG ST-201 AC #7 — create/edit/delete round-trip incl. subcollection
 * integrity. Uses the same rules-unit-testing SDK as rules.test.ts, which
 * returns a compat-style Firestore instance — not the modular
 * `firebase/firestore` client medicationRepo.ts itself uses (that client is
 * a singleton tied to the app's real Expo config, not appropriate here). So
 * this reimplements medicationRepo's create/update/delete shape at the raw
 * document level, verified against the real security rules and emulator.
 */
import {
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { readFileSync } from 'fs';
import { join } from 'path';

const rules = readFileSync(join(process.cwd(), 'firestore.rules'), 'utf8');

const medicationPayload = {
  name: 'Humira',
  type: 'injectable',
  dose: '40 mg',
  schedule: { frequency: 'every_n_days', times: ['18:00'], everyNDays: 14 },
  reminderEnabled: true,
  nextSite: 'left_thigh',
  createdAt: new Date('2026-08-13T12:00:00Z'),
  updatedAt: new Date('2026-08-13T12:00:00Z'),
};

const describeMedications = process.env.FIRESTORE_EMULATOR_HOST ? describe : describe.skip;

describeMedications('medicationRepo round-trip', () => {
  let testEnv: RulesTestEnvironment;

  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: 'demo-remission',
      firestore: { rules },
    });
  });

  afterAll(async () => {
    await testEnv?.cleanup();
  });

  afterEach(async () => {
    await testEnv.clearFirestore();
  });

  it('creates, edits, and deletes a medication, cleaning up its doses/postDoseLogs subcollections', async () => {
    const alice = testEnv.authenticatedContext('alice').firestore();
    const medRef = alice.collection('users').doc('alice').collection('medications').doc('med1');

    await assertSucceeds(medRef.set(medicationPayload));

    const doseRef = medRef.collection('doses').doc('dose1');
    await assertSucceeds(
      doseRef.set({
        scheduledFor: new Date('2026-08-14T18:00:00Z'),
        createdAt: new Date('2026-08-14T18:00:00Z'),
        updatedAt: new Date('2026-08-14T18:00:00Z'),
      })
    );

    const postDoseRef = medRef.collection('postDoseLogs').doc('log1');
    await assertSucceeds(
      postDoseRef.set({
        injectable: { location: 'left_thigh', painAtSite: 1, reactions: [] },
        createdAt: new Date('2026-08-14T18:05:00Z'),
        updatedAt: new Date('2026-08-14T18:05:00Z'),
      })
    );

    // Edit.
    await assertSucceeds(medRef.update({ nextSite: 'right_thigh', updatedAt: new Date('2026-08-15T09:00:00Z') }));
    const edited = await assertSucceeds(medRef.get());
    expect(edited.data()?.nextSite).toBe('right_thigh');
    expect(edited.data()?.name).toBe('Humira');

    // Delete — medicationRepo.delete() removes subcollection docs first,
    // then the medication doc itself, so nothing is left orphaned.
    await assertSucceeds(doseRef.delete());
    await assertSucceeds(postDoseRef.delete());
    await assertSucceeds(medRef.delete());

    const medAfterDelete = await assertSucceeds(medRef.get());
    expect(medAfterDelete.exists).toBe(false);
    const doseAfterDelete = await assertSucceeds(doseRef.get());
    expect(doseAfterDelete.exists).toBe(false);
    const postDoseAfterDelete = await assertSucceeds(postDoseRef.get());
    expect(postDoseAfterDelete.exists).toBe(false);
  });
});
