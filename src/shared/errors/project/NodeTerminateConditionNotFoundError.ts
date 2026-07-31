import { ProjectError } from "./ProjectError";

export class NodeTerminateConditionNotFoundError extends ProjectError {
  constructor(nodeId: string) {
    super(`No terminate condition found for node '${nodeId}'.`);
    Object.setPrototypeOf(this, NodeTerminateConditionNotFoundError.prototype);
  }
}
