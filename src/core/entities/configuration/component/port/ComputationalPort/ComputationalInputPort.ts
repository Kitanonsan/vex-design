import { Position } from "@/shared/types/position";
import { ComputationalPort } from "./ComputationalPort";
import { ComputationalInputPortMemento } from "@/core/entities/memento/configuration-memento/component-memento/PortMemento";

/**
 * Represents a computationl input port.
 * Acts as a *receiver* to obtain system parameters from the connected component, and enables other computational ports to reference these parameter values.
 */
export class ComputationalInputPort extends ComputationalPort {
  public readonly type = "Input";
  public readonly targetHandle: string;
  /**
   * Unique identifier for referencing the port.
   */
  public readonly variableName: string;
  constructor(
    id: string,
    name: string,
    position: Position,
    variableName: string,
  ) {
    super(id, name, position);
    this.targetHandle = `${id}-target`;
    this.variableName = variableName;
  }

  // -- Memento -- //

  public createMemento(): ComputationalInputPortMemento {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      kind: this.kind,
      position: this.position,
      variableName: this.variableName,
      targetHandle: this.targetHandle,
    } as ComputationalInputPortMemento;
  }

  public static restore(
    memento: ComputationalInputPortMemento,
  ): ComputationalInputPort {
    return new ComputationalInputPort(
      memento.id,
      memento.name,
      memento.position,
      memento.variableName,
    );
  }
}
