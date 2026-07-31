import { UnitError } from "./UnitError";

export class UnitZeroExponentError extends UnitError {
  constructor() {
    super("UnitComponent: Power cannot be zero.");
    this.name = "UnitZeroExponentError";
    Object.setPrototypeOf(this, UnitZeroExponentError.prototype);
  }
}
