import { Project } from "@/core/entities/project/Project";
import { Configuration } from "@/core/entities/configuration/Configuration";
import { ConfigurationSignature } from "@/core/entities/configuration/signature/ConfigurationSignature";
import { ProjectDetail } from "@/shared/types/detail/ProjectDetail";
import {
  projectUseCases,
  graphUseCases,
  dataUseCases,
  terminateConditionUseCases,
} from "@/lib/container";
import { Coordinate } from "@/shared/types/position";
import { Prefix } from "@/shared/types/prefix/prefix";
import { failure, Result, success } from "@/shared/types/result";
import { create } from "zustand";

import { NoProjectLoadedError } from "@/shared/errors/project/NoProjectLoadedError";
import { ProjectNotFoundError } from "@/shared/errors/project/ProjectNotFoundError";
import {
  RepositoryDeleteError,
  RepositoryLoadError,
  RepositorySaveError,
} from "@/shared/errors/repository";

import {
  SelfConnectionError,
  InvalidHandleError,
  HandleAlreadyConnectedError,
  DuplicateEdgeError,
} from "@/shared/errors/graph";
import {
  ComponentNotFoundError,
  UnsupportedComponentTypeError,
} from "@/shared/errors/component";
import {
  DerivedUnitIndexOutOfBoundError,
  UnitNotFoundError,
  UnitUnsupportedPrefixError,
  IncompatibleUnitDimensionError,
} from "@/shared/errors/unit";
import {
  DuplicateNodeTerminateConditionError,
  NodeTerminateConditionNotFoundError,
  DuplicateEdgeTerminateConditionError,
  EdgeTerminateConditionNotFoundError,
  ConfigurationMismatchError,
} from "@/shared/errors/project";
import { DuplicateNodeIdError } from "@/shared/errors/project-node/DuplicateNodeIdError";
import { NodeNotFoundError } from "@/shared/errors/project-node/NodeNotFoundError";
import {
  DuplicateEdgeIdError,
  EdgeNotFoundError,
} from "@/shared/errors/project-edge";
import {
  InvalidNodeModeError,
  NodeParameterNotFoundError,
  NodePortNotFoundError,
  UnsupportedNodeTypeError,
} from "@/shared/errors/project-node";

interface ProjectStore {
  project: Project | null;
  projectState: number;

  // --- Helper --- //
  refresh: () => void;

  // --- Lifecycle --- //
  createProject: (
    name: string,
    configurationId: string,
  ) => Promise<Result<void, RepositorySaveError>>;
  saveProject: () => Promise<
    Result<void, RepositorySaveError | NoProjectLoadedError>
  >;
  loadProject: (
    projectId: string,
  ) => Promise<Result<void, ProjectNotFoundError | RepositoryLoadError>>;
  deleteProject: (
    projectId: string,
  ) => Promise<Result<void, RepositoryDeleteError>>;
  listProject: () => Promise<Result<ProjectDetail[], RepositoryLoadError>>;
  validateAndSave: (
    signature: ConfigurationSignature,
  ) => Promise<Result<void, RepositorySaveError | NoProjectLoadedError>>;
  resetProjectStore: () => void;

  // --- Graph --- //
  addNode: (
    configuration: Configuration,
    componentId: string,
    coordinate: Coordinate,
  ) => Result<
    void,
    | NoProjectLoadedError
    | ConfigurationMismatchError
    | DuplicateNodeIdError
    | ComponentNotFoundError
  >;
  deleteNode: (
    nodeId: string,
  ) => Result<void, NoProjectLoadedError | NodeNotFoundError>;
  move: (
    nodeId: string,
    coordinate: Coordinate,
  ) => Result<void, NoProjectLoadedError | NodeNotFoundError>;
  addEdge: (
    configuration: Configuration,
    source: string,
    sourceHandle: string,
    target: string,
    targetHandle: string,
  ) => Result<
    void,
    | NoProjectLoadedError
    | ConfigurationMismatchError
    | NodeNotFoundError
    | SelfConnectionError
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | InvalidHandleError
    | HandleAlreadyConnectedError
    | DuplicateEdgeError
    | DuplicateEdgeIdError
  >;
  deleteEdge: (
    edgeId: string,
  ) => Result<void, NoProjectLoadedError | EdgeNotFoundError>;

  // --- Data: Starter Shared --- //
  starterUpdateSharedValue: (
    nodeId: string,
    parameterId: string,
    value: number,
  ) => Result<
    void,
    | NoProjectLoadedError
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | InvalidNodeModeError
    | NodeParameterNotFoundError
  >;
  starterChangeSharedUnit: (
    configuration: Configuration,
    nodeId: string,
    parameterId: string,
    index: number,
    newUnitId: string,
  ) => Result<
    void,
    | NoProjectLoadedError
    | ConfigurationMismatchError
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | InvalidNodeModeError
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | IncompatibleUnitDimensionError
  >;
  starterChangePrefixSharedUnit: (
    configuration: Configuration,
    nodeId: string,
    parameterId: string,
    index: number,
    newPrefix: Prefix,
  ) => Result<
    void,
    | NoProjectLoadedError
    | ConfigurationMismatchError
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | InvalidNodeModeError
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | UnitUnsupportedPrefixError
  >;

  // --- Data: Starter Independent --- //
  starterUpdateIndependentValue: (
    nodeId: string,
    portId: string,
    parameterId: string,
    value: number,
  ) => Result<
    void,
    | NoProjectLoadedError
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | InvalidNodeModeError
    | NodeParameterNotFoundError
    | NodePortNotFoundError
  >;
  starterChangeIndependentUnit: (
    configuration: Configuration,
    nodeId: string,
    portId: string,
    parameterId: string,
    index: number,
    newUnitId: string,
  ) => Result<
    void,
    | NoProjectLoadedError
    | ConfigurationMismatchError
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | InvalidNodeModeError
    | NodePortNotFoundError
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | IncompatibleUnitDimensionError
  >;
  starterChangePrefixIndependentUnit: (
    configuration: Configuration,
    nodeId: string,
    portId: string,
    parameterId: string,
    index: number,
    newPrefix: Prefix,
  ) => Result<
    void,
    | NoProjectLoadedError
    | ConfigurationMismatchError
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | InvalidNodeModeError
    | NodePortNotFoundError
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | UnitUnsupportedPrefixError
  >;

  // --- Data: Transform Local --- //
  transformUpdateLocalValue: (
    nodeId: string,
    parameterId: string,
    value: number,
  ) => Result<
    void,
    | NoProjectLoadedError
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | NodeParameterNotFoundError
  >;
  transformChangeLocalUnit: (
    configuration: Configuration,
    nodeId: string,
    parameterId: string,
    index: number,
    newUnitId: string,
  ) => Result<
    void,
    | NoProjectLoadedError
    | ConfigurationMismatchError
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | IncompatibleUnitDimensionError
  >;
  transformChangePrefixLocalUnit: (
    configuration: Configuration,
    nodeId: string,
    parameterId: string,
    index: number,
    newPrefix: Prefix,
  ) => Result<
    void,
    | NoProjectLoadedError
    | ConfigurationMismatchError
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | UnitUnsupportedPrefixError
  >;

  // --- Data: Edge --- //
  updateEdgeValue: (
    edgeId: string,
    value: number,
  ) => Result<void, NoProjectLoadedError | EdgeNotFoundError>;
  changeEdgeUnit: (
    configuration: Configuration,
    edgeId: string,
    index: number,
    newUnitId: string,
  ) => Result<
    void,
    | NoProjectLoadedError
    | ConfigurationMismatchError
    | EdgeNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | IncompatibleUnitDimensionError
  >;
  changeEdgePrefix: (
    configuration: Configuration,
    edgeId: string,
    index: number,
    newPrefix: Prefix,
  ) => Result<
    void,
    | NoProjectLoadedError
    | ConfigurationMismatchError
    | EdgeNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | UnitUnsupportedPrefixError
  >;

  // --- Terminate: Node --- //
  addNodeTerminateCondition: (
    nodeId: string,
    handle: string,
  ) => Result<
    void,
    | NoProjectLoadedError
    | NodeNotFoundError
    | DuplicateNodeTerminateConditionError
  >;
  deleteNodeTerminateCondition: (
    nodeId: string,
  ) => Result<void, NoProjectLoadedError | NodeTerminateConditionNotFoundError>;
  updateNodeTerminateExpression: (
    nodeId: string,
    expression: string,
  ) => Result<void, NoProjectLoadedError | NodeTerminateConditionNotFoundError>;
  updateNodeTerminateMaxIterations: (
    nodeId: string,
    maxIterations: number,
  ) => Result<void, NoProjectLoadedError | NodeTerminateConditionNotFoundError>;
  updateNodeTerminateAction: (
    nodeId: string,
    onTerminate: "Stop" | "Continue",
  ) => Result<void, NoProjectLoadedError | NodeTerminateConditionNotFoundError>;

  // --- Terminate: Edge --- //
  addEdgeTerminateCondition: (
    edgeId: string,
  ) => Result<
    void,
    | NoProjectLoadedError
    | EdgeNotFoundError
    | DuplicateEdgeTerminateConditionError
  >;
  deleteEdgeTerminateCondition: (
    edgeId: string,
  ) => Result<void, NoProjectLoadedError | EdgeTerminateConditionNotFoundError>;
  updateEdgeTerminateExpression: (
    edgeId: string,
    expression: string,
  ) => Result<void, NoProjectLoadedError | EdgeTerminateConditionNotFoundError>;
  updateEdgeTerminateMaxIterations: (
    edgeId: string,
    maxIterations: number,
  ) => Result<void, NoProjectLoadedError | EdgeTerminateConditionNotFoundError>;
  updateEdgeTerminateAction: (
    edgeId: string,
    onTerminate: "Stop" | "Continue",
  ) => Result<void, NoProjectLoadedError | EdgeTerminateConditionNotFoundError>;
  updateEdgeTerminateStep: (
    edgeId: string,
    step: number,
  ) => Result<void, NoProjectLoadedError | EdgeTerminateConditionNotFoundError>;
  updateEdgeTerminateMode: (
    edgeId: string,
    terminateMode: "Convergence" | "FullPropagation",
  ) => Result<void, NoProjectLoadedError | EdgeTerminateConditionNotFoundError>;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  project: null,
  projectState: 0,

  // --- Helper --- //
  refresh: () => {
    set((state) => ({ projectState: state.projectState + 1 }));
  },

  // --- Lifecycle --- //
  createProject: async (name, configurationId) => {
    const result = await projectUseCases.create(name, configurationId);
    if (result.success) get().refresh();
    return result;
  },

  saveProject: async () => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = await projectUseCases.save(project);
    if (result.success) {
      get().refresh();
    }
    return result;
  },

  loadProject: async (projectId) => {
    const result = await projectUseCases.load(projectId);
    if (!result.success) return result;
    set({ project: result.value });
    return success();
  },

  deleteProject: async (projectId) => {
    const result = await projectUseCases.deleteById(projectId);
    if (result.success) get().refresh();
    return result;
  },

  listProject: async () => {
    return projectUseCases.list();
  },

  validateAndSave: async (signature) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = await projectUseCases.validateAndSave(project, signature);
    if (result.success) {
      get().refresh();
    }
    return result;
  },

  resetProjectStore: () => {
    set({
      project: null,
      projectState: 0,
    });
  },

  // --- Graph --- //
  addNode: (configuration, componentId, coordinate) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = graphUseCases.addNode(
      project,
      configuration,
      componentId,
      coordinate,
    );
    if (result.success) get().refresh();
    return result;
  },

  deleteNode: (nodeId) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = graphUseCases.deleteNode(project, nodeId);
    if (result.success) get().refresh();
    return result;
  },

  move: (nodeId, coordinate) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = graphUseCases.move(project, nodeId, coordinate);
    if (result.success) get().refresh();
    return result;
  },

  addEdge: (configuration, source, sourceHandle, target, targetHandle) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = graphUseCases.addEdge(
      project,
      configuration,

      source,
      sourceHandle,
      target,
      targetHandle,
    );
    if (result.success) get().refresh();
    return result;
  },

  deleteEdge: (edgeId) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = graphUseCases.deleteEdge(project, edgeId);
    if (result.success) get().refresh();
    return result;
  },

  // --- Data: Starter Shared --- //
  starterUpdateSharedValue: (nodeId, parameterId, value) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = dataUseCases.starterUpdateSharedValue(
      project,
      nodeId,
      parameterId,
      value,
    );
    if (result.success) get().refresh();
    return result;
  },

  starterChangeSharedUnit: (
    configuration,
    nodeId,
    parameterId,
    index,
    newUnitId,
  ) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = dataUseCases.starterChangeSharedUnit(
      project,
      configuration,
      nodeId,
      parameterId,
      index,
      newUnitId,
    );
    if (result.success) get().refresh();
    return result;
  },

  starterChangePrefixSharedUnit: (
    configuration,
    nodeId,
    parameterId,
    index,
    newPrefix,
  ) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = dataUseCases.starterChangePrefixSharedUnit(
      project,
      configuration,
      nodeId,
      parameterId,
      index,
      newPrefix,
    );
    if (result.success) get().refresh();
    return result;
  },

  // --- Data: Starter Independent --- //
  starterUpdateIndependentValue: (nodeId, portId, parameterId, value) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = dataUseCases.starterUpdateIndependentValue(
      project,
      nodeId,
      portId,
      parameterId,
      value,
    );
    if (result.success) get().refresh();
    return result;
  },

  starterChangeIndependentUnit: (
    configuration,
    nodeId,
    portId,
    parameterId,
    index,
    newUnitId,
  ) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = dataUseCases.starterChangeIndependentUnit(
      project,
      configuration,
      nodeId,
      portId,
      parameterId,
      index,
      newUnitId,
    );
    if (result.success) get().refresh();
    return result;
  },

  starterChangePrefixIndependentUnit: (
    configuration,
    nodeId,
    portId,
    parameterId,
    index,
    newPrefix,
  ) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = dataUseCases.starterChangePrefixIndependentUnit(
      project,
      configuration,
      nodeId,
      portId,
      parameterId,
      index,
      newPrefix,
    );
    if (result.success) get().refresh();
    return result;
  },

  // --- Data: Transform Local --- //
  transformUpdateLocalValue: (nodeId, parameterId, value) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = dataUseCases.transformUpdateLocalValue(
      project,
      nodeId,
      parameterId,
      value,
    );
    if (result.success) get().refresh();
    return result;
  },

  transformChangeLocalUnit: (
    configuration,
    nodeId,
    parameterId,
    index,
    newUnitId,
  ) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = dataUseCases.transformChangeLocalUnit(
      project,
      configuration,
      nodeId,
      parameterId,
      index,
      newUnitId,
    );
    if (result.success) get().refresh();
    return result;
  },

  transformChangePrefixLocalUnit: (
    configuration,
    nodeId,
    parameterId,
    index,
    newPrefix,
  ) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = dataUseCases.transformChangePrefixLocalUnit(
      project,
      configuration,
      nodeId,
      parameterId,
      index,
      newPrefix,
    );
    if (result.success) get().refresh();
    return result;
  },

  // --- Data: Edge --- //
  updateEdgeValue: (edgeId, value) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = dataUseCases.updateEdgeValue(project, edgeId, value);
    if (result.success) get().refresh();
    return result;
  },

  changeEdgeUnit: (configuration, edgeId, index, newUnitId) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = dataUseCases.changeEdgeUnit(
      project,
      configuration,
      edgeId,
      index,
      newUnitId,
    );
    if (result.success) get().refresh();
    return result;
  },

  changeEdgePrefix: (configuration, edgeId, index, newPrefix) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = dataUseCases.changeEdgePrefix(
      project,
      configuration,
      edgeId,
      index,
      newPrefix,
    );
    if (result.success) get().refresh();
    return result;
  },

  // --- Terminate: Node --- //
  addNodeTerminateCondition: (nodeId, handle) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = terminateConditionUseCases.addNodeTerminateCondition(
      project,
      nodeId,
      handle,
    );
    if (result.success) get().refresh();
    return result;
  },

  deleteNodeTerminateCondition: (nodeId) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = terminateConditionUseCases.deleteNodeTerminateCondition(
      project,
      nodeId,
    );
    if (result.success) get().refresh();
    return result;
  },

  updateNodeTerminateExpression: (nodeId, expression) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = terminateConditionUseCases.updateNodeTerminateExpression(
      project,
      nodeId,
      expression,
    );
    if (result.success) get().refresh();
    return result;
  },

  updateNodeTerminateMaxIterations: (nodeId, maxIterations) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = terminateConditionUseCases.updateNodeTerminateMaxIterations(
      project,
      nodeId,
      maxIterations,
    );
    if (result.success) get().refresh();
    return result;
  },

  updateNodeTerminateAction: (nodeId, onTerminate) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = terminateConditionUseCases.updateNodeTerminateAction(
      project,
      nodeId,
      onTerminate,
    );
    if (result.success) get().refresh();
    return result;
  },

  // --- Terminate: Edge --- //
  addEdgeTerminateCondition: (edgeId) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = terminateConditionUseCases.addEdgeTerminateCondition(
      project,
      edgeId,
    );
    if (result.success) get().refresh();
    return result;
  },

  deleteEdgeTerminateCondition: (edgeId) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = terminateConditionUseCases.deleteEdgeTerminateCondition(
      project,
      edgeId,
    );
    if (result.success) get().refresh();
    return result;
  },

  updateEdgeTerminateExpression: (edgeId, expression) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = terminateConditionUseCases.updateEdgeTerminateExpression(
      project,
      edgeId,
      expression,
    );
    if (result.success) get().refresh();
    return result;
  },

  updateEdgeTerminateMaxIterations: (edgeId, maxIterations) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = terminateConditionUseCases.updateEdgeTerminateMaxIterations(
      project,
      edgeId,
      maxIterations,
    );
    if (result.success) get().refresh();
    return result;
  },

  updateEdgeTerminateAction: (edgeId, onTerminate) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = terminateConditionUseCases.updateEdgeTerminateAction(
      project,
      edgeId,
      onTerminate,
    );
    if (result.success) get().refresh();
    return result;
  },

  updateEdgeTerminateStep: (edgeId, step) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = terminateConditionUseCases.updateEdgeTerminateStep(
      project,
      edgeId,
      step,
    );
    if (result.success) get().refresh();
    return result;
  },

  updateEdgeTerminateMode: (edgeId, terminateMode) => {
    const project = get().project;
    if (!project) return failure(new NoProjectLoadedError());
    const result = terminateConditionUseCases.updateEdgeTerminateMode(
      project,
      edgeId,
      terminateMode,
    );
    if (result.success) get().refresh();
    return result;
  },
}));
