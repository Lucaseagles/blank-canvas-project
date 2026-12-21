import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPushPublicKey, subscribeToPush, unsubscribeFromPush } from "@/lib/push.functions";
import { toast } from "sonner";
import { useEffect, useState } from "react";

export function useWebPush() {
  const fetchPublicKey = useServerFn(getPushPublicKey);
  const subscribeFn = useServerFn(subscribeToPush);
  const unsubscribeFn = useServerFn(unsubscribeFromPush);

  const [isSupported, setIsSupported] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);

  useEffect(() => {
    let active = true;
    const checkSupport = async () => {
      const supported = typeof window !== "undefined"
        && window.isSecureContext
        && "serviceWorker" in navigator && "PushManager" in window
        && "Notification" in window;
      if (!active) return;
      setIsSupported(supported);

      if (supported) {
        try {
          setPermission(Notification.permission);
          const registration = await navigator.serviceWorker.register("/sw.js");
          const sub = await registration.pushManager.getSubscription();
          if (active) setSubscription(sub);
        } catch (error) {
          console.error("Push service worker unavailable:", error);
          if (active) setIsSupported(false);
        }
      }
      if (active) setIsReady(true);
    };

    void checkSupport();
    return () => { active = false; };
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
      const existingSubscription = await registration.pushManager.getSubscription();
      const sub = existingSubscription ?? await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: publicKey
      });

      const subJson = sub.toJSON();
      if (!subJson.endpoint || !subJson["keys"]?.["p256dh"] || !subJson["keys"]?.["auth"]) {
        if (!existingSubscription) await sub.unsubscribe();
        throw new Error("Invalid subscription format");
      }

      try {
        await subscribeFn({
          data: {
            endpoint: subJson.endpoint,
            p256dh: subJson["keys"]["p256dh"] as string,
            auth: subJson["keys"]["auth"] as string
          }
        });
      } catch (error) {
        // Roll back a newly created browser subscription if the server rejects
        // ownership or persistence. Do not destroy an existing local one.
        if (!existingSubscription) await sub.unsubscribe();
        throw error;
      }

      setSubscription(sub);
      return sub;
    },
    onSuccess: () => {
      toast.success("Notificações ativadas neste dispositivo.");
    },
    onError: (err: Error) => {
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
    isReady,
    permission,
    subscription,
    isSubscribed: !!subscription,
    subscribe: subscribeMutation.mutateAsync,
    unsubscribe: unsubscribeMutation.mutateAsync,
    isPending: subscribeMutation.isPending || unsubscribeMutation.isPending
  };
}
