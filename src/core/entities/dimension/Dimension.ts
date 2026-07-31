import { DimensionMemento } from "@/core/entities/memento/configuration-memento/DimensionMemento";

export class Dimension {
  constructor(
    /** Dimension ID.*/
    public readonly id: string,
    /** Dimension name.
     * @example "Length", "Time"
     */
    public readonly name: string,
    /** Latex symbols representing its symbol.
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
