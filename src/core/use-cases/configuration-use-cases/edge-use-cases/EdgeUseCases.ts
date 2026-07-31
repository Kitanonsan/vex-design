import { Configuration } from "@/core/entities/configuration/Configuration";
import { ParameterNotFoundError } from "@/shared/errors/parameter";
import {
  UnitNotFoundError,
  UnitZeroExponentError,
  UnitUnsupportedPrefixError,
} from "@/shared/errors/unit";
import { Result, success } from "@/shared/types/result";
import { Prefix } from "@/shared/types/prefix/prefix";
import { DerivedUnit } from "@/core/entities/unit/DerivedUnit";

export class EdgeUseCases {
  updateEdgeVariableName(
    configuration: Configuration,
    variableName: string,
  ): void {
    configuration.updateEdgeVariableName(variableName);
  }

  updateEdgeUnit(
    configuration: Configuration,
    derivedUnit: { unitId: string; prefix: Prefix; power: number }[],
  ): Result<
    void,
    UnitNotFoundError | UnitZeroExponentError | UnitUnsupportedPrefixError
  > {
    const unitResult = DerivedUnit.create(
      derivedUnit,
      configuration.getUnitRegistry(),
    );

    if (!unitResult.success) {
      return unitResult;
    }

    configuration.updateEdgeUnit(unitResult.value);

    return success();
  }

  updateEdgeExpression(
    configuration: Configuration,
    parameterId: string,
    expression: string,
  ): Result<void, ParameterNotFoundError> {
    return configuration.updateEdgeExpression(parameterId, expression);
  }

  changeEdgeExpressionMode(
    configuration: Configuration,
    mode: "Transform" | "Passthrough",
  ): boolean {
    return configuration.changeEdgeExpressionMode(mode);
  }

  updateEdgeDefaultValue(configuration: Configuration, value: number): void {
    configuration.updateEdgeDefaultValue(value);
  }

  resetEdgeUnit(configuration: Configuration): void {
    configuration.resetEdgeUnit();
  }
}
