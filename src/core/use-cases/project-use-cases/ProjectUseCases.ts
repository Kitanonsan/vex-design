import { ConfigurationSignature } from "@/core/entities/configuration/signature/ConfigurationSignature";
import { Project } from "@/core/entities/project/Project";
import { ProjectRepository } from "@/core/ports/repositories/ProjectRepository";
import { ProjectNotFoundError } from "@/shared/errors/project";
import {
  RepositoryDeleteError,
  RepositoryLoadError,
  RepositorySaveError,
} from "@/shared/errors/repository";
import { ProjectDetail } from "@/shared/types/detail/ProjectDetail";
import { failure, Result, success } from "@/shared/types/result";
import { v4 as uuidv4 } from "uuid";

export class ProjectUseCases {
  constructor(private projectRepository: ProjectRepository) {}

  async create(
    name: string,
    configurationId: string,
  ): Promise<Result<void, RepositorySaveError>> {
    const project = new Project(uuidv4(), name, configurationId, "user");
    return this.projectRepository.save(project);
  }

  async save(project: Project): Promise<Result<void, RepositorySaveError>> {
    const result = await this.projectRepository.save(project);
    if (result.success) {
      project.markSaved();
    }
    return result;
  }

  async load(
    id: string,
  ): Promise<Result<Project, ProjectNotFoundError | RepositoryLoadError>> {
    const result = await this.projectRepository.loadById(id);
    if (!result.success) return result;
    if (!result.value) return failure(new ProjectNotFoundError(id));
    return success(result.value);
  }

  async deleteById(id: string): Promise<Result<void, RepositoryDeleteError>> {
    return this.projectRepository.deleteById(id);
  }

  async list(): Promise<Result<ProjectDetail[], RepositoryLoadError>> {
    return this.projectRepository.list();
  }

  async validateAndSave(
    project: Project,
    signature: ConfigurationSignature,
  ): Promise<Result<void, RepositorySaveError>> {
    const hasChanges = project.validate(signature);
    if (hasChanges) {
      return this.save(project);
    }
    return success();
  }
}
