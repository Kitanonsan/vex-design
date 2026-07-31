import { DimensionError } from "./DimensionError";

export class DimensionInUseError extends DimensionError {
  constructor(
    dimensionId: string,
    public readonly usedByUnitIds: string[],
  ) {
    super(
      `Dimension '${dimensionId}' is used by ${usedByUnitIds.length} unit(s).`,
    );
  }
}
