import { PortError } from "./PortError";

export class RequiredPortIdNotFoundError extends PortError {
  constructor(portId: string) {
    super(`Port with ID ${portId} is not a required port.`);
    this.name = "RequiredPortIdNotFoundError";
    Object.setPrototypeOf(this, RequiredPortIdNotFoundError.prototype);
  }
}
