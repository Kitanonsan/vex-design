import { ProjectEdgeError } from "./ProjectEdgeError";

export class DuplicateEdgeIdError extends ProjectEdgeError {
  constructor(edgeId: string) {
    super(`Edge '${edgeId}' already exists.`);
    Object.setPrototypeOf(this, DuplicateEdgeIdError.prototype);
  }
}
