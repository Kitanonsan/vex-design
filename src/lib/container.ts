import { ComponentUsecases } from "@/core/use-cases/configuration-use-cases/component-use-cases/ComponentUseCases";
import { StarterComponentUseCases } from "@/core/use-cases/configuration-use-cases/component-use-cases/StarterComponentUseCases";
import { TerminatorComponentUseCases } from "@/core/use-cases/configuration-use-cases/component-use-cases/TerminatorComponentUseCases";
import { TransformComponentUseCases } from "@/core/use-cases/configuration-use-cases/component-use-cases/TransformComponentUseCases";
import { ConfigurationUseCases } from "@/core/use-cases/configuration-use-cases/ConfigurationUseCases";
import { DimensionUseCases } from "@/core/use-cases/configuration-use-cases/dimension-use-cases/DimensionUseCases";
import { EdgeUseCases } from "@/core/use-cases/configuration-use-cases/edge-use-cases/EdgeUseCases";
import { ParameterUsecases } from "@/core/use-cases/configuration-use-cases/parameter-use-cases/ParameterUseCases";
import { UnitUseCases } from "@/core/use-cases/configuration-use-cases/unit-use-cases/UnitUseCases";
import { DataUseCases } from "@/core/use-cases/project-use-cases/DataUseCases";
import { GraphUseCases } from "@/core/use-cases/project-use-cases/GraphUseCases";
import { ProjectUseCases } from "@/core/use-cases/project-use-cases/ProjectUseCases";
import { TerminateConditionUseCases } from "@/core/use-cases/project-use-cases/TerminateConditionUseCases";
import { ElectronConfigurationRepository } from "@/infrastructure/adapters/ElectronConfigurationRepository";
import { ElectronProjectRepository } from "@/infrastructure/adapters/ElectronProjectRepository";

const configurationRepository = new ElectronConfigurationRepository();

export const configurationUseCases = new ConfigurationUseCases(
  configurationRepository,
);
export const dimensionUseCases = new DimensionUseCases();
export const unitUseCases = new UnitUseCases();
export const parameterUsecases = new ParameterUsecases();
export const componentUsecases = new ComponentUsecases(configurationRepository);
export const starterComponentUseCases = new StarterComponentUseCases();
export const terminatorComponentUseCases = new TerminatorComponentUseCases();
export const transformComponentUseCases = new TransformComponentUseCases();
export const edgeUseCases = new EdgeUseCases();

export const projectRepository = new ElectronProjectRepository();

export const projectUseCases = new ProjectUseCases(projectRepository);
export const graphUseCases = new GraphUseCases();
export const dataUseCases = new DataUseCases();
export const terminateConditionUseCases = new TerminateConditionUseCases();
