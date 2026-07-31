import { GraphError } from "./GraphError";

export class HandleAlreadyConnectedError extends GraphError {
  constructor(handle: string, nodeId: string) {
    super(`Handle '${handle}' on node '${nodeId}' is already connected.`);
    Object.setPrototypeOf(this, HandleAlreadyConnectedError.prototype);
  }
}
