import { DerivedDimension } from "../dimension/DerivedDimension";
import { UnitMemento } from "@/core/entities/memento/configuration-memento/UnitMemento";

/**
 * Definition of a specific unit and its properties.
 */
export class Unit {
  constructor(
    /** The identifier of unit. */
    public readonly id: string,

    /** The name of unit. */
    public readonly name: string,

    /**
     * The symbol of unit. (support LaTex)
     * @example \Alpha, \omega
     */
    public readonly symbol: string,

    /** The dimension of unit. */
    public derivedDimension: DerivedDimension,

    /** * The multiplier to convert this unit to the same dimension base unit.
     * @example 0.0254 for 'inch' to 'meter'
     * 1 for SI base units like 'meter', 'second', etc.
     */
    public readonly conversionFactor: number,

    /** Whether SI prefixes (kilo, milli, etc.) can be applied */
    public readonly isPrefixable: boolean,
  ) {}

  /**
   *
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
