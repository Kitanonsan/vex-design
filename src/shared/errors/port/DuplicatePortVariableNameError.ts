import { PortError } from "./PortError";

export class DuplicatePortVariableNameError extends PortError {
  constructor(variableName: string) {
    super(`A port with variable name "${variableName}" already exists.`);
    this.name = "DuplicatePortVariableNameError";
    Object.setPrototypeOf(this, DuplicatePortVariableNameError.prototype);
  }
}
