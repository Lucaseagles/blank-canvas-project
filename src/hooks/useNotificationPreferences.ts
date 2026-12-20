import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getNotificationPreferences, updateNotificationPreferences } from "@/lib/push.functions";
import { useWebPush } from "./useWebPush";
import { toast } from "sonner";

const DEFAULT_PREFERENCES = {
  push_enabled: true,
  retention_enabled: true,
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

      if (data.togglePushSubscription) {
        if (data.push_enabled) {
          await webPush.subscribe();
        } else {
          await webPush.unsubscribe();
        }
      }

      const { togglePushSubscription: _togglePushSubscription, ...apiData } = data;
      return updatePrefsFn({ data: apiData });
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
