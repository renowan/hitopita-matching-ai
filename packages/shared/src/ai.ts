import { z } from "zod";

/** AI への入力の上限（コストと悪用対策。サーバーで必ず検証する） */
export const AI_LIMITS = {
  /** 1メッセージの最大文字数 */
  messageChars: 1000,
  /** 送る会話履歴の最大件数（古いものはクライアントで切り捨てる） */
  historyMessages: 10,
} as const;

export const aiChatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  text: z.string().trim().min(1).max(AI_LIMITS.messageChars, `1回の入力は${AI_LIMITS.messageChars}文字以内にしてください`),
});
export type AiChatMessage = z.infer<typeof aiChatMessageSchema>;

export const aiChatRequestSchema = z.object({
  messages: z
    .array(aiChatMessageSchema)
    .min(1)
    .max(AI_LIMITS.historyMessages)
    .refine((ms) => ms.at(-1)?.role === "user", "最後のメッセージはユーザーの入力にしてください"),
});
export type AiChatRequest = z.infer<typeof aiChatRequestSchema>;

export type AiChatResponse = {
  reply: string;
  /** どのツールを使ったか（画面で「一覧を確認しました」などと見せる） */
  toolCalls: string[];
};
