import { PassiveOutputPort } from "@/core/entities/configuration/component/port/PassivePort/PassiveOutputPort";
import { Configuration } from "@/core/entities/configuration/Configuration";

import {
  ComponentNotFoundError,
  UnsupportedComponentTypeError,
} from "@/shared/errors/component";

import {
  DuplicatePortIdError,
  DuplicatePortNameError,
  PortNotFoundError,
} from "@/shared/errors/port";
import { Position } from "@/shared/types/position";
import { Result } from "@/shared/types/result";
import { v4 as uuidv4 } from "uuid";

export class StarterComponentUseCases {
  changeMode(
    configuration: Configuration,
    componentId: string,
    mode: "Shared" | "Independent",
  ): Result<void, ComponentNotFoundError | UnsupportedComponentTypeError> {
    return configuration.changeMode(componentId, mode);
  }

  addPort(
    configuration: Configuration,
    componentId: string,
    data: {
      portName: string;
      portPosition: Position;
    },
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | DuplicatePortIdError
    | DuplicatePortNameError
  > {
    const port = new PassiveOutputPort(
      uuidv4(),
      data.portName,
      data.portPosition,
    );
    return configuration.addPassiveOutputPort(componentId, port);
  }

  deletePort(
    configuration: Configuration,
    componentId: string,
    portId: string,
  ): Result<
    void,
    ComponentNotFoundError | UnsupportedComponentTypeError | PortNotFoundError
  > {
    return configuration.deletePassiveOutputPort(componentId, portId);
  }
}
