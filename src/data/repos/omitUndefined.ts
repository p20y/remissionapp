function isTimestampLike(value: object): boolean {
  return typeof (value as { toDate?: unknown }).toDate === 'function';
}

/** Firestore rejects `undefined` field values; drop them before writes. */
export function omitUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => omitUndefined(item)) as T;
  }
  if (value && typeof value === 'object') {
    if (isTimestampLike(value)) return value;
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      if (entry !== undefined) {
        out[key] = omitUndefined(entry);
      }
    }
    return out as T;
  }
  return value;
}
