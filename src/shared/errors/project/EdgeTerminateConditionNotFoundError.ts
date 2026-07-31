import { ProjectError } from "./ProjectError";

export class EdgeTerminateConditionNotFoundError extends ProjectError {
  constructor(edgeId: string) {
    super(`No terminate condition found for edge '${edgeId}'.`);
    Object.setPrototypeOf(this, EdgeTerminateConditionNotFoundError.prototype);
  }
}
