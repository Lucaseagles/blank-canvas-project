export type SupportConversationMessage = {
  id: string;
  type: "bot" | "user";
  text: string;
  source?: "faq" | "ai" | "fallback" | "error";
};

type AuthenticatedUser = { id: string };

type SupportConversationPersistenceDependencies = {
  getUser: () => Promise<AuthenticatedUser | null>;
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
 * Serializes one support session's writes so its first insert completes before
 * later updates. A failed write does not poison the queue; the next attempt can
 * retry the insert or continue with the conversation id already established.
 */
export function createSupportConversationPersister(
  dependencies: SupportConversationPersistenceDependencies,
) {
  let conversationId: string | null = null;
  let queue: Promise<boolean> = Promise.resolve(true);

  const persist = (
    messages: SupportConversationMessage[],
    handoff = false,
  ): Promise<boolean> => {
    const task = queue.then(async () => {
      const user = await dependencies.getUser();
      if (!user) return false;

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
      if (!createdId) {
        throw new Error("Support conversation was not created");
      }

      conversationId = createdId;
      return true;
    });

    // Keep the queue usable after a rejected write while preserving the
    // rejection for the caller that initiated that specific operation.
    queue = task.catch(() => false);
    return task;
  };

  return { persist };
}
