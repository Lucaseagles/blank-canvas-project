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
        ComputedFields: never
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
          target: NonNullable<Json>
          variant_a: NonNullable<Json>
          variant_b: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          target?: NonNullable<Json>
          variant_a?: NonNullable<Json>
          variant_b?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          target?: NonNullable<Json>
          variant_a?: NonNullable<Json>
          variant_b?: NonNullable<Json>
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
          new_value: NonNullable<Json>
          previous_value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          action_type: string
          actor_email?: string | null
          actor_user_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          new_value?: NonNullable<Json>
          previous_value?: NonNullable<Json>
        }
        Update: {
          action_type?: string
          actor_email?: string | null
          actor_user_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          new_value?: NonNullable<Json>
          previous_value?: NonNullable<Json>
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
          criteria: NonNullable<Json>
          description: string | null
          icon: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          criteria: NonNullable<Json>
          description?: string | null
          icon?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string | null
          criteria?: NonNullable<Json>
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
          config: NonNullable<Json>
          id: string
          is_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          channel: string
          config?: NonNullable<Json>
          id?: string
          is_enabled?: boolean
        }
        Update: {
          campaign_id?: string
          channel?: string
          config?: NonNullable<Json>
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
        ComputedFields: never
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
          audience_segment: string | null
          conditions: NonNullable<Json>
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
        ComputedFields: never
        Insert: {
          audience_segment?: string | null
          conditions?: NonNullable<Json>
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
          conditions?: NonNullable<Json>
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
        ComputedFields: never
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
        ComputedFields: never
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
          matched_signal: NonNullable<Json>
          priority: number
          product_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          suggested_at: string
        }
        ComputedFields: never
        Insert: {
          collection_id: string
          id?: string
          matched_signal?: NonNullable<Json>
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
          matched_signal?: NonNullable<Json>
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
        ComputedFields: never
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
      commercial_profiles: {
        Row: {
          audience: string
          business_document: string | null
          business_name: string | null
          created_at: string
          display_name: string
          id: string
          instagram_handle: string | null
          notes: string | null
          partner_type: string | null
          qualification_answers: NonNullable<Json>
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          audience: string
          business_document?: string | null
          business_name?: string | null
          created_at?: string
          display_name: string
          id?: string
          instagram_handle?: string | null
          notes?: string | null
          partner_type?: string | null
          qualification_answers?: NonNullable<Json>
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          audience?: string
          business_document?: string | null
          business_name?: string | null
          created_at?: string
          display_name?: string
          id?: string
          instagram_handle?: string | null
          notes?: string | null
          partner_type?: string | null
          qualification_answers?: NonNullable<Json>
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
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
        ComputedFields: never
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
          rule_value: NonNullable<Json>
          source_url: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_enforced?: boolean
          marketplace_id: string
          notes?: string | null
          reviewed_at?: string | null
          rule_key: string
          rule_value?: NonNullable<Json>
          source_url?: string | null
        }
        Update: {
          id?: string
          is_enforced?: boolean
          marketplace_id?: string
          notes?: string | null
          reviewed_at?: string | null
          rule_key?: string
          rule_value?: NonNullable<Json>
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
        ComputedFields: never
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
        ComputedFields: never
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
          candidate_rules: NonNullable<Json>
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
        ComputedFields: never
        Insert: {
          candidate_rules?: NonNullable<Json>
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
          candidate_rules?: NonNullable<Json>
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
        ComputedFields: never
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
        ComputedFields: never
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
          id: string
          product_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          product_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          product_id?: string | null
          user_id?: string | null
        }
        Relationships: [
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
        ComputedFields: never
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
        ComputedFields: never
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
          id: string
          product_id: string | null
          user_id: string
          video_id: string | null
        }
        ComputedFields: never
        Insert: {
          hidden_at?: string
          id?: string
          product_id?: string | null
          user_id: string
          video_id?: string | null
        }
        Update: {
          hidden_at?: string
          id?: string
          product_id?: string | null
          user_id?: string
          video_id?: string | null
        }
        Relationships: [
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
          config: NonNullable<Json>
          display_order: number
          id: string
          is_enabled: boolean
          module_key: string
          module_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          display_order?: number
          id?: string
          is_enabled?: boolean
          module_key: string
          module_name: string
          updated_at?: string
        }
        Update: {
          config?: NonNullable<Json>
          display_order?: number
          id?: string
          is_enabled?: boolean
          module_key?: string
          module_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      hub_b2b_quote_requests: {
        Row: {
          commercial_profile_id: string
          created_at: string
          followup_completed_at: string | null
          followup_due_at: string | null
          followup_interval_days: number | null
          followup_opt_in: boolean
          id: string
          merchant_note: string
          merchant_user_id: string
          owner_note: string
          replenishment_of_quote_id: string | null
          requested_lines: NonNullable<Json>
          responded_at: string | null
          status: string
          total_estimate: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          commercial_profile_id: string
          created_at?: string
          followup_completed_at?: string | null
          followup_due_at?: string | null
          followup_interval_days?: number | null
          followup_opt_in?: boolean
          id?: string
          merchant_note?: string
          merchant_user_id: string
          owner_note?: string
          replenishment_of_quote_id?: string | null
          requested_lines: NonNullable<Json>
          responded_at?: string | null
          status?: string
          total_estimate: number
          updated_at?: string
        }
        Update: {
          commercial_profile_id?: string
          created_at?: string
          followup_completed_at?: string | null
          followup_due_at?: string | null
          followup_interval_days?: number | null
          followup_opt_in?: boolean
          id?: string
          merchant_note?: string
          merchant_user_id?: string
          owner_note?: string
          replenishment_of_quote_id?: string | null
          requested_lines?: NonNullable<Json>
          responded_at?: string | null
          status?: string
          total_estimate?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hub_b2b_quote_requests_commercial_profile_id_fkey"
            columns: ["commercial_profile_id"]
            isOneToOne: false
            referencedRelation: "commercial_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hub_b2b_quote_requests_replenishment_of_quote_id_fkey"
            columns: ["replenishment_of_quote_id"]
            isOneToOne: false
            referencedRelation: "hub_b2b_quote_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_b2b_tiers: {
        Row: {
          id: string
          min_quantity: number
          product_id: string
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          min_quantity: number
          product_id: string
          unit_price: number
        }
        Update: {
          id?: string
          min_quantity?: number
          product_id?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "hub_b2b_tiers_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "hub_products"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_partner_agreements: {
        Row: {
          active: boolean
          commercial_profile_id: string
          commission_percent: number
          created_at: string
          id: string
          revision: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          commercial_profile_id: string
          commission_percent: number
          created_at?: string
          id?: string
          revision?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          commercial_profile_id?: string
          commission_percent?: number
          created_at?: string
          id?: string
          revision?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hub_partner_agreements_commercial_profile_id_fkey"
            columns: ["commercial_profile_id"]
            isOneToOne: true
            referencedRelation: "commercial_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_partner_commission_payout_items: {
        Row: {
          commission_amount: number
          payout_id: string
          sale_id: string
        }
        ComputedFields: never
        Insert: {
          commission_amount: number
          payout_id: string
          sale_id: string
        }
        Update: {
          commission_amount?: number
          payout_id?: string
          sale_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hub_partner_commission_payout_items_payout_id_fkey"
            columns: ["payout_id"]
            isOneToOne: false
            referencedRelation: "hub_partner_commission_payouts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hub_partner_commission_payout_items_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: true
            referencedRelation: "hub_partner_confirmed_sales"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_partner_commission_payouts: {
        Row: {
          commercial_profile_id: string
          created_at: string
          id: string
          note: string | null
          paid_amount: number
          paid_at: string
          payment_reference: string
        }
        ComputedFields: never
        Insert: {
          commercial_profile_id: string
          created_at?: string
          id?: string
          note?: string | null
          paid_amount: number
          paid_at: string
          payment_reference: string
        }
        Update: {
          commercial_profile_id?: string
          created_at?: string
          id?: string
          note?: string | null
          paid_amount?: number
          paid_at?: string
          payment_reference?: string
        }
        Relationships: [
          {
            foreignKeyName: "hub_partner_commission_payouts_commercial_profile_id_fkey"
            columns: ["commercial_profile_id"]
            isOneToOne: false
            referencedRelation: "commercial_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_partner_confirmed_sales: {
        Row: {
          commission_amount: number | null
          commission_percent: number
          confirmed_at: string
          created_at: string
          external_order_id: string
          gross_amount: number
          id: string
          payment_evidence_reference: string | null
          payment_verified_at: string | null
          provider_name: string | null
          referral_link_id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          commission_amount?: never
          commission_percent: number
          confirmed_at?: string
          created_at?: string
          external_order_id: string
          gross_amount: number
          id?: string
          payment_evidence_reference?: string | null
          payment_verified_at?: string | null
          provider_name?: string | null
          referral_link_id: string
          source: string
        }
        Update: {
          commission_amount?: never
          commission_percent?: number
          confirmed_at?: string
          created_at?: string
          external_order_id?: string
          gross_amount?: number
          id?: string
          payment_evidence_reference?: string | null
          payment_verified_at?: string | null
          provider_name?: string | null
          referral_link_id?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "hub_partner_confirmed_sales_referral_link_id_fkey"
            columns: ["referral_link_id"]
            isOneToOne: false
            referencedRelation: "hub_partner_referral_links"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_partner_financial_notifications: {
        Row: {
          commercial_profile_id: string
          created_at: string
          event_type: string
          id: string
          message: string
          read_at: string | null
          source_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          commercial_profile_id: string
          created_at?: string
          event_type: string
          id?: string
          message: string
          read_at?: string | null
          source_id: string
          title: string
        }
        Update: {
          commercial_profile_id?: string
          created_at?: string
          event_type?: string
          id?: string
          message?: string
          read_at?: string | null
          source_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "hub_partner_financial_notifications_commercial_profile_id_fkey"
            columns: ["commercial_profile_id"]
            isOneToOne: false
            referencedRelation: "commercial_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_partner_product_grants: {
        Row: {
          active: boolean
          commercial_profile_id: string
          created_at: string
          id: string
          product_id: string
          revision: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          commercial_profile_id: string
          created_at?: string
          id?: string
          product_id: string
          revision?: number
        }
        Update: {
          active?: boolean
          commercial_profile_id?: string
          created_at?: string
          id?: string
          product_id?: string
          revision?: number
        }
        Relationships: [
          {
            foreignKeyName: "hub_partner_product_grants_commercial_profile_id_fkey"
            columns: ["commercial_profile_id"]
            isOneToOne: false
            referencedRelation: "commercial_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hub_partner_product_grants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "hub_products"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_partner_referral_links: {
        Row: {
          active: boolean
          code: string
          commercial_profile_id: string
          created_at: string
          id: string
          product_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code?: string
          commercial_profile_id: string
          created_at?: string
          id?: string
          product_id: string
        }
        Update: {
          active?: boolean
          code?: string
          commercial_profile_id?: string
          created_at?: string
          id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hub_partner_referral_links_commercial_profile_id_fkey"
            columns: ["commercial_profile_id"]
            isOneToOne: false
            referencedRelation: "commercial_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hub_partner_referral_links_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "hub_products"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_partner_referral_visits: {
        Row: {
          id: string
          precheckout_viewed_at: string | null
          publication_id: string | null
          referral_link_id: string
          visit_token: string | null
          visited_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          precheckout_viewed_at?: string | null
          publication_id?: string | null
          referral_link_id: string
          visit_token?: string | null
          visited_at?: string
        }
        Update: {
          id?: string
          precheckout_viewed_at?: string | null
          publication_id?: string | null
          referral_link_id?: string
          visit_token?: string | null
          visited_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hub_partner_referral_visits_publication_id_fkey"
            columns: ["publication_id"]
            isOneToOne: false
            referencedRelation: "rubi_creator_team_publication_evidence"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hub_partner_referral_visits_referral_link_id_fkey"
            columns: ["referral_link_id"]
            isOneToOne: false
            referencedRelation: "hub_partner_referral_links"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_products: {
        Row: {
          active: boolean
          b2b_base_price: number | null
          category: string | null
          checkout_url: string | null
          checkout_verified: boolean
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          min_b2b_quantity: number
          retail_price: number
          revision: number
          sku: string | null
          supplier_cost: number
          supplier_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          b2b_base_price?: number | null
          category?: string | null
          checkout_url?: string | null
          checkout_verified?: boolean
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          min_b2b_quantity?: number
          retail_price: number
          revision?: number
          sku?: string | null
          supplier_cost: number
          supplier_id: string
          title: string
        }
        Update: {
          active?: boolean
          b2b_base_price?: number | null
          category?: string | null
          checkout_url?: string | null
          checkout_verified?: boolean
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          min_b2b_quantity?: number
          retail_price?: number
          revision?: number
          sku?: string | null
          supplier_cost?: number
          supplier_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "hub_products_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "hub_suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_suppliers: {
        Row: {
          active: boolean
          checkout_host: string | null
          created_at: string
          fulfillment_mode: string
          id: string
          name: string
          revision: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          checkout_host?: string | null
          created_at?: string
          fulfillment_mode?: string
          id?: string
          name: string
          revision?: number
        }
        Update: {
          active?: boolean
          checkout_host?: string | null
          created_at?: string
          fulfillment_mode?: string
          id?: string
          name?: string
          revision?: number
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
        ComputedFields: never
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
          secret_refs: NonNullable<Json>
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          platform_id: string
          secret_refs?: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          platform_id?: string
          secret_refs?: NonNullable<Json>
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
          capabilities: NonNullable<Json>
          category: string
          created_at: string
          id: string
          lifecycle_status: string
          name: string
          rules: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          capabilities?: NonNullable<Json>
          category: string
          created_at?: string
          id: string
          lifecycle_status: string
          name: string
          rules?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          active?: boolean
          capabilities?: NonNullable<Json>
          category?: string
          created_at?: string
          id?: string
          lifecycle_status?: string
          name?: string
          rules?: NonNullable<Json>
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
        ComputedFields: never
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
          criteria: NonNullable<Json>
          description: string | null
          id: string
          is_active: boolean | null
          reward_points: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          criteria: NonNullable<Json>
          description?: string | null
          id?: string
          is_active?: boolean | null
          reward_points?: number | null
          title: string
        }
        Update: {
          created_at?: string | null
          criteria?: NonNullable<Json>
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
          payload: NonNullable<Json>
          sent_at: string | null
          status: string
          type: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          payload?: NonNullable<Json>
          sent_at?: string | null
          status?: string
          type: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          payload?: NonNullable<Json>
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
          retention_enabled: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          frequency_cap_days?: number
          id?: string
          last_retention_sent_at?: string | null
          push_enabled?: boolean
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
          reasons: NonNullable<Json>
          recommended_action: string
          score: number
          source_id: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          opportunity_type: string
          priority?: number
          reasons?: NonNullable<Json>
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
          reasons?: NonNullable<Json>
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
          conditions: NonNullable<Json>
          content: NonNullable<Json>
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
        ComputedFields: never
        Insert: {
          audience_segment?: string | null
          conditions?: NonNullable<Json>
          content?: NonNullable<Json>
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
          conditions?: NonNullable<Json>
          content?: NonNullable<Json>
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
          search_vector?: never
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
          search_vector?: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
      rubi_audience_evidence_reviews: {
        Row: {
          created_at: string
          evidence_snapshot: string
          id: string
          movement_id: string
          movement_revision: number
          outcome: string
          reviewer_note: string
          source_reference: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          evidence_snapshot: string
          id?: string
          movement_id: string
          movement_revision: number
          outcome: string
          reviewer_note: string
          source_reference: string
        }
        Update: {
          created_at?: string
          evidence_snapshot?: string
          id?: string
          movement_id?: string
          movement_revision?: number
          outcome?: string
          reviewer_note?: string
          source_reference?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_audience_evidence_reviews_movement_id_fkey"
            columns: ["movement_id"]
            isOneToOne: false
            referencedRelation: "rubi_movements"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_complementary_offers: {
        Row: {
          active: boolean
          explanation: string
          headline: string
          id: string
          kind: string
          position: number
          primary_product_id: string
          revision: number
          suggested_product_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          explanation?: string
          headline: string
          id?: string
          kind: string
          position?: number
          primary_product_id: string
          revision?: number
          suggested_product_id: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          explanation?: string
          headline?: string
          id?: string
          kind?: string
          position?: number
          primary_product_id?: string
          revision?: number
          suggested_product_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_complementary_offers_primary_product_id_fkey"
            columns: ["primary_product_id"]
            isOneToOne: false
            referencedRelation: "hub_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rubi_complementary_offers_suggested_product_id_fkey"
            columns: ["suggested_product_id"]
            isOneToOne: false
            referencedRelation: "hub_products"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_creative_licenses: {
        Row: {
          approved_variant_revision: number | null
          created_at: string
          evidence_path: string
          id: string
          permitted_audiences: string[]
          permitted_channels: string[]
          reviewed_at: string | null
          reviewed_by: string | null
          revision: number
          revoked_at: string | null
          status: string
          updated_at: string
          valid_from: string
          valid_until: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          approved_variant_revision?: number | null
          created_at?: string
          evidence_path: string
          id?: string
          permitted_audiences?: string[]
          permitted_channels?: string[]
          reviewed_at?: string | null
          reviewed_by?: string | null
          revision?: number
          revoked_at?: string | null
          status?: string
          updated_at?: string
          valid_from: string
          valid_until: string
          variant_id: string
        }
        Update: {
          approved_variant_revision?: number | null
          created_at?: string
          evidence_path?: string
          id?: string
          permitted_audiences?: string[]
          permitted_channels?: string[]
          reviewed_at?: string | null
          reviewed_by?: string | null
          revision?: number
          revoked_at?: string | null
          status?: string
          updated_at?: string
          valid_from?: string
          valid_until?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_creative_licenses_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: true
            referencedRelation: "rubi_movement_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_creator_fit_reviews: {
        Row: {
          audience_overlap: number
          compliance_readiness: number
          content_quality: number
          engagement_quality: number
          evidence_notes: string
          fit_score: number
          id: string
          niche_fit: number
          prospect_id: string
          recommendation: string
          reviewed_at: string
          reviewer_id: string
          revision: number
        }
        ComputedFields: never
        Insert: {
          audience_overlap: number
          compliance_readiness: number
          content_quality: number
          engagement_quality: number
          evidence_notes: string
          fit_score: number
          id?: string
          niche_fit: number
          prospect_id: string
          recommendation: string
          reviewed_at?: string
          reviewer_id: string
          revision?: number
        }
        Update: {
          audience_overlap?: number
          compliance_readiness?: number
          content_quality?: number
          engagement_quality?: number
          evidence_notes?: string
          fit_score?: number
          id?: string
          niche_fit?: number
          prospect_id?: string
          recommendation?: string
          reviewed_at?: string
          reviewer_id?: string
          revision?: number
        }
        Relationships: [
          {
            foreignKeyName: "rubi_creator_fit_reviews_prospect_id_fkey"
            columns: ["prospect_id"]
            isOneToOne: true
            referencedRelation: "rubi_creator_prospects"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_creator_prospects: {
        Row: {
          compensation_model: string
          created_at: string
          creator_name: string
          follower_count: number
          id: string
          notes: string
          platform: string
          profile_url: string
          proposed_commission_percent: number | null
          proposed_fixed_fee: number | null
          revision: number
          stage: string
          team_id: string
          tier: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          compensation_model?: string
          created_at?: string
          creator_name: string
          follower_count?: number
          id?: string
          notes?: string
          platform: string
          profile_url: string
          proposed_commission_percent?: number | null
          proposed_fixed_fee?: number | null
          revision?: number
          stage?: string
          team_id: string
          tier: string
          updated_at?: string
        }
        Update: {
          compensation_model?: string
          created_at?: string
          creator_name?: string
          follower_count?: number
          id?: string
          notes?: string
          platform?: string
          profile_url?: string
          proposed_commission_percent?: number | null
          proposed_fixed_fee?: number | null
          revision?: number
          stage?: string
          team_id?: string
          tier?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_creator_prospects_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "rubi_creator_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_creator_team_campaign_assignment_events: {
        Row: {
          assignment_id: string
          campaign_plan_id: string
          id: number
          new_status: string
          previous_status: string | null
          recorded_at: string
          team_id: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          campaign_plan_id: string
          id?: never
          new_status: string
          previous_status?: string | null
          recorded_at?: string
          team_id: string
          variant_id: string
        }
        Update: {
          assignment_id?: string
          campaign_plan_id?: string
          id?: never
          new_status?: string
          previous_status?: string | null
          recorded_at?: string
          team_id?: string
          variant_id?: string
        }
        Relationships: []
      }
      rubi_creator_team_campaign_assignments: {
        Row: {
          campaign_plan_id: string
          created_at: string
          editorial_notes: string
          id: string
          movement_id: string
          status: string
          team_id: string
          updated_at: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_plan_id: string
          created_at?: string
          editorial_notes?: string
          id?: string
          movement_id: string
          status?: string
          team_id: string
          updated_at?: string
          variant_id: string
        }
        Update: {
          campaign_plan_id?: string
          created_at?: string
          editorial_notes?: string
          id?: string
          movement_id?: string
          status?: string
          team_id?: string
          updated_at?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_creator_team_campaign_assignments_campaign_plan_id_fkey"
            columns: ["campaign_plan_id"]
            isOneToOne: false
            referencedRelation: "rubi_master_campaign_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rubi_creator_team_campaign_assignments_movement_id_fkey"
            columns: ["movement_id"]
            isOneToOne: false
            referencedRelation: "rubi_movements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rubi_creator_team_campaign_assignments_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "rubi_creator_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rubi_creator_team_campaign_assignments_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "rubi_movement_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_creator_team_growth_targets: {
        Row: {
          approved_budget: number | null
          expansion_evidence: string
          macro_target: number
          mega_target: number
          micro_target: number
          mid_target: number
          nano_target: number
          revision: number
          team_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_budget?: number | null
          expansion_evidence?: string
          macro_target?: number
          mega_target?: number
          micro_target?: number
          mid_target?: number
          nano_target?: number
          revision?: number
          team_id: string
          updated_at?: string
        }
        Update: {
          approved_budget?: number | null
          expansion_evidence?: string
          macro_target?: number
          mega_target?: number
          micro_target?: number
          mid_target?: number
          nano_target?: number
          revision?: number
          team_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_creator_team_growth_targets_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: true
            referencedRelation: "rubi_creator_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_creator_team_members: {
        Row: {
          commercial_profile_id: string
          id: string
          joined_at: string
          status: string
          team_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          commercial_profile_id: string
          id?: string
          joined_at?: string
          status?: string
          team_id: string
          updated_at?: string
        }
        Update: {
          commercial_profile_id?: string
          id?: string
          joined_at?: string
          status?: string
          team_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_creator_team_members_commercial_profile_id_fkey"
            columns: ["commercial_profile_id"]
            isOneToOne: false
            referencedRelation: "commercial_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rubi_creator_team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "rubi_creator_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_creator_team_membership_events: {
        Row: {
          action: string
          commercial_profile_id: string
          effective_at: string
          id: number
          membership_id: string
          status: string
          team_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          commercial_profile_id: string
          effective_at?: string
          id?: never
          membership_id: string
          status: string
          team_id: string
        }
        Update: {
          action?: string
          commercial_profile_id?: string
          effective_at?: string
          id?: never
          membership_id?: string
          status?: string
          team_id?: string
        }
        Relationships: []
      }
      rubi_creator_team_publication_evidence: {
        Row: {
          assignment_id: string
          channel: string
          created_at: string
          id: string
          membership_id: string
          publication_url: string
          published_at: string
          review_notes: string
          review_status: string
          reviewed_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          channel: string
          created_at?: string
          id?: string
          membership_id: string
          publication_url: string
          published_at: string
          review_notes?: string
          review_status?: string
          reviewed_at?: string | null
          updated_at?: string
        }
        Update: {
          assignment_id?: string
          channel?: string
          created_at?: string
          id?: string
          membership_id?: string
          publication_url?: string
          published_at?: string
          review_notes?: string
          review_status?: string
          reviewed_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_creator_team_publication_evidence_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "rubi_creator_team_campaign_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rubi_creator_team_publication_evidence_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "rubi_creator_team_members"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_creator_teams: {
        Row: {
          created_at: string
          id: string
          name: string
          niche: string
          objective: string
          revision: number
          stage: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          niche: string
          objective?: string
          revision?: number
          stage?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          niche?: string
          objective?: string
          revision?: number
          stage?: string
          updated_at?: string
        }
        Relationships: []
      }
      rubi_launch_qa_checklists: {
        Row: {
          commercial_snapshot: string | null
          desktop_evidence: string
          desktop_status: string
          domain_evidence: string
          domain_status: string
          mobile_evidence: string
          mobile_status: string
          product_id: string
          supplier_evidence: string
          supplier_status: string
          terms_evidence: string
          terms_status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          commercial_snapshot?: string | null
          desktop_evidence?: string
          desktop_status?: string
          domain_evidence?: string
          domain_status?: string
          mobile_evidence?: string
          mobile_status?: string
          product_id: string
          supplier_evidence?: string
          supplier_status?: string
          terms_evidence?: string
          terms_status?: string
          updated_at?: string
        }
        Update: {
          commercial_snapshot?: string | null
          desktop_evidence?: string
          desktop_status?: string
          domain_evidence?: string
          domain_status?: string
          mobile_evidence?: string
          mobile_status?: string
          product_id?: string
          supplier_evidence?: string
          supplier_status?: string
          terms_evidence?: string
          terms_status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_launch_qa_checklists_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "hub_products"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_master_campaign_plan_audit: {
        Row: {
          action: string
          created_at: string
          details: string
          id: number
          new_status: string
          old_status: string | null
          plan_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: string
          id?: never
          new_status: string
          old_status?: string | null
          plan_id: string
        }
        Update: {
          action?: string
          created_at?: string
          details?: string
          id?: never
          new_status?: string
          old_status?: string | null
          plan_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_master_campaign_plan_audit_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "rubi_master_campaign_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_master_campaign_plans: {
        Row: {
          approval_note: string
          approved_at: string | null
          audience: string
          campaign_code: string
          claim_evidence: string
          created_at: string
          daily_budget: number
          id: string
          mode: string
          product_id: string
          responsible_name: string
          revision: number
          run_days: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approval_note?: string
          approved_at?: string | null
          audience: string
          campaign_code: string
          claim_evidence?: string
          created_at?: string
          daily_budget: number
          id?: string
          mode: string
          product_id: string
          responsible_name?: string
          revision?: number
          run_days: number
          status?: string
          updated_at?: string
        }
        Update: {
          approval_note?: string
          approved_at?: string | null
          audience?: string
          campaign_code?: string
          claim_evidence?: string
          created_at?: string
          daily_budget?: number
          id?: string
          mode?: string
          product_id?: string
          responsible_name?: string
          revision?: number
          run_days?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_master_campaign_plans_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "hub_products"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_master_delegations: {
        Row: {
          created_at: string
          email: string
          requested_by: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          requested_by: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          requested_by?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      rubi_movement_ab_experiments: {
        Row: {
          allocation_control: number
          challenger_revision: number
          challenger_variant_id: string
          control_revision: number
          control_variant_id: string
          id: string
          movement_id: string
          movement_revision: number
          paused_at: string | null
          product_revision: number
          revision: number
          started_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allocation_control?: number
          challenger_revision: number
          challenger_variant_id: string
          control_revision: number
          control_variant_id: string
          id?: string
          movement_id: string
          movement_revision: number
          paused_at?: string | null
          product_revision: number
          revision?: number
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          allocation_control?: number
          challenger_revision?: number
          challenger_variant_id?: string
          control_revision?: number
          control_variant_id?: string
          id?: string
          movement_id?: string
          movement_revision?: number
          paused_at?: string | null
          product_revision?: number
          revision?: number
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_movement_ab_experiments_challenger_variant_id_fkey"
            columns: ["challenger_variant_id"]
            isOneToOne: false
            referencedRelation: "rubi_movement_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rubi_movement_ab_experiments_control_variant_id_fkey"
            columns: ["control_variant_id"]
            isOneToOne: false
            referencedRelation: "rubi_movement_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rubi_movement_ab_experiments_movement_id_fkey"
            columns: ["movement_id"]
            isOneToOne: true
            referencedRelation: "rubi_movements"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_movement_distribution: {
        Row: {
          campaign: string
          channel: string
          id: string
          notes: string
          page_published_at: string | null
          published_movement_revision: number | null
          published_reference: string
          published_variant_revision: number | null
          revision: number
          status: string
          updated_at: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          campaign: string
          channel: string
          id?: string
          notes?: string
          page_published_at?: string | null
          published_movement_revision?: number | null
          published_reference?: string
          published_variant_revision?: number | null
          revision?: number
          status?: string
          updated_at?: string
          variant_id: string
        }
        Update: {
          campaign?: string
          channel?: string
          id?: string
          notes?: string
          page_published_at?: string | null
          published_movement_revision?: number | null
          published_reference?: string
          published_variant_revision?: number | null
          revision?: number
          status?: string
          updated_at?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_movement_distribution_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "rubi_movement_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_movement_variants: {
        Row: {
          call_to_action: string
          created_at: string
          creative_hook: string
          creative_script: string
          format: string
          id: string
          media_notes: string
          media_rights_confirmed: boolean
          movement_id: string
          name: string
          page_body: string
          page_headline: string
          proof_notes: string
          revision: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          call_to_action?: string
          created_at?: string
          creative_hook?: string
          creative_script?: string
          format: string
          id?: string
          media_notes?: string
          media_rights_confirmed?: boolean
          movement_id: string
          name: string
          page_body?: string
          page_headline?: string
          proof_notes?: string
          revision?: number
          status?: string
          updated_at?: string
        }
        Update: {
          call_to_action?: string
          created_at?: string
          creative_hook?: string
          creative_script?: string
          format?: string
          id?: string
          media_notes?: string
          media_rights_confirmed?: boolean
          movement_id?: string
          name?: string
          page_body?: string
          page_headline?: string
          proof_notes?: string
          revision?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_movement_variants_movement_id_fkey"
            columns: ["movement_id"]
            isOneToOne: false
            referencedRelation: "rubi_movements"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_movements: {
        Row: {
          audience: string
          buyer_persona: string
          created_at: string
          desired_outcome: string
          differentiator: string
          evidence_notes: string
          id: string
          name: string
          narrative: string
          problem: string
          product_id: string
          revision: number
          status: string
          truthful_promise: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience: string
          buyer_persona?: string
          created_at?: string
          desired_outcome?: string
          differentiator?: string
          evidence_notes?: string
          id?: string
          name: string
          narrative?: string
          problem?: string
          product_id: string
          revision?: number
          status?: string
          truthful_promise?: string
          updated_at?: string
        }
        Update: {
          audience?: string
          buyer_persona?: string
          created_at?: string
          desired_outcome?: string
          differentiator?: string
          evidence_notes?: string
          id?: string
          name?: string
          narrative?: string
          problem?: string
          product_id?: string
          revision?: number
          status?: string
          truthful_promise?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "hub_products"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_offer_playbooks: {
        Row: {
          audience: string
          channels: string[]
          creative_hook: string
          creative_script: string
          movement_plan: string
          objections: string
          page_body: string
          page_headline: string
          product_id: string
          promise: string
          proof_notes: string
          published_at: string | null
          revision: number
          stage: string
          updated_at: string
          verified_benefits: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          channels?: string[]
          creative_hook?: string
          creative_script?: string
          movement_plan?: string
          objections?: string
          page_body?: string
          page_headline?: string
          product_id: string
          promise?: string
          proof_notes?: string
          published_at?: string | null
          revision?: number
          stage?: string
          updated_at?: string
          verified_benefits?: string
        }
        Update: {
          audience?: string
          channels?: string[]
          creative_hook?: string
          creative_script?: string
          movement_plan?: string
          objections?: string
          page_body?: string
          page_headline?: string
          product_id?: string
          promise?: string
          proof_notes?: string
          published_at?: string | null
          revision?: number
          stage?: string
          updated_at?: string
          verified_benefits?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_offer_playbooks_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "hub_products"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_primary_master: {
        Row: {
          created_at: string
          singleton: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          singleton?: number
          user_id: string
        }
        Update: {
          created_at?: string
          singleton?: number
          user_id?: string
        }
        Relationships: []
      }
      rubi_product_stories: {
        Row: {
          approved_movement_revision: number | null
          created_at: string
          description: string
          evidence_notes: string
          id: string
          movement_id: string | null
          position: number
          poster_url: string | null
          product_id: string
          revision: number
          rights_confirmed: boolean
          status: string
          title: string
          updated_at: string
          video_url: string
        }
        ComputedFields: never
        Insert: {
          approved_movement_revision?: number | null
          created_at?: string
          description?: string
          evidence_notes?: string
          id?: string
          movement_id?: string | null
          position?: number
          poster_url?: string | null
          product_id: string
          revision?: number
          rights_confirmed?: boolean
          status?: string
          title: string
          updated_at?: string
          video_url: string
        }
        Update: {
          approved_movement_revision?: number | null
          created_at?: string
          description?: string
          evidence_notes?: string
          id?: string
          movement_id?: string | null
          position?: number
          poster_url?: string | null
          product_id?: string
          revision?: number
          rights_confirmed?: boolean
          status?: string
          title?: string
          updated_at?: string
          video_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_product_stories_movement_id_fkey"
            columns: ["movement_id"]
            isOneToOne: false
            referencedRelation: "rubi_movements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rubi_product_stories_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "hub_products"
            referencedColumns: ["id"]
          },
        ]
      }
      rubi_storefront_sections: {
        Row: {
          created_at: string
          ends_at: string | null
          id: string
          kind: string
          position: number
          product_ids: string[]
          revision: number
          starts_at: string | null
          status: string
          subtitle: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at?: string | null
          id?: string
          kind: string
          position?: number
          product_ids?: string[]
          revision?: number
          starts_at?: string | null
          status?: string
          subtitle?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          id?: string
          kind?: string
          position?: number
          product_ids?: string[]
          revision?: number
          starts_at?: string | null
          status?: string
          subtitle?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      rubi_variant_video_links: {
        Row: {
          linked_at: string
          variant_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          linked_at?: string
          variant_id: string
          video_id: string
        }
        Update: {
          linked_at?: string
          variant_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rubi_variant_video_links_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "rubi_movement_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rubi_variant_video_links_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: true
            referencedRelation: "videos"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduled_posts: {
        Row: {
          campaign_id: string | null
          channels: string[]
          content_id: string
          content_type: string
          created_at: string
          created_by: string | null
          error_message: string | null
          id: string
          message_template: string | null
          orchestration_id: string | null
          published_at: string | null
          scheduled_for: string
          status: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          channels?: string[]
          content_id: string
          content_type: string
          created_at?: string
          created_by?: string | null
          error_message?: string | null
          id?: string
          message_template?: string | null
          orchestration_id?: string | null
          published_at?: string | null
          scheduled_for: string
          status?: string
        }
        Update: {
          campaign_id?: string | null
          channels?: string[]
          content_id?: string
          content_type?: string
          created_at?: string
          created_by?: string | null
          error_message?: string | null
          id?: string
          message_template?: string | null
          orchestration_id?: string | null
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
      search_history: {
        Row: {
          created_at: string
          id: string
          query: string
          result_count: number
          user_id: string
        }
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
      strategy_orchestration_videos: {
        Row: {
          created_at: string
          id: string
          orchestration_id: string
          position: number
          video_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          orchestration_id: string
          position?: number
          video_id: string
        }
        Update: {
          created_at?: string
          id?: string
          orchestration_id?: string
          position?: number
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "strategy_orchestration_videos_orchestration_id_fkey"
            columns: ["orchestration_id"]
            isOneToOne: false
            referencedRelation: "strategy_orchestrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "strategy_orchestration_videos_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "videos"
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
          plan: NonNullable<Json>
          priority: number
          scheduled_end: string | null
          scheduled_start: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          name: string
          notes?: string | null
          objective?: string
          plan?: NonNullable<Json>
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
          plan?: NonNullable<Json>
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
          config_value: NonNullable<Json>
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          config_key: string
          config_value: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Update: {
          config_key?: string
          config_value?: NonNullable<Json>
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
        ComputedFields: never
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
          created_at: string
          id: string
          messages: NonNullable<Json>
          resolved: boolean
          updated_at: string
          user_id: string
          whatsapp_handoff: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          resolved?: boolean
          updated_at?: string
          user_id: string
          whatsapp_handoff?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          resolved?: boolean
          updated_at?: string
          user_id?: string
          whatsapp_handoff?: boolean
        }
        Relationships: []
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
          created_at: string
          id: string
          preferred_categories: string[] | null
          preferred_marketplaces: string[] | null
          price_range_max: number | null
          price_range_min: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          preferred_categories?: string[] | null
          preferred_marketplaces?: string[] | null
          price_range_max?: number | null
          price_range_min?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
          id: string
          position: number | null
          product_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          position?: number | null
          product_id: string
          video_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          position?: number | null
          product_id?: string
          video_id?: string
        }
        Relationships: [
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
          is_banned: boolean
          role: string
          total_referrals: number
          user_id: string
        }[]
      }
      admin_set_profile_banned:
        | { Args: { p_banned: boolean; p_user_id: string }; Returns: boolean }
        | {
            Args: { p_actor?: string; p_banned: boolean; p_user_id: string }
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
      cleanup_recently_shown: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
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
      generate_all_collection_candidates: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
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
        Args: Record<PropertyKey, never>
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
        Args: Record<PropertyKey, never>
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
      get_notification_intelligence: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_opportunity_alerts: {
        Args: { p_status?: string }
        Returns: {
          created_at: string
          id: string
          opportunity_type: string
          priority: number
          reasons: NonNullable<Json>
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
        Args: Record<PropertyKey, never>
        Returns: {
          exposure_point: string
          intent_clicks: number
          platform: string
        }[]
      }
      get_social_strategy_options: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_social_strategy_overview: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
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
      hub_settle_partner_commissions: {
        Args: {
          p_note?: string
          p_paid_at: string
          p_payment_reference: string
          p_profile_id: string
          p_sale_ids: string[]
        }
        Returns: string
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_owner: { Args: Record<PropertyKey, never>; Returns: boolean }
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
      refresh_demand_and_trend_scores: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_opportunity_alerts: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      refresh_referral_profile_stats: {
        Args: { p_referrer_user_id: string }
        Returns: undefined
      }
      refresh_user_interest_decay: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_user_segments: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      reject_collection_candidate: {
        Args: { p_candidate_id: string }
        Returns: boolean
      }
      rubi_bulk_product_status_audited: {
        Args: { p_actor: string; p_product_ids: string[]; p_status: string }
        Returns: number
      }
      rubi_business_retention_funnel: {
        Args: { p_days?: number }
        Returns: {
          merchants_with_response: number
          pending_requests: number
          quote_requests: number
          repeat_request_merchants: number
          replenishing_merchants: number
          replenishment_requests: number
          requesting_merchants: number
          responded_requests: number
        }[]
      }
      rubi_complete_commercial_onboarding: {
        Args: {
          p_actor: string
          p_answers: Json
          p_audience: string
          p_business_name: string
          p_categories: string[]
          p_document: string
          p_instagram: string
          p_name: string
          p_notes: string
          p_partner_type: string
        }
        Returns: {
          saved_id: string
        }[]
      }
      rubi_configure_movement_ab_audited: {
        Args: {
          p_actor: string
          p_challenger: string
          p_control: string
          p_expected_revision: number
          p_movement: string
          p_run: boolean
        }
        Returns: {
          current_status: string
          new_revision: number
          saved_id: string
        }[]
      }
      rubi_create_banner_audited: {
        Args: { p_actor: string; p_data: Json }
        Returns: Json
      }
      rubi_create_scheduled_post_audited: {
        Args: {
          p_actor: string
          p_channels: string[]
          p_content_id: string
          p_content_type: string
          p_message_template: string
          p_scheduled_for: string
        }
        Returns: Json
      }
      rubi_create_team_campaign_assignment_audited: {
        Args: {
          p_actor: string
          p_movement: string
          p_notes: string
          p_plan: string
          p_team: string
          p_variant: string
        }
        Returns: {
          saved_id: string
        }[]
      }
      rubi_creator_publication_precheckout_counts: {
        Args: { p_publication_ids: string[]; p_since: string }
        Returns: {
          precheckout_views: number
          publication_id: string
        }[]
      }
      rubi_creator_publication_visit_counts: {
        Args: { p_publication_ids: string[]; p_since: string }
        Returns: {
          publication_id: string
          visit_events: number
        }[]
      }
      rubi_decide_commercial_profile_audited: {
        Args: { p_actor: string; p_decision: string; p_profile_id: string }
        Returns: {
          new_status: string
          saved_id: string
        }[]
      }
      rubi_decide_master_candidate_audited: {
        Args: { p_action: string; p_actor: string; p_email: string }
        Returns: {
          saved_status: string
        }[]
      }
      rubi_decide_scheduled_post_audited: {
        Args: { p_action: string; p_actor: string; p_post_id: string }
        Returns: undefined
      }
      rubi_delete_banner_audited: {
        Args: { p_actor: string; p_id: string }
        Returns: undefined
      }
      rubi_editorial_click_summary: {
        Args: { p_days?: number }
        Returns: {
          click_events: number
          click_sessions: number
          product_id: string
          section_id: string
        }[]
      }
      rubi_editorial_funnel_summary: {
        Args: { p_days?: number }
        Returns: {
          card_click_sessions: number
          card_clicks: number
          checkout_intent_sessions: number
          checkout_intents: number
          product_id: string
          product_view_sessions: number
          product_views: number
          section_id: string
        }[]
      }
      rubi_editorial_session_journey: {
        Args: { p_days?: number }
        Returns: {
          checkout_after_view_sessions: number
          clicked_sessions: number
          product_id: string
          section_id: string
          viewed_after_click_sessions: number
        }[]
      }
      rubi_import_affiliate_drafts_audited: {
        Args: { p_actor: string; p_rows: Json }
        Returns: number
      }
      rubi_import_supplier_drafts_audited: {
        Args: { p_actor: string; p_rows: Json; p_supplier_id: string }
        Returns: number
      }
      rubi_manage_bridge_video_audited: {
        Args: {
          p_action: string
          p_actor: string
          p_id: string
          p_payload: Json
        }
        Returns: Json
      }
      rubi_manage_bundle_audited: {
        Args: {
          p_action: string
          p_actor: string
          p_id: string
          p_payload: Json
        }
        Returns: Json
      }
      rubi_manage_category_audited: {
        Args: {
          p_action: string
          p_actor: string
          p_id: string
          p_ids: string[]
          p_payload: Json
        }
        Returns: Json
      }
      rubi_manage_category_highlights_audited: {
        Args: {
          p_action: string
          p_actor: string
          p_category_id: string
          p_highlight_id: string
          p_product_id: string
          p_rank: number
        }
        Returns: Json
      }
      rubi_manage_marketplace_audited: {
        Args: {
          p_action: string
          p_actor: string
          p_id: string
          p_payload: Json
        }
        Returns: Json
      }
      rubi_manage_master_access: {
        Args: { p_actor: string; p_grant: boolean; p_target: string }
        Returns: undefined
      }
      rubi_manage_offer_group_audited: {
        Args: {
          p_action: string
          p_actor: string
          p_feature: Json
          p_group_id: string
          p_id: string
          p_product_id: string
          p_title: string
        }
        Returns: Json
      }
      rubi_manage_social_strategy_audited: {
        Args: {
          p_action: string
          p_actor: string
          p_id: string
          p_payload: Json
        }
        Returns: Json
      }
      rubi_manage_video_audited: {
        Args: {
          p_action: string
          p_actor: string
          p_id: string
          p_payload: Json
          p_product_ids: Json
        }
        Returns: Json
      }
      rubi_mutate_creative_license_audited: {
        Args: {
          p_action: string
          p_actor: string
          p_audiences: string[]
          p_channels: string[]
          p_evidence_path: string
          p_expected_revision: number
          p_valid_from: string
          p_valid_until: string
          p_variant_id: string
        }
        Returns: {
          license_id: string
          new_revision: number
        }[]
      }
      rubi_mutate_legacy_campaign_audited: {
        Args: {
          p_action: string
          p_actor: string
          p_campaign_id: string
          p_channels: string[]
          p_payload: Json
          p_product_ids: string[]
          p_social_channel_id: string
        }
        Returns: Json
      }
      rubi_mutate_movement_audited: {
        Args: {
          p_action: string
          p_actor: string
          p_expected_revision: number
          p_id: string
          p_product_id: string
          p_values: Json
        }
        Returns: {
          id: string
          revision: number
        }[]
      }
      rubi_mutate_variant_audited: {
        Args: {
          p_action: string
          p_actor: string
          p_expected_revision: number
          p_id: string
          p_movement_id: string
          p_values: Json
        }
        Returns: {
          new_revision: number
          variant_id: string
        }[]
      }
      rubi_organic_campaign_performance: {
        Args: { p_days?: number; p_limit?: number }
        Returns: {
          campaign: string
          channel: string
          checkout_intents: number
          product_id: string
          product_title: string
          view_events: number
          view_sessions: number
        }[]
      }
      rubi_primary_master_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      rubi_queue_orchestration_video_audited: {
        Args: {
          p_actor: string
          p_orchestration_id: string
          p_scheduled_for: string
          p_video_id: string
        }
        Returns: string
      }
      rubi_reconcile_partner_sale_audited: {
        Args: {
          p_actor: string
          p_external_order_id: string
          p_gross_amount: number
          p_payment_evidence_reference: string
          p_payment_verified_at: string
          p_provider_name: string
          p_referral_link_id: string
        }
        Returns: string
      }
      rubi_record_audience_review_audited: {
        Args: {
          p_actor: string
          p_expected_revision: number
          p_movement_id: string
          p_outcome: string
          p_reviewer_note: string
          p_source_reference: string
        }
        Returns: string
      }
      rubi_record_telegram_metric_audited: {
        Args: { p_actor: string; p_channel_id: string; p_value: number }
        Returns: Json
      }
      rubi_referral_visit_quality_daily: {
        Args: { p_since: string }
        Returns: {
          legacy_events: number
          tagged_publication_events: number
          tokenized_events: number
          total_events: number
          visit_day: string
        }[]
      }
      rubi_register_team_publication_audited: {
        Args: {
          p_actor: string
          p_assignment: string
          p_channel: string
          p_membership: string
          p_published_at: string
          p_url: string
        }
        Returns: {
          saved_id: string
        }[]
      }
      rubi_reorder_home_modules_audited: {
        Args: { p_actor: string; p_expected_ids: string[]; p_ids: string[] }
        Returns: {
          saved_count: number
        }[]
      }
      rubi_review_creator_fit_audited: {
        Args: {
          p_actor: string
          p_audience: number
          p_compliance: number
          p_content: number
          p_engagement: number
          p_evidence: string
          p_expected_revision: number
          p_niche: number
          p_prospect: string
        }
        Returns: {
          saved_id: string
          saved_recommendation: string
          saved_revision: number
          saved_score: number
        }[]
      }
      rubi_review_team_publication_audited: {
        Args: {
          p_actor: string
          p_decision: string
          p_id: string
          p_notes: string
        }
        Returns: {
          new_status: string
          saved_id: string
        }[]
      }
      rubi_save_b2b_tier_audited: {
        Args: {
          p_actor: string
          p_min_quantity: number
          p_product_id: string
          p_unit_price: number
        }
        Returns: {
          saved_id: string
        }[]
      }
      rubi_save_complementary_offer_audited: {
        Args: {
          p_active: boolean
          p_actor: string
          p_expected_revision: number
          p_explanation: string
          p_headline: string
          p_id: string
          p_kind: string
          p_position: number
          p_primary: string
          p_suggested: string
        }
        Returns: {
          saved_id: string
          saved_revision: number
        }[]
      }
      rubi_save_creator_growth_targets_audited: {
        Args: {
          p_actor: string
          p_budget: number
          p_evidence: string
          p_expected_revision: number
          p_macro: number
          p_mega: number
          p_micro: number
          p_mid: number
          p_nano: number
          p_team: string
        }
        Returns: {
          saved_revision: number
        }[]
      }
      rubi_save_creator_prospect_audited: {
        Args: {
          p_actor: string
          p_compensation: string
          p_expected_revision: number
          p_fee: number
          p_followers: number
          p_id: string
          p_name: string
          p_notes: string
          p_percent: number
          p_platform: string
          p_stage: string
          p_team: string
          p_tier: string
          p_url: string
        }
        Returns: {
          saved_id: string
          saved_revision: number
        }[]
      }
      rubi_save_creator_team_audited: {
        Args: {
          p_actor: string
          p_expected_revision: number
          p_id: string
          p_name: string
          p_niche: string
          p_objective: string
          p_stage: string
        }
        Returns: {
          saved_id: string
          saved_revision: number
        }[]
      }
      rubi_save_distribution_audited: {
        Args: {
          p_actor: string
          p_campaign: string
          p_channel: string
          p_expected_revision: number
          p_id: string
          p_notes: string
          p_published_reference: string
          p_status: string
          p_variant_id: string
        }
        Returns: {
          new_revision: number
          plan_id: string
        }[]
      }
      rubi_save_hub_product_audited: {
        Args: {
          p_actor: string
          p_expected_revision: number
          p_id: string
          p_values: Json
        }
        Returns: {
          new_revision: number
          product_id: string
        }[]
      }
      rubi_save_launch_qa_audited: {
        Args: {
          p_actor: string
          p_checklist: Json
          p_commercial_snapshot: string
          p_product_id: string
        }
        Returns: string
      }
      rubi_save_master_campaign_draft_audited: {
        Args: {
          p_actor: string
          p_audience: string
          p_campaign_code: string
          p_claim_evidence: string
          p_daily_budget: number
          p_expected_revision: number
          p_id: string
          p_mode: string
          p_product_id: string
          p_responsible_name: string
          p_run_days: number
        }
        Returns: {
          saved_id: string
          saved_revision: number
        }[]
      }
      rubi_save_offer_playbook_audited: {
        Args: {
          p_actor: string
          p_audience: string
          p_benefits: string
          p_body: string
          p_channels: string[]
          p_expected_revision: number
          p_headline: string
          p_hook: string
          p_movement: string
          p_objections: string
          p_product: string
          p_promise: string
          p_proof: string
          p_script: string
          p_stage: string
        }
        Returns: {
          saved_revision: number
        }[]
      }
      rubi_save_storefront_section_audited: {
        Args: {
          p_actor: string
          p_ends_at: string
          p_expected_revision: number
          p_id: string
          p_kind: string
          p_position: number
          p_products: string[]
          p_starts_at: string
          p_status: string
          p_subtitle: string
          p_title: string
        }
        Returns: {
          new_revision: number
          saved_id: string
        }[]
      }
      rubi_save_story_draft_audited: {
        Args: {
          p_actor: string
          p_description: string
          p_evidence: string
          p_expected_revision: number
          p_id: string
          p_movement: string
          p_position: number
          p_poster_url: string
          p_product: string
          p_rights: boolean
          p_title: string
          p_video_url: string
        }
        Returns: {
          new_revision: number
          saved_id: string
        }[]
      }
      rubi_save_supplier_audited: {
        Args: {
          p_active: boolean
          p_actor: string
          p_host: string
          p_id: string
          p_mode: string
          p_name: string
          p_revision: number
        }
        Returns: {
          saved_id: string
          saved_revision: number
        }[]
      }
      rubi_set_badge_enabled_audited: {
        Args: {
          p_actor: string
          p_enabled: boolean
          p_expected: boolean
          p_id: string
        }
        Returns: {
          saved_id: string
        }[]
      }
      rubi_set_home_module_enabled_audited: {
        Args: {
          p_actor: string
          p_enabled: boolean
          p_expected: boolean
          p_id: string
        }
        Returns: {
          saved_id: string
        }[]
      }
      rubi_set_movement_page_publication_audited: {
        Args: {
          p_actor: string
          p_confirmed_evidence: boolean
          p_expected_revision: number
          p_plan_id: string
          p_publish: boolean
        }
        Returns: {
          new_revision: number
          saved_id: string
        }[]
      }
      rubi_set_offer_playbook_publication_audited: {
        Args: {
          p_actor: string
          p_evidence: boolean
          p_expected_revision: number
          p_product: string
          p_publish: boolean
        }
        Returns: {
          saved_revision: number
        }[]
      }
      rubi_set_partner_agreement_audited: {
        Args: {
          p_active: boolean
          p_actor: string
          p_expected_revision: number
          p_percent: number
          p_profile_id: string
        }
        Returns: {
          saved_id: string
          saved_revision: number
        }[]
      }
      rubi_set_partner_product_grant_audited: {
        Args: {
          p_active: boolean
          p_actor: string
          p_expected_revision: number
          p_product_id: string
          p_profile_id: string
        }
        Returns: {
          saved_id: string
          saved_revision: number
        }[]
      }
      rubi_set_story_approval_audited: {
        Args: {
          p_actor: string
          p_approved: boolean
          p_expected_revision: number
          p_product_id: string
          p_story_id: string
        }
        Returns: undefined
      }
      rubi_set_team_membership_audited: {
        Args: {
          p_actor: string
          p_expected_status: string
          p_profile: string
          p_status: string
          p_team: string
        }
        Returns: {
          saved_id: string
          saved_status: string
        }[]
      }
      rubi_set_variant_video_link_audited: {
        Args: {
          p_actor: string
          p_link: boolean
          p_variant: string
          p_video: string
        }
        Returns: {
          saved_video_id: string
        }[]
      }
      rubi_transition_campaign_audited: {
        Args: {
          p_action: string
          p_actor: string
          p_expected_status: string
          p_id: string
          p_note: string
        }
        Returns: {
          new_status: string
          plan_id: string
        }[]
      }
      rubi_transition_team_campaign_assignment_audited: {
        Args: {
          p_actor: string
          p_expected_status: string
          p_id: string
          p_status: string
        }
        Returns: {
          saved_id: string
          saved_status: string
        }[]
      }
      rubi_update_admin_setting_audited: {
        Args: {
          p_actor: string
          p_expected: Json
          p_id: string
          p_patch: Json
          p_source: string
        }
        Returns: Json
      }
      rubi_update_notification_template_audited: {
        Args: {
          p_active: boolean
          p_actor: string
          p_template: string
          p_template_id: string
        }
        Returns: Json
      }
      rubi_update_product_inline_audited: {
        Args: {
          p_actor: string
          p_field: string
          p_product_id: string
          p_value: string
        }
        Returns: Json
      }
      rubi_variant_video_retention: {
        Args: { p_days?: number; p_limit?: number; p_movement_id: string }
        Returns: {
          complete_users: number
          start_users: number
          variant_id: string
          video_id: string
          video_title: string
        }[]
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
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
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
      app_role: "owner" | "admin" | "user"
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
