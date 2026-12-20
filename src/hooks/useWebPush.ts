import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPushPublicKey, subscribeToPush, unsubscribeFromPush } from "@/lib/push.functions";
import { toast } from "sonner";
import { useEffect, useState } from "react";

export function useWebPush() {
  const queryClient = useQueryClient();
  const fetchPublicKey = useServerFn(getPushPublicKey);
  const subscribeFn = useServerFn(subscribeToPush);
  const unsubscribeFn = useServerFn(unsubscribeFromPush);

  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);

  useEffect(() => {
    const checkSupport = async () => {
      const supported = typeof window !== "undefined"
        && window.isSecureContext
        && "serviceWorker" in navigator && "PushManager" in window
        && "Notification" in window;
      setIsSupported(supported);

      if (supported) {
        try {
          setPermission(Notification.permission);
          const registration = await navigator.serviceWorker.register("/sw.js");
          const sub = await registration.pushManager.getSubscription();
          setSubscription(sub);
        } catch (error) {
          console.error("Push service worker unavailable:", error);
          setIsSupported(false);
        }
      }
    };

    void checkSupport();
  }, []);

  const subscribeMutation = useMutation({
    mutationFn: async () => {
      if (!isSupported) throw new Error("Push not supported");
      if (Notification.permission !== "granted") {
        const result = await Notification.requestPermission();
        setPermission(result);
        if (result !== "granted") throw new Error("Permissão de notificações não concedida.");
      }

      const publicKey = await fetchPublicKey();
      if (!publicKey) throw new Error("Chave pública de notificações indisponível.");

      const registration = await navigator.serviceWorker.ready;
      const sub = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: publicKey
      });

      const subJson = sub.toJSON();
      if (!subJson.endpoint || !subJson['keys']?.['p256dh'] || !subJson['keys']?.['auth']) {
        throw new Error("Invalid subscription format");
      }

      await subscribeFn({
        data: {
          endpoint: subJson.endpoint,
          p256dh: subJson['keys']['p256dh'] as string,
          auth: subJson['keys']['auth'] as string
        }
      });

      setSubscription(sub);
      return sub;
    },
    onSuccess: () => {
      toast.success("Notificações ativadas neste dispositivo.");
    },
    onError: (err: any) => {
      console.error("Push subscription error:", err);
      toast.error(err.message || "Não foi possível ativar notificações.");
    }
  });

  const unsubscribeMutation = useMutation({
    mutationFn: async () => {
      if (!subscription) return;
      await unsubscribeFn({ data: { endpoint: subscription.endpoint } });
      await subscription.unsubscribe();
      setSubscription(null);
    },
    onSuccess: () => {
      toast.success("Notificações desativadas neste dispositivo.");
    },
    onError: () => {
      toast.error("Não foi possível desativar as notificações.");
    }
  });

  return {
    isSupported,
    permission,
    subscription,
    isSubscribed: !!subscription,
    // The caller must await subscription success before persisting preferences.
    subscribe: subscribeMutation.mutateAsync,
    unsubscribe: unsubscribeMutation.mutateAsync,
    isPending: subscribeMutation.isPending || unsubscribeMutation.isPending
  };
}
