import { ProjectError } from "./ProjectError";

export class DuplicateEdgeTerminateConditionError extends ProjectError {
  constructor(edgeId: string) {
    super(`Edge '${edgeId}' already has a terminate condition.`);
    Object.setPrototypeOf(this, DuplicateEdgeTerminateConditionError.prototype);
  }
}
