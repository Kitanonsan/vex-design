import { ComponentRegistryMemento } from "./component-memento/ComponentMemento";
import { DimensionRegistryMemento } from "./DimensionMemento";
import { ParameterRegistryMemento } from "./ParameterMemento";
import { DerivedUnitMemento, UnitRegistryMemento } from "./UnitMemento";

export interface ConfigurationMemento {
  readonly id: string;
  readonly owner: string;
  readonly name: string;
  readonly createdDate: string;
  readonly lastModifiedDate: string;
  readonly description: string;
  readonly dimensionRegistry: DimensionRegistryMemento;
  readonly unitRegistry: UnitRegistryMemento;
  readonly parameterRegistry: ParameterRegistryMemento;
  readonly edgeVariableName: string;
  readonly edgeDefaultValue: number;
  readonly edgeUnit: DerivedUnitMemento;
  readonly edgeExpressionMode: "Transform" | "Passthrough";
  readonly edgeExpression: [string, string][];
  readonly componentRegistry: ComponentRegistryMemento;
}
