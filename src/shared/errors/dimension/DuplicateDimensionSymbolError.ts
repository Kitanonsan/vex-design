import { DimensionError } from "./DimensionError";

export class DuplicateDimensionSymbolError extends DimensionError {
  constructor(public readonly symbol: string) {
    super(`Dimension with symbol '${symbol}' already exists.`);
    this.name = "DuplicateDimensionSymbolError";
    Object.setPrototypeOf(this, DuplicateDimensionSymbolError.prototype);
  }
}
