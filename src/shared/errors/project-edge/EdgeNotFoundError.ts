import { ProjectEdgeError } from "./ProjectEdgeError";

export class EdgeNotFoundError extends ProjectEdgeError {
  constructor(edgeId: string) {
    super(`Edge '${edgeId}' not found.`);
    Object.setPrototypeOf(this, EdgeNotFoundError.prototype);
  }
}
