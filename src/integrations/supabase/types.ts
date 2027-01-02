export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      ab_assignments: {
        Row: {
          assigned_at: string
          experiment_id: string
          id: string
          user_id: string
          variant: string
        }
        Insert: {
          assigned_at?: string
          experiment_id: string
          id?: string
          user_id: string
          variant: string
        }
        Update: {
          assigned_at?: string
          experiment_id?: string
          id?: string
          user_id?: string
          variant?: string
        }
        Relationships: [
          {
            foreignKeyName: "ab_assignments_experiment_id_fkey"
            columns: ["experiment_id"]
            isOneToOne: false
            referencedRelation: "ab_experiments"
            referencedColumns: ["id"]
          },
        ]
      }
      ab_experiments: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          target: Json
          variant_a: Json
          variant_b: Json
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          target?: Json
          variant_a?: Json
          variant_b?: Json
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          target?: Json
          variant_a?: Json
          variant_b?: Json
        }
        Relationships: []
      }
      admin_audit_log: {
        Row: {
          action_type: string
          actor_email: string | null
          actor_user_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          new_value: Json
          previous_value: Json
        }
        Insert: {
          action_type: string
          actor_email?: string | null
          actor_user_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          new_value?: Json
          previous_value?: Json
        }
        Update: {
          action_type?: string
          actor_email?: string | null
          actor_user_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          new_value?: Json
          previous_value?: Json
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          anonymous_id: string | null
          campaign_id: string | null
          category_id: string | null
          created_at: string
          event_name: string | null
          event_type: string
          follow_intent_platform: string | null
          id: string
          metadata: Json | null
          product_id: string | null
          session_id: string | null
          source: string | null
          user_id: string | null
        }
        Insert: {
          anonymous_id?: string | null
          campaign_id?: string | null
          category_id?: string | null
          created_at?: string
          event_name?: string | null
          event_type: string
          follow_intent_platform?: string | null
          id?: string
          metadata?: Json | null
          product_id?: string | null
          session_id?: string | null
          source?: string | null
          user_id?: string | null
        }
        Update: {
          anonymous_id?: string | null
          campaign_id?: string | null
          category_id?: string | null
          created_at?: string
          event_name?: string | null
          event_type?: string
          follow_intent_platform?: string | null
          id?: string
          metadata?: Json | null
          product_id?: string | null
          session_id?: string | null
          source?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      app_points_config: {
        Row: {
          action_key: string
          created_at: string | null
          description: string | null
          id: string
          points: number
          updated_at: string | null
        }
        Insert: {
          action_key: string
          created_at?: string | null
          description?: string | null
          id?: string
          points: number
          updated_at?: string | null
        }
        Update: {
          action_key?: string
          created_at?: string | null
          description?: string | null
          id?: string
          points?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      automation_logs: {
        Row: {
          context: Json | null
          id: string
          result: string | null
          rule_id: string
          status: string | null
          triggered_at: string | null
        }
        Insert: {
          context?: Json | null
          id?: string
          result?: string | null
          rule_id: string
          status?: string | null
          triggered_at?: string | null
        }
        Update: {
          context?: Json | null
          id?: string
          result?: string | null
          rule_id?: string
          status?: string | null
          triggered_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "automation_logs_rule_id_fkey"
            columns: ["rule_id"]
            isOneToOne: false
            referencedRelation: "automation_rules"
            referencedColumns: ["id"]
          },
        ]
      }
      automation_rules: {
        Row: {
          action_params: Json | null
          action_type: Database["public"]["Enums"]["automation_action_type"]
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          is_fully_automated: boolean | null
          name: string
          trigger_condition: Json | null
          trigger_type: Database["public"]["Enums"]["automation_trigger_type"]
          updated_at: string | null
        }
        Insert: {
          action_params?: Json | null
          action_type: Database["public"]["Enums"]["automation_action_type"]
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_fully_automated?: boolean | null
          name: string
          trigger_condition?: Json | null
          trigger_type: Database["public"]["Enums"]["automation_trigger_type"]
          updated_at?: string | null
        }
        Update: {
          action_params?: Json | null
          action_type?: Database["public"]["Enums"]["automation_action_type"]
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_fully_automated?: boolean | null
          name?: string
          trigger_condition?: Json | null
          trigger_type?: Database["public"]["Enums"]["automation_trigger_type"]
          updated_at?: string | null
        }
        Relationships: []
      }
      badges: {
        Row: {
          created_at: string | null
          criteria: Json
          description: string | null
          icon: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string | null
          criteria: Json
          description?: string | null
          icon?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string | null
          criteria?: Json
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      badges_config: {
        Row: {
          badge_key: string
          badge_name: string
          badge_text: string
          color: string | null
          icon: string | null
          id: string
          is_enabled: boolean
          threshold: Json | null
          updated_at: string
        }
        Insert: {
          badge_key: string
          badge_name: string
          badge_text: string
          color?: string | null
          icon?: string | null
          id?: string
          is_enabled?: boolean
          threshold?: Json | null
          updated_at?: string
        }
        Update: {
          badge_key?: string
          badge_name?: string
          badge_text?: string
          color?: string | null
          icon?: string | null
          id?: string
          is_enabled?: boolean
          threshold?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      banners: {
        Row: {
          audience_segment: string | null
          campaign_id: string | null
          created_at: string | null
          ends_at: string | null
          id: string
          image_url: string
          is_active: boolean | null
          link_url: string | null
          position: number | null
          starts_at: string | null
          target_category_id: string | null
          target_device: string | null
          target_product_id: string | null
          title: string
        }
        Insert: {
          audience_segment?: string | null
          campaign_id?: string | null
          created_at?: string | null
          ends_at?: string | null
          id?: string
          image_url: string
          is_active?: boolean | null
          link_url?: string | null
          position?: number | null
          starts_at?: string | null
          target_category_id?: string | null
          target_device?: string | null
          target_product_id?: string | null
          title: string
        }
        Update: {
          audience_segment?: string | null
          campaign_id?: string | null
          created_at?: string | null
          ends_at?: string | null
          id?: string
          image_url?: string
          is_active?: boolean | null
          link_url?: string | null
          position?: number | null
          starts_at?: string | null
          target_category_id?: string | null
          target_device?: string | null
          target_product_id?: string | null
          title?: string
        }
        Relationships: []
      }
      brand_identity: {
        Row: {
          display_name: string
          id: boolean
          updated_at: string
        }
        Insert: {
          display_name?: string
          id?: boolean
          updated_at?: string
        }
        Update: {
          display_name?: string
          id?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      bridge_videos: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          link: string
          platform: string
          product_id: string
          subtitle: string | null
          thumbnail: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          link: string
          platform: string
          product_id: string
          subtitle?: string | null
          thumbnail?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          link?: string
          platform?: string
          product_id?: string
          subtitle?: string | null
          thumbnail?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bridge_videos_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      browsing_history: {
        Row: {
          device_type: string | null
          duration_seconds: number
          id: string
          product_id: string
          user_id: string
          viewed_at: string
        }
        Insert: {
          device_type?: string | null
          duration_seconds?: number
          id?: string
          product_id: string
          user_id: string
          viewed_at?: string
        }
        Update: {
          device_type?: string | null
          duration_seconds?: number
          id?: string
          product_id?: string
          user_id?: string
          viewed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "browsing_history_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      bundle_products: {
        Row: {
          bundle_id: string
          created_at: string | null
          id: string
          position: number | null
          product_id: string
        }
        Insert: {
          bundle_id: string
          created_at?: string | null
          id?: string
          position?: number | null
          product_id: string
        }
        Update: {
          bundle_id?: string
          created_at?: string | null
          id?: string
          position?: number | null
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bundle_products_bundle_id_fkey"
            columns: ["bundle_id"]
            isOneToOne: false
            referencedRelation: "bundles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bundle_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      bundles: {
        Row: {
          bundle_discount_price: number | null
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          slug: string
          title: string
        }
        Insert: {
          bundle_discount_price?: number | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          slug: string
          title: string
        }
        Update: {
          bundle_discount_price?: number | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          slug?: string
          title?: string
        }
        Relationships: []
      }
      campaign_channels: {
        Row: {
          campaign_id: string
          channel: string
          config: Json
          id: string
          is_enabled: boolean
        }
        Insert: {
          campaign_id: string
          channel: string
          config?: Json
          id?: string
          is_enabled?: boolean
        }
        Update: {
          campaign_id?: string
          channel?: string
          config?: Json
          id?: string
          is_enabled?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "campaign_channels_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_products: {
        Row: {
          campaign_id: string
          id: string
          product_id: string
        }
        Insert: {
          campaign_id: string
          id?: string
          product_id: string
        }
        Update: {
          campaign_id?: string
          id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_products_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          audience_segment: string | null
          conditions: Json
          created_at: string
          description: string | null
          ends_at: string
          frequency_cap_per_day: number
          id: string
          min_interest_score: number | null
          name: string
          priority: number
          starts_at: string
          status: string
          updated_at: string
        }
        Insert: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          audience_segment?: string | null
          conditions?: Json
          created_at?: string
          description?: string | null
          ends_at: string
          frequency_cap_per_day?: number
          id?: string
          min_interest_score?: number | null
          name: string
          priority?: number
          starts_at: string
          status?: string
          updated_at?: string
        }
        Update: {
          audience_segment?: string | null
          conditions?: Json
          created_at?: string
          description?: string | null
          ends_at?: string
          frequency_cap_per_day?: number
          id?: string
          min_interest_score?: number | null
          name?: string
          priority?: number
          starts_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          color: string | null
          created_at: string | null
          description: string | null
          display_order: number
          icon: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          name: string
          parent_id: string | null
          slug: string
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name: string
          parent_id?: string | null
          slug: string
        }
        Update: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name?: string
          parent_id?: string | null
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      category_highlights: {
        Row: {
          calculated_at: string
          category_id: string
          created_at: string
          id: string
          is_manual_override: boolean
          offer_score: number
          product_id: string
          rank: number
          updated_at: string
        }
        Insert: {
          calculated_at?: string
          category_id: string
          created_at?: string
          id?: string
          is_manual_override?: boolean
          offer_score?: number
          product_id: string
          rank: number
          updated_at?: string
        }
        Update: {
          calculated_at?: string
          category_id?: string
          created_at?: string
          id?: string
          is_manual_override?: boolean
          offer_score?: number
          product_id?: string
          rank?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "category_highlights_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "category_highlights_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_candidates: {
        Row: {
          collection_id: string
          id: string
          matched_signal: Json
          priority: number
          product_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          suggested_at: string
        }
        Insert: {
          collection_id: string
          id?: string
          matched_signal?: Json
          priority?: number
          product_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          suggested_at?: string
        }
        Update: {
          collection_id?: string
          id?: string
          matched_signal?: Json
          priority?: number
          product_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          suggested_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_candidates_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "curated_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_candidates_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_items: {
        Row: {
          collection_id: string
          created_at: string
          id: string
          position: number
          product_id: string
        }
        Insert: {
          collection_id: string
          created_at?: string
          id?: string
          position?: number
          product_id: string
        }
        Update: {
          collection_id?: string
          created_at?: string
          id?: string
          position?: number
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_items_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "curated_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      compliance_audit_log: {
        Row: {
          detected_at: string | null
          id: string
          marketplace_id: string | null
          product_id: string | null
          rule_key: string
          violation_detail: string | null
        }
        Insert: {
          detected_at?: string | null
          id?: string
          marketplace_id?: string | null
          product_id?: string | null
          rule_key: string
          violation_detail?: string | null
        }
        Update: {
          detected_at?: string | null
          id?: string
          marketplace_id?: string | null
          product_id?: string | null
          rule_key?: string
          violation_detail?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "compliance_audit_log_marketplace_id_fkey"
            columns: ["marketplace_id"]
            isOneToOne: false
            referencedRelation: "marketplaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compliance_audit_log_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      compliance_rules: {
        Row: {
          id: string
          is_enforced: boolean
          marketplace_id: string
          notes: string | null
          reviewed_at: string | null
          rule_key: string
          rule_value: Json
          source_url: string | null
        }
        Insert: {
          id?: string
          is_enforced?: boolean
          marketplace_id: string
          notes?: string | null
          reviewed_at?: string | null
          rule_key: string
          rule_value?: Json
          source_url?: string | null
        }
        Update: {
          id?: string
          is_enforced?: boolean
          marketplace_id?: string
          notes?: string | null
          reviewed_at?: string | null
          rule_key?: string
          rule_value?: Json
          source_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "compliance_rules_marketplace_id_fkey"
            columns: ["marketplace_id"]
            isOneToOne: false
            referencedRelation: "marketplaces"
            referencedColumns: ["id"]
          },
        ]
      }
      content_affinity_log: {
        Row: {
          affinity_score: number
          content_id: string
          created_at: string
          id: string
          notified: boolean
          user_id: string
        }
        Insert: {
          affinity_score: number
          content_id: string
          created_at?: string
          id?: string
          notified?: boolean
          user_id: string
        }
        Update: {
          affinity_score?: number
          content_id?: string
          created_at?: string
          id?: string
          notified?: boolean
          user_id?: string
        }
        Relationships: []
      }
      content_notification_queue: {
        Row: {
          content_id: string
          content_type: string
          created_at: string
          error_message: string | null
          id: string
          processed_at: string | null
          status: string
        }
        Insert: {
          content_id: string
          content_type: string
          created_at?: string
          error_message?: string | null
          id?: string
          processed_at?: string | null
          status?: string
        }
        Update: {
          content_id?: string
          content_type?: string
          created_at?: string
          error_message?: string | null
          id?: string
          processed_at?: string | null
          status?: string
        }
        Relationships: []
      }
      curated_collections: {
        Row: {
          candidate_rules: Json
          collection_type: string
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          candidate_rules?: Json
          collection_type?: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          candidate_rules?: Json
          collection_type?: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      customer_coupons: {
        Row: {
          category_id: string | null
          code: string
          created_at: string
          description: string | null
          discount_type: string
          discount_value: number
          id: string
          is_active: boolean
          is_real: boolean
          marketplace_id: string
          max_uses: number | null
          product_id: string | null
          updated_at: string
          used_count: number
          valid_from: string
          valid_until: string | null
        }
        Insert: {
          category_id?: string | null
          code: string
          created_at?: string
          description?: string | null
          discount_type: string
          discount_value: number
          id?: string
          is_active?: boolean
          is_real?: boolean
          marketplace_id: string
          max_uses?: number | null
          product_id?: string | null
          updated_at?: string
          used_count?: number
          valid_from?: string
          valid_until?: string | null
        }
        Update: {
          category_id?: string | null
          code?: string
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean
          is_real?: boolean
          marketplace_id?: string
          max_uses?: number | null
          product_id?: string | null
          updated_at?: string
          used_count?: number
          valid_from?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_coupons_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_coupons_marketplace_id_fkey"
            columns: ["marketplace_id"]
            isOneToOne: false
            referencedRelation: "marketplaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_coupons_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      external_channel_metrics: {
        Row: {
          channel_id: string | null
          collected_at: string
          id: string
          metric_type: string
          value: number
        }
        Insert: {
          channel_id?: string | null
          collected_at?: string
          id?: string
          metric_type: string
          value: number
        }
        Update: {
          channel_id?: string | null
          collected_at?: string
          id?: string
          metric_type?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "external_channel_metrics_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "social_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          created_at: string | null
          hub_product_id: string | null
          id: string
          product_id: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          hub_product_id?: string | null
          id?: string
          product_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          hub_product_id?: string | null
          id?: string
          product_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "favorites_hub_product_id_fkey"
            columns: ["hub_product_id"]
            isOneToOne: false
            referencedRelation: "hub_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          id: string
          is_enabled: boolean
          key: string
          updated_at: string
        }
        Insert: {
          id?: string
          is_enabled?: boolean
          key: string
          updated_at?: string
        }
        Update: {
          id?: string
          is_enabled?: boolean
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      feed_mix_config: {
        Row: {
          discovery_pct: number
          id: string
          related_pct: number
          relevant_pct: number
          updated_at: string | null
        }
        Insert: {
          discovery_pct?: number
          id?: string
          related_pct?: number
          relevant_pct?: number
          updated_at?: string | null
        }
        Update: {
          discovery_pct?: number
          id?: string
          related_pct?: number
          relevant_pct?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      hidden_from_recently_viewed: {
        Row: {
          hidden_at: string
          hub_product_id: string | null
          id: string
          product_id: string | null
          user_id: string
          video_id: string | null
        }
        Insert: {
          hidden_at?: string
          hub_product_id?: string | null
          id?: string
          product_id?: string | null
          user_id: string
          video_id?: string | null
        }
        Update: {
          hidden_at?: string
          hub_product_id?: string | null
          id?: string
          product_id?: string | null
          user_id?: string
          video_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hidden_from_recently_viewed_hub_product_id_fkey"
            columns: ["hub_product_id"]
            isOneToOne: false
            referencedRelation: "hub_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hidden_from_recently_viewed_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      home_modules_config: {
        Row: {
          config: Json
          display_order: number
          id: string
          is_enabled: boolean
          module_key: string
          module_name: string
          updated_at: string
        }
        Insert: {
          config?: Json
          display_order?: number
          id?: string
          is_enabled?: boolean
          module_key: string
          module_name: string
          updated_at?: string
        }
        Update: {
          config?: Json
          display_order?: number
          id?: string
          is_enabled?: boolean
          module_key?: string
          module_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      integration_credential_fields: {
        Row: {
          field_key: string
          field_type: string
          label: string
          platform_id: string
          required: boolean
        }
        Insert: {
          field_key: string
          field_type: string
          label: string
          platform_id: string
          required?: boolean
        }
        Update: {
          field_key?: string
          field_type?: string
          label?: string
          platform_id?: string
          required?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "integration_credential_fields_platform_id_fkey"
            columns: ["platform_id"]
            isOneToOne: false
            referencedRelation: "integration_platforms"
            referencedColumns: ["id"]
          },
        ]
      }
      integration_credentials: {
        Row: {
          created_at: string
          id: string
          last_checked_at: string | null
          last_error: string | null
          platform_id: string
          secret_refs: Json
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          platform_id: string
          secret_refs?: Json
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          platform_id?: string
          secret_refs?: Json
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "integration_credentials_platform_id_fkey"
            columns: ["platform_id"]
            isOneToOne: true
            referencedRelation: "integration_platforms"
            referencedColumns: ["id"]
          },
        ]
      }
      integration_platforms: {
        Row: {
          active: boolean
          capabilities: Json
          category: string
          created_at: string
          id: string
          lifecycle_status: string
          name: string
          rules: Json
          updated_at: string
        }
        Insert: {
          active?: boolean
          capabilities?: Json
          category: string
          created_at?: string
          id: string
          lifecycle_status: string
          name: string
          rules?: Json
          updated_at?: string
        }
        Update: {
          active?: boolean
          capabilities?: Json
          category?: string
          created_at?: string
          id?: string
          lifecycle_status?: string
          name?: string
          rules?: Json
          updated_at?: string
        }
        Relationships: []
      }
      marketplaces: {
        Row: {
          affiliate_link_structure: string | null
          api_config: Json | null
          api_status: string | null
          created_at: string | null
          icon: string | null
          id: string
          name: string
          slug: string
          status: string | null
          updated_at: string
        }
        Insert: {
          affiliate_link_structure?: string | null
          api_config?: Json | null
          api_status?: string | null
          created_at?: string | null
          icon?: string | null
          id?: string
          name: string
          slug: string
          status?: string | null
          updated_at?: string
        }
        Update: {
          affiliate_link_structure?: string | null
          api_config?: Json | null
          api_status?: string | null
          created_at?: string | null
          icon?: string | null
          id?: string
          name?: string
          slug?: string
          status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      missions: {
        Row: {
          created_at: string | null
          criteria: Json
          description: string | null
          id: string
          is_active: boolean | null
          reward_points: number | null
          title: string
        }
        Insert: {
          created_at?: string | null
          criteria: Json
          description?: string | null
          id?: string
          is_active?: boolean | null
          reward_points?: number | null
          title: string
        }
        Update: {
          created_at?: string | null
          criteria?: Json
          description?: string | null
          id?: string
          is_active?: boolean | null
          reward_points?: number | null
          title?: string
        }
        Relationships: []
      }
      notification_logs: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          payload: Json
          sent_at: string | null
          status: string
          type: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          payload?: Json
          sent_at?: string | null
          status?: string
          type: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          payload?: Json
          sent_at?: string | null
          status?: string
          type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          created_at: string
          frequency_cap_days: number
          id: string
          last_retention_sent_at: string | null
          push_enabled: boolean
          retention_choice_at: string | null
          retention_enabled: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          frequency_cap_days?: number
          id?: string
          last_retention_sent_at?: string | null
          push_enabled?: boolean
          retention_choice_at?: string | null
          retention_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          frequency_cap_days?: number
          id?: string
          last_retention_sent_at?: string | null
          push_enabled?: boolean
          retention_choice_at?: string | null
          retention_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notification_templates: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          template: string
          type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          template: string
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          template?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string | null
          id: string
          product_id: string | null
          read: boolean | null
          title: string
          type: string
          user_id: string | null
        }
        Insert: {
          body: string
          created_at?: string | null
          id?: string
          product_id?: string | null
          read?: boolean | null
          title: string
          type: string
          user_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string | null
          id?: string
          product_id?: string | null
          read?: boolean | null
          title?: string
          type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      offer_groups: {
        Row: {
          canonical_title: string
          created_at: string
          featured_ends_at: string | null
          featured_priority: number
          featured_starts_at: string | null
          id: string
          is_featured_on_hub: boolean
          updated_at: string
        }
        Insert: {
          canonical_title: string
          created_at?: string
          featured_ends_at?: string | null
          featured_priority?: number
          featured_starts_at?: string | null
          id?: string
          is_featured_on_hub?: boolean
          updated_at?: string
        }
        Update: {
          canonical_title?: string
          created_at?: string
          featured_ends_at?: string | null
          featured_priority?: number
          featured_starts_at?: string | null
          id?: string
          is_featured_on_hub?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      offer_products: {
        Row: {
          created_at: string
          id: string
          offer_id: string
          product_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          offer_id: string
          product_id: string
        }
        Update: {
          created_at?: string
          id?: string
          offer_id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "offer_products_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "offer_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offer_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunity_alerts: {
        Row: {
          created_at: string
          id: string
          opportunity_type: string
          priority: number
          reasons: Json
          recommended_action: string
          score: number
          source_id: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          opportunity_type: string
          priority?: number
          reasons?: Json
          recommended_action: string
          score?: number
          source_id: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          opportunity_type?: string
          priority?: number
          reasons?: Json
          recommended_action?: string
          score?: number
          source_id?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      personalization_weights: {
        Row: {
          id: string
          signal_key: string
          updated_at: string
          weight: number | null
        }
        Insert: {
          id?: string
          signal_key: string
          updated_at?: string
          weight?: number | null
        }
        Update: {
          id?: string
          signal_key?: string
          updated_at?: string
          weight?: number | null
        }
        Relationships: []
      }
      point_transactions: {
        Row: {
          created_at: string | null
          event_reference_id: string | null
          id: string
          points: number
          reason: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          event_reference_id?: string | null
          id?: string
          points: number
          reason: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          event_reference_id?: string | null
          id?: string
          points?: number
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      popup_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          popup_rule_id: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          popup_rule_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          popup_rule_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "popup_events_popup_rule_id_fkey"
            columns: ["popup_rule_id"]
            isOneToOne: false
            referencedRelation: "popup_rules"
            referencedColumns: ["id"]
          },
        ]
      }
      popup_rules: {
        Row: {
          audience_segment: string | null
          conditions: Json
          content: Json
          cooldown_minutes: number
          created_at: string
          cta_label: string | null
          cta_target: string | null
          ends_at: string | null
          frequency_cap_per_day: number
          id: string
          is_active: boolean
          name: string
          priority: number
          starts_at: string | null
          trigger_type: string
        }
        Insert: {
          audience_segment?: string | null
          conditions?: Json
          content?: Json
          cooldown_minutes?: number
          created_at?: string
          cta_label?: string | null
          cta_target?: string | null
          ends_at?: string | null
          frequency_cap_per_day?: number
          id?: string
          is_active?: boolean
          name: string
          priority?: number
          starts_at?: string | null
          trigger_type: string
        }
        Update: {
          audience_segment?: string | null
          conditions?: Json
          content?: Json
          cooldown_minutes?: number
          created_at?: string
          cta_label?: string | null
          cta_target?: string | null
          ends_at?: string | null
          frequency_cap_per_day?: number
          id?: string
          is_active?: boolean
          name?: string
          priority?: number
          starts_at?: string | null
          trigger_type?: string
        }
        Relationships: []
      }
      price_alerts: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          product_id: string
          target_price: number
          triggered_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          product_id: string
          target_price: number
          triggered_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          product_id?: string
          target_price?: number
          triggered_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_alerts_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      price_history: {
        Row: {
          id: string
          price: number
          product_id: string | null
          recorded_at: string | null
        }
        Insert: {
          id?: string
          price: number
          product_id?: string | null
          recorded_at?: string | null
        }
        Update: {
          id?: string
          price?: number
          product_id?: string | null
          recorded_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "price_history_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_relationships: {
        Row: {
          created_at: string | null
          id: string
          product_id: string
          related_product_id: string
          type: Database["public"]["Enums"]["relationship_type"]
        }
        Insert: {
          created_at?: string | null
          id?: string
          product_id: string
          related_product_id: string
          type: Database["public"]["Enums"]["relationship_type"]
        }
        Update: {
          created_at?: string | null
          id?: string
          product_id?: string
          related_product_id?: string
          type?: Database["public"]["Enums"]["relationship_type"]
        }
        Relationships: [
          {
            foreignKeyName: "product_relationships_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_relationships_related_product_id_fkey"
            columns: ["related_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          affiliate_url: string | null
          category_id: string | null
          created_at: string | null
          current_price: number | null
          demand_score: number
          description: string | null
          discount: number | null
          external_product_id: string | null
          flash_deal_ends_at: string | null
          free_shipping: boolean
          id: string
          images: string[] | null
          is_best_offer: boolean | null
          marketplace_id: string | null
          offer_group_id: string | null
          offer_score: number | null
          previous_price: number | null
          rating: number | null
          review_count: number | null
          search_vector: unknown
          slug: string | null
          status: string | null
          title: string
          trend_velocity: number
          updated_at: string | null
        }
        Insert: {
          affiliate_url?: string | null
          category_id?: string | null
          created_at?: string | null
          current_price?: number | null
          demand_score?: number
          description?: string | null
          discount?: number | null
          external_product_id?: string | null
          flash_deal_ends_at?: string | null
          free_shipping?: boolean
          id?: string
          images?: string[] | null
          is_best_offer?: boolean | null
          marketplace_id?: string | null
          offer_group_id?: string | null
          offer_score?: number | null
          previous_price?: number | null
          rating?: number | null
          review_count?: number | null
          search_vector?: unknown
          slug?: string | null
          status?: string | null
          title: string
          trend_velocity?: number
          updated_at?: string | null
        }
        Update: {
          affiliate_url?: string | null
          category_id?: string | null
          created_at?: string | null
          current_price?: number | null
          demand_score?: number
          description?: string | null
          discount?: number | null
          external_product_id?: string | null
          flash_deal_ends_at?: string | null
          free_shipping?: boolean
          id?: string
          images?: string[] | null
          is_best_offer?: boolean | null
          marketplace_id?: string | null
          offer_group_id?: string | null
          offer_score?: number | null
          previous_price?: number | null
          rating?: number | null
          review_count?: number | null
          search_vector?: unknown
          slug?: string | null
          status?: string | null
          title?: string
          trend_velocity?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_marketplace_id_fkey"
            columns: ["marketplace_id"]
            isOneToOne: false
            referencedRelation: "marketplaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_offer_group_id_fkey"
            columns: ["offer_group_id"]
            isOneToOne: false
            referencedRelation: "offer_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          current_tier_id: string | null
          display_name: string | null
          id: string
          is_banned: boolean
          location_city: string | null
          location_state: string | null
          role: string | null
          show_on_leaderboard: boolean
          total_referrals: number
          updated_at: string | null
          user_id: string | null
          whatsapp_opt_in: boolean
          whatsapp_opt_in_at: string | null
          whatsapp_opt_in_source: string | null
        }
        Insert: {
          created_at?: string | null
          current_tier_id?: string | null
          display_name?: string | null
          id?: string
          is_banned?: boolean
          location_city?: string | null
          location_state?: string | null
          role?: string | null
          show_on_leaderboard?: boolean
          total_referrals?: number
          updated_at?: string | null
          user_id?: string | null
          whatsapp_opt_in?: boolean
          whatsapp_opt_in_at?: string | null
          whatsapp_opt_in_source?: string | null
        }
        Update: {
          created_at?: string | null
          current_tier_id?: string | null
          display_name?: string | null
          id?: string
          is_banned?: boolean
          location_city?: string | null
          location_state?: string | null
          role?: string | null
          show_on_leaderboard?: boolean
          total_referrals?: number
          updated_at?: string | null
          user_id?: string | null
          whatsapp_opt_in?: boolean
          whatsapp_opt_in_at?: string | null
          whatsapp_opt_in_source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_current_tier_id_fkey"
            columns: ["current_tier_id"]
            isOneToOne: false
            referencedRelation: "referral_tiers"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string | null
          created_at: string
          endpoint: string
          id: string
          p256dh: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          auth?: string | null
          created_at?: string
          endpoint: string
          id?: string
          p256dh?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          auth?: string | null
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      recently_shown: {
        Row: {
          id: string
          product_id: string
          shown_at: string | null
          user_id: string
        }
        Insert: {
          id?: string
          product_id: string
          shown_at?: string | null
          user_id: string
        }
        Update: {
          id?: string
          product_id?: string
          shown_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recently_shown_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      recommendation_config: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value?: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      referral_events: {
        Row: {
          campaign_id: string | null
          created_at: string
          id: string
          invited_user_id: string | null
          referral_id: string
          status: string
          updated_at: string
        }
        Insert: {
          campaign_id?: string | null
          created_at?: string
          id?: string
          invited_user_id?: string | null
          referral_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          campaign_id?: string | null
          created_at?: string
          id?: string
          invited_user_id?: string | null
          referral_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_events_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_milestones: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          name: string
          reward_type: string
          target_activations: number
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          reward_type: string
          target_activations: number
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          reward_type?: string
          target_activations?: number
        }
        Relationships: []
      }
      referral_tiers: {
        Row: {
          badge_id: string | null
          color: string
          created_at: string
          display_order: number
          icon: string
          id: string
          is_active: boolean
          min_referrals: number
          reward_description: string
          tier_key: string
          tier_name: string
          updated_at: string
        }
        Insert: {
          badge_id?: string | null
          color?: string
          created_at?: string
          display_order?: number
          icon?: string
          id?: string
          is_active?: boolean
          min_referrals: number
          reward_description: string
          tier_key: string
          tier_name: string
          updated_at?: string
        }
        Update: {
          badge_id?: string | null
          color?: string
          created_at?: string
          display_order?: number
          icon?: string
          id?: string
          is_active?: boolean
          min_referrals?: number
          reward_description?: string
          tier_key?: string
          tier_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_tiers_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          created_at: string
          id: string
          referral_code: string
          referrer_user_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          referral_code: string
          referrer_user_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          referral_code?: string
          referrer_user_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      scheduled_posts: {
        Row: {
          campaign_id: string | null
          orchestration_id: string | null
          channels: string[]
          content_id: string
          content_type: string
          created_at: string
          created_by: string | null
          error_message: string | null
          id: string
          message_template: string | null
          published_at: string | null
          scheduled_for: string
          status: string
        }
        Insert: {
          campaign_id?: string | null
          orchestration_id?: string | null
          channels?: string[]
          content_id: string
          content_type: string
          created_at?: string
          created_by?: string | null
          error_message?: string | null
          id?: string
          message_template?: string | null
          published_at?: string | null
          scheduled_for: string
          status?: string
        }
        Update: {
          campaign_id?: string | null
          orchestration_id?: string | null
          channels?: string[]
          content_id?: string
          content_type?: string
          created_at?: string
          created_by?: string | null
          error_message?: string | null
          id?: string
          message_template?: string | null
          published_at?: string | null
          scheduled_for?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "scheduled_posts_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_posts_orchestration_id_fkey"
            columns: ["orchestration_id"]
            isOneToOne: false
            referencedRelation: "strategy_orchestrations"
            referencedColumns: ["id"]
          },
        ]
      }
      consumer_navigation_items: {
        Row: {
          created_at: string
          display_order: number
          href: string
          icon_key: string
          id: string
          is_enabled: boolean
          item_key: string
          label: string
          show_in_quick_actions: boolean
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_order?: number
          href: string
          icon_key: string
          id?: string
          is_enabled?: boolean
          item_key: string
          label: string
          show_in_quick_actions?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number
          href?: string
          icon_key?: string
          id?: string
          is_enabled?: boolean
          item_key?: string
          label?: string
          show_in_quick_actions?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      search_history: {
        Row: {
          created_at: string
          id: string
          query: string
          result_count: number
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          query: string
          result_count?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          query?: string
          result_count?: number
          user_id?: string
        }
        Relationships: []
      }
      search_synonyms: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          synonym: string
          term: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          synonym: string
          term: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          synonym?: string
          term?: string
          updated_at?: string
        }
        Relationships: []
      }
      social_channel_strategies: {
        Row: {
          audience_segment: string | null
          campaign_id: string | null
          category_id: string | null
          channel_id: string
          collection_id: string | null
          content_pillars: string[]
          created_at: string
          cta: string | null
          id: string
          is_active: boolean
          name: string
          objective: string
          posting_frequency_per_week: number
          preferred_formats: string[]
          priority: number
          updated_at: string
        }
        Insert: {
          audience_segment?: string | null
          campaign_id?: string | null
          category_id?: string | null
          channel_id: string
          collection_id?: string | null
          content_pillars?: string[]
          created_at?: string
          cta?: string | null
          id?: string
          is_active?: boolean
          name: string
          objective?: string
          posting_frequency_per_week?: number
          preferred_formats?: string[]
          priority?: number
          updated_at?: string
        }
        Update: {
          audience_segment?: string | null
          campaign_id?: string | null
          category_id?: string | null
          channel_id?: string
          collection_id?: string | null
          content_pillars?: string[]
          created_at?: string
          cta?: string | null
          id?: string
          is_active?: boolean
          name?: string
          objective?: string
          posting_frequency_per_week?: number
          preferred_formats?: string[]
          priority?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_channel_strategies_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_channel_strategies_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_channel_strategies_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "social_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_channel_strategies_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "curated_collections"
            referencedColumns: ["id"]
          },
        ]
      }
      social_channels: {
        Row: {
          channel_name: string
          channel_url: string
          created_at: string
          icon: string | null
          id: string
          is_active: boolean
          platform: string
          updated_at: string
        }
        Insert: {
          channel_name: string
          channel_url: string
          created_at?: string
          icon?: string | null
          id?: string
          is_active?: boolean
          platform: string
          updated_at?: string
        }
        Update: {
          channel_name?: string
          channel_url?: string
          created_at?: string
          icon?: string | null
          id?: string
          is_active?: boolean
          platform?: string
          updated_at?: string
        }
        Relationships: []
      }
      social_proof_config: {
        Row: {
          adaptive_priority_enabled: boolean
          allowed_event_types: string[] | null
          content_affinity_threshold: number
          counter_window_hours: number
          created_at: string
          enabled_formats: string[] | null
          hybrid_simulation_enabled: boolean
          id: string
          is_enabled: boolean
          low_volume_threshold: number
          min_events_for_counter: number
          min_interval_seconds: number
          recency_window_minutes: number
          show_aggregated_counters: boolean
          show_location: boolean
          simulated_volume_boost: number
          updated_at: string
        }
        Insert: {
          adaptive_priority_enabled?: boolean
          allowed_event_types?: string[] | null
          content_affinity_threshold?: number
          counter_window_hours?: number
          created_at?: string
          enabled_formats?: string[] | null
          hybrid_simulation_enabled?: boolean
          id?: string
          is_enabled?: boolean
          low_volume_threshold?: number
          min_events_for_counter?: number
          min_interval_seconds?: number
          recency_window_minutes?: number
          show_aggregated_counters?: boolean
          show_location?: boolean
          simulated_volume_boost?: number
          updated_at?: string
        }
        Update: {
          adaptive_priority_enabled?: boolean
          allowed_event_types?: string[] | null
          content_affinity_threshold?: number
          counter_window_hours?: number
          created_at?: string
          enabled_formats?: string[] | null
          hybrid_simulation_enabled?: boolean
          id?: string
          is_enabled?: boolean
          low_volume_threshold?: number
          min_events_for_counter?: number
          min_interval_seconds?: number
          recency_window_minutes?: number
          show_aggregated_counters?: boolean
          show_location?: boolean
          simulated_volume_boost?: number
          updated_at?: string
        }
        Relationships: []
      }
      strategy_orchestration_items: {
        Row: {
          created_at: string
          id: string
          orchestration_id: string
          position: number
          strategy_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          orchestration_id: string
          position?: number
          strategy_id: string
        }
        Update: {
          created_at?: string
          id?: string
          orchestration_id?: string
          position?: number
          strategy_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "strategy_orchestration_items_orchestration_id_fkey"
            columns: ["orchestration_id"]
            isOneToOne: false
            referencedRelation: "strategy_orchestrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "strategy_orchestration_items_strategy_id_fkey"
            columns: ["strategy_id"]
            isOneToOne: false
            referencedRelation: "social_channel_strategies"
            referencedColumns: ["id"]
          },
        ]
      }
      strategy_orchestrations: {
        Row: {
          created_at: string
          created_by: string
          id: string
          name: string
          notes: string | null
          objective: string
          plan: Json
          priority: number
          scheduled_end: string | null
          scheduled_start: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          name: string
          notes?: string | null
          objective?: string
          plan?: Json
          priority?: number
          scheduled_end?: string | null
          scheduled_start?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          notes?: string | null
          objective?: string
          plan?: Json
          priority?: number
          scheduled_end?: string | null
          scheduled_start?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      support_ai_config: {
        Row: {
          config_key: string
          config_value: Json
          id: string
          updated_at: string
        }
        Insert: {
          config_key: string
          config_value: Json
          id?: string
          updated_at?: string
        }
        Update: {
          config_key?: string
          config_value?: Json
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      support_chat_log: {
        Row: {
          ai_confidence: number | null
          ai_model: string | null
          ai_used: boolean
          confidence_score: number | null
          created_at: string
          id: string
          matched_article_id: string | null
          question: string
          session_id: string
          source: string
          user_id: string | null
        }
        Insert: {
          ai_confidence?: number | null
          ai_model?: string | null
          ai_used?: boolean
          confidence_score?: number | null
          created_at?: string
          id?: string
          matched_article_id?: string | null
          question: string
          session_id: string
          source?: string
          user_id?: string | null
        }
        Update: {
          ai_confidence?: number | null
          ai_model?: string | null
          ai_used?: boolean
          confidence_score?: number | null
          created_at?: string
          id?: string
          matched_article_id?: string | null
          question?: string
          session_id?: string
          source?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_chat_log_matched_article_id_fkey"
            columns: ["matched_article_id"]
            isOneToOne: false
            referencedRelation: "support_faq"
            referencedColumns: ["id"]
          },
        ]
      }
      support_conversations: {
        Row: {
          assigned_to: string | null
          resolved_at: string | null
          resolved_by: string | null
          resolution_reason: string | null
          created_at: string
          id: string
          messages: Json
          resolved: boolean
          updated_at: string
          user_id: string
          whatsapp_handoff: boolean
        }
        Insert: {
          assigned_to?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          resolution_reason?: string | null
          created_at?: string
          id?: string
          messages?: Json
          resolved?: boolean
          updated_at?: string
          user_id: string
          whatsapp_handoff?: boolean
        }
        Update: {
          assigned_to?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          resolution_reason?: string | null
          created_at?: string
          id?: string
          messages?: Json
          resolved?: boolean
          updated_at?: string
          user_id?: string
          whatsapp_handoff?: boolean
        }
        Relationships: []
      }
      support_conversation_replies: {
        Row: {
          author_user_id: string | null
          body: string
          conversation_id: string
          created_at: string
          id: string
        }
        Insert: {
          author_user_id?: string | null
          body: string
          conversation_id: string
          created_at?: string
          id?: string
        }
        Update: {
          author_user_id?: string | null
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_conversation_replies_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "support_conversations"
            referencedColumns: ["id"]
          }
        ]
      }
      support_faq: {
        Row: {
          answer: string
          created_at: string
          id: string
          is_active: boolean
          keywords: string[] | null
          priority: number
          question: string
        }
        Insert: {
          answer: string
          created_at?: string
          id?: string
          is_active?: boolean
          keywords?: string[] | null
          priority?: number
          question: string
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          is_active?: boolean
          keywords?: string[] | null
          priority?: number
          question?: string
        }
        Relationships: []
      }
      telegram_config: {
        Row: {
          bot_token_secret_ref: string | null
          channel_id: string | null
          created_at: string
          id: string
          is_active: boolean
          updated_at: string
        }
        Insert: {
          bot_token_secret_ref?: string | null
          channel_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          updated_at?: string
        }
        Update: {
          bot_token_secret_ref?: string | null
          channel_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      telegram_messages: {
        Row: {
          created_at: string
          id: string
          message_text: string
          product_id: string | null
          sent_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          message_text: string
          product_id?: string | null
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          message_text?: string
          product_id?: string | null
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "telegram_messages_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      user_badges: {
        Row: {
          badge_id: string
          earned_at: string | null
          id: string
          user_id: string
        }
        Insert: {
          badge_id: string
          earned_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          badge_id?: string
          earned_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_interests: {
        Row: {
          category_id: string
          id: string
          score: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          category_id: string
          id?: string
          score?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          category_id?: string
          id?: string
          score?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_interests_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      user_missions: {
        Row: {
          completed_at: string | null
          created_at: string | null
          id: string
          mission_id: string
          progress: Json | null
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          id?: string
          mission_id: string
          progress?: Json | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          id?: string
          mission_id?: string
          progress?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_missions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "missions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_points: {
        Row: {
          id: string
          last_activity_at: string | null
          points: number | null
          streak_count: number | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          id?: string
          last_activity_at?: string | null
          points?: number | null
          streak_count?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          id?: string
          last_activity_at?: string | null
          points?: number | null
          streak_count?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          show_in_social_proof: boolean
          created_at: string
          id: string
          preferred_categories: string[] | null
          preferred_marketplaces: string[] | null
          price_range_max: number | null
          price_range_min: number | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          show_in_social_proof?: boolean
          preferred_categories?: string[] | null
          preferred_marketplaces?: string[] | null
          price_range_max?: number | null
          price_range_min?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          show_in_social_proof?: boolean
          preferred_categories?: string[] | null
          preferred_marketplaces?: string[] | null
          price_range_max?: number | null
          price_range_min?: number | null
          user_id?: string
        }
        Relationships: []
      }
      user_rewards: {
        Row: {
          granted_at: string | null
          id: string
          milestone_id: string | null
          reward_code: string | null
          user_id: string
        }
        Insert: {
          granted_at?: string | null
          id?: string
          milestone_id?: string | null
          reward_code?: string | null
          user_id: string
        }
        Update: {
          granted_at?: string | null
          id?: string
          milestone_id?: string | null
          reward_code?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_rewards_milestone_id_fkey"
            columns: ["milestone_id"]
            isOneToOne: false
            referencedRelation: "referral_milestones"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_segments: {
        Row: {
          calculated_at: string
          id: string
          segment: string
          user_id: string
        }
        Insert: {
          calculated_at?: string
          id?: string
          segment: string
          user_id: string
        }
        Update: {
          calculated_at?: string
          id?: string
          segment?: string
          user_id?: string
        }
        Relationships: []
      }
      video_products: {
        Row: {
          created_at: string | null
          hub_product_id: string | null
          id: string
          position: number | null
          product_id: string | null
          source_kind: string
          video_id: string
        }
        Insert: {
          created_at?: string | null
          hub_product_id?: string | null
          id?: string
          position?: number | null
          product_id?: string | null
          source_kind?: string
          video_id: string
        }
        Update: {
          created_at?: string | null
          hub_product_id?: string | null
          id?: string
          position?: number | null
          product_id?: string | null
          source_kind?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_products_hub_product_id_fkey"
            columns: ["hub_product_id"]
            isOneToOne: false
            referencedRelation: "hub_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_products_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "videos"
            referencedColumns: ["id"]
          },
        ]
      }
      video_watch_progress: {
        Row: {
          id: string
          last_watched_seconds: number
          updated_at: string
          user_id: string
          video_id: string
        }
        Insert: {
          id?: string
          last_watched_seconds?: number
          updated_at?: string
          user_id: string
          video_id: string
        }
        Update: {
          id?: string
          last_watched_seconds?: number
          updated_at?: string
          user_id?: string
          video_id?: string
        }
        Relationships: []
      }
      videos: {
        Row: {
          campaign_id: string | null
          caption: string | null
          category_id: string | null
          created_at: string
          duration_seconds: number | null
          external_url: string | null
          id: string
          product_id: string | null
          scheduled_for: string | null
          status: string
          storage_path: string | null
          subtitle_text: string | null
          subtitle_url: string | null
          thumbnail_url: string | null
          title: string
          video_url: string
        }
        Insert: {
          campaign_id?: string | null
          caption?: string | null
          category_id?: string | null
          created_at?: string
          duration_seconds?: number | null
          external_url?: string | null
          id?: string
          product_id?: string | null
          scheduled_for?: string | null
          status?: string
          storage_path?: string | null
          subtitle_text?: string | null
          subtitle_url?: string | null
          thumbnail_url?: string | null
          title: string
          video_url: string
        }
        Update: {
          campaign_id?: string | null
          caption?: string | null
          category_id?: string | null
          created_at?: string
          duration_seconds?: number | null
          external_url?: string | null
          id?: string
          product_id?: string | null
          scheduled_for?: string | null
          status?: string
          storage_path?: string | null
          subtitle_text?: string | null
          subtitle_url?: string | null
          thumbnail_url?: string | null
          title?: string
          video_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "videos_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "videos_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_config: {
        Row: {
          access_token_secret_ref: string | null
          business_account_id: string | null
          id: string
          is_active: boolean
          phone_number_id: string | null
          public_phone_number: string | null
          updated_at: string
        }
        Insert: {
          access_token_secret_ref?: string | null
          business_account_id?: string | null
          id?: string
          is_active?: boolean
          phone_number_id?: string | null
          public_phone_number?: string | null
          updated_at?: string
        }
        Update: {
          access_token_secret_ref?: string | null
          business_account_id?: string | null
          id?: string
          is_active?: boolean
          phone_number_id?: string | null
          public_phone_number?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      whatsapp_messages: {
        Row: {
          created_at: string
          id: string
          message_text: string
          product_id: string | null
          sent_at: string | null
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message_text: string
          product_id?: string | null
          sent_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message_text?: string
          product_id?: string | null
          sent_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_messages_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      rubi_assign_support_conversation: {
        Args: { p_actor: string; p_conversation_id: string; p_target: string | null }
        Returns: undefined
      }
      rubi_resolve_support_conversation: {
        Args: { p_actor: string; p_conversation_id: string; p_reason: string }
        Returns: undefined
      }
      rubi_create_support_conversation_reply: {
        Args: { p_actor: string; p_body: string; p_conversation_id: string }
        Returns: string
      }
      record_consumer_interest_signal: {
        Args: {
          p_category_id: string
          p_delta: number
          p_event_type: string
          p_metadata?: Json
          p_user_id: string
        }
        Returns: number
      }
      rubi_record_checkout_intent: {
        Args: { p_origin: string; p_product_id: string }
        Returns: string
      }
      rubi_submit_consumer_purchase_declaration: {
        Args: {
          p_journey_attempt_id: string
          p_origin: string
          p_product_id: string
        }
        Returns: Json
      }
      rubi_manage_video_multicatalog_audited: {
        Args: {
          p_action: string
          p_actor: string
          p_id: string | null
          p_payload: Json | null
          p_product_refs: Json | null
        }
        Returns: Json
      }
      rubi_manage_video_audited: {
        Args: {
          p_action: string
          p_actor: string
          p_id: string | null
          p_payload: Json | null
          p_product_ids: Json | null
        }
        Returns: Json
      }
      rubi_manage_bridge_video_audited: {
        Args: {
          p_action: string
          p_actor: string
          p_id: string | null
          p_payload: Json | null
        }
        Returns: Json
      }
      _generate_collection_candidates_internal: {
        Args: { p_collection_id: string }
        Returns: Json
      }
      admin_count_users: {
        Args: { p_banned?: boolean; p_search?: string }
        Returns: number
      }
      admin_list_profiles: {
        Args: {
          p_banned?: boolean
          p_limit?: number
          p_offset?: number
          p_search?: string
        }
        Returns: {
          created_at: string
          current_tier_id: string
          display_name: string
          id: string
          is_banned: boolean
          role: string
          total_referrals: number
          updated_at: string
          user_id: string
        }[]
      }
      admin_list_users: {
        Args: {
          p_banned?: boolean
          p_limit?: number
          p_offset?: number
          p_search?: string
        }
        Returns: {
          created_at: string
          current_tier_id: string
          display_name: string
          email: string
          email_confirmed_at: string | null
          is_banned: boolean
          role: string
          total_referrals: number
          user_id: string
        }[]
      }
      admin_set_profile_banned: {
        Args: { p_actor?: string; p_banned: boolean; p_reason: string; p_user_id: string }
        Returns: boolean
      }
      append_admin_audit: {
        Args: {
          p_action_type: string
          p_entity_id: string
          p_entity_type: string
          p_new_value: Json
          p_previous_value: Json
        }
        Returns: string
      }
      approve_collection_candidate: {
        Args: { p_candidate_id: string }
        Returns: string
      }
      approve_strategy_orchestration: {
        Args: { p_orchestration_id: string }
        Returns: boolean
      }
      calculate_content_affinity: {
        Args: { p_content_id: string; p_content_type?: string }
        Returns: {
          affinity_score: number
          user_id: string
        }[]
      }
      calculate_product_demand: {
        Args: { p_product_id: string }
        Returns: number
      }
      calculate_product_trend_velocity: {
        Args: { p_product_id: string }
        Returns: number
      }
      classify_user_segment: { Args: { p_user_id: string }; Returns: string }
      cleanup_recently_shown: { Args: never; Returns: undefined }
      create_strategy_orchestration: {
        Args: {
          p_name: string
          p_notes: string
          p_objective: string
          p_priority: number
          p_strategy_ids: string[]
        }
        Returns: string
      }
      generate_all_collection_candidates: { Args: never; Returns: Json }
      generate_collection_candidates: {
        Args: { p_collection_id: string }
        Returns: Json
      }
      generate_strategy_orchestration_plan: {
        Args: { p_orchestration_id: string }
        Returns: Json
      }
      get_ab_experiment_result: {
        Args: { p_experiment_id: string }
        Returns: Json
      }
      get_active_social_channels: {
        Args: never
        Returns: {
          channel_name: string
          channel_url: string
          created_at: string
          icon: string | null
          id: string
          is_active: boolean
          platform: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "social_channels"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_campaign_funnel: {
        Args: { _campaign_id: string }
        Returns: {
          awareness_count: number
          channel: string
          consideration_count: number
          conversion_count: number
          video_views: number
        }[]
      }
      get_categories_with_counts: {
        Args: never
        Returns: {
          color: string
          has_children: boolean
          icon: string
          id: string
          image_url: string
          name: string
          product_count: number
          slug: string
        }[]
      }
      get_category_product_count: {
        Args: { category_id: string }
        Returns: number
      }
      get_collection_candidate_stats: {
        Args: { p_collection_id: string }
        Returns: Json
      }
      get_content_affinity_summary: {
        Args: { p_content_id: string }
        Returns: Json
      }
      get_daily_clicks: {
        Args: { start_date: string }
        Returns: {
          count: number
          day: string
        }[]
      }
      get_daily_user_growth: {
        Args: { start_date: string }
        Returns: {
          count: number
          day: string
        }[]
      }
      get_eligible_popup: {
        Args: { p_user_id: string }
        Returns: {
          content: Json
          cta_label: string
          cta_target: string
          name: string
          priority: number
          rule_id: string
        }[]
      }
      get_eligible_strategic_popup: {
        Args: { p_user_id: string }
        Returns: {
          content: Json
          cooldown_minutes: number
          cta_label: string
          cta_target: string
          name: string
          priority: number
          rule_id: string
        }[]
      }
      get_integration_secret: {
        Args: { p_field_key: string; p_platform_id: string }
        Returns: string
      }
      get_notification_intelligence: { Args: { p_actor: string }; Returns: Json }
      get_opportunity_alerts: {
        Args: { p_status?: string }
        Returns: {
          created_at: string
          id: string
          opportunity_type: string
          priority: number
          reasons: Json
          recommended_action: string
          score: number
          source_id: string
          status: string
          title: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "opportunity_alerts"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_personalized_recommendations:
        | {
            Args: { p_limit?: number; p_user_id: string }
            Returns: {
              category_id: string
              current_price: number
              demand_score: number
              offer_score: number
              product_id: string
              recommendation_component: string
              recommendation_reason: string
              recommendation_score: number
              slug: string
              title: string
              trend_velocity: number
            }[]
          }
        | {
            Args: { p_limit?: number; p_offset?: number; p_user_id: string }
            Returns: {
              category_id: string
              current_price: number
              description: string
              discount: number
              id: string
              images: string[]
              marketplace_id: string
              previous_price: number
              rating: number
              recommendation_score: number
              review_count: number
              slug: string
              title: string
            }[]
          }
      get_referral_leaderboard: {
        Args: { limit_count?: number }
        Returns: {
          display_name: string
          ranking_position: number
          tier_color: string
          tier_icon: string
          tier_name: string
          total_referrals: number
          user_id: string
        }[]
      }
      get_referral_leaderboard_position: {
        Args: { p_user_id: string }
        Returns: number
      }
      get_social_cross_promo_summary: {
        Args: never
        Returns: {
          exposure_point: string
          intent_clicks: number
          platform: string
        }[]
      }
      get_social_strategy_options: { Args: never; Returns: Json }
      get_social_strategy_overview: { Args: never; Returns: Json }
      grant_points: {
        Args: { _action_key: string; _ref_id?: string; _user_id: string }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      is_owner: { Args: never; Returns: boolean }
      log_automation_activity: {
        Args: {
          _context: Json
          _result: string
          _rule_id: string
          _status: string
        }
        Returns: undefined
      }
      mark_integration_check: {
        Args: { p_error?: string; p_platform_id: string; p_status: string }
        Returns: undefined
      }
      process_content_notification_queue: {
        Args: { p_batch_size?: number }
        Returns: Json
      }
      record_popup_event: {
        Args: { p_event_type: string; p_rule_id: string; p_user_id: string }
        Returns: string
      }
      refresh_demand_and_trend_scores: { Args: never; Returns: undefined }
      rubi_recalculate_trending_audited: { Args: { p_actor: string }; Returns: Json }
      refresh_opportunity_alerts: { Args: never; Returns: number }
      refresh_referral_profile_stats: {
        Args: { p_referrer_user_id: string }
        Returns: undefined
      }
      refresh_user_interest_decay: { Args: never; Returns: undefined }
      refresh_user_segments: { Args: never; Returns: undefined }
      reject_collection_candidate: {
        Args: { p_candidate_id: string }
        Returns: boolean
      }
      run_retention_engine: {
        Args: { _inactive_days?: number }
        Returns: number
      }
      sanitize_admin_audit_json: { Args: { value: Json }; Returns: Json }
      search_knowledge_base: {
        Args: { min_similarity?: number; search_query: string }
        Returns: {
          answer: string
          id: string
          keywords: string[]
          priority: number
          question: string
          similarity_score: number
        }[]
      }
      search_products_fuzzy: {
        Args: { search_query: string }
        Returns: {
          affiliate_url: string
          category_id: string
          current_price: number
          demand_score: number
          description: string
          discount: number
          final_score: number
          id: string
          images: string[]
          marketplace: string
          offer_score: number
          previous_price: number
          rating: number
          relevance_score: number
          review_count: number
          slug: string
          title: string
        }[]
      }
      set_integration_secret: {
        Args: { p_field_key: string; p_platform_id: string; p_value: string }
        Returns: string
      }
      set_referral_leaderboard_visibility: {
        Args: { p_show: boolean }
        Returns: boolean
      }
      set_whatsapp_opt_in: {
        Args: { p_enabled: boolean; p_source?: string }
        Returns: {
          created_at: string | null
          current_tier_id: string | null
          display_name: string | null
          id: string
          is_banned: boolean
          location_city: string | null
          location_state: string | null
          role: string | null
          show_on_leaderboard: boolean
          total_referrals: number
          updated_at: string | null
          user_id: string | null
          whatsapp_opt_in: boolean
          whatsapp_opt_in_at: string | null
          whatsapp_opt_in_source: string | null
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      simulate_collection_candidates: {
        Args: { p_collection_id: string; p_rules: Json }
        Returns: Json
      }
      touch_video_watch_progress: {
        Args: { p_seconds: number; p_video_id: string }
        Returns: undefined
      }
      track_event:
        | {
            Args: {
              p_anonymous_id?: string
              p_campaign_id?: string
              p_category_id?: string
              p_event_name: string
              p_metadata?: Json
              p_product_id?: string
              p_session_id?: string
              p_source?: string
            }
            Returns: string
          }
        | {
            Args: {
              p_anonymous_id?: string
              p_campaign_id?: string
              p_category_id?: string
              p_event_type: string
              p_metadata?: Json
              p_product_id?: string
              p_session_id?: string
              p_source?: string
            }
            Returns: string
          }
      update_opportunity_alert_status: {
        Args: { p_id: string; p_status: string }
        Returns: boolean
      }
      update_user_streak: { Args: { _user_id: string }; Returns: undefined }
      validate_campaign_configuration: {
        Args: { p_campaign_id: string }
        Returns: {
          error_count: number
          errors: Json
          valid: boolean
        }[]
      }
    }
    Enums: {
      app_role: "owner" | "admin" | "user" | "commercial_admin" | "support_admin"
      automation_action_type:
        | "RECALCULATE_OFFER_SCORE"
        | "SEND_NOTIFICATION"
        | "CHECK_PRICE_ALERTS"
        | "UPDATE_INTEREST_SCORE"
        | "RECALCULATE_TRENDING"
        | "ADJUST_FEED_WEIGHT"
        | "QUEUE_FOR_REVIEW"
        | "RECALCULATE_CATEGORY_HIGHLIGHTS"
        | "PUBLISH_SCHEDULED_POSTS"
      automation_trigger_type:
        | "PRICE_CHANGED"
        | "NEW_OFFER_IN_GROUP"
        | "USER_INTEREST_THRESHOLD"
        | "SCHEDULED"
        | "EVENT_TRACKED"
        | "USER_INACTIVE"
      campaign_channel_type:
        | "email"
        | "push"
        | "in_app"
        | "whatsapp"
        | "telegram"
      campaign_status_type:
        | "draft"
        | "active"
        | "paused"
        | "completed"
        | "cancelled"
      notification_type:
        | "price_alert"
        | "welcome"
        | "promotion"
        | "reminder"
        | "system"
      offer_score_status: "pending" | "calculated" | "failed"
      product_status_type: "draft" | "active" | "inactive" | "out_of_stock"
      referral_status_type: "pending" | "accepted" | "completed" | "expired"
      relationship_type:
        | "CROSS_SELL"
        | "UPSELL"
        | "DOWNSELL"
        | "ACCESSORY"
        | "SUBSTITUTE"
        | "BUNDLE"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["owner", "admin", "user"],
      automation_action_type: [
        "RECALCULATE_OFFER_SCORE",
        "SEND_NOTIFICATION",
        "CHECK_PRICE_ALERTS",
        "UPDATE_INTEREST_SCORE",
        "RECALCULATE_TRENDING",
        "ADJUST_FEED_WEIGHT",
        "QUEUE_FOR_REVIEW",
        "RECALCULATE_CATEGORY_HIGHLIGHTS",
        "PUBLISH_SCHEDULED_POSTS",
      ],
      automation_trigger_type: [
        "PRICE_CHANGED",
        "NEW_OFFER_IN_GROUP",
        "USER_INTEREST_THRESHOLD",
        "SCHEDULED",
        "EVENT_TRACKED",
        "USER_INACTIVE",
      ],
      campaign_channel_type: [
        "email",
        "push",
        "in_app",
        "whatsapp",
        "telegram",
      ],
      campaign_status_type: [
        "draft",
        "active",
        "paused",
        "completed",
        "cancelled",
      ],
      notification_type: [
        "price_alert",
        "welcome",
        "promotion",
        "reminder",
        "system",
      ],
      offer_score_status: ["pending", "calculated", "failed"],
      product_status_type: ["draft", "active", "inactive", "out_of_stock"],
      referral_status_type: ["pending", "accepted", "completed", "expired"],
      relationship_type: [
        "CROSS_SELL",
        "UPSELL",
        "DOWNSELL",
        "ACCESSORY",
        "SUBSTITUTE",
        "BUNDLE",
      ],
    },
  },
} as const
