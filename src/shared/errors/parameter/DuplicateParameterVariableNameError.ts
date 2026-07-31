import { ParameterError } from "./ParameterError";

export class DuplicateParameterVariableNameError extends ParameterError {
  constructor(variableName: string) {
    super(
      `A parameter with the variable name '${variableName}' already exists.`,
    );
    this.name = "DuplicateParameterVariableNameError";
    Object.setPrototypeOf(this, DuplicateParameterVariableNameError.prototype);
  }
}
