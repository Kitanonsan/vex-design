import {
  DuplicateParameterIdError,
  DuplicateParameterNameError,
  DuplicateParameterVariableNameError,
  ParameterNotFoundError,
} from "@/shared/errors/parameter";

import { Result, failure, success } from "@/shared/types/result";
import { ParameterRegistryMemento } from "../../memento/configuration-memento/ParameterMemento";
import { Parameter } from "./Parameter";
import { DerivedUnit } from "../../unit/DerivedUnit";

export class ParameterRegistry {
  private parameters: Map<string, Parameter> = new Map();
  constructor() {}

  public register(
    parameter: Parameter,
  ): Result<
    void,
    | DuplicateParameterIdError
    | DuplicateParameterNameError
    | DuplicateParameterVariableNameError
  > {
    if (this.parameters.has(parameter.id)) {
      return failure(new DuplicateParameterIdError(parameter.id));
    }

    if (
      Array.from(this.parameters.values()).some(
        (otherParameter) => otherParameter.name === parameter.name,
      )
    ) {
      return failure(new DuplicateParameterNameError(parameter.name));
    }

    if (
      Array.from(this.parameters.values()).some(
        (otherParameter) =>
          otherParameter.variableName === parameter.variableName,
      )
    ) {
      return failure(
        new DuplicateParameterVariableNameError(parameter.variableName),
      );
    }

    this.parameters.set(parameter.id, parameter);
    return success();
  }

  public unregister(id: string): Result<void, ParameterNotFoundError> {
    if (!this.parameters.has(id)) {
      return failure(new ParameterNotFoundError(id));
    }
    this.parameters.delete(id);
    return success();
  }

  public get(id: string): Parameter | undefined {
    return this.parameters.get(id);
  }

  public getParameters(): Parameter[] {
    return Array.from(this.parameters.values());
  }

  public length(): number {
    return this.parameters.size;
  }

  // -- Additional queries -- //

  public getParameterIds(): string[] {
    return Array.from(this.parameters.keys());
  }

  public getParameterUnits(): [string, DerivedUnit][] {
    return Array.from(this.parameters.values()).map((parameter) => {
      return [parameter.id, parameter.derivedUnit];
    });
  }

  public getParametersByUnitId(unitId: string): Parameter[] {
    const parameters: Parameter[] = [];
    for (const parameter of this.parameters.values()) {
      if (parameter.hasUnitId(unitId)) {
        parameters.push(parameter);
      }
    }
    return parameters;
  }

  public getParameterIdsByUnitId(unitId: string): string[] {
    const parameterIds: string[] = [];
    this.parameters.forEach((parameter) => {
      if (parameter.hasUnitId(unitId)) {
        parameterIds.push(parameter.id);
      }
    });
    return parameterIds;
  }
  public unregisterByUnitId(unitId: string): void {
    const parametersToDelete: string[] = [];

    this.parameters.forEach((parameter, parameterId) => {
      const isUnitUsed = parameter.hasUnitId(unitId);

      if (isUnitUsed) {
        parametersToDelete.push(parameterId);
      }
    });

    parametersToDelete.forEach((parameterId) => {
      this.parameters.delete(parameterId);
    });
  }

  // -- Utilities -- //

  public clone(): ParameterRegistry {
    const clonedRegistry = new ParameterRegistry();
    this.parameters.forEach((parameter) => {
      const clonedParamater = new Parameter(
        parameter.id,
        parameter.name,
        parameter.symbol,
        parameter.variableName,
        parameter.getDescription(),
        parameter.derivedUnit,
        parameter.group,
      );
      clonedRegistry.register(clonedParamater);
    });
    return clonedRegistry;
  }

  // -- Memento -- //

  public createMemento(): ParameterRegistryMemento {
    return {
      parameters: Array.from(this.parameters.values()).map((value) =>
        value.createMemento(),
      ),
    };
  }

  public static restore(memento: ParameterRegistryMemento): ParameterRegistry {
    const registry = new ParameterRegistry();
    for (const parameterMemento of memento.parameters) {
      registry.register(Parameter.restore(parameterMemento));
    }
    return registry;
  }
}
