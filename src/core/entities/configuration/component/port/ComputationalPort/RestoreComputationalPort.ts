import { ComputationalInputPort } from "./ComputationalInputPort";
import { ComputationalOutputPort } from "./ComputationalOutputPort";
import { ComputationalBidirectionalPort } from "./ComputationalBidirectionalPort";
import {
  ComputationalBidirectionalPortMemento,
  ComputationalInputPortMemento,
  ComputationalMemento,
  ComputationalOutputPortMemento,
} from "@/core/entities/memento/configuration-memento/component-memento/PortMemento";

export function restoreComputationalPort(
  memento: ComputationalMemento,
):
  | ComputationalInputPort
  | ComputationalOutputPort
  | ComputationalBidirectionalPort {
  switch (`${memento.kind}-${memento.type}`) {
    case "Computational-Input":
      return ComputationalInputPort.restore(
        memento as ComputationalInputPortMemento,
      );
    case "Computational-Output":
      return ComputationalOutputPort.restore(
        memento as ComputationalOutputPortMemento,
      );
    case "Computational-Bidirectional":
      return ComputationalBidirectionalPort.restore(
        memento as ComputationalBidirectionalPortMemento,
      );
    default:
      throw new Error("Unknown port type.");
  }
}
