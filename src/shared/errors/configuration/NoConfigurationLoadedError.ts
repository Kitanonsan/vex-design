import { ConfigurationError } from "./ConfigurationError";

export class NoConfigurationLoadedError extends ConfigurationError {
  constructor() {
    super("No configuration is currently loaded.");
    this.name = "NoConfigurationLoadedError";
    Object.setPrototypeOf(this, NoConfigurationLoadedError.prototype);
  }
}
