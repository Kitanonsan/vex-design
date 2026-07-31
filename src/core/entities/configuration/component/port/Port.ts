import { PortMemento } from "@/core/entities/memento/configuration-memento/component-memento/PortMemento";
import { Position } from "@/shared/types/position";

/**
 * A virtual part of component, which performs a connection between components.
 * It can be defined how it interacts with passing data before propagating them
 * to another component.
 */
export abstract class Port {
  /** Port type.
   * @example
   * "Input": A port receiving data from another component.
   * "Output": A port sending data to another component.
   * "Bidirectional": A port performing both receiving and sending data.
   */
  public abstract readonly type: "Input" | "Output" | "Bidirectional";

  /**
   * Port kind.
   * @example
   * "Passive": A port has no interaction with data.
   * "Computational": A port will perform a computation with data, before passing to another component.
   */
  public abstract readonly kind: "Passive" | "Computational";

  constructor(
    /** Port identifier.*/
    public readonly id: string,
    /** Port name.*/
    public readonly name: string,
    /** Port position.
     * @example "Top", "Bottom", "Left", "Right"
     */
    public readonly position: Position,
  ) {}

  // -- Memento -- //
  abstract createMemento(): PortMemento;
}
