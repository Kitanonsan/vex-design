import { PortError } from "./PortError";

export class DuplicatePortIdError extends PortError {
  constructor(portId: string) {
    super(`Port with id "${portId}" already exists.`);
    this.name = "DuplicatePortIdError";
    Object.setPrototypeOf(this, DuplicatePortIdError.prototype);
  }
}
