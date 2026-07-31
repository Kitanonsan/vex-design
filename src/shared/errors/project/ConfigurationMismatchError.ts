import { ProjectError } from "./ProjectError";

export class ConfigurationMismatchError extends ProjectError {
  constructor(
    projectId: string,
    projectConfigurationId: string,
    providedConfigurationId: string,
  ) {
    super(
      `Configuration mismatch: project${projectId} expects '${projectConfigurationId}' but got '${providedConfigurationId}'.`,
    );
    Object.setPrototypeOf(this, ConfigurationMismatchError.prototype);
  }
}
