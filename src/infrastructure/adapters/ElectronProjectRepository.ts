import { Project } from "@/core/entities/project/Project";
import { ProjectMemento } from "@/core/entities/memento/project-memento/ProjectMemento";
import { ProjectRepository } from "@/core/ports/repositories/ProjectRepository";
import { ProjectDetail } from "@/shared/types/detail/ProjectDetail";
import {
  RepositoryDeleteError,
  RepositoryLoadError,
  RepositorySaveError,
} from "@/shared/errors/repository";
import { failure, Result, success } from "@/shared/types/result";

declare global {
  interface Window {
    electron: {
      invoke: (channel: string, ...args: unknown[]) => Promise<unknown>;
    };
  }
}

export class ElectronProjectRepository implements ProjectRepository {
  async save(project: Project): Promise<Result<void, RepositorySaveError>> {
    const memento = project.createMemento();
    const result = (await window.electron.invoke("project-save", {
      id: project.id,
      data: memento,
    })) as { success: boolean };
    if (!result.success) return failure(new RepositorySaveError(project.id));
    return success();
  }

  async loadById(
    id: string,
  ): Promise<Result<Project | null, RepositoryLoadError>> {
    const result = (await window.electron.invoke("project-load", id)) as {
      success: boolean;
      data: ProjectMemento | null;
    };
    if (!result.success) return failure(new RepositoryLoadError(id));
    if (!result.data) return success(null);
    return success(Project.restore(result.data));
  }

  async deleteById(id: string): Promise<Result<void, RepositoryDeleteError>> {
    const result = (await window.electron.invoke("project-delete", id)) as {
      success: boolean;
    };
    if (!result.success) return failure(new RepositoryDeleteError(id));
    return success();
  }

  async list(): Promise<Result<ProjectDetail[], RepositoryLoadError>> {
    const result = (await window.electron.invoke("project-list")) as {
      success: boolean;
      data: ProjectDetail[];
    };
    if (!result.success)
      return failure(new RepositoryLoadError("Project Details"));
    return success(
      result.data.map((item) => ({
        ...item,
        createdDate: new Date(item.createdDate),
        lastModifiedDate: new Date(item.lastModifiedDate),
      })),
    );
  }
}
