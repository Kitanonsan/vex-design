import { ProjectNodeError } from "./ProjectNodeError";

export class UnsupportedNodeTypeError extends ProjectNodeError {
  constructor(nodeId: string, expectedType: string) {
    super(`Node '${nodeId}' is not a ${expectedType} node.`);
    Object.setPrototypeOf(this, UnsupportedNodeTypeError.prototype);
  }
}
