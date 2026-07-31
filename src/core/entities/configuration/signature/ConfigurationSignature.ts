import { DerivedUnit } from "../../unit/DerivedUnit";
import { UnitRegistry } from "../../unit/UnitRegistry";
import { StarterMode } from "../component/StarterComponent";

export interface StarterComponentSignature {
  id: string;
  mode: StarterMode;
  portIds: string[];
  sourceHandles: Set<string>;
  targetHandles: Set<string>;
}

export interface TransformComponentSignature {
  id: string;
  localParameters: [string, DerivedUnit][];
  sourceHandles: Set<string>;
  targetHandles: Set<string>;
}

export interface TerminatorComponentSignature {
  id: string;
  sourceHandles: Set<string>;
  targetHandles: Set<string>;
}

export type ComponentSignature =
  | StarterComponentSignature
  | TransformComponentSignature
  | TerminatorComponentSignature;

export interface ConfigurationSignature {
  id: string;
  unitRegistry: UnitRegistry;
  parameters: [string, DerivedUnit][];
  edgeDefaultValue: number;
  edgeUnit: DerivedUnit;
  components: Map<string, ComponentSignature>;
}
