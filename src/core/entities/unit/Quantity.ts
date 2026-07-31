import { DerivedUnit } from "./DerivedUnit";

/**
 * Entity representing a physical quantity with its value and unit.
 */
export interface Quantity {
  /** The numerical magnitude of the quantity. */
  value: number;
  /** The unit of measurement associated with the value. */
  unit: DerivedUnit;
}
