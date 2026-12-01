// Returns a copy of obj without the keys whose value is undefined.
// Used by PATCH routes so that fields the client didn't send are left untouched.
export function definedOnly<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined),
  ) as Partial<T>;
}
