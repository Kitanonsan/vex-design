import { PortError } from "./PortError";

export class DuplicateRequiredPortIdError extends PortError {
  constructor(portId: string) {
    super(`Port with ID ${portId} is already a required port.`);
    this.name = "DuplicateRequiredPortIdError";
    Object.setPrototypeOf(this, DuplicateRequiredPortIdError.prototype);
  }
}
