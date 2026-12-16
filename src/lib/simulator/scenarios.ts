// Impide que este módulo (con las respuestas ocultas de los escenarios) termine en el JS del navegador
import "server-only";
import rawScenarios from "@/content/scenarios/scenarios.json";
import type { SimulatorScenarioInternal, SimulatorScenarioPublic } from "@/types/simulator";

const INTERNAL_SCENARIOS = rawScenarios as SimulatorScenarioInternal[];

export function getPublicScenarios(): SimulatorScenarioPublic[] {
  return INTERNAL_SCENARIOS.map((item) => ({
    id: item.id,
    category: item.category,
    title: item.title,
    mechanicName: item.mechanicName,
    workshopType: item.workshopType,
    carModel: item.carModel,
    symptom: item.symptom,
    openingLine: item.openingLine,
    initialQuoteSummary: item.initialQuoteSummary,
    difficulty: item.difficulty,
  }));
}

export function getPublicScenarioById(id: string): SimulatorScenarioPublic | undefined {
  return getPublicScenarios().find((s) => s.id === id);
}

export function getInternalScenarioById(id: string): SimulatorScenarioInternal | undefined {
  return INTERNAL_SCENARIOS.find((s) => s.id === id);
}
