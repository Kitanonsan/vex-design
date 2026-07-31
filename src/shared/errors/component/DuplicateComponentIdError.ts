import { ComponentError } from "./ComponentError";

export class DuplicateComponentIdError extends ComponentError {
  constructor(componentId: string) {
    super(`Component with ID '${componentId}' already exists.`);
    this.name = "DuplicateComponentIdError";
    Object.setPrototypeOf(this, DuplicateComponentIdError.prototype);
  }
}
