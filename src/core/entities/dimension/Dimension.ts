import { DimensionMemento } from "@/core/entities/memento/configuration-memento/DimensionMemento";

/**
 * Represents a physical dimension (e.g., Length, Mass, Time).
 */
export class Dimension {
  constructor(
    /**
     * Unique identifier for the dimension (UUID v4).
     * @example "d9691a90-bec0-4e82-b925-03e0744ad7f9"
     */
    public readonly id: string,
    /**
     * Human-readable dimension name.
     * @example "Length", "Time"
     */
    public readonly name: string,
    /**
     * Latex string representing its dimensional symbol.
     * @example  "\Omega_0", "\Alpha^1" */
    public readonly symbol: string,
  ) {}

  // -- Memento -- //

  public createMemento(): DimensionMemento {
    return {
      id: this.id,
      name: this.name,
      symbol: this.symbol,
    };
  }

  public static restore(memento: DimensionMemento): Dimension {
    return new Dimension(memento.id, memento.name, memento.symbol);
  }
}
