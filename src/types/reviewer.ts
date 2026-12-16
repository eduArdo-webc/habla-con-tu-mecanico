export type TrafficLightStatus = "green" | "yellow" | "red";

export interface QuoteReviewInput {
  brand: string;
  model: string;
  year: string;
  quoteText?: string;
  imageBase64?: string;
  imageMimeType?: string;
}

export interface QuoteReviewResponse {
  needsMoreInfo: boolean;
  missingInfoMessage?: string;
  formattedMarkdown: string;
  semaphore?: TrafficLightStatus;
  verdict?: string;
}
