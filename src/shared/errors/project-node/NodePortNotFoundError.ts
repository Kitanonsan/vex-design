import { ProjectNodeError } from "./ProjectNodeError";

export class NodePortNotFoundError extends ProjectNodeError {
  constructor(nodeId: string, portId: string) {
    super(`Port '${portId}' not found in node '${nodeId}'.`);
    Object.setPrototypeOf(this, NodePortNotFoundError.prototype);
  }
}
