import { Port } from "../Port";
import { PassiveInputPort } from "./PassiveInputPort";
import { PassiveOutputPort } from "./PassiveOutputPort";
import { PassivePort } from "./PassivePort";

export function isPassivePort(port: Port): port is PassivePort {
  return port instanceof PassivePort;
}

export function isPassiveInputPort(port: Port): port is PassiveInputPort {
  return port instanceof PassiveInputPort;
}

export function isPassiveOutputPort(port: Port): port is PassiveOutputPort {
  return port instanceof PassiveOutputPort;
}
