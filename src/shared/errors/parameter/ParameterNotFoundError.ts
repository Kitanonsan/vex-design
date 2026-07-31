import { ParameterError } from "./ParameterError";

export class ParameterNotFoundError extends ParameterError {
  constructor(parameterId: string) {
    super(`Parameter with id '${parameterId}' not found.`);
    this.name = "ParameterNotFoundError";
    Object.setPrototypeOf(this, ParameterNotFoundError.prototype);
  }
}
