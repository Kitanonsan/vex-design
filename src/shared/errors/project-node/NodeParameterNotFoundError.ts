import { ProjectNodeError } from "./ProjectNodeError";

export class NodeParameterNotFoundError extends ProjectNodeError {
  constructor(nodeId: string, parameterId: string) {
    super(`Parameter '${parameterId}' not found in node '${nodeId}'.`);
    Object.setPrototypeOf(this, NodeParameterNotFoundError.prototype);
  }
}
