import { ProjectNodeError } from "./ProjectNodeError";

export class InvalidNodeModeError extends ProjectNodeError {
  constructor(nodeId: string, expectedMode: string, actualMode: string) {
    super(
      `Node '${nodeId}' is in '${actualMode}' mode, expected '${expectedMode}'.`,
    );
    Object.setPrototypeOf(this, InvalidNodeModeError.prototype);
  }
}
