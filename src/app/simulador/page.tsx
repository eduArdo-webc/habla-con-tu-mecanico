import { getPublicScenarios } from "@/lib/simulator/scenarios";
import { ScenarioList } from "@/components/simulator/ScenarioList";

// Componente de servidor: solo los datos públicos de cada escenario llegan al navegador.
// Las respuestas ocultas (hiddenTruth, precios justos, preguntas esperadas) se quedan en el servidor.
export default function SimuladorPage() {
  return <ScenarioList scenarios={getPublicScenarios()} />;
}
