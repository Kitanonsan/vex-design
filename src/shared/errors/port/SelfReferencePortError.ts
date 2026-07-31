import { PortError } from "./PortError";

export class SelfReferencePortError extends PortError {
  constructor(portId: string) {
    super(`Port '${portId}' cannot reference itself as a required port.`);
    this.name = "SelfReferencePortError";
    Object.setPrototypeOf(this, SelfReferencePortError.prototype);
  }
}
