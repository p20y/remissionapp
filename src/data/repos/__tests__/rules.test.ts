/**
 * @jest-environment node
 *
 * Requires the Firestore emulator (`FIRESTORE_EMULATOR_HOST`).
 * Run via `npm run test:rules`.
 */
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { readFileSync } from 'fs';
import { join } from 'path';

const rules = readFileSync(join(process.cwd(), 'firestore.rules'), 'utf8');

const checkInPayload = {
  date: '2026-08-13',
  isFlare: false,
  pain: 3,
  fatigue: 2,
  bodyMap: { zones: ['lowerBelly'] },
  descriptors: ['cramping'],
  stool: {
    bristolType: 4,
    frequency: 'normal',
    bloodOrMucus: false,
    urgency: 'none',
    happening: [],
  },
  symptoms: {
    fever: false,
    nausea: false,
    medsTaken: true,
    appetite: 'ok',
    chips: [],
  },
  waterGlasses: 4,
  dayStatus: 'good',
  createdAt: new Date('2026-08-13T12:00:00Z'),
  updatedAt: new Date('2026-08-13T12:00:00Z'),
};

const describeRules = process.env.FIRESTORE_EMULATOR_HOST ? describe : describe.skip;

describeRules('firestore.rules', () => {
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

  it('lets the owner round-trip a CheckIn', async () => {
    const alice = testEnv.authenticatedContext('alice').firestore();
    const ref = alice.collection('users').doc('alice').collection('checkIns').doc('c1');
    await assertSucceeds(ref.set(checkInPayload));
    const snap = await assertSucceeds(ref.get());
    expect(snap.exists).toBe(true);
    expect(snap.data()?.date).toBe('2026-08-13');
    expect(snap.data()?.stool?.bristolType).toBe(4);
  });

  it('denies a different uid read and write', async () => {
    const alice = testEnv.authenticatedContext('alice').firestore();
    await assertSucceeds(
      alice.collection('users').doc('alice').collection('checkIns').doc('c1').set(checkInPayload)
    );

    const bob = testEnv.authenticatedContext('bob').firestore();
    const stolen = bob.collection('users').doc('alice').collection('checkIns').doc('c1');
    await assertFails(stolen.get());
    await assertFails(stolen.set(checkInPayload));
  });

  it('denies unauthenticated access', async () => {
    const unauth = testEnv.unauthenticatedContext().firestore();
    const ref = unauth.collection('users').doc('alice').collection('checkIns').doc('c1');
    await assertFails(ref.get());
    await assertFails(ref.set(checkInPayload));
  });
});
