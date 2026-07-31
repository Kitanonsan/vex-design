export type dimensionId = string;
export type exponent = number;

/**
 * Represents the dimensional analysis of a unit.
 * Key: dimensionId,
 * Value: exponent (e.g., -2)
 * @example m/s^2 would be represented as {"L": 1, "T": -2}
 * where "L" is the dimensionId for Length
 * and "T" is the dimensionId for Time.
 */
export type DerivedDimension = Map<dimensionId, exponent>;

/**
 *
 * Compares two DerivedDimensions for dimensional equivalence.
 * @param {DerivedDimension} d1 - The first DerivedDimension to compare.
 * @param {DerivedDimension} d2 - The second DerivedDimension to compare.
 * @return {*}  {boolean}
 */
export function hasSameDimensions(
  d1: DerivedDimension,
  d2: DerivedDimension,
): boolean {
  if (d1.size !== d2.size) {
    return false;
  }

  const Keys = new Set([...d1.keys(), ...d2.keys()]);

  for (const key of Keys) {
    const val1 = d1.get(key) ?? 0;
    const val2 = d2.get(key) ?? 0;

    if (val1 !== val2) {
      return false;
    }
  }

  return true;
}
