import { ParameterError } from "./ParameterError";

export class DuplicateParameterIdError extends ParameterError {
  constructor(parameterId: string) {
    super(`A parameter with id '${parameterId}' already exists.`);
    this.name = "DuplicateParameterIdError";
    Object.setPrototypeOf(this, DuplicateParameterIdError.prototype);
  }
}
