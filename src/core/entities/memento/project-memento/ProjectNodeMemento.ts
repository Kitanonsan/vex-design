import { Coordinate } from "@/shared/types/position";
import { StarterMode } from "../../configuration/component/StarterComponent";
import { QuantityMemento } from "../configuration-memento/QuantityMemento";

interface BaseProjectNodeMemento {
  id: string;
  componentId: string;
  coordinate: Coordinate;
}

export interface StarterProjectNodeMemento extends BaseProjectNodeMemento {
  type: "Starter";
  mode: StarterMode;
  sharedQuantities: [string, QuantityMemento][];
  independentQuantities: [string, [string, QuantityMemento][]][];
}

export interface TransformProjectNodeMemento extends BaseProjectNodeMemento {
  type: "Transform";
  localQuantities: [string, QuantityMemento][];
}

export interface TerminatorProjectNodeMemento extends BaseProjectNodeMemento {
  type: "Terminator";
}

export type ProjectNodeMemento =
  | StarterProjectNodeMemento
  | TransformProjectNodeMemento
  | TerminatorProjectNodeMemento;
