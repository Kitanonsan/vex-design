import { GraphError } from "./GraphError";

export class DuplicateEdgeError extends GraphError {
  constructor(
    sourceNodeId: string,
    sourceHandle: string,
    targetNodeId: string,
    targetHandle: string,
  ) {
    super(
      `Edge from node '${sourceNodeId}' handle '${sourceHandle}' to node '${targetNodeId}' handle '${targetHandle}' already exists.`,
    );
    Object.setPrototypeOf(this, DuplicateEdgeError.prototype);
  }
}
