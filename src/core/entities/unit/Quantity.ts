import { DerivedUnit } from "./DerivedUnit";

/**
 * Represents a physical quantity (a combination of numerical value and a unit).
 */
export interface Quantity {
  /**
   *  The numerical value of the quantity.
   */
  value: number;
  /**
   * The unit of measurement associated with the value.
   */
  unit: DerivedUnit;
}
