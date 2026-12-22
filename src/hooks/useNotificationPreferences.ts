import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { updateNotificationPreferences } from "@/lib/push.functions";
import { useWebPush } from "./useWebPush";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function useNotificationPreferences(userId: string | null) {
  const queryClient = useQueryClient();
  const updatePrefsFn = useServerFn(updateNotificationPreferences);
  const webPush = useWebPush();

  const {
    data: preferences,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["notification-preferences", userId],
    queryFn: async () => {
      if (!userId) throw new Error("Unauthorized");
      const { data, error: queryError } = await supabase
        .from("notification_preferences")
        .select("push_enabled, retention_enabled")
        .eq("user_id", userId)
        .maybeSingle();
      if (queryError) throw queryError;
      return data;
    },
    enabled: !!userId,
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
          webPush.subscribe();
        } else {
          webPush.unsubscribe();
        }
      }

      const { togglePushSubscription, ...apiData } = data;
      return updatePrefsFn({ data: apiData });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notification-preferences", userId] });
    },
    onError: (err: Error) => {
      toast.error("Failed to update preferences: " + err.message);
    },
  });

  return {
    preferences,
    isLoading,
    error,
    updatePreferences,
    webPush,
  };
}
