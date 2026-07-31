import { Configuration } from "@/core/entities/configuration/Configuration";
import { Project } from "@/core/entities/project/Project";
import {
  ComponentNotFoundError,
  UnsupportedComponentTypeError,
} from "@/shared/errors/component";
import {
  SelfConnectionError,
  InvalidHandleError,
  HandleAlreadyConnectedError,
  DuplicateEdgeError,
} from "@/shared/errors/graph";
import { ConfigurationMismatchError } from "@/shared/errors/project";
import {
  DuplicateEdgeIdError,
  EdgeNotFoundError,
} from "@/shared/errors/project-edge";
import { DuplicateNodeIdError } from "@/shared/errors/project-node/DuplicateNodeIdError";
import { NodeNotFoundError } from "@/shared/errors/project-node/NodeNotFoundError";
import { Coordinate } from "@/shared/types/position";
import { Result } from "@/shared/types/result";
import { v4 as uuidv4 } from "uuid";

export class GraphUseCases {
  addNode(
    project: Project,
    configuration: Configuration,
    componentId: string,
    coordinate: Coordinate,
  ): Result<
    void,
    ConfigurationMismatchError | DuplicateNodeIdError | ComponentNotFoundError
  > {
    return project.addNode(configuration, componentId, uuidv4(), coordinate);
  }

  deleteNode(
    project: Project,
    nodeId: string,
  ): Result<void, NodeNotFoundError> {
    return project.deleteNode(nodeId);
  }

  move(
    project: Project,
    nodeId: string,
    coordinate: Coordinate,
  ): Result<void, NodeNotFoundError> {
    return project.move(nodeId, coordinate);
  }

  addEdge(
    project: Project,
    configuration: Configuration,
    source: string,
    sourceHandle: string,
    target: string,
    targetHandle: string,
  ): Result<
    void,
    | ConfigurationMismatchError
    | NodeNotFoundError
    | SelfConnectionError
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | InvalidHandleError
    | HandleAlreadyConnectedError
    | DuplicateEdgeError
    | DuplicateEdgeIdError
  > {
    return project.addEdge(
      configuration,
      uuidv4(),
      source,
      sourceHandle,
      target,
      targetHandle,
    );
  }

  deleteEdge(
    project: Project,
    edgeId: string,
  ): Result<void, EdgeNotFoundError> {
    return project.deleteEdge(edgeId);
  }
}
