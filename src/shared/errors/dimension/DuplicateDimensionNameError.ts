import { DimensionError } from "./DimensionError";

export class DuplicateDimensionNameError extends DimensionError {
  constructor(name: string) {
    super(`Dimension with name '${name}' already exists.`);
    this.name = "DuplicateDimensionNameError";
    Object.setPrototypeOf(this, DuplicateDimensionNameError.prototype);
  }
}
