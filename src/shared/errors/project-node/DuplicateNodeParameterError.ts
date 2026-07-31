import { ProjectNodeError } from "./ProjectNodeError";

export class DuplicateNodeParameterError extends ProjectNodeError {
  constructor(nodeId: string, parameterId: string) {
    super(`Parameter '${parameterId}' already exists in node '${nodeId}'.`);
    Object.setPrototypeOf(this, DuplicateNodeParameterError.prototype);
  }
}
