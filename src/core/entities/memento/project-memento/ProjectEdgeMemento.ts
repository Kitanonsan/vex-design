import { Quantity } from "../../unit/Quantity";
import { QuantityMemento } from "../configuration-memento/QuantityMemento";

export interface ProjectEdgeMemento {
  id: string;
  source: string;
  sourceHandle: string;
  target: string;
  targetHandle: string;
  quantity: QuantityMemento;
}
