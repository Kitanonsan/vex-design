import { Position } from "@/shared/types/position";
import { PassivePort } from "./PassivePort";
import { PassiveInputPortMemento } from "@/core/entities/memento/configuration-memento/component-memento/PortMemento";

/**
 * Represents a passive input port.
 * Acts as a *receiver* to obtain system parameters from the connected component.
 */
export class PassiveInputPort extends PassivePort {
  public readonly type = "Input";
  public readonly targetHandle: string;
  constructor(id: string, name: string, position: Position) {
    super(id, name, position);
    this.targetHandle = `${id}-target`;
  }

  // -- Memento -- //

  public createMemento(): PassiveInputPortMemento {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      kind: this.kind,
      position: this.position,
      targetHandle: this.targetHandle,
    } as PassiveInputPortMemento;
  }

  public static restore(memento: PassiveInputPortMemento): PassiveInputPort {
    return new PassiveInputPort(memento.id, memento.name, memento.position);
  }
}
