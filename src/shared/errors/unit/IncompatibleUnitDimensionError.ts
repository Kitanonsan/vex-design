import { UnitError } from "./UnitError";

export class IncompatibleUnitDimensionError extends UnitError {
  constructor(unit: string, newUnit: string) {
    super(
      `IncompatibleUnitDimensionError: Cannot change from unit '${unit}' to '${newUnit}' due to different dimensions.`,
    );
    this.name = "IncompatibleUnitDimensionError";
    Object.setPrototypeOf(this, IncompatibleUnitDimensionError.prototype);
  }
}
