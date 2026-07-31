export abstract class GraphError extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}
