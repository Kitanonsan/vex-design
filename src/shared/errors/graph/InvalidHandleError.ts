import { GraphError } from "./GraphError";

export class InvalidHandleError extends GraphError {
  constructor(handle: string, nodeId: string) {
    super(`Handle '${handle}' does not exist on node '${nodeId}'.`);
    Object.setPrototypeOf(this, InvalidHandleError.prototype);
  }
}
