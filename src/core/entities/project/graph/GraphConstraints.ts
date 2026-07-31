import { failure, Result, success } from "@/shared/types/result";
import { Configuration } from "../../configuration/Configuration";
import { ProjectEdge } from "../edge/ProjectEdge";
import { ProjectNode } from "../node/ProjectNode";
import {
  DuplicateEdgeError,
  HandleAlreadyConnectedError,
  InvalidHandleError,
  SelfConnectionError,
} from "@/shared/errors/graph";
import {
  isStarterComponent,
  isTerminatorComponent,
} from "../../configuration/component/ComponentGuards";
import {
  ComponentNotFoundError,
  UnsupportedComponentTypeError,
} from "@/shared/errors/component";

export class GraphConstraints {
  public static canConnect(
    configuration: Configuration,
    sourceNode: ProjectNode,
    sourceHandle: string,
    targetNode: ProjectNode,
    targetHandle: string,
    currentEdges: ProjectEdge[],
  ): Result<
    void,
    | SelfConnectionError
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | InvalidHandleError
    | HandleAlreadyConnectedError
    | DuplicateEdgeError
  > {
    //Check if self loop
    if (sourceNode.id === targetNode.id) {
      return failure(new SelfConnectionError(sourceNode.id));
    }
    //Post: Source node and Target are different node.

    //Check both source and target componentType
    const sourceComponent = configuration
      .getComponentRegistry()
      .get(sourceNode.componentId);
    if (!sourceComponent) {
      return failure(new ComponentNotFoundError(sourceNode.componentId));
    }
    if (isTerminatorComponent(sourceComponent)) {
      return failure(
        new UnsupportedComponentTypeError(
          sourceComponent.id,
          "Starter or Transform",
        ),
      );
    }

    const targetComponent = configuration
      .getComponentRegistry()
      .get(targetNode.componentId);
    if (!targetComponent) {
      return failure(new ComponentNotFoundError(targetNode.componentId));
    }
    if (isStarterComponent(targetComponent)) {
      return failure(
        new UnsupportedComponentTypeError(
          targetComponent.id,
          "Terminator or Transform",
        ),
      );
    }
    //Post: Source is Starter or Transform; Target is Terminator or Transform.

    //Check if both sourceHandle and targetHandle exist in their respective Components
    if (!sourceComponent.getSourceHandles().has(sourceHandle)) {
      return failure(new InvalidHandleError(sourceHandle, sourceNode.id));
    }
    if (!targetComponent.getTargetHandles().has(targetHandle)) {
      return failure(new InvalidHandleError(targetHandle, targetNode.id));
    }
    //Post: sourceHandle belongs to sourceComponent; targetHandle belongs to targetComponent.

    //Check if single use sourceHandle
    // Each source handle can only connect to one edge.
    if (
      currentEdges.some(
        (edge) =>
          edge.source === sourceNode.id && edge.sourceHandle === sourceHandle,
      )
    ) {
      return failure(
        new HandleAlreadyConnectedError(sourceHandle, sourceNode.id),
      );
    }
    //Post: sourceHandle is not currently connected to any edge.

    //Check if single use targetHandle
    // Each target handle can only receive from one edge.
    if (
      currentEdges.some(
        (edge) =>
          edge.target === targetNode.id && edge.targetHandle === targetHandle,
      )
    ) {
      return failure(
        new HandleAlreadyConnectedError(targetHandle, targetNode.id),
      );
    }
    //Post: targetHandle is not currently connected to any edge.

    //Check if duplicate edge
    // When single-use handle checks are removed (to allow multi-connection handles),
    // this becomes the primary guard against identical edges.
    if (
      currentEdges.some(
        (edge) =>
          edge.source === sourceNode.id &&
          edge.sourceHandle === sourceHandle &&
          edge.target === targetNode.id &&
          edge.targetHandle === targetHandle,
      )
    ) {
      return failure(
        new DuplicateEdgeError(
          sourceNode.id,
          sourceHandle,
          targetNode.id,
          targetHandle,
        ),
      );
    }
    //Post: No identical edge exists between sourceHandle and targetHandle.

    return success();
  }
}
