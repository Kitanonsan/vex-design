import { Configuration } from "@/core/entities/configuration/Configuration";

import {
  DuplicateParameterIdError,
  DuplicateParameterNameError,
  DuplicateParameterVariableNameError,
  ParameterNotFoundError,
} from "@/shared/errors/parameter";
import {
  UnitNotFoundError,
  UnitUnsupportedPrefixError,
  UnitZeroExponentError,
} from "@/shared/errors/unit";
import { Result } from "@/shared/types/result";
import { Prefix } from "@/shared/types/prefix/prefix";

import { v4 as uuidv4 } from "uuid";
import { DerivedUnit } from "@/core/entities/unit/DerivedUnit";
import { Parameter } from "@/core/entities/configuration/parameter/Parameter";

export class ParameterUsecases {
  addParameter(
    configuration: Configuration,
    data: {
      name: string;
      symbol: string;
      variableName: string;
      description: string;
      derivedUnit: { unitId: string; prefix: Prefix; power: number }[];
      group: string;
    },
  ): Result<
    void,
    | UnitNotFoundError
    | UnitZeroExponentError
    | UnitUnsupportedPrefixError
    | DuplicateParameterIdError
    | DuplicateParameterNameError
    | DuplicateParameterVariableNameError
  > {
    const unitResult = DerivedUnit.create(
      data.derivedUnit,
      configuration.getUnitRegistry(),
    );
    if (!unitResult.success) return unitResult;

    const parameter = new Parameter(
      uuidv4(),
      data.name,
      data.symbol,
      data.variableName,
      data.description,
      unitResult.value,
      data.group,
    );

    return configuration.addParameter(parameter);
  }

  deleteParameter(
    configuration: Configuration,
    id: string,
  ): Result<void, ParameterNotFoundError> {
    return configuration.deleteParameter(id);
  }

  updateParameterDescription(
    configuration: Configuration,
    id: string,
    description: string,
  ): Result<void, ParameterNotFoundError> {
    return configuration.updateParameterDescription(id, description);
  }
}
