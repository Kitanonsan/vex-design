import { ProjectNodeError } from "./ProjectNodeError";

export class NodeNotFoundError extends ProjectNodeError {
  constructor(nodeId: string) {
    super(`Node '${nodeId}' not found.`);
    Object.setPrototypeOf(this, NodeNotFoundError.prototype);
  }
}
