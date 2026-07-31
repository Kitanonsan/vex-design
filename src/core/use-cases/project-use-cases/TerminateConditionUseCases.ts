import { Project } from "@/core/entities/project/Project";
import {
  DuplicateEdgeTerminateConditionError,
  DuplicateNodeTerminateConditionError,
  EdgeTerminateConditionNotFoundError,
  NodeTerminateConditionNotFoundError,
} from "@/shared/errors/project";
import { EdgeNotFoundError } from "@/shared/errors/project-edge";
import { NodeNotFoundError } from "@/shared/errors/project-node/NodeNotFoundError";
import { Result } from "@/shared/types/result";

export class TerminateConditionUseCases {
  // --- Node Terminate Condition --- //

  addNodeTerminateCondition(
    project: Project,
    nodeId: string,
    handle: string,
  ): Result<void, NodeNotFoundError | DuplicateNodeTerminateConditionError> {
    return project.addNodeTerminateCondition(nodeId, handle);
  }

  deleteNodeTerminateCondition(
    project: Project,
    nodeId: string,
  ): Result<void, NodeTerminateConditionNotFoundError> {
    return project.deleteNodeTerminateCondition(nodeId);
  }

  updateNodeTerminateExpression(
    project: Project,
    nodeId: string,
    expression: string,
  ): Result<void, NodeTerminateConditionNotFoundError> {
    return project.updateNodeTerminateExpression(nodeId, expression);
  }

  updateNodeTerminateMaxIterations(
    project: Project,
    nodeId: string,
    maxIterations: number,
  ): Result<void, NodeTerminateConditionNotFoundError> {
    return project.updateNodeTerminateMaxIterations(nodeId, maxIterations);
  }

  updateNodeTerminateAction(
    project: Project,
    nodeId: string,
    onTerminate: "Stop" | "Continue",
  ): Result<void, NodeTerminateConditionNotFoundError> {
    return project.updateNodeTerminateAction(nodeId, onTerminate);
  }

  // --- Edge Terminate Condition --- //

  addEdgeTerminateCondition(
    project: Project,
    edgeId: string,
  ): Result<void, EdgeNotFoundError | DuplicateEdgeTerminateConditionError> {
    return project.addEdgeTerminateCondition(edgeId);
  }

  deleteEdgeTerminateCondition(
    project: Project,
    edgeId: string,
  ): Result<void, EdgeTerminateConditionNotFoundError> {
    return project.deleteEdgeTerminateCondition(edgeId);
  }

  updateEdgeTerminateExpression(
    project: Project,
    edgeId: string,
    expression: string,
  ): Result<void, EdgeTerminateConditionNotFoundError> {
    return project.updateEdgeTerminateExpression(edgeId, expression);
  }

  updateEdgeTerminateMaxIterations(
    project: Project,
    edgeId: string,
    maxIterations: number,
  ): Result<void, EdgeTerminateConditionNotFoundError> {
    return project.updateEdgeTerminateMaxIterations(edgeId, maxIterations);
  }

  updateEdgeTerminateAction(
    project: Project,
    edgeId: string,
    onTerminate: "Stop" | "Continue",
  ): Result<void, EdgeTerminateConditionNotFoundError> {
    return project.updateEdgeTerminateAction(edgeId, onTerminate);
  }

  updateEdgeTerminateStep(
    project: Project,
    edgeId: string,
    step: number,
  ): Result<void, EdgeTerminateConditionNotFoundError> {
    return project.updateEdgeTerminateStep(edgeId, step);
  }

  updateEdgeTerminateMode(
    project: Project,
    edgeId: string,
    terminateMode: "Convergence" | "FullPropagation",
  ): Result<void, EdgeTerminateConditionNotFoundError> {
    return project.updateEdgeTerminateMode(edgeId, terminateMode);
  }
}
