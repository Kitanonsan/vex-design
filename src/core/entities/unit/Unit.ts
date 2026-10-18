import { DerivedDimension } from "../dimension/DerivedDimension";
import { UnitMemento } from "@/core/entities/memento/configuration-memento/UnitMemento";

/**
 * Represents a fundamental unit of measurement expressing amounts (e.g., Meter, Gram, Second).
 */
export class Unit {
  constructor(
    /**
     * Unique identifier of the unit (UUID v4).
     * @example "ad4ed95d-6fd4-4975-a264-10398ba18423"
     */
    public readonly id: string,

    /**
     * Human-readable unit name.
     * @example "Meter", "Second"
     */
    public readonly name: string,

    /**
     * Latex string representing its unit symbol.
     * @example "m", "s"
     */
    public readonly symbol: string,

    /**
     * Derive dimension of the unit.
     */
    public derivedDimension: DerivedDimension,

    /**
     * Multiplier to convert this unit to the same dimension base unit.
     * @example 0.0254 for "inch" to "meter"
     * 1 for SI base units such as "meter", "second", etc.
     */
    public readonly conversionFactor: number,

    /**
     * Whether SI prefixes (kilo, milli, etc.) can be applied.
     */
    public readonly isPrefixable: boolean,
  ) {}

  /**
   * Check whether this unit contains a specific dimension id.
   * @param {string} dimensionId - a specific dimesion id to check.
   */
  public hasDimensionId(dimensionId: string): boolean {
    return this.derivedDimension.has(dimensionId);
  }

  // -- Memento -- //

  public createMemento(): UnitMemento {
    return {
      id: this.id,
      name: this.name,
      symbol: this.symbol,
      derivedDimension: Array.from(this.derivedDimension.entries()),
      conversionFactor: this.conversionFactor,
      isPrefixable: this.isPrefixable,
    } as UnitMemento;
  }

  public static restore(memento: UnitMemento): Unit {
    return new Unit(
      memento.id,
      memento.name,
      memento.symbol,
      new Map(memento.derivedDimension),
      memento.conversionFactor,
      memento.isPrefixable,
    );
  }
}
