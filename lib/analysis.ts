// Shape of a Call Analysis. Stored as-is from day one (plan §2 / §3 Option B)
// so the cross-call analytics dashboard can be built later without re-running calls.

export const DIMENSIONS = [
  "discovery_depth",
  "pitch_problem_alignment",
  "objection_handling",
  "talk_listen_ratio",
  "commitment_next_steps",
  "prospect_engagement",
] as const;

export type DimensionKey = (typeof DIMENSIONS)[number];

export const DIMENSION_LABELS: Record<DimensionKey, string> = {
  discovery_depth: "Discovery depth",
  pitch_problem_alignment: "Pitch–problem alignment",
  objection_handling: "Objection handling",
  talk_listen_ratio: "Talk/listen ratio & pacing",
  commitment_next_steps: "Commitment & next steps",
  prospect_engagement: "Prospect engagement",
};

export type Rating = "strong" | "adequate" | "needs_work";

// Numeric mapping for cross-call trend tracking (not shown to the user directly).
export const RATING_SCORE: Record<Rating, number> = {
  strong: 3,
  adequate: 2,
  needs_work: 1,
};

export const GRADES = [
  "A+", "A", "A-",
  "B+", "B", "B-",
  "C+", "C", "C-",
  "D+", "D", "D-",
  "F",
] as const;

export type Grade = (typeof GRADES)[number];

export interface FlaggedMoment {
  type: "green" | "red";
  timestamp: string; // "" when the transcript has no timestamps
  quote: string;
  note: string;
}

export interface Phase {
  name: string;
  startTimestamp: string;
  endTimestamp: string;
  summary: string;
  flaggedMoments: FlaggedMoment[];
}

export interface DimensionScore {
  dimension: DimensionKey;
  rating: Rating;
  evidence: string;
}

export interface ActionableFeedback {
  timestamp: string;
  whatHappened: string;
  whatToDoInstead: string;
}

export interface SpeakerAttribution {
  // How the seller appears in the transcript, e.g. "Speaker 1", "Alex",
  // or "unlabeled — opens the call" when there are no labels.
  sellerLabel: string;
  confidence: "high" | "medium" | "low";
  reasoning: string;
}

export interface CallAnalysis {
  callSummary: string;
  speakerAttribution: SpeakerAttribution;
  overallGrade: Grade;
  gradeRationale: string;
  phases: Phase[];
  dimensions: DimensionScore[];
  actionableFeedback: ActionableFeedback[];
}

// JSON Schema for the structured-outputs constraint (output_config.format).
// Every object sets additionalProperties:false and lists all properties as
// required — the structured-outputs contract. Optional values are modeled as
// empty strings, not missing keys.
export const ANALYSIS_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "callSummary",
    "speakerAttribution",
    "overallGrade",
    "gradeRationale",
    "phases",
    "dimensions",
    "actionableFeedback",
  ],
  properties: {
    callSummary: {
      type: "string",
      description: "2-4 sentence overview of how the call went and where it landed.",
    },
    speakerAttribution: {
      type: "object",
      additionalProperties: false,
      required: ["sellerLabel", "confidence", "reasoning"],
      properties: {
        sellerLabel: {
          type: "string",
          description:
            "How the seller (the person being coached) appears in the transcript.",
        },
        confidence: { type: "string", enum: ["high", "medium", "low"] },
        reasoning: {
          type: "string",
          description: "Why you identified that side as the seller.",
        },
      },
    },
    overallGrade: { type: "string", enum: [...GRADES] },
    gradeRationale: { type: "string" },
    phases: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "startTimestamp", "endTimestamp", "summary", "flaggedMoments"],
        properties: {
          name: { type: "string" },
          startTimestamp: { type: "string" },
          endTimestamp: { type: "string" },
          summary: { type: "string" },
          flaggedMoments: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["type", "timestamp", "quote", "note"],
              properties: {
                type: { type: "string", enum: ["green", "red"] },
                timestamp: { type: "string" },
                quote: {
                  type: "string",
                  description: "Exact words from the transcript.",
                },
                note: { type: "string" },
              },
            },
          },
        },
      },
    },
    dimensions: {
      type: "array",
      description: "All six dimensions, in the canonical order, every time.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["dimension", "rating", "evidence"],
        properties: {
          dimension: { type: "string", enum: [...DIMENSIONS] },
          rating: { type: "string", enum: ["strong", "adequate", "needs_work"] },
          evidence: {
            type: "string",
            description: "1-2 sentences citing specific evidence from the transcript.",
          },
        },
      },
    },
    actionableFeedback: {
      type: "array",
      description:
        "Concrete suggestions tied to specific moments. Can be empty for a genuinely strong call.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["timestamp", "whatHappened", "whatToDoInstead"],
        properties: {
          timestamp: { type: "string" },
          whatHappened: { type: "string" },
          whatToDoInstead: { type: "string" },
        },
      },
    },
  },
} as const;
