import { UnitError } from "./UnitError";

export class UnitUnsupportedPrefixError extends UnitError {
  constructor(unitName: string, prefix: string) {
    super(`Unit '${unitName}' does not support the prefix '${prefix}'.`);
    this.name = "UnitUnsupportedPrefixError";
    Object.setPrototypeOf(this, UnitUnsupportedPrefixError.prototype);
  }
}
