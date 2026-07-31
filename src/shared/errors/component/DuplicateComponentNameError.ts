import { ComponentError } from "./ComponentError";

export class DuplicateComponentNameError extends ComponentError {
  constructor(componentName: string) {
    super(`Component with name '${componentName}' already exists.`);
    this.name = "DuplicateComponentNameError";
    Object.setPrototypeOf(this, DuplicateComponentNameError.prototype);
  }
}
