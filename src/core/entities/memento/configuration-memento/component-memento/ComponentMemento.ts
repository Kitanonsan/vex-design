import { ParameterRegistryMemento } from "../ParameterMemento";
import {
  ComputationalPortRegistryMemento,
  PassivePortRegistryMemento,
} from "./PortMemento";

interface BaseComponentMemento {
  readonly id: string;
  readonly name: string;
  readonly displayName: string;
  readonly imageSource: string;
  readonly imagePosition: { x: number; y: number };
  readonly imageZoom: number;
  readonly componentType: "Starter" | "Terminator" | "Transform";
}

export interface StarterComponentMemento extends BaseComponentMemento {
  readonly componentType: "Starter";
  readonly mode: "Shared" | "Independent";
  readonly passivePortRegistry: PassivePortRegistryMemento;
}

export interface TerminatorComponentMemento extends BaseComponentMemento {
  readonly componentType: "Terminator";
  readonly passivePortRegistry: PassivePortRegistryMemento;
}

export interface TransformComponentMemento extends BaseComponentMemento {
  readonly componentType: "Transform";
  readonly localParameterRegistry: ParameterRegistryMemento;
  readonly computationalPortRegistry: ComputationalPortRegistryMemento;
}

export type ComponentMemento =
  | StarterComponentMemento
  | TerminatorComponentMemento
  | TransformComponentMemento;

export interface ComponentRegistryMemento {
  readonly components: ComponentMemento[];
}
