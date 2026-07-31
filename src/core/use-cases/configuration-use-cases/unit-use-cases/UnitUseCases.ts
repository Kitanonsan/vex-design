import { Configuration } from "@/core/entities/configuration/Configuration";
import { DerivedDimension } from "@/core/entities/dimension/DerivedDimension";
import { Unit } from "@/core/entities/unit/Unit";
import {
  DuplicateUnitIdError,
  DuplicateUnitNameError,
  DuplicateUnitSymbolError,
  UnitNotFoundError,
} from "@/shared/errors/unit";
import { Result } from "@/shared/types/result";

import { v4 as uuidv4 } from "uuid";

export class UnitUseCases {
  addUnit(
    configuration: Configuration,
    data: {
      name: string;
      symbol: string;
      derivedDimension: { dimensionId: string; exponent: number }[];
      conversionFactor: number;
      isPrefixable: boolean;
    },
  ): Result<
    void,
    DuplicateUnitIdError | DuplicateUnitNameError | DuplicateUnitSymbolError
  > {
    const dimensionMap: DerivedDimension = new Map(
      data.derivedDimension.map(({ dimensionId, exponent }) => [
        dimensionId,
        exponent,
      ]),
    );

    const unit = new Unit(
      uuidv4(),
      data.name,
      data.symbol,
      dimensionMap,
      data.conversionFactor,
      data.isPrefixable,
    );
    return configuration.addUnit(unit);
  }

  deleteUnit(
    configuration: Configuration,
    id: string,
  ): Result<void, UnitNotFoundError> {
    return configuration.deleteUnit(id);
  }
}
