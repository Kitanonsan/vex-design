import { ComponentError } from "./ComponentError";

export class UnsupportedComponentTypeError extends ComponentError {
  constructor(componentId: string, expectedType: string) {
    super(`Component '${componentId}' is not a ${expectedType}.`);
    this.name = "UnsupportedComponentTypeError";
    Object.setPrototypeOf(this, UnsupportedComponentTypeError.prototype);
  }
}
