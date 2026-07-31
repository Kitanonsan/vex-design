import { Position } from "@/shared/types/position";
import { ComputationalInputPort } from "./ComputationalInputPort";
import { ComputationalOutputPort } from "./ComputationalOutputPort";
import { ComputationalBidirectionalPort } from "./ComputationalBidirectionalPort";

export const ComputationalPortFactory = {
  input: (
    id: string,
    name: string,
    position: Position,
    variableName: string,
  ): ComputationalInputPort =>
    new ComputationalInputPort(id, name, position, variableName),
  output: (
    id: string,
    name: string,
    position: Position,
    initialParameterIds: string[],
  ): ComputationalOutputPort =>
    new ComputationalOutputPort(id, name, position, initialParameterIds),
  bidirectional: (
    id: string,
    name: string,
    position: Position,
    initialParameterIds: string[],
    variableName: string,
  ): ComputationalBidirectionalPort =>
    new ComputationalBidirectionalPort(
      id,
      name,
      position,
      initialParameterIds,
      variableName,
    ),
};
