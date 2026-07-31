import { GraphError } from "./GraphError";

export class SelfConnectionError extends GraphError {
  constructor(nodeId: string) {
    super(`Cannot connect node '${nodeId}' to itself.`);
    Object.setPrototypeOf(this, SelfConnectionError.prototype);
  }
}
