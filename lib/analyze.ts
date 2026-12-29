import Anthropic from "@anthropic-ai/sdk";
import { ANALYSIS_JSON_SCHEMA, type CallAnalysis } from "./analysis";
import { ANALYZE_PROMPT, CLASSIFY_PROMPT } from "./prompts";

// Sonnet grades the call, because Haiku graded weak calls too high in testing.
// Haiku only checks that the input is a sales call. The environment variables
// switch models for experiments.
export const ANALYZE_MODEL = process.env.ANALYZE_MODEL ?? "claude-sonnet-4-6";
const CLASSIFY_MODEL = process.env.CLASSIFY_MODEL ?? "claude-haiku-4-5";

// The start of a transcript is enough to tell whether it's a sales call.
const CLASSIFY_PREFIX_CHARS = 6_000;

const client = new Anthropic();

export interface TranscriptClassification {
  isSalesCall: boolean;
  reason: string;
}

const CLASSIFY_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["isSalesCall", "reason"],
  properties: {
    isSalesCall: {
      type: "boolean",
      description: "True if the input is plausibly a sales-call transcript.",
    },
    reason: { type: "string", description: "One short sentence." },
  },
} as const;

// A quick, cheap check that runs before the full analysis, so unrelated text
// isn't graded as if it were a call.
export async function classifyTranscript(
  transcript: string,
): Promise<TranscriptClassification> {
  const response = await client.messages.create({
    model: CLASSIFY_MODEL,
    max_tokens: 200,
    thinking: { type: "disabled" },
    system: CLASSIFY_PROMPT,
    output_config: { format: { type: "json_schema", schema: CLASSIFY_SCHEMA } },
    messages: [
      {
        role: "user",
        content: `<input>\n${transcript.slice(0, CLASSIFY_PREFIX_CHARS)}\n</input>`,
      },
    ],
  });
  return parseJson<TranscriptClassification>(response);
}

export interface AnalyzeResult {
  analysis: CallAnalysis;
  usage: Anthropic.Usage;
}

export async function analyzeTranscript(
  transcript: string,
): Promise<AnalyzeResult> {
  const response = await client.messages.create({
    model: ANALYZE_MODEL,
    max_tokens: 16_000,
    // In testing, thinking gave the same grades but took 2 to 9 minutes instead
    // of 60 to 95 seconds.
    thinking: { type: "disabled" },
    system: [
      {
        type: "text",
        text: ANALYZE_PROMPT,
        cache_control: { type: "ephemeral" },
      },
    ],
    output_config: {
      format: { type: "json_schema", schema: ANALYSIS_JSON_SCHEMA },
    },
    messages: [
      {
        role: "user",
        content: `Analyze the seller's performance in the following sales-call transcript.\n\n<transcript>\n${transcript}\n</transcript>`,
      },
    ],
  });
  return {
    analysis: parseJson<CallAnalysis>(response),
    usage: response.usage,
  };
}

// Structured outputs return a single JSON text block. If the response was cut
// off or refused, this fails with the reason instead of a JSON syntax error.
function parseJson<T>(response: Anthropic.Message): T {
  const block = response.content.find((b) => b.type === "text");
  if (!block || response.stop_reason !== "end_turn") {
    throw new Error(`Incomplete response (${response.stop_reason})`);
  }
  return JSON.parse(block.text) as T;
}
