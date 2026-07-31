import { Port } from "../Port";
import { ComputationalBidirectionalPort } from "./ComputationalBidirectionalPort";
import { ComputationalInputPort } from "./ComputationalInputPort";
import { ComputationalOutputPort } from "./ComputationalOutputPort";
import { ComputationalPort } from "./ComputationalPort";

export function isComputationalInputPort(
  port: Port,
): port is ComputationalInputPort {
  return port instanceof ComputationalInputPort;
}

export function hasVariableName(
  port: Port,
): port is ComputationalInputPort | ComputationalBidirectionalPort {
  return (
    port instanceof ComputationalInputPort ||
    port instanceof ComputationalBidirectionalPort
  );
}

export function isExpressionPort(
  port: Port,
): port is ComputationalOutputPort | ComputationalBidirectionalPort {
  return (
    port instanceof ComputationalOutputPort ||
    port instanceof ComputationalBidirectionalPort
  );
}

export function isComputationalOutputPort(
  port: Port,
): port is ComputationalOutputPort {
  return port instanceof ComputationalOutputPort;
}

export function isComputationalBidirectionalPort(
  port: Port,
): port is ComputationalBidirectionalPort {
  return port instanceof ComputationalBidirectionalPort;
}
