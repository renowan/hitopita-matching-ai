"use client";

import { AI_LIMITS, type AiChatMessage } from "@app/shared";
import { Loader2, Send, Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/api/client";
import { useAiChat } from "@/lib/api/queries";
import { cn } from "@/lib/utils";

type Turn = AiChatMessage & { toolCalls?: string[]; error?: boolean };

/** 右側の AI パネル（最小構成）。会話は画面の状態として持ち、送るのは直近の履歴だけ */
export function AiChat() {
  const chat = useAiChat();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");

  const send = () => {
    const text = input.trim();
    if (!text || chat.isPending) return;
    const next = [...turns, { role: "user" as const, text }];
    setTurns(next);
    setInput("");
    const messages = next
      .filter((t) => !t.error)
      .map(({ role, text }) => ({ role, text }))
      .slice(-AI_LIMITS.historyMessages);
    chat.mutate(
      { messages },
      {
        onSuccess: (res) => setTurns((ts) => [...ts, { role: "assistant", text: res.reply, toolCalls: res.toolCalls }]),
        onError: (e) => setTurns((ts) => [...ts, { role: "assistant", text: errorMessage(e), error: true }]),
      },
    );
  };

  return (
    <>
      <div className="flex h-12 shrink-0 items-center gap-2 border-b px-4 font-semibold">
        <Sparkles className="size-4 text-ai" /> アシスタント
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-3 p-4 text-sm">
          {turns.length === 0 && <p className="text-muted-foreground">例:「登録されているアイテムは何件？」</p>}
          {turns.map((t, i) => (
            <div key={i} className={cn("space-y-1", t.role === "user" && "flex flex-col items-end")}>
              {t.toolCalls?.map((c) => (
                <p key={c} className="text-xs text-ai-foreground">
                  ✓ {c}
                </p>
              ))}
              <p
                className={cn(
                  "max-w-[90%] rounded-lg px-3 py-2 whitespace-pre-wrap",
                  t.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted",
                  t.error && "bg-destructive/10 text-destructive",
                )}
              >
                {t.text}
              </p>
            </div>
          ))}
          {chat.isPending && (
            <p className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> 考えています…
            </p>
          )}
        </div>
      </ScrollArea>
      <form
        className="flex gap-2 border-t p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send();
          }}
          maxLength={AI_LIMITS.messageChars}
          placeholder="依頼を入力（⌘+Enter で送信）"
          className="min-h-10 resize-none"
          aria-label="アシスタントへの依頼"
        />
        <Button type="submit" size="icon" disabled={!input.trim() || chat.isPending} aria-label="送信">
          <Send />
        </Button>
      </form>
    </>
  );
}
