import {
  PassiveInputPortMemento,
  PassiveMemento,
  PassiveOutputPortMemento,
} from "@/core/entities/memento/configuration-memento/component-memento/PortMemento";
import { PassiveInputPort } from "./PassiveInputPort";
import { PassiveOutputPort } from "./PassiveOutputPort";

export function restorePassivePort(
  memento: PassiveMemento,
): PassiveInputPort | PassiveOutputPort {
  switch (`${memento.kind}-${memento.type}`) {
    case "Passive-Input":
      return PassiveInputPort.restore(memento as PassiveInputPortMemento);
    case "Passive-Output":
      return PassiveOutputPort.restore(memento as PassiveOutputPortMemento);
    default:
      throw new Error("Unknown port type.");
  }
}
