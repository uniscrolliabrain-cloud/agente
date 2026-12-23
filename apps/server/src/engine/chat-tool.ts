import type { z } from "zod";

/** A tool any chat agent can hold: LAIA's chat and the professionals share the same list. */
export interface ChatTool {
  name: string;
  description: string;
  parameters: z.ZodObject;
  execute(args: unknown): Promise<unknown>;
}
export interface ChatToolset {
  instructions: string;
  tools: ChatTool[];
}
