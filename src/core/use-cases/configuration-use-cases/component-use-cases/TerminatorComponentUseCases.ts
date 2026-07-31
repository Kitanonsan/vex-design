import { PassiveInputPort } from "@/core/entities/configuration/component/port/PassivePort/PassiveInputPort";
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

export class TerminatorComponentUseCases {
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
    const port = new PassiveInputPort(
      uuidv4(),
      data.portName,
      data.portPosition,
    );

    return configuration.addPassiveInputPort(componentId, port);
  }

  deletePort(
    configuration: Configuration,
    componentId: string,
    portId: string,
  ): Result<
    void,
    ComponentNotFoundError | UnsupportedComponentTypeError | PortNotFoundError
  > {
    return configuration.deletePassiveInputPort(componentId, portId);
  }
}
