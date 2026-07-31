import { UnitError } from "./UnitError";

export class UnitNotFoundError extends UnitError {
  constructor(unitId: string) {
    super(`Unit with id '${unitId}' not found.`);
    this.name = "UnitNotFoundError";
    Object.setPrototypeOf(this, UnitNotFoundError.prototype);
  }
}
