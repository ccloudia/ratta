import type { Tone } from "@/lib/correction/types"

/**
 * What a chat message asks the results screen to do. For now the chat box
 * only takes a new text (optionally with a tone) or a tone change; anything
 * else gets a reply saying so, and no action.
 */
export type ChatAction =
  | { kind: "new-text"; text: string; tone?: Tone }
  | { kind: "tone"; tone: Tone }
  | { kind: "none" }

/** POST /api/chat response. `reply` is the short message shown in the chat. */
export type ChatReply = { reply: string; action: ChatAction }
