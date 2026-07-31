import { UnitError } from "./UnitError";

export class DuplicateUnitSymbolError extends UnitError {
  constructor(symbol: string) {
    super(`A unit with the symbol '${symbol}' already exists.`);
    this.name = "DuplicateUnitSymbolError";
    Object.setPrototypeOf(this, DuplicateUnitSymbolError.prototype);
  }
}
