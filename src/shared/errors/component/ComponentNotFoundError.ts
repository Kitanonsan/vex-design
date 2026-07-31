import { ComponentError } from "./ComponentError";

export class ComponentNotFoundError extends ComponentError {
  constructor(componentId: string) {
    super(`Component with ID '${componentId}' not found.`);
    this.name = "ComponentNotFoundError";
    Object.setPrototypeOf(this, ComponentNotFoundError.prototype);
  }
}
