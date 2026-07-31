import { PortError } from "./PortError";

export class UnsupportedPortTypeError extends PortError {
  constructor(portType: string, expectedType: string) {
    super(`Port ${portType} is not a ${expectedType}.`);
    this.name = "UnsupportedPortTypeError";
    Object.setPrototypeOf(this, UnsupportedPortTypeError.prototype);
  }
}
