import { Coordinate } from "@/shared/types/position";
import { Configuration } from "../configuration/Configuration";
import { ProjectEdge } from "./edge/ProjectEdge";
import { ProjectNode } from "./node/ProjectNode";
import { failure, Result, success } from "@/shared/types/result";
import {
  ConfigurationMismatchError,
  DuplicateEdgeTerminateConditionError,
  DuplicateNodeTerminateConditionError,
  EdgeTerminateConditionNotFoundError,
  NodeTerminateConditionNotFoundError,
} from "@/shared/errors/project";
import {
  ComponentNotFoundError,
  UnsupportedComponentTypeError,
} from "@/shared/errors/component";
import { StarterProjectNode } from "./node/StarterProjectNode";
import {
  isStarterComponent,
  isTerminatorComponent,
  isTransformComponent,
} from "../configuration/component/ComponentGuards";
import { TransformProjectNode } from "./node/TransformProjectNode";
import { TerminatorProjectNode } from "./node/TerminatorProjectNode";
import { DuplicateNodeIdError } from "@/shared/errors/project-node/DuplicateNodeIdError";
import { NodeNotFoundError } from "@/shared/errors/project-node/NodeNotFoundError";
import {
  DuplicateEdgeIdError,
  EdgeNotFoundError,
} from "@/shared/errors/project-edge";
import { GraphConstraints } from "./graph/GraphConstraints";
import {
  SelfConnectionError,
  InvalidHandleError,
  HandleAlreadyConnectedError,
  DuplicateEdgeError,
} from "@/shared/errors/graph";
import {
  DerivedUnitIndexOutOfBoundError,
  UnitNotFoundError,
  IncompatibleUnitDimensionError,
  UnitUnsupportedPrefixError,
} from "@/shared/errors/unit";
import { Prefix } from "@/shared/types/prefix/prefix";
import {
  isStarterProjectNode,
  isTerminatorProjectNode,
  isTransformProjectNode,
} from "./node/NodeGuards";
import {
  InvalidNodeModeError,
  NodeParameterNotFoundError,
  NodePortNotFoundError,
  UnsupportedNodeTypeError,
} from "@/shared/errors/project-node";
import {
  ConfigurationSignature,
  StarterComponentSignature,
  TransformComponentSignature,
} from "../configuration/signature/ConfigurationSignature";
import {
  DEFAULT_ITERATIONS,
  DEFAULT_STEP,
  EdgeTerminateCondition,
  NodeTerminateCondition,
} from "./terminate-condition/TerminateCondition";
import { ProjectMemento } from "../memento/project-memento/ProjectMemento";
import { restoreProjectNode } from "./node/RestoreProjectNode";

/**
 * Workspace for users, using the configuration as a scope of a simulation system.
 * Allows users to create graph of the system, and execute to yield results.
 */
export class Project {
  private createdDate: Date;
  private description: string = "";
  private lastModifiedDate: Date;

  private nodes: Map<string, ProjectNode> = new Map();
  private edges: Map<string, ProjectEdge> = new Map();

  private isDirty: boolean = false;

  // Terminate condition of graph cyclic which can bind to nodes, or edges in graph
  private nodeTerminateConditions: Map<string, NodeTerminateCondition> =
    new Map();
  private edgeTerminateConditions: Map<string, EdgeTerminateCondition> =
    new Map();

  constructor(
    public readonly id: string,
    private name: string,
    public readonly configurationId: string,
    public readonly owner: string,
  ) {
    this.createdDate = new Date();
    this.lastModifiedDate = new Date();
  }

  /**
   * Validate the project graph with configuration.
   * @param {ConfigurationSignature} signature - Signature of configuration.
   */
  public validate(signature: ConfigurationSignature): boolean {
    let hasChanges = false;
    // Delete all nodes whose Component no longer exists in Configuration
    const deleteNodeIds = this.getNodes()
      .filter((node) => !signature.components.has(node.componentId))
      .map((node) => node.id);
    hasChanges ||= deleteNodeIds.length > 0;
    for (const nodeId of deleteNodeIds) {
      this.nodes.delete(nodeId);
    }
    // Post: all nodes reference a Component that exists in Configuration

    // Delete all edges whose source or target node no longer exists
    const currentNodes = new Set<string>(
      this.getNodes().map((node) => node.id),
    );
    const deleteEdgeIds = this.getEdges()
      .filter(
        (edge) =>
          !(currentNodes.has(edge.source) && currentNodes.has(edge.target)),
      )
      .map((edge) => edge.id);
    hasChanges ||= deleteEdgeIds.length > 0;
    for (const edgeId of deleteEdgeIds) {
      this.edges.delete(edgeId);
    }
    // Post: all edges connect nodes that exist in this project

    // Delete edges whose source or target handle no longer exists in Configuration
    const invalidHandleEdgeIds = this.getEdges()
      .filter((edge) => {
        const sourceComponentId = this.getNode(edge.source)!.componentId;
        const targetComponentId = this.getNode(edge.target)!.componentId;
        const hasSource = signature.components
          .get(sourceComponentId)!
          .sourceHandles.has(edge.sourceHandle);
        const hasTarget = signature.components
          .get(targetComponentId)!
          .targetHandles.has(edge.targetHandle);
        return !(hasSource && hasTarget);
      })
      .map((edge) => edge.id);
    hasChanges ||= invalidHandleEdgeIds.length > 0;
    for (const edgeId of invalidHandleEdgeIds) {
      this.edges.delete(edgeId);
    }
    // Post: all edges reference handles that exist in Configuration
    // Post: Graph structure is valid
    //  - All nodes reference a Component that exists in Configuration
    //  - All edges connect nodes that exist in this project
    //  - All edge handles reference ports that exist in Configuration

    // Synchronize all nodes data with Configuration
    // Updates mode, parameters, units to match current Configuration
    for (const node of this.getNodes()) {
      if (isStarterProjectNode(node)) {
        const component = signature.components.get(
          node.componentId,
        )! as StarterComponentSignature;
        hasChanges ||= node.synchronize({
          mode: component.mode,
          parameters: signature.parameters,
          portIds: component.portIds,
          unitRegistry: signature.unitRegistry,
        });
      } else if (isTransformProjectNode(node)) {
        const component = signature.components.get(
          node.componentId,
        )! as TransformComponentSignature;
        hasChanges ||= node.synchronize({
          localParameters: component.localParameters,
          unitRegistry: signature.unitRegistry,
        });
      } else if (isTerminatorProjectNode(node)) {
        hasChanges ||= node.synchronize();
      }
    }
    // Post: all node data is compatible with current Configuration

    // Synchronize all edges data with Configuration
    // Resets unit if no longer exists or dimension incompatible
    for (const edge of this.getEdges()) {
      hasChanges ||= edge.synchronize({
        defaultValue: signature.edgeDefaultValue,
        unit: signature.edgeUnit,
        unitRegistry: signature.unitRegistry,
      });
    }
    // Post: all edge units are compatible with current Configuration

    // Delete node terminate conditions whose node no longer exists
    const deletedNodeConditionIds = [
      ...this.nodeTerminateConditions.keys(),
    ].filter((nodeId) => !this.nodes.has(nodeId));
    hasChanges ||= deletedNodeConditionIds.length > 0;
    for (const nodeId of deletedNodeConditionIds) {
      this.nodeTerminateConditions.delete(nodeId);
    }
    // Post: all node terminate conditions reference an existing node

    // Delete node terminate conditions whose handle no longer exists in Configuration
    const invalidHandleConditionIds = [...this.nodeTerminateConditions.values()]
      .filter((condition) => {
        const node = this.nodes.get(condition.nodeId)!;
        const component = signature.components.get(node.componentId)!;
        const hasHandle =
          component.sourceHandles.has(condition.handleId) ||
          component.targetHandles.has(condition.handleId);
        return !hasHandle;
      })
      .map((condition) => condition.nodeId);
    hasChanges ||= invalidHandleConditionIds.length > 0;
    for (const nodeId of invalidHandleConditionIds) {
      this.nodeTerminateConditions.delete(nodeId);
    }
    // Post: all node terminate conditions reference an existing handle

    // Delete edge terminate conditions whose edge no longer exists
    const deletedEdgeConditionIds = [
      ...this.edgeTerminateConditions.keys(),
    ].filter((edgeId) => !this.edges.has(edgeId));
    hasChanges ||= deletedEdgeConditionIds.length > 0;
    for (const edgeId of deletedEdgeConditionIds) {
      this.edgeTerminateConditions.delete(edgeId);
    }

    // Post: all edge terminate conditions reference an existing edge

    if (hasChanges) this.touch();
    return hasChanges;
  }

  // Post: Project is fully consistent with Configuration
  // Structure:
  //  - All nodes reference a Component that exists in Configuration
  //  - All edges connect nodes that exist in this project
  //  - All edge handles reference ports that exist in Configuration
  // Data:
  //  - All node data (mode, parameters, units) matches Configuration
  //  - All edge units are dimensionally compatible with Configuration

  // --- //

  // --- Graph Operations --- //

  public addNode(
    configuration: Configuration,
    componentId: string,
    nodeId: string,
    coordinate: Coordinate,
  ): Result<
    void,
    ConfigurationMismatchError | ComponentNotFoundError | DuplicateNodeIdError
  > {
    if (configuration.id !== this.configurationId) {
      return failure(
        new ConfigurationMismatchError(
          this.id,
          this.configurationId,
          configuration.id,
        ),
      );
    }

    if (this.nodes.has(nodeId)) {
      return failure(new DuplicateNodeIdError(nodeId));
    }

    const component = configuration.getComponentRegistry().get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }

    if (isStarterComponent(component)) {
      if (component.getMode() === "Shared") {
        const node = StarterProjectNode.create(
          nodeId,
          componentId,
          coordinate,
          configuration.getParameterRegistry().getParameterUnits(),
          { mode: "Shared" },
        );
        this.nodes.set(nodeId, node);
      } else {
        const node = StarterProjectNode.create(
          nodeId,
          componentId,
          coordinate,
          configuration.getParameterRegistry().getParameterUnits(),
          {
            mode: "Independent",
            portIds: component.getPortIds(),
          },
        );
        this.nodes.set(nodeId, node);
      }
    } else if (isTransformComponent(component)) {
      const node = TransformProjectNode.create(
        nodeId,
        componentId,
        coordinate,
        component.getLocalParameterUnits(),
      );
      this.nodes.set(nodeId, node);
    } else if (isTerminatorComponent(component)) {
      const node = TerminatorProjectNode.create(
        nodeId,
        componentId,
        coordinate,
      );
      this.nodes.set(nodeId, node);
    }
    this.touch();
    return success();
  }

  public deleteNode(nodeId: string): Result<void, NodeNotFoundError> {
    if (!this.nodes.has(nodeId)) return failure(new NodeNotFoundError(nodeId));
    this.nodes.delete(nodeId);
    this.touch();
    return success();
  }

  public addEdge(
    configuration: Configuration,
    edgeId: string,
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
    if (configuration.id !== this.configurationId) {
      return failure(
        new ConfigurationMismatchError(
          this.id,
          this.configurationId,
          configuration.id,
        ),
      );
    }
    const sourceNode = this.nodes.get(source);
    if (!sourceNode) {
      return failure(new NodeNotFoundError(source));
    }
    const targetNode = this.nodes.get(target);
    if (!targetNode) {
      return failure(new NodeNotFoundError(target));
    }
    const connectResult = GraphConstraints.canConnect(
      configuration,
      sourceNode,
      sourceHandle,
      targetNode,
      targetHandle,
      this.getEdges(),
    );
    if (!connectResult.success) {
      return connectResult;
    }

    if (this.edges.has(edgeId)) {
      return failure(new DuplicateEdgeIdError(edgeId));
    }
    const edge = ProjectEdge.create(
      edgeId,
      source,
      sourceHandle,
      target,
      targetHandle,
      {
        value: configuration.getEdgeDefaultValue(),
        unit: configuration.getEdgeUnit(),
      },
    );
    this.edges.set(edge.id, edge);
    this.touch();
    return success();
  }

  public deleteEdge(edgeId: string): Result<void, EdgeNotFoundError> {
    if (!this.edges.has(edgeId)) {
      return failure(new EdgeNotFoundError(edgeId));
    }
    this.edges.delete(edgeId);
    this.touch();
    return success();
  }

  public move(
    nodeId: string,
    coordinate: Coordinate,
  ): Result<void, NodeNotFoundError> {
    const node = this.nodes.get(nodeId);
    if (!node) {
      return failure(new NodeNotFoundError(nodeId));
    }
    node.move(coordinate);
    this.touch();
    return success();
  }

  // --- //

  // --- Data Operations --- //
  // Assumption: Project has been validated against current Configuration.
  // These operations do not re-check against Configuration.
  // Node-level validation (mode, parameter existence) still applies
  // as a safety net, returning Result errors when violated.

  // --- Edge Data --- //
  public updateEdgeValue(
    edgeId: string,
    value: number,
  ): Result<void, EdgeNotFoundError> {
    const edge = this.edges.get(edgeId);
    if (!edge) {
      return failure(new EdgeNotFoundError(edgeId));
    }
    edge.updateValue(value);
    this.touch();
    return success();
  }

  public changeEdgeUnit(
    configuration: Configuration,
    edgeId: string,
    index: number,
    newUnitId: string,
  ): Result<
    void,
    | ConfigurationMismatchError
    | EdgeNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | IncompatibleUnitDimensionError
  > {
    if (configuration.id !== this.configurationId) {
      return failure(
        new ConfigurationMismatchError(
          this.id,
          this.configurationId,
          configuration.id,
        ),
      );
    }
    const edge = this.edges.get(edgeId);
    if (!edge) {
      return failure(new EdgeNotFoundError(edgeId));
    }
    const result = edge.changeUnit(
      index,
      newUnitId,
      configuration.getUnitRegistry(),
    );
    if (result.success) this.touch();
    return result;
  }

  public changeEdgePrefix(
    configuration: Configuration,
    edgeId: string,
    index: number,
    newPrefix: Prefix,
  ): Result<
    void,
    | ConfigurationMismatchError
    | EdgeNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | UnitUnsupportedPrefixError
  > {
    if (configuration.id !== this.configurationId) {
      return failure(
        new ConfigurationMismatchError(
          this.id,
          this.configurationId,
          configuration.id,
        ),
      );
    }
    const edge = this.edges.get(edgeId);
    if (!edge) {
      return failure(new EdgeNotFoundError(edgeId));
    }
    const result = edge.changePrefix(
      index,
      newPrefix,
      configuration.getUnitRegistry(),
    );
    if (result.success) this.touch();
    return result;
  }

  //

  // --- Starter Node Data --- //

  // --- Shared Mode --- //
  public starterUpdateSharedValue(
    nodeId: string,
    parameterId: string,
    value: number,
  ): Result<
    void,
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | InvalidNodeModeError
    | NodeParameterNotFoundError
  > {
    const node = this.nodes.get(nodeId);
    if (!node) {
      return failure(new NodeNotFoundError(nodeId));
    }
    if (!isStarterProjectNode(node)) {
      return failure(
        new UnsupportedNodeTypeError(node.id, "StarterProjectNode"),
      );
    }
    const result = node.updateSharedValue(parameterId, value);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public starterChangeSharedUnit(
    configuration: Configuration,
    nodeId: string,
    parameterId: string,
    index: number,
    newUnitId: string,
  ): Result<
    void,
    | ConfigurationMismatchError
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | InvalidNodeModeError
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | IncompatibleUnitDimensionError
  > {
    if (configuration.id !== this.configurationId) {
      return failure(
        new ConfigurationMismatchError(
          this.id,
          this.configurationId,
          configuration.id,
        ),
      );
    }
    const node = this.nodes.get(nodeId);
    if (!node) {
      return failure(new NodeNotFoundError(nodeId));
    }
    if (!isStarterProjectNode(node)) {
      return failure(
        new UnsupportedNodeTypeError(node.id, "StarterProjectNode"),
      );
    }
    const result = node.changeSharedUnit(
      parameterId,
      index,
      newUnitId,
      configuration.getUnitRegistry(),
    );
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public starterChangePrefixSharedUnit(
    configuration: Configuration,
    nodeId: string,
    parameterId: string,
    index: number,
    newPrefix: Prefix,
  ): Result<
    void,
    | ConfigurationMismatchError
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | InvalidNodeModeError
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | UnitUnsupportedPrefixError
  > {
    if (configuration.id !== this.configurationId) {
      return failure(
        new ConfigurationMismatchError(
          this.id,
          this.configurationId,
          configuration.id,
        ),
      );
    }
    const node = this.nodes.get(nodeId);
    if (!node) {
      return failure(new NodeNotFoundError(nodeId));
    }
    if (!isStarterProjectNode(node)) {
      return failure(
        new UnsupportedNodeTypeError(node.id, "StarterProjectNode"),
      );
    }
    const result = node.changePrefixSharedUnit(
      parameterId,
      index,
      newPrefix,
      configuration.getUnitRegistry(),
    );
    if (result.success) {
      this.touch();
    }
    return result;
  }
  // --- Independent Mode --- //

  public starterUpdateIndependentValue(
    nodeId: string,
    portId: string,
    parameterId: string,
    value: number,
  ): Result<
    void,
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | InvalidNodeModeError
    | NodeParameterNotFoundError
    | NodePortNotFoundError
  > {
    const node = this.nodes.get(nodeId);
    if (!node) {
      return failure(new NodeNotFoundError(nodeId));
    }
    if (!isStarterProjectNode(node)) {
      return failure(
        new UnsupportedNodeTypeError(node.id, "StarterProjectNode"),
      );
    }
    const result = node.updateIndependentValue(portId, parameterId, value);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public starterChangeIndependentUnit(
    configuration: Configuration,
    nodeId: string,
    portId: string,
    parameterId: string,
    index: number,
    newUnitId: string,
  ): Result<
    void,
    | ConfigurationMismatchError
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | InvalidNodeModeError
    | NodePortNotFoundError
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | IncompatibleUnitDimensionError
  > {
    if (configuration.id !== this.configurationId) {
      return failure(
        new ConfigurationMismatchError(
          this.id,
          this.configurationId,
          configuration.id,
        ),
      );
    }
    const node = this.nodes.get(nodeId);
    if (!node) {
      return failure(new NodeNotFoundError(nodeId));
    }
    if (!isStarterProjectNode(node)) {
      return failure(
        new UnsupportedNodeTypeError(node.id, "StarterProjectNode"),
      );
    }
    const result = node.changeIndependentUnit(
      portId,
      parameterId,
      index,
      newUnitId,
      configuration.getUnitRegistry(),
    );
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public starterChangePrefixIndependentUnit(
    configuration: Configuration,
    nodeId: string,
    portId: string,
    parameterId: string,
    index: number,
    newPrefix: Prefix,
  ): Result<
    void,
    | ConfigurationMismatchError
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | InvalidNodeModeError
    | NodePortNotFoundError
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | UnitUnsupportedPrefixError
  > {
    if (configuration.id !== this.configurationId) {
      return failure(
        new ConfigurationMismatchError(
          this.id,
          this.configurationId,
          configuration.id,
        ),
      );
    }
    const node = this.nodes.get(nodeId);
    if (!node) {
      return failure(new NodeNotFoundError(nodeId));
    }
    if (!isStarterProjectNode(node)) {
      return failure(
        new UnsupportedNodeTypeError(node.id, "StarterProjectNode"),
      );
    }
    const result = node.changePrefixIndependentUnit(
      portId,
      parameterId,
      index,
      newPrefix,
      configuration.getUnitRegistry(),
    );
    if (result.success) {
      this.touch();
    }
    return result;
  }

  //

  // --- Transform Node Data --- ///

  public transformUpdateLocalValue(
    nodeId: string,
    parameterId: string,
    value: number,
  ): Result<
    void,
    NodeNotFoundError | UnsupportedNodeTypeError | NodeParameterNotFoundError
  > {
    const node = this.nodes.get(nodeId);
    if (!node) {
      return failure(new NodeNotFoundError(nodeId));
    }
    if (!isTransformProjectNode(node)) {
      return failure(
        new UnsupportedNodeTypeError(node.id, "TransformProjectNode"),
      );
    }
    const result = node.updateLocalValue(parameterId, value);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public transformChangeLocalUnit(
    configuration: Configuration,
    nodeId: string,
    parameterId: string,
    index: number,
    newUnitId: string,
  ): Result<
    void,
    | ConfigurationMismatchError
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | IncompatibleUnitDimensionError
  > {
    if (configuration.id !== this.configurationId) {
      return failure(
        new ConfigurationMismatchError(
          this.id,
          this.configurationId,
          configuration.id,
        ),
      );
    }
    const node = this.nodes.get(nodeId);
    if (!node) {
      return failure(new NodeNotFoundError(nodeId));
    }
    if (!isTransformProjectNode(node)) {
      return failure(
        new UnsupportedNodeTypeError(node.id, "TransformProjectNode"),
      );
    }
    const result = node.changeLocalUnit(
      parameterId,
      index,
      newUnitId,
      configuration.getUnitRegistry(),
    );
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public transformChangePrefixLocalUnit(
    configuration: Configuration,
    nodeId: string,
    parameterId: string,
    index: number,
    newPrefix: Prefix,
  ): Result<
    void,
    | ConfigurationMismatchError
    | NodeNotFoundError
    | UnsupportedNodeTypeError
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | UnitUnsupportedPrefixError
  > {
    if (configuration.id !== this.configurationId) {
      return failure(
        new ConfigurationMismatchError(
          this.id,
          this.configurationId,
          configuration.id,
        ),
      );
    }
    const node = this.nodes.get(nodeId);
    if (!node) {
      return failure(new NodeNotFoundError(nodeId));
    }
    if (!isTransformProjectNode(node)) {
      return failure(
        new UnsupportedNodeTypeError(node.id, "TransformProjectNode"),
      );
    }
    const result = node.changePrefixLocalUnit(
      parameterId,
      index,
      newPrefix,
      configuration.getUnitRegistry(),
    );
    if (result.success) {
      this.touch();
    }
    return result;
  }

  //

  // --- Terminator Node Data --- //

  // With current version, Terminator node has no data and operations.

  // --- //

  // --- Node Terminate Condition Operations --- //

  public addNodeTerminateCondition(
    nodeId: string,
    handleId: string,
  ): Result<void, NodeNotFoundError | DuplicateNodeTerminateConditionError> {
    if (!this.nodes.has(nodeId)) {
      return failure(new NodeNotFoundError(nodeId));
    }
    if (this.nodeTerminateConditions.has(nodeId)) {
      return failure(new DuplicateNodeTerminateConditionError(nodeId));
    }
    const condition: NodeTerminateCondition = {
      nodeId: nodeId,
      handleId: handleId,
      expression: "",
      maxIterations: DEFAULT_ITERATIONS,
      onTerminate: "Continue",
    };

    this.nodeTerminateConditions.set(nodeId, condition);
    this.touch();
    return success();
  }

  public deleteNodeTerminateCondition(
    nodeId: string,
  ): Result<void, NodeTerminateConditionNotFoundError> {
    if (!this.nodeTerminateConditions.has(nodeId)) {
      return failure(new NodeTerminateConditionNotFoundError(nodeId));
    }
    this.nodeTerminateConditions.delete(nodeId);
    this.touch();
    return success();
  }

  public updateNodeTerminateExpression(
    nodeId: string,
    expression: string,
  ): Result<void, NodeTerminateConditionNotFoundError> {
    if (!this.nodeTerminateConditions.has(nodeId)) {
      return failure(new NodeTerminateConditionNotFoundError(nodeId));
    }
    const condition = this.nodeTerminateConditions.get(nodeId)!;
    condition.expression = expression;
    this.touch();
    return success();
  }

  public updateNodeTerminateMaxIterations(
    nodeId: string,
    maxIterations: number,
  ): Result<void, NodeTerminateConditionNotFoundError> {
    if (!this.nodeTerminateConditions.has(nodeId)) {
      return failure(new NodeTerminateConditionNotFoundError(nodeId));
    }
    const condition = this.nodeTerminateConditions.get(nodeId)!;
    condition.maxIterations = maxIterations;
    this.touch();
    return success();
  }

  public updateNodeTerminateAction(
    nodeId: string,
    onTerminate: "Stop" | "Continue",
  ): Result<void, NodeTerminateConditionNotFoundError> {
    if (!this.nodeTerminateConditions.has(nodeId)) {
      return failure(new NodeTerminateConditionNotFoundError(nodeId));
    }
    const condition = this.nodeTerminateConditions.get(nodeId)!;
    if (condition.onTerminate !== onTerminate) {
      condition.onTerminate = onTerminate;
      this.touch();
    }
    return success();
  }

  //

  // --- Edge Terminate Condition Operations --- //

  public addEdgeTerminateCondition(
    edgeId: string,
  ): Result<void, EdgeNotFoundError | DuplicateEdgeTerminateConditionError> {
    if (!this.edges.has(edgeId)) {
      return failure(new EdgeNotFoundError(edgeId));
    }
    if (this.edgeTerminateConditions.has(edgeId)) {
      return failure(new DuplicateEdgeTerminateConditionError(edgeId));
    }
    const condition: EdgeTerminateCondition = {
      edgeId: edgeId,
      expression: "",
      maxIterations: DEFAULT_ITERATIONS,
      onTerminate: "Continue",
      step: DEFAULT_STEP,
      terminateMode: "Convergence",
    };

    this.edgeTerminateConditions.set(edgeId, condition);
    this.touch();
    return success();
  }

  public deleteEdgeTerminateCondition(
    edgeId: string,
  ): Result<void, EdgeTerminateConditionNotFoundError> {
    if (!this.edgeTerminateConditions.has(edgeId)) {
      return failure(new EdgeTerminateConditionNotFoundError(edgeId));
    }
    this.edgeTerminateConditions.delete(edgeId);
    this.touch();
    return success();
  }

  public updateEdgeTerminateExpression(
    edgeId: string,
    expression: string,
  ): Result<void, EdgeTerminateConditionNotFoundError> {
    if (!this.edgeTerminateConditions.has(edgeId)) {
      return failure(new EdgeTerminateConditionNotFoundError(edgeId));
    }
    const condition = this.edgeTerminateConditions.get(edgeId)!;
    condition.expression = expression;
    this.touch();
    return success();
  }

  public updateEdgeTerminateMaxIterations(
    edgeId: string,
    maxIterations: number,
  ): Result<void, EdgeTerminateConditionNotFoundError> {
    if (!this.edgeTerminateConditions.has(edgeId)) {
      return failure(new EdgeTerminateConditionNotFoundError(edgeId));
    }
    const condition = this.edgeTerminateConditions.get(edgeId)!;
    condition.maxIterations = maxIterations;
    this.touch();
    return success();
  }

  public updateEdgeTerminateAction(
    edgeId: string,
    onTerminate: "Stop" | "Continue",
  ): Result<void, EdgeTerminateConditionNotFoundError> {
    if (!this.edgeTerminateConditions.has(edgeId)) {
      return failure(new EdgeTerminateConditionNotFoundError(edgeId));
    }
    const condition = this.edgeTerminateConditions.get(edgeId)!;
    if (condition.onTerminate !== onTerminate) {
      condition.onTerminate = onTerminate;
      this.touch();
    }
    return success();
  }

  public updateEdgeTerminateStep(
    edgeId: string,
    step: number,
  ): Result<void, EdgeTerminateConditionNotFoundError> {
    if (!this.edgeTerminateConditions.has(edgeId)) {
      return failure(new EdgeTerminateConditionNotFoundError(edgeId));
    }
    const condition = this.edgeTerminateConditions.get(edgeId)!;
    condition.step = step;
    this.touch();
    return success();
  }

  public updateEdgeTerminateMode(
    edgeId: string,
    terminateMode: "Convergence" | "FullPropagation",
  ): Result<void, EdgeTerminateConditionNotFoundError> {
    if (!this.edgeTerminateConditions.has(edgeId)) {
      return failure(new EdgeTerminateConditionNotFoundError(edgeId));
    }
    const condition = this.edgeTerminateConditions.get(edgeId)!;
    if (condition.terminateMode !== terminateMode) {
      condition.terminateMode = terminateMode;
      this.touch();
    }
    return success();
  }

  //

  // --- Getter --- //

  public getNode(id: string): ProjectNode | undefined {
    return this.nodes.get(id);
  }

  public getNodes(): ProjectNode[] {
    return [...this.nodes.values()];
  }

  public getNodeTerminateCondition(
    nodeId: string,
  ): NodeTerminateCondition | undefined {
    return this.nodeTerminateConditions.get(nodeId);
  }

  public getNodeTerminateConditions(): NodeTerminateCondition[] {
    return [...this.nodeTerminateConditions.values()];
  }

  public getEdge(id: string): ProjectEdge | undefined {
    return this.edges.get(id);
  }

  public getEdges(): ProjectEdge[] {
    return [...this.edges.values()];
  }

  public getEdgeTerminateCondition(
    edgeId: string,
  ): EdgeTerminateCondition | undefined {
    return this.edgeTerminateConditions.get(edgeId);
  }

  public getEdgeTerminateConditions(): EdgeTerminateCondition[] {
    return [...this.edgeTerminateConditions.values()];
  }

  public getIsDirty(): boolean {
    return this.isDirty;
  }

  // --- Helpers --- //

  private touch(): void {
    this.lastModifiedDate = new Date();
    this.isDirty = true;
  }

  public markSaved(): void {
    this.isDirty = false;
  }

  // --- Memento --- //

  public createMemento(): ProjectMemento {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      configurationId: this.configurationId,
      owner: this.owner,
      createdDate: this.createdDate.toISOString(),
      lastModifiedDate: this.lastModifiedDate.toISOString(),
      nodes: [...this.nodes.values()].map((node) => node.createMemento()),
      edges: [...this.edges.values()].map((edge) => edge.createMemento()),
      nodeTerminateConditions: [...this.nodeTerminateConditions.values()],
      edgeTerminateConditions: [...this.edgeTerminateConditions.values()],
    } as ProjectMemento;
  }

  public static restore(memento: ProjectMemento): Project {
    const project = new Project(
      memento.id,
      memento.name,
      memento.configurationId,
      memento.owner,
    );

    project.createdDate = new Date(memento.createdDate);
    project.lastModifiedDate = new Date(memento.lastModifiedDate);
    project.description = memento.description;

    for (const nodeMemento of memento.nodes) {
      const node = restoreProjectNode(nodeMemento);
      project.nodes.set(node.id, node);
    }

    for (const edgeMemento of memento.edges) {
      const edge = ProjectEdge.restore(edgeMemento);
      project.edges.set(edge.id, edge);
    }

    for (const condition of memento.nodeTerminateConditions) {
      project.nodeTerminateConditions.set(condition.nodeId, condition);
    }

    for (const condition of memento.edgeTerminateConditions) {
      project.edgeTerminateConditions.set(condition.edgeId, condition);
    }

    return project;
  }
}
