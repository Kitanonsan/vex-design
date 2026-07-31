import { DimensionError } from "./DimensionError";

export class DimensionNotFoundError extends DimensionError {
  constructor(public readonly id: string) {
    super(`Dimension with id '${id}' not found.`);
    this.name = "DimensionNotFoundError";
    Object.setPrototypeOf(this, DimensionNotFoundError.prototype);
  }
}
