import { GraphError } from "./GraphError";

export class IncompatiblePortTypeError extends GraphError {
  constructor(sourcePortType: string, targetPortType: string) {
    super(`Cannot connect '${sourcePortType}' to '${targetPortType}'.`);
    Object.setPrototypeOf(this, IncompatiblePortTypeError.prototype);
  }
}
