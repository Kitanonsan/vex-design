import { PortError } from "./PortError";

export class PortParameterNotFoundError extends PortError {
  constructor(
    public readonly portId: string,
    public readonly parameterId: string,
  ) {
    super(`Port ${portId}: Parameter ${parameterId} does not exist.`);
    this.name = "PortParameterNotFoundError";
    Object.setPrototypeOf(this, PortParameterNotFoundError.prototype);
  }
}
