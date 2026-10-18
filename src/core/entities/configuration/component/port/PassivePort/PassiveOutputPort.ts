import { Position } from "@/shared/types/position";
import { PassivePort } from "./PassivePort";
import { PassiveOutputPortMemento } from "@/core/entities/memento/configuration-memento/component-memento/PortMemento";

/**
 * Represents a passive output port.
 * Acts as a *sender* to forward system parameters to the connected component.
 */
export class PassiveOutputPort extends PassivePort {
  public readonly type = "Output";
  public readonly sourceHandle: string;
  constructor(id: string, name: string, position: Position) {
    super(id, name, position);
    this.sourceHandle = `${id}-source`;
  }

  // -- Memento -- //

  public createMemento(): PassiveOutputPortMemento {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      kind: this.kind,
      position: this.position,
      sourceHandle: this.sourceHandle,
    } as PassiveOutputPortMemento;
  }

  public static restore(memento: PassiveOutputPortMemento): PassiveOutputPort {
    return new PassiveOutputPort(memento.id, memento.name, memento.position);
  }
}
