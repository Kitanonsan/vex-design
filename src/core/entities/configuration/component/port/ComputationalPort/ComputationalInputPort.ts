import { Position } from "@/shared/types/position";
import { ComputationalPort } from "./ComputationalPort";
import { ComputationalInputPortMemento } from "@/core/entities/memento/configuration-memento/component-memento/PortMemento";

/**
 * A port receicing data from anoter component.
 * Its data can be used during computations by referencing the port variable name.
 */
export class ComputationalInputPort extends ComputationalPort {
  public readonly type = "Input";
  public readonly targetHandle: string;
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
