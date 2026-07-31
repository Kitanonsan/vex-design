import { UnitError } from "./UnitError";

export class DuplicateUnitIdError extends UnitError {
  constructor(id: string) {
    super(`A unit with id '${id}' already exists.`);
    this.name = "DuplicateUnitIdError";
    Object.setPrototypeOf(this, DuplicateUnitIdError.prototype);
  }
}
