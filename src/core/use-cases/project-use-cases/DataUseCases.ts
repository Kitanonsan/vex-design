import { Configuration } from "@/core/entities/configuration/Configuration";
import { Project } from "@/core/entities/project/Project";
import { ConfigurationMismatchError } from "@/shared/errors/project";
import { EdgeNotFoundError } from "@/shared/errors/project-edge";
import {
  NodeParameterNotFoundError,
  NodePortNotFoundError,
} from "@/shared/errors/project-node";
import { InvalidNodeModeError } from "@/shared/errors/project-node/InvalidNodeModeError";
import { NodeNotFoundError } from "@/shared/errors/project-node/NodeNotFoundError";
import { UnsupportedNodeTypeError } from "@/shared/errors/project-node/UnsupportedNodeTypeError";
import {
  DerivedUnitIndexOutOfBoundError,
  IncompatibleUnitDimensionError,
  UnitNotFoundError,
  UnitUnsupportedPrefixError,
} from "@/shared/errors/unit";
import { Prefix } from "@/shared/types/prefix/prefix";
import { Result } from "@/shared/types/result/Result";

export class DataUseCases {
  // --- Edge Data --- //

  updateEdgeValue(
    project: Project,
    edgeId: string,
    value: number,
  ): Result<void, EdgeNotFoundError> {
    return project.updateEdgeValue(edgeId, value);
  }

  changeEdgeUnit(
    project: Project,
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
    return project.changeEdgeUnit(configuration, edgeId, index, newUnitId);
  }

  changeEdgePrefix(
    project: Project,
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
    return project.changeEdgePrefix(configuration, edgeId, index, newPrefix);
  }

  //

  // --- Starter Node Data (Shared) --- //

  starterUpdateSharedValue(
    project: Project,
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
    return project.starterUpdateSharedValue(nodeId, parameterId, value);
  }

  starterChangeSharedUnit(
    project: Project,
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
    return project.starterChangeSharedUnit(
      configuration,
      nodeId,
      parameterId,
      index,
      newUnitId,
    );
  }

  starterChangePrefixSharedUnit(
    project: Project,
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
    return project.starterChangePrefixSharedUnit(
      configuration,
      nodeId,
      parameterId,
      index,
      newPrefix,
    );
  }

  //

  // --- Starter Node Data (Independent) --- //
  starterUpdateIndependentValue(
    project: Project,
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
    return project.starterUpdateIndependentValue(
      nodeId,
      portId,
      parameterId,
      value,
    );
  }

  starterChangeIndependentUnit(
    project: Project,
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
    return project.starterChangeIndependentUnit(
      configuration,
      nodeId,
      portId,
      parameterId,
      index,
      newUnitId,
    );
  }

  starterChangePrefixIndependentUnit(
    project: Project,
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
    return project.starterChangePrefixIndependentUnit(
      configuration,
      nodeId,
      portId,
      parameterId,
      index,
      newPrefix,
    );
  }

  //

  // --- Transform Node Data --- //

  transformUpdateLocalValue(
    project: Project,
    nodeId: string,
    parameterId: string,
    value: number,
  ): Result<
    void,
    NodeNotFoundError | UnsupportedNodeTypeError | NodeParameterNotFoundError
  > {
    return project.transformUpdateLocalValue(nodeId, parameterId, value);
  }

  transformChangeLocalUnit(
    project: Project,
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
    return project.transformChangeLocalUnit(
      configuration,
      nodeId,
      parameterId,
      index,
      newUnitId,
    );
  }

  transformChangePrefixLocalUnit(
    project: Project,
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
    return project.transformChangePrefixLocalUnit(
      configuration,
      nodeId,
      parameterId,
      index,
      newPrefix,
    );
  }

  //
}
