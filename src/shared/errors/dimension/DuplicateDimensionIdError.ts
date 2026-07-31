import { DimensionError } from "./DimensionError";

export class DuplicateDimensionIdError extends DimensionError {
  constructor(public readonly id: string) {
    super(`Dimension with id '${id}' already exists.`);
    this.name = "DuplicateDimensionIdError";
    Object.setPrototypeOf(this, DuplicateDimensionIdError.prototype);
  }
}
