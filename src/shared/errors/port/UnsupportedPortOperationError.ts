import { PortError } from "./PortError";

export class UnsupportedPortOperationError extends PortError {
  constructor(portId: string, operation: string) {
    super(`Port '${portId}' does not support operation '${operation}'.`);
    this.name = "UnsupportedPortOperationError";
    Object.setPrototypeOf(this, UnsupportedPortOperationError.prototype);
  }
}
