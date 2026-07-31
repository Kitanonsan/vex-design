import { UnitError } from "./UnitError";

export class DuplicateUnitNameError extends UnitError {
  constructor(name: string) {
    super(`A unit with the name '${name}' already exists.`);
    this.name = "DuplicateUnitNameError";
    Object.setPrototypeOf(this, DuplicateUnitNameError.prototype);
  }
}
