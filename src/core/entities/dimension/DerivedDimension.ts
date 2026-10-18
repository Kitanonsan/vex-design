export type dimensionId = string;
export type exponent = number;

/**
 * Represents the combination of **Dimension**.
 * Key: dimensionId (UUID v4)
 * Value: exponent (number)
 * @example "m/s^2" would be represented as {"36e6571d-91b5-4135-9e3b-3730d9ab77cd": 1, "4948ca6b-bb5d-4b1a-9963-60cae69823e8": -2}
 * where "36e6571d-91b5-4135-9e3b-3730d9ab77cd" is the dimensionId for Length
 * and "4948ca6b-bb5d-4b1a-9963-60cae69823e8" is the dimensionId for Time.
 */
export type DerivedDimension = Map<dimensionId, exponent>;

/**
 * Compares two DerivedDimensions for dimensional equivalence.
 * @param {DerivedDimension} d1 - The first **DerivedDimension** to compare.
 * @param {DerivedDimension} d2 - The second **DerivedDimension** to compare.
 * @return {boolean}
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
