import { ProjectError } from "./ProjectError";

export class DuplicateNodeTerminateConditionError extends ProjectError {
  constructor(nodeId: string) {
    super(`Node '${nodeId}' already has a terminate condition.`);
    Object.setPrototypeOf(this, DuplicateNodeTerminateConditionError.prototype);
  }
}
