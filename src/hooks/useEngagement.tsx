import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toggleFavorite } from "@/lib/engagement.functions";
import { updateInterestScore } from "@/lib/personalization.functions";
import { useWebPush } from "@/hooks/useWebPush";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { trackDiscoveryEvent } from "@/lib/analytics";
import { Gift } from "lucide-react";
import React from "react";

export function useEngagement(productId: string, categoryId?: string | null) {
  const [isFavorited, setIsFavorited] = useState(false);
  const [isOptimistic, setIsOptimistic] = useState(false);
  const mutationGeneration = useRef(0);
  const toggleFavFn = useServerFn(toggleFavorite);
  const updateInterestFn = useServerFn(updateInterestScore);
  const webPush = useWebPush();

  useEffect(() => {
    let active = true;
    let authEventSeen = false;
    let initialized = false;
    const currentUserId = { value: null as string | null };
    const applySession = (nextUserId: string | null) => {
      if (!active) return;
      if (!initialized) {
        initialized = true;
        currentUserId.value = nextUserId;
        return;
      }
      if (currentUserId.value !== nextUserId) {
        currentUserId.value = nextUserId;
        mutationGeneration.current += 1;
        setIsFavorited(false);
        setIsOptimistic(false);
      }
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventSeen = true;
      applySession(session?.user?.id ?? null);
    });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (active && !authEventSeen) applySession(error ? null : data.session?.user?.id ?? null);
    });
    return () => {
      active = false;
      mutationGeneration.current += 1;
      subscription.unsubscribe();
    };
  }, []);


  const handleToggleFavorite = async (userId: string) => {
    const generation = ++mutationGeneration.current;
    const previousState = isFavorited;
    try {
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!auth.user || auth.user.id !== userId) return;
      setIsFavorited(!previousState);
      setIsOptimistic(true);

      const result = await toggleFavFn({ data: { productId, expectedUserId: userId } });
      const { data: currentAuth, error: currentAuthError } = await supabase.auth.getUser();
      if (generation !== mutationGeneration.current || currentAuthError || currentAuth.user?.id !== userId) return;
      setIsFavorited(result.favorited);
      void trackDiscoveryEvent("recommendation_click", { product_id: productId, action: result.favorited ? "favorite_added" : "favorite_removed", placement: window.location.pathname }, { productId, ...(categoryId ? { categoryId } : {}) });

      if (result.favorited && categoryId) {
        try {
          const { data: { session }, error: sessionError } = await supabase.auth.getSession();
          if (sessionError) throw sessionError;
          if (!session || session.user.id !== userId || !session.access_token) {
            throw new Error("Authenticated session is unavailable for interest tracking");
          }
          const tracked = await updateInterestFn({
            data: { userId, accessToken: session.access_token, categoryId, action: "favorite" },
          });
          if (!tracked.success) console.warn("Favorite interest signal was not recorded:", tracked.error);
        } catch (trackingError) {
          console.error("Favorite saved, but its interest signal could not be recorded:", trackingError);
        }
      }

      if (generation !== mutationGeneration.current) return;
      if (result.favorited) {
        const { data: referral } = await supabase.from('referrals').select('referral_code').eq('referrer_user_id', userId).maybeSingle();
        if (generation !== mutationGeneration.current) return;
        if (referral) {
          toast("Love this discovery?", {
            description: "Invite a friend to unlock early access protocols.",
            icon: React.createElement(Gift, { className: "w-4 h-4 text-primary" }),
            action: {
              label: "Invite Now",
              onClick: () => {
                const link = `${window.location.origin}/auth?ref=${referral.referral_code}`;
                if (navigator.share) navigator.share({ title: 'Heartful Helper Box', url: link });
                else {
                  navigator.clipboard.writeText(link);
                  toast.success("Referral link copied!");
                }
              }
            }
          });
        }

        if (webPush.isSupported && !webPush.isSubscribed) {
          toast("Activate Real-Time Signals?", {
            description: "Get notified when this product drops in price.",
            action: { label: "Enable", onClick: () => webPush.subscribe() }
          });
        }
      }
      toast.success(result.favorited ? "Saved to favorites" : "Removed from favorites");
    } catch (error) {
      if (generation === mutationGeneration.current) {
        setIsFavorited(previousState);
        toast.error("Failed to update favorites");
      }
    } finally {
      if (generation === mutationGeneration.current) setIsOptimistic(false);
    }
  };

  return {
    isFavorited,
    setIsFavorited,
    isOptimistic,
    handleToggleFavorite
  };
}
