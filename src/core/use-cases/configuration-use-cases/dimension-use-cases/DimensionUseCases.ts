import { Configuration } from "@/core/entities/configuration/Configuration";
import {
  DimensionInUseError,
  DimensionNotFoundError,
  DuplicateDimensionIdError,
  DuplicateDimensionNameError,
  DuplicateDimensionSymbolError,
} from "@/shared/errors/dimension";
import { Result } from "@/shared/types/result";
import { Dimension } from "@/core/entities/dimension/Dimension";
import { v4 as uuidv4 } from "uuid";

export class DimensionUseCases {
  addDimension(
    configuration: Configuration,
    data: { name: string; symbol: string },
  ): Result<
    void,
    | DuplicateDimensionIdError
    | DuplicateDimensionNameError
    | DuplicateDimensionSymbolError
  > {
    const dimension = new Dimension(uuidv4(), data.name, data.symbol);
    return configuration.addDimension(dimension);
  }

  deleteDimension(
    configuration: Configuration,
    id: string,
  ): Result<void, DimensionNotFoundError | DimensionInUseError> {
    return configuration.deleteDimension(id);
  }
}
