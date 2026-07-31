import { ParameterError } from "./ParameterError";

export class DuplicateParameterNameError extends ParameterError {
  constructor(parameterName: string) {
    super(`A parameter with name '${parameterName}' already exists.`);
    this.name = "DuplicateParameterNameError";
    Object.setPrototypeOf(this, DuplicateParameterNameError.prototype);
  }
}
