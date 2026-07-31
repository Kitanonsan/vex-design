import { PortError } from "./PortError";

export class DuplicatePortNameError extends PortError {
  constructor(portName: string) {
    super(`Port with name ${portName} already exists.`);
    this.name = "DuplicatePortNameError";
    Object.setPrototypeOf(this, DuplicatePortNameError.prototype);
  }
}
