import { PortError } from "./PortError";

export class DuplicateParameterError extends PortError {
  constructor(
    public readonly portId: string,
    public readonly parameterId: string,
  ) {
    super(`Port ${portId}: Parameter ${parameterId} already exists.`);
    this.name = "DuplicateParameterError";
    Object.setPrototypeOf(this, DuplicateParameterError.prototype);
  }
}
