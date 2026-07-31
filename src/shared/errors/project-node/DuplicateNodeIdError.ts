import { ProjectNodeError } from "./ProjectNodeError";

export class DuplicateNodeIdError extends ProjectNodeError {
  constructor(nodeId: string) {
    super(`Node '${nodeId}' already exists.`);
    Object.setPrototypeOf(this, DuplicateNodeIdError.prototype);
  }
}
