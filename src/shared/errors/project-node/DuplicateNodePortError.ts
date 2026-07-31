import { ProjectNodeError } from "./ProjectNodeError";

export class DuplicateNodePortError extends ProjectNodeError {
  constructor(nodeId: string, portId: string) {
    super(`Port '${portId}' already exists in node '${nodeId}'.`);
    Object.setPrototypeOf(this, DuplicateNodePortError.prototype);
  }
}
