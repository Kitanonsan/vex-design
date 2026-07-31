import { PortError } from "./PortError";

export class PortInUseError extends PortError {
  constructor(
    portId: string,
    public readonly usedByPortIds: string[],
  ) {
    super(
      `Port '${portId}' is referenced by ${usedByPortIds.length} port(s): ${usedByPortIds.join(", ")}`,
    );
    this.name = "PortInUseError";
    Object.setPrototypeOf(this, PortInUseError.prototype);
  }
}
