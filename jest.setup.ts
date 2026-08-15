jest.mock('./src/data/repos/checkInRepo', () => ({
  checkInRepo: {
    getByDate: jest.fn(async () => null),
    upsertByDate: jest.fn(async () => 'checkin-id'),
    create: jest.fn(async () => 'checkin-id'),
    update: jest.fn(async () => undefined),
    get: jest.fn(async () => null),
    listByDateRange: jest.fn(async () => []),
    subscribeByDateRange: jest.fn(() => jest.fn()),
  },
}));
