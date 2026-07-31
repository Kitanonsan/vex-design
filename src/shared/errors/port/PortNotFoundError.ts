import { PortError } from "./PortError";

export class PortNotFoundError extends PortError {
  constructor(public readonly portId: string) {
    super(`Port ${portId}: Port not found.`);
    this.name = "PortNotFoundError";
    Object.setPrototypeOf(this, PortNotFoundError.prototype);
  }
}
