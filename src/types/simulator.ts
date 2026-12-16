export type ScenarioCategory = "frenos" | "afinacion" | "bateria" | "suspension" | "check-engine";

export type UserDecision = "accept_all" | "accept_partial" | "reject_second_opinion";

export interface SimulatorScenarioPublic {
  id: string;
  category: ScenarioCategory;
  title: string;
  mechanicName: string;
  workshopType: string;
  carModel: string;
  symptom: string;
  openingLine: string;
  initialQuoteSummary: string;
  difficulty: "Principiante" | "Intermedio";
}

export interface SimulatorScenarioInternal extends SimulatorScenarioPublic {
  honestyProfile: "honest" | "inflated" | "mixed";
  hiddenTruth: string;
  fairPriceRangeMxn: string;
  cluesOnGoodQuestions: string[];
  expectedQuestions: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}
