import { UnitError } from "./UnitError";

export class DerivedUnitIndexOutOfBoundError extends UnitError {
  constructor(index: number) {
    super(`DerivedUnit index ${index} is out of bounds.`);
    this.name = "DerivedUnitIndexOutOfBoundError";
    Object.setPrototypeOf(this, DerivedUnitIndexOutOfBoundError.prototype);
  }
}
