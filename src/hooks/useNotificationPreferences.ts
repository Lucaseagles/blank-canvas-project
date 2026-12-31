import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getNotificationPreferences, updateNotificationPreferences } from "@/lib/push.functions";
import { useWebPush } from "./useWebPush";
import { toast } from "sonner";

const DEFAULT_PREFERENCES = {
  push_enabled: true,
  retention_enabled: false,
  retention_choice_at: null as string | null,
  frequency_cap_days: 1,
  updated_at: null as string | null
};

export function useNotificationPreferences(userId: string | null) {
  const queryClient = useQueryClient();
  const getPrefsFn = useServerFn(getNotificationPreferences);
  const updatePrefsFn = useServerFn(updateNotificationPreferences);
  const webPush = useWebPush();

  const preferencesQuery = useQuery({
    queryKey: ["notification-preferences", userId],
    queryFn: () => getPrefsFn(),
    enabled: !!userId,
    staleTime: 60_000
  });

  const updatePreferences = useMutation({
    mutationFn: async (data: {
      push_enabled?: boolean;
      retention_enabled?: boolean;
      frequency_cap_days?: number;
      togglePushSubscription?: boolean;
    }) => {
      if (!userId) throw new Error("Unauthorized");

      const { togglePushSubscription: _togglePushSubscription, ...apiData } = data;

      if (!data.togglePushSubscription) {
        return updatePrefsFn({ data: apiData });
      }

      if (data.push_enabled) {
        // Persist the device subscription first, then enable the account-level
        // preference. If the preference write fails, remove only a subscription
        // created by this attempt; preserve a device subscription that predated it.
        const hadSubscription = webPush.isSubscribed;
        await webPush.subscribe();
        try {
          return await updatePrefsFn({ data: apiData });
        } catch (error) {
          if (!hadSubscription) {
            try {
              await webPush.unsubscribe();
            } catch (rollbackError) {
              console.error("Push enable rollback failed:", rollbackError);
            }
          }
          throw error;
        }
      }

      // Disable the account preference first. If device unsubscription fails,
      // restore the subscription and the previous preference where possible.
      const saved = await updatePrefsFn({ data: apiData });
      try {
        await webPush.unsubscribe();
        return saved;
      } catch (error) {
        try {
          await webPush.subscribe();
          await updatePrefsFn({ data: { push_enabled: true } });
        } catch (rollbackError) {
          console.error("Push disable rollback failed:", rollbackError);
        }
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notification-preferences", userId] });
      toast.success("Preferências de notificação atualizadas.");
    },
    onError: (err: Error) => {
      toast.error("Não foi possível atualizar as preferências: " + err.message);
    }
  });

  return {
    preferences: preferencesQuery.data ?? DEFAULT_PREFERENCES,
    isLoading: !!userId && preferencesQuery.isLoading,
    error: preferencesQuery.error,
    refetch: preferencesQuery.refetch,
    updatePreferences,
    webPush
  };
}
