import { DerivedUnitMemento, UnitComponentMemento } from "./UnitMemento";

export interface ParameterMemento {
  readonly id: string;
  readonly name: string;
  readonly symbol: string;
  readonly variableName: string;
  readonly description: string;
  readonly derivedUnit: DerivedUnitMemento;
  readonly group: string;
}

export interface ParameterRegistryMemento {
  parameters: ParameterMemento[];
}
