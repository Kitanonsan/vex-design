import { ProjectDetail } from "@/shared/types/detail/ProjectDetail";
import { Project } from "@/core/entities/project/Project";
import {
  RepositoryDeleteError,
  RepositoryLoadError,
  RepositorySaveError,
} from "@/shared/errors/repository";
import { Result } from "@/shared/types/result";

export interface ProjectRepository {
  save(project: Project): Promise<Result<void, RepositorySaveError>>;
  loadById(id: string): Promise<Result<Project | null, RepositoryLoadError>>;

  deleteById(id: string): Promise<Result<void, RepositoryDeleteError>>;

  list(): Promise<Result<ProjectDetail[], RepositoryLoadError>>;
}
