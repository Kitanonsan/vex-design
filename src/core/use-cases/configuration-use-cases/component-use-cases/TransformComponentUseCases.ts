import { ComputationalPort } from "@/core/entities/configuration/component/port/ComputationalPort/ComputationalPort";
import { ComputationalPortFactory } from "@/core/entities/configuration/component/port/ComputationalPort/ComputationalPortFactory";
import { Configuration } from "@/core/entities/configuration/Configuration";
import { Parameter } from "@/core/entities/configuration/parameter/Parameter";
import { DerivedUnit } from "@/core/entities/unit/DerivedUnit";
import {
  ComponentNotFoundError,
  UnsupportedComponentTypeError,
} from "@/shared/errors/component";
import {
  DuplicateParameterIdError,
  DuplicateParameterNameError,
  DuplicateParameterVariableNameError,
  ParameterNotFoundError,
} from "@/shared/errors/parameter";
import {
  ConditionalExpressionIndexOutOfBoundsError,
  DuplicatePortIdError,
  DuplicatePortNameError,
  DuplicatePortVariableNameError,
  DuplicateRequiredPortIdError,
  PortNotFoundError,
  RequiredPortIdNotFoundError,
  UnsupportedPortTypeError,
} from "@/shared/errors/port";
import { PortInUseError } from "@/shared/errors/port/PortInUseError";
import { SelfReferencePortError } from "@/shared/errors/port/SelfReferencePortError";
import {
  UnitNotFoundError,
  UnitUnsupportedPrefixError,
  UnitZeroExponentError,
} from "@/shared/errors/unit";
import { Position } from "@/shared/types/position";
import { Prefix } from "@/shared/types/prefix/prefix";
import { Result } from "@/shared/types/result";
import { v4 as uuidv4 } from "uuid";

export class TransformComponentUseCases {
  addPort(
    configuration: Configuration,
    componentId: string,
    data:
      | {
          type: "Input";
          name: string;
          position: Position;
          variableName: string;
        }
      | {
          type: "Output";
          name: string;
          position: Position;
        }
      | {
          type: "Bidirectional";
          name: string;
          position: Position;
          variableName: string;
        },
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | DuplicatePortIdError
    | DuplicatePortNameError
    | DuplicatePortVariableNameError
  > {
    let port: ComputationalPort;
    const id = uuidv4();

    switch (data.type) {
      case "Input":
        port = ComputationalPortFactory.input(
          id,
          data.name,
          data.position,
          data.variableName,
        );
        break;
      case "Output":
        port = ComputationalPortFactory.output(
          id,
          data.name,
          data.position,
          configuration.getParameterRegistry().getParameterIds(),
        );
        break;
      case "Bidirectional":
        port = ComputationalPortFactory.bidirectional(
          id,
          data.name,
          data.position,
          configuration.getParameterRegistry().getParameterIds(),
          data.variableName,
        );
        break;
    }

    return configuration.addComputationalPort(componentId, port);
  }

  deletePort(
    configuration: Configuration,
    componentId: string,
    portId: string,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | PortInUseError
  > {
    return configuration.deleteComputationalPort(componentId, portId);
  }

  addLocalParameter(
    configuration: Configuration,
    componentId: string,
    data: {
      name: string;
      symbol: string;
      variableName: string;
      description: string;
      derivedUnit: { unitId: string; prefix: Prefix; power: number }[];
    },
  ): Result<
    void,
    | UnitNotFoundError
    | UnitZeroExponentError
    | UnitUnsupportedPrefixError
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | DuplicateParameterIdError
    | DuplicateParameterNameError
    | DuplicateParameterVariableNameError
  > {
    const unitResult = DerivedUnit.create(
      data.derivedUnit,
      configuration.getUnitRegistry(),
    );

    if (!unitResult.success) return unitResult;

    const localParameter = new Parameter(
      uuidv4(),
      data.name,
      data.symbol,
      data.variableName,
      data.description,
      unitResult.value,
      "local",
    );

    return configuration.addLocalParameter(componentId, localParameter);
  }

  deleteLocalParameter(
    configuration: Configuration,
    componentId: string,
    localParameterId: string,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | ParameterNotFoundError
  > {
    return configuration.deleteLocalParameter(componentId, localParameterId);
  }

  updateDefaultExpression(
    configuration: Configuration,
    componentId: string,
    portId: string,
    parameterId: string,
    expression: string,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | ParameterNotFoundError
    | UnsupportedPortTypeError
  > {
    return configuration.updateDefaultExpression(
      componentId,
      portId,
      parameterId,
      expression,
    );
  }

  addConditionalExpression(
    configuration: Configuration,
    componentId: string,
    portId: string,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
  > {
    return configuration.addConditionalExpression(componentId, portId);
  }

  updateConditionalGuard(
    configuration: Configuration,
    componentId: string,
    portId: string,
    index: number,
    statement: string,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
    | ConditionalExpressionIndexOutOfBoundsError
  > {
    return configuration.updateConditionalGuard(
      componentId,
      portId,
      index,
      statement,
    );
  }

  updateConditionalExpression(
    configuration: Configuration,
    componentId: string,
    portId: string,
    index: number,
    parameterId: string,
    expression: string,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
    | ConditionalExpressionIndexOutOfBoundsError
    | ParameterNotFoundError
  > {
    return configuration.updateConditionalExpression(
      componentId,
      portId,
      index,
      parameterId,
      expression,
    );
  }

  deleteConditionalExpression(
    configuration: Configuration,
    componentId: string,
    portId: string,
    index: number,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
    | ConditionalExpressionIndexOutOfBoundsError
  > {
    return configuration.deleteConditionalExpression(
      componentId,
      portId,
      index,
    );
  }

  addRequiredPort(
    configuration: Configuration,
    componentId: string,
    portId: string,
    requiredPortId: string,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
    | DuplicateRequiredPortIdError
    | SelfReferencePortError
  > {
    return configuration.addRequiredPortId(componentId, portId, requiredPortId);
  }

  deleteRequiredPort(
    configuration: Configuration,
    componentId: string,
    portId: string,
    requiredPortId: string,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
    | RequiredPortIdNotFoundError
  > {
    return configuration.deleteRequiredPortId(
      componentId,
      portId,
      requiredPortId,
    );
  }

  changePortMode(
    configuration: Configuration,
    componentId: string,
    portId: string,
    mode: "Trigger" | "All" | "Any",
  ): Result<
    boolean,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
  > {
    return configuration.changePortMode(componentId, portId, mode);
  }
}
