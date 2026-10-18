import { PortMemento } from "@/core/entities/memento/configuration-memento/component-memento/PortMemento";
import { Position } from "@/shared/types/position";

/**
 * Represents a connection interface belonging to a component.
 * Ports act as data-flowing channels between components.
 * - **Input Port** receives *system parameters* from the connected component, and allows other ports to reference these parameter values.
 * - **Output Port** forwards *system parameters* to the connected component, and can perform calculations before sending.
 * - **Bidirectional Port** functions both to receive and forward data.
 */
export abstract class Port {
  /**
   * Represents the functional role of the port:  
   * - *"Input"*: Acts as a receiver to obtain incoming system parameters.
   * - *"Output"*: Acts as a sender to forward calculated system parameters.
   * - *"Bidirectional"*: Functions as both receiver and sender.
   */
  public abstract readonly type: "Input" | "Output" | "Bidirectional";

  /**
   * Represents a port's data handling capability:
   * - *"Passive"*: The port is responsible only for passing system parameters through without modification.
   * - *"Computational"*: The port has the capability to perform computations on the system parameters.
   */
  public abstract readonly kind: "Passive" | "Computational";

  constructor(
    /**
     * Unique identifier of the port.
     */
    public readonly id: string,
    /**
     * Port name.
     */
    public readonly name: string,
    /**
     * Port position.
     * "Top", "Bottom", "Left", "Right"
     */
    public readonly position: Position,
  ) {}

  // -- Memento -- //
  abstract createMemento(): PortMemento;
}
