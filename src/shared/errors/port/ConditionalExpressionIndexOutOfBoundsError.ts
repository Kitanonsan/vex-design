import { PortError } from "./PortError";

export class ConditionalExpressionIndexOutOfBoundsError extends PortError {
  constructor(portId: string, index: number) {
    super(
      `Port with ID ${portId} does not have a conditional expression at index ${index}.`,
    );
    this.name = "ConditionalExpressionIndexOutOfBoundsError";
    Object.setPrototypeOf(
      this,
      ConditionalExpressionIndexOutOfBoundsError.prototype,
    );
  }
}
