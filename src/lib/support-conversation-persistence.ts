export type SupportConversationMessage = {
  id: string;
  type: "bot" | "user";
  text: string;
  source?: "faq" | "ai" | "fallback" | "error";
};

type AuthenticatedUser = { id: string };
type StoredConversation = { id: string; messages: SupportConversationMessage[] };

type SupportConversationPersistenceDependencies = {
  getUser: () => Promise<AuthenticatedUser | null>;
  loadLatest?: (userId: string) => Promise<StoredConversation | null>;
  insert: (input: {
    userId: string;
    messages: SupportConversationMessage[];
    handoff: boolean;
  }) => Promise<string | null>;
  update: (input: {
    conversationId: string;
    userId: string;
    messages: SupportConversationMessage[];
    handoff: boolean;
  }) => Promise<void>;
};

/**
 * Serializes writes and resumes the latest unresolved conversation for the
 * authenticated owner. Anonymous sessions intentionally remain local-only.
 */
export function createSupportConversationPersister(
  dependencies: SupportConversationPersistenceDependencies,
) {
  let conversationId: string | null = null;
  let queue: Promise<unknown> = Promise.resolve();

  const resume = (): Promise<SupportConversationMessage[] | null> => {
    const task = queue.then(async () => {
      const user = await dependencies.getUser();
      if (!user) return null;
      if (!dependencies.loadLatest) return null;
      const existing = await dependencies.loadLatest(user.id);
      if (!existing) return null;
      conversationId = existing.id;
      return Array.isArray(existing.messages) ? existing.messages : [];
    });
    queue = task.catch(() => undefined);
    return task;
  };

  const persist = (
    messages: SupportConversationMessage[],
    handoff = false,
  ): Promise<boolean> => {
    const task = queue.then(async () => {
      const user = await dependencies.getUser();
      if (!user) return false;

      if (!conversationId) {
        const existing = dependencies.loadLatest ? await dependencies.loadLatest(user.id) : null;
        if (existing) conversationId = existing.id;
      }

      if (conversationId) {
        await dependencies.update({
          conversationId,
          userId: user.id,
          messages,
          handoff,
        });
        return true;
      }

      const createdId = await dependencies.insert({
        userId: user.id,
        messages,
        handoff,
      });
      if (!createdId) throw new Error("Support conversation was not created");
      conversationId = createdId;
      return true;
    });

    queue = task.catch(() => undefined);
    return task;
  };

  return { persist, resume };
}
