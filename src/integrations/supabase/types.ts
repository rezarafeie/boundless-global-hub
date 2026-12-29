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
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      academy_courses: {
        Row: {
          created_at: string
          description: string | null
          features: Json | null
          id: string
          price: number | null
          redirect_after_enroll: string | null
          slug: string
          status: Database["public"]["Enums"]["course_status"]
          title: string
          type: Database["public"]["Enums"]["course_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          features?: Json | null
          id?: string
          price?: number | null
          redirect_after_enroll?: string | null
          slug: string
          status?: Database["public"]["Enums"]["course_status"]
          title: string
          type?: Database["public"]["Enums"]["course_type"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          features?: Json | null
          id?: string
          price?: number | null
          redirect_after_enroll?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["course_status"]
          title?: string
          type?: Database["public"]["Enums"]["course_type"]
          updated_at?: string
        }
        Relationships: []
      }
      academy_enrollments: {
        Row: {
          completed_at: string | null
          course_id: string
          enrolled_at: string
          id: string
          status: Database["public"]["Enums"]["enrollment_status"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          course_id: string
          enrolled_at?: string
          id?: string
          status?: Database["public"]["Enums"]["enrollment_status"]
          user_id: string
        }
        Update: {
          completed_at?: string | null
          course_id?: string
          enrolled_at?: string
          id?: string
          status?: Database["public"]["Enums"]["enrollment_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_enrollments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "academy_users"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_settings: {
        Row: {
          enrollment_enabled: boolean
          id: number
          updated_at: string
          use_old_auth_system: boolean
        }
        ComputedFields: never
        Insert: {
          enrollment_enabled?: boolean
          id?: number
          updated_at?: string
          use_old_auth_system?: boolean
        }
        Update: {
          enrollment_enabled?: boolean
          id?: number
          updated_at?: string
          use_old_auth_system?: boolean
        }
        Relationships: []
      }
      academy_transactions: {
        Row: {
          amount: number
          course_id: string
          created_at: string
          gateway: string
          gateway_transaction_id: string | null
          id: string
          status: Database["public"]["Enums"]["transaction_status"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          course_id: string
          created_at?: string
          gateway?: string
          gateway_transaction_id?: string | null
          id?: string
          status?: Database["public"]["Enums"]["transaction_status"]
          user_id: string
        }
        Update: {
          amount?: number
          course_id?: string
          created_at?: string
          gateway?: string
          gateway_transaction_id?: string | null
          id?: string
          status?: Database["public"]["Enums"]["transaction_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_transactions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "academy_users"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_users: {
        Row: {
          created_at: string
          email: string
          first_name: string
          hub_user_id: string | null
          id: string
          last_name: string
          phone: string
          role: Database["public"]["Enums"]["academy_user_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          first_name: string
          hub_user_id?: string | null
          id?: string
          last_name: string
          phone: string
          role?: Database["public"]["Enums"]["academy_user_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string
          hub_user_id?: string | null
          id?: string
          last_name?: string
          phone?: string
          role?: Database["public"]["Enums"]["academy_user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      admin_settings: {
        Row: {
          bale_bot_username: string | null
          digipay_enabled: boolean
          digipay_max_amount_toman: number
          id: number
          manual_approval_enabled: boolean
          manual_payment_enabled: boolean
          quick_enroll_enabled: boolean
          rafieipay_enabled: boolean
          rafieipay_snapppay_enabled: boolean
          rafieipay_zarinpal_enabled: boolean
          rafieipay_zibal_enabled: boolean
          snapppay_enabled: boolean
          snapppay_max_amount_toman: number
          snapppay_proxy_url: string | null
          telegram_ai_assistant_enabled: boolean
          telegram_bot_username: string | null
          telegram_bot_welcome_logged_in: string | null
          telegram_bot_welcome_logged_out: string | null
          telegram_business_connection_id: string | null
          telegram_business_connection_updated_at: string | null
          telegram_followup_ai_prompt: string | null
          telegram_miniapp_base_url: string | null
          telegram_notify_consultation: boolean
          telegram_notify_daily_summary: boolean
          telegram_notify_lead_assigned: boolean
          telegram_notify_manual_payment: boolean
          telegram_sales_ai_enabled: boolean
          telegram_sales_ai_model: string
          telegram_sales_ai_prompt: string | null
          telegram_sales_default_course_id: string | null
          updated_at: string
          use_full_leads_system: boolean | null
          zarinpal_enabled: boolean
          zarinpal_proxy_url: string | null
          zarinpal_use_proxy: boolean
          zibal_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          bale_bot_username?: string | null
          digipay_enabled?: boolean
          digipay_max_amount_toman?: number
          id?: number
          manual_approval_enabled?: boolean
          manual_payment_enabled?: boolean
          quick_enroll_enabled?: boolean
          rafieipay_enabled?: boolean
          rafieipay_snapppay_enabled?: boolean
          rafieipay_zarinpal_enabled?: boolean
          rafieipay_zibal_enabled?: boolean
          snapppay_enabled?: boolean
          snapppay_max_amount_toman?: number
          snapppay_proxy_url?: string | null
          telegram_ai_assistant_enabled?: boolean
          telegram_bot_username?: string | null
          telegram_bot_welcome_logged_in?: string | null
          telegram_bot_welcome_logged_out?: string | null
          telegram_business_connection_id?: string | null
          telegram_business_connection_updated_at?: string | null
          telegram_followup_ai_prompt?: string | null
          telegram_miniapp_base_url?: string | null
          telegram_notify_consultation?: boolean
          telegram_notify_daily_summary?: boolean
          telegram_notify_lead_assigned?: boolean
          telegram_notify_manual_payment?: boolean
          telegram_sales_ai_enabled?: boolean
          telegram_sales_ai_model?: string
          telegram_sales_ai_prompt?: string | null
          telegram_sales_default_course_id?: string | null
          updated_at?: string
          use_full_leads_system?: boolean | null
          zarinpal_enabled?: boolean
          zarinpal_proxy_url?: string | null
          zarinpal_use_proxy?: boolean
          zibal_enabled?: boolean
        }
        Update: {
          bale_bot_username?: string | null
          digipay_enabled?: boolean
          digipay_max_amount_toman?: number
          id?: number
          manual_approval_enabled?: boolean
          manual_payment_enabled?: boolean
          quick_enroll_enabled?: boolean
          rafieipay_enabled?: boolean
          rafieipay_snapppay_enabled?: boolean
          rafieipay_zarinpal_enabled?: boolean
          rafieipay_zibal_enabled?: boolean
          snapppay_enabled?: boolean
          snapppay_max_amount_toman?: number
          snapppay_proxy_url?: string | null
          telegram_ai_assistant_enabled?: boolean
          telegram_bot_username?: string | null
          telegram_bot_welcome_logged_in?: string | null
          telegram_bot_welcome_logged_out?: string | null
          telegram_business_connection_id?: string | null
          telegram_business_connection_updated_at?: string | null
          telegram_followup_ai_prompt?: string | null
          telegram_miniapp_base_url?: string | null
          telegram_notify_consultation?: boolean
          telegram_notify_daily_summary?: boolean
          telegram_notify_lead_assigned?: boolean
          telegram_notify_manual_payment?: boolean
          telegram_sales_ai_enabled?: boolean
          telegram_sales_ai_model?: string
          telegram_sales_ai_prompt?: string | null
          telegram_sales_default_course_id?: string | null
          updated_at?: string
          use_full_leads_system?: boolean | null
          zarinpal_enabled?: boolean
          zarinpal_proxy_url?: string | null
          zarinpal_use_proxy?: boolean
          zibal_enabled?: boolean
        }
        Relationships: []
      }
      agent_commissions: {
        Row: {
          agent_id: number
          commission_percent: number
          course_id: string | null
          created_at: string
          id: string
          is_active: boolean
          product_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: number
          commission_percent?: number
          course_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          product_id?: string | null
          updated_at?: string
        }
        Update: {
          agent_id?: number
          commission_percent?: number
          course_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          product_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_commissions_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_commissions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_commissions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_admin_reports: {
        Row: {
          admin_name: string
          created_at: string
          greeting: string | null
          highlights: string[] | null
          id: string
          motivation: string | null
          raw_analysis: string | null
          raw_data: Json | null
          suggestions: string[] | null
          summary: string | null
          view_mode: string
          warnings: string[] | null
        }
        ComputedFields: never
        Insert: {
          admin_name: string
          created_at?: string
          greeting?: string | null
          highlights?: string[] | null
          id?: string
          motivation?: string | null
          raw_analysis?: string | null
          raw_data?: Json | null
          suggestions?: string[] | null
          summary?: string | null
          view_mode?: string
          warnings?: string[] | null
        }
        Update: {
          admin_name?: string
          created_at?: string
          greeting?: string | null
          highlights?: string[] | null
          id?: string
          motivation?: string | null
          raw_analysis?: string | null
          raw_data?: Json | null
          suggestions?: string[] | null
          summary?: string | null
          view_mode?: string
          warnings?: string[] | null
        }
        Relationships: []
      }
      analytics_daily_reports: {
        Row: {
          avg_session_duration: number
          bounce_rate: number
          countries: Json | null
          created_at: string
          devices: Json | null
          id: string
          pages: Json | null
          pageviews: number
          report_date: string
          sources: Json | null
          updated_at: string
          views_per_visit: number
          visitors: number
        }
        ComputedFields: never
        Insert: {
          avg_session_duration?: number
          bounce_rate?: number
          countries?: Json | null
          created_at?: string
          devices?: Json | null
          id?: string
          pages?: Json | null
          pageviews?: number
          report_date: string
          sources?: Json | null
          updated_at?: string
          views_per_visit?: number
          visitors?: number
        }
        Update: {
          avg_session_duration?: number
          bounce_rate?: number
          countries?: Json | null
          created_at?: string
          devices?: Json | null
          id?: string
          pages?: Json | null
          pageviews?: number
          report_date?: string
          sources?: Json | null
          updated_at?: string
          views_per_visit?: number
          visitors?: number
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          browser: string | null
          country: string | null
          created_at: string
          device: string | null
          event_type: string
          id: string
          path: string
          referrer: string | null
          screen_h: number | null
          screen_w: number | null
          session_id: string
          source: string | null
        }
        ComputedFields: never
        Insert: {
          browser?: string | null
          country?: string | null
          created_at?: string
          device?: string | null
          event_type?: string
          id?: string
          path: string
          referrer?: string | null
          screen_h?: number | null
          screen_w?: number | null
          session_id: string
          source?: string | null
        }
        Update: {
          browser?: string | null
          country?: string | null
          created_at?: string
          device?: string | null
          event_type?: string
          id?: string
          path?: string
          referrer?: string | null
          screen_h?: number | null
          screen_w?: number | null
          session_id?: string
          source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analytics_events_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "analytics_sessions"
            referencedColumns: ["session_id"]
          },
        ]
      }
      analytics_sessions: {
        Row: {
          country: string | null
          device: string | null
          first_seen: string
          ip_hash: string | null
          last_seen: string
          pageviews: number
          session_id: string
          source: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          device?: string | null
          first_seen?: string
          ip_hash?: string | null
          last_seen?: string
          pageviews?: number
          session_id: string
          source?: string | null
          user_agent?: string | null
        }
        Update: {
          country?: string | null
          device?: string | null
          first_seen?: string
          ip_hash?: string | null
          last_seen?: string
          pageviews?: number
          session_id?: string
          source?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      announcements: {
        Row: {
          created_at: string | null
          full_text: string
          id: number
          is_pinned: boolean | null
          media_content: string | null
          media_type: string
          media_url: string | null
          summary: string
          title: string
          type: string
          views: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          full_text: string
          id?: number
          is_pinned?: boolean | null
          media_content?: string | null
          media_type?: string
          media_url?: string | null
          summary: string
          title: string
          type: string
          views?: number | null
        }
        Update: {
          created_at?: string | null
          full_text?: string
          id?: number
          is_pinned?: boolean | null
          media_content?: string | null
          media_type?: string
          media_url?: string | null
          summary?: string
          title?: string
          type?: string
          views?: number | null
        }
        Relationships: []
      }
      assignment_ai_logs: {
        Row: {
          assignment_id: string | null
          created_at: string
          id: string
          kind: string
          model: string | null
          prompt: string | null
          response: Json | null
          submission_id: string | null
        }
        ComputedFields: never
        Insert: {
          assignment_id?: string | null
          created_at?: string
          id?: string
          kind: string
          model?: string | null
          prompt?: string | null
          response?: Json | null
          submission_id?: string | null
        }
        Update: {
          assignment_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          model?: string | null
          prompt?: string | null
          response?: Json | null
          submission_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assignment_ai_logs_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignment_ai_logs_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "assignment_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      assignment_submissions: {
        Row: {
          admin_feedback: string | null
          ai_feedback: Json | null
          answers: NonNullable<Json>
          assignment_id: string
          created_at: string
          files: NonNullable<Json>
          id: string
          reviewed_at: string | null
          reviewed_by: number | null
          score: number | null
          status: string
          student_id: number
          submitted_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_feedback?: string | null
          ai_feedback?: Json | null
          answers?: NonNullable<Json>
          assignment_id: string
          created_at?: string
          files?: NonNullable<Json>
          id?: string
          reviewed_at?: string | null
          reviewed_by?: number | null
          score?: number | null
          status?: string
          student_id: number
          submitted_at?: string | null
          updated_at?: string
        }
        Update: {
          admin_feedback?: string | null
          ai_feedback?: Json | null
          answers?: NonNullable<Json>
          assignment_id?: string
          created_at?: string
          files?: NonNullable<Json>
          id?: string
          reviewed_at?: string | null
          reviewed_by?: number | null
          score?: number | null
          status?: string
          student_id?: number
          submitted_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignment_submissions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      assignment_templates: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          id: string
          template_json: NonNullable<Json>
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          template_json: NonNullable<Json>
          title: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          template_json?: NonNullable<Json>
          title?: string
        }
        Relationships: []
      }
      assignments: {
        Row: {
          ai_feedback_enabled: boolean
          ai_feedback_prompt: string | null
          allow_resubmit: boolean
          blocks: NonNullable<Json>
          course_id: string | null
          created_at: string
          created_by: string | null
          cta_config: NonNullable<Json>
          description: string | null
          due_date: string | null
          estimated_minutes: number | null
          id: string
          lesson_id: string | null
          manual_review_enabled: boolean
          passing_score: number | null
          required: boolean
          status: string
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_feedback_enabled?: boolean
          ai_feedback_prompt?: string | null
          allow_resubmit?: boolean
          blocks?: NonNullable<Json>
          course_id?: string | null
          created_at?: string
          created_by?: string | null
          cta_config?: NonNullable<Json>
          description?: string | null
          due_date?: string | null
          estimated_minutes?: number | null
          id?: string
          lesson_id?: string | null
          manual_review_enabled?: boolean
          passing_score?: number | null
          required?: boolean
          status?: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          ai_feedback_enabled?: boolean
          ai_feedback_prompt?: string | null
          allow_resubmit?: boolean
          blocks?: NonNullable<Json>
          course_id?: string | null
          created_at?: string
          created_by?: string | null
          cta_config?: NonNullable<Json>
          description?: string | null
          due_date?: string | null
          estimated_minutes?: number | null
          id?: string
          lesson_id?: string | null
          manual_review_enabled?: boolean
          passing_score?: number | null
          required?: boolean
          status?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "course_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      black_friday_discounts: {
        Row: {
          card_code: string | null
          card_description: string | null
          card_title: string | null
          course_id: string
          created_at: string | null
          discount_percentage: number
          id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          card_code?: string | null
          card_description?: string | null
          card_title?: string | null
          course_id: string
          created_at?: string | null
          discount_percentage: number
          id?: string
          updated_at?: string | null
        }
        Update: {
          card_code?: string | null
          card_description?: string | null
          card_title?: string | null
          course_id?: string
          created_at?: string | null
          discount_percentage?: number
          id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "black_friday_discounts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: true
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      black_friday_services: {
        Row: {
          campaign: string
          created_at: string
          description: string | null
          discount_code: string | null
          discount_percentage: number
          id: string
          is_active: boolean
          original_price: number | null
          sort_order: number
          title: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          campaign?: string
          created_at?: string
          description?: string | null
          discount_code?: string | null
          discount_percentage?: number
          id?: string
          is_active?: boolean
          original_price?: number | null
          sort_order?: number
          title: string
          updated_at?: string
          url: string
        }
        Update: {
          campaign?: string
          created_at?: string
          description?: string | null
          discount_code?: string | null
          discount_percentage?: number
          id?: string
          is_active?: boolean
          original_price?: number | null
          sort_order?: number
          title?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      black_friday_settings: {
        Row: {
          campaign_type: string
          created_at: string | null
          end_date: string
          id: number
          is_enabled: boolean | null
          start_date: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_type?: string
          created_at?: string | null
          end_date: string
          id?: number
          is_enabled?: boolean | null
          start_date: string
          updated_at?: string | null
        }
        Update: {
          campaign_type?: string
          created_at?: string | null
          end_date?: string
          id?: number
          is_enabled?: boolean | null
          start_date?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      bot_scheduled_messages: {
        Row: {
          attempts: number
          business_connection_id: string | null
          channel: string
          chat_id: number
          created_at: string
          id: string
          keyboard: Json | null
          last_error: string | null
          media_items: NonNullable<Json>
          send_at: string
          sent_at: string | null
          source: string | null
          text: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          business_connection_id?: string | null
          channel?: string
          chat_id: number
          created_at?: string
          id?: string
          keyboard?: Json | null
          last_error?: string | null
          media_items?: NonNullable<Json>
          send_at: string
          sent_at?: string | null
          source?: string | null
          text?: string
        }
        Update: {
          attempts?: number
          business_connection_id?: string | null
          channel?: string
          chat_id?: number
          created_at?: string
          id?: string
          keyboard?: Json | null
          last_error?: string | null
          media_items?: NonNullable<Json>
          send_at?: string
          sent_at?: string | null
          source?: string | null
          text?: string
        }
        Relationships: []
      }
      boundless_smart_test_submissions: {
        Row: {
          answers: NonNullable<Json>
          chat_user_id: number | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          interest: string | null
          mindset: string | null
          outcome: string
          phone: string | null
          track_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          chat_user_id?: number | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          interest?: string | null
          mindset?: string | null
          outcome?: string
          phone?: string | null
          track_id?: string | null
          updated_at?: string
        }
        Update: {
          answers?: NonNullable<Json>
          chat_user_id?: number | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          interest?: string | null
          mindset?: string | null
          outcome?: string
          phone?: string | null
          track_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "boundless_smart_test_submissions_chat_user_id_fkey"
            columns: ["chat_user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      call_agent_extensions: {
        Row: {
          created_at: string
          display_name: string | null
          email: string
          extension: string
          id: string
          is_active: boolean
          updated_at: string
          user_id: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          email: string
          extension: string
          id?: string
          is_active?: boolean
          updated_at?: string
          user_id?: number | null
        }
        Update: {
          created_at?: string
          display_name?: string | null
          email?: string
          extension?: string
          id?: string
          is_active?: boolean
          updated_at?: string
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "call_agent_extensions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      call_ai_analysis: {
        Row: {
          agent_feedback: string | null
          call_id: string
          closing_score: number | null
          created_at: string
          customer_intent: string | null
          customer_needs: Json | null
          customer_summary: string | null
          discovery_score: number | null
          explanation_score: number | null
          follow_up_required: boolean | null
          id: string
          model: string | null
          next_action: string | null
          objection_handling_score: number | null
          objections: Json | null
          opening_score: number | null
          overall_sales_score: number | null
          pain_points: Json | null
          products_mentioned: Json | null
          purchase_intent_score: number | null
          raw_ai_response: Json | null
          recommended_follow_up_at: string | null
          recommended_products: Json | null
          sentiment: string | null
          summary: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_feedback?: string | null
          call_id: string
          closing_score?: number | null
          created_at?: string
          customer_intent?: string | null
          customer_needs?: Json | null
          customer_summary?: string | null
          discovery_score?: number | null
          explanation_score?: number | null
          follow_up_required?: boolean | null
          id?: string
          model?: string | null
          next_action?: string | null
          objection_handling_score?: number | null
          objections?: Json | null
          opening_score?: number | null
          overall_sales_score?: number | null
          pain_points?: Json | null
          products_mentioned?: Json | null
          purchase_intent_score?: number | null
          raw_ai_response?: Json | null
          recommended_follow_up_at?: string | null
          recommended_products?: Json | null
          sentiment?: string | null
          summary?: string | null
          updated_at?: string
        }
        Update: {
          agent_feedback?: string | null
          call_id?: string
          closing_score?: number | null
          created_at?: string
          customer_intent?: string | null
          customer_needs?: Json | null
          customer_summary?: string | null
          discovery_score?: number | null
          explanation_score?: number | null
          follow_up_required?: boolean | null
          id?: string
          model?: string | null
          next_action?: string | null
          objection_handling_score?: number | null
          objections?: Json | null
          opening_score?: number | null
          overall_sales_score?: number | null
          pain_points?: Json | null
          products_mentioned?: Json | null
          purchase_intent_score?: number | null
          raw_ai_response?: Json | null
          recommended_follow_up_at?: string | null
          recommended_products?: Json | null
          sentiment?: string | null
          summary?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "call_ai_analysis_call_id_fkey"
            columns: ["call_id"]
            isOneToOne: true
            referencedRelation: "calls"
            referencedColumns: ["id"]
          },
        ]
      }
      call_attributions: {
        Row: {
          agent_id: number | null
          amount: number
          attribution_window_days: number
          calls_before_purchase: number
          created_at: string
          enrollment_id: string
          first_call_at: string | null
          id: string
          last_call_at: string | null
          last_call_before_purchase: string | null
          phone_assisted_sale: boolean
          purchase_at: string | null
          talk_time_before_purchase: number
          updated_at: string
          user_phone_normalized: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id?: number | null
          amount?: number
          attribution_window_days?: number
          calls_before_purchase?: number
          created_at?: string
          enrollment_id: string
          first_call_at?: string | null
          id?: string
          last_call_at?: string | null
          last_call_before_purchase?: string | null
          phone_assisted_sale?: boolean
          purchase_at?: string | null
          talk_time_before_purchase?: number
          updated_at?: string
          user_phone_normalized?: string | null
        }
        Update: {
          agent_id?: number | null
          amount?: number
          attribution_window_days?: number
          calls_before_purchase?: number
          created_at?: string
          enrollment_id?: string
          first_call_at?: string | null
          id?: string
          last_call_at?: string | null
          last_call_before_purchase?: string | null
          phone_assisted_sale?: boolean
          purchase_at?: string | null
          talk_time_before_purchase?: number
          updated_at?: string
          user_phone_normalized?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "call_attributions_last_call_before_purchase_fkey"
            columns: ["last_call_before_purchase"]
            isOneToOne: false
            referencedRelation: "calls"
            referencedColumns: ["id"]
          },
        ]
      }
      call_audit_logs: {
        Row: {
          action: string
          actor_id: number | null
          actor_name: string | null
          created_at: string
          entity: string
          entity_id: string | null
          id: string
          metadata: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: number | null
          actor_name?: string | null
          created_at?: string
          entity: string
          entity_id?: string | null
          id?: string
          metadata?: NonNullable<Json>
        }
        Update: {
          action?: string
          actor_id?: number | null
          actor_name?: string | null
          created_at?: string
          entity?: string
          entity_id?: string | null
          id?: string
          metadata?: NonNullable<Json>
        }
        Relationships: []
      }
      call_automation_rules: {
        Row: {
          actions: NonNullable<Json>
          conditions: NonNullable<Json>
          created_at: string
          display_order: number
          id: string
          is_active: boolean
          last_run_at: string | null
          name: string
          trigger_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actions?: NonNullable<Json>
          conditions?: NonNullable<Json>
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          last_run_at?: string | null
          name: string
          trigger_type: string
          updated_at?: string
        }
        Update: {
          actions?: NonNullable<Json>
          conditions?: NonNullable<Json>
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          last_run_at?: string | null
          name?: string
          trigger_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      call_center_jobs: {
        Row: {
          created_at: string
          error: string | null
          finished_at: string | null
          id: string
          kind: string
          result: Json | null
          started_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          kind: string
          result?: Json | null
          started_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          kind?: string
          result?: Json | null
          started_at?: string | null
          status?: string
        }
        Relationships: []
      }
      call_center_settings: {
        Row: {
          ai_analysis_enabled: boolean
          attribution_window_days: number
          auto_lead_matching: boolean
          auto_missed_call_followup: boolean
          auto_sync_enabled: boolean
          created_at: string
          default_extension: string | null
          enabled: boolean
          high_intent_threshold: number
          id: number
          min_call_seconds_for_ai: number
          missed_call_priority_rules: NonNullable<Json>
          notifications_enabled: boolean
          outbound_line_number: string | null
          recording_sync_enabled: boolean
          sync_interval_minutes: number
          transcription_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_analysis_enabled?: boolean
          attribution_window_days?: number
          auto_lead_matching?: boolean
          auto_missed_call_followup?: boolean
          auto_sync_enabled?: boolean
          created_at?: string
          default_extension?: string | null
          enabled?: boolean
          high_intent_threshold?: number
          id?: number
          min_call_seconds_for_ai?: number
          missed_call_priority_rules?: NonNullable<Json>
          notifications_enabled?: boolean
          outbound_line_number?: string | null
          recording_sync_enabled?: boolean
          sync_interval_minutes?: number
          transcription_enabled?: boolean
          updated_at?: string
        }
        Update: {
          ai_analysis_enabled?: boolean
          attribution_window_days?: number
          auto_lead_matching?: boolean
          auto_missed_call_followup?: boolean
          auto_sync_enabled?: boolean
          created_at?: string
          default_extension?: string | null
          enabled?: boolean
          high_intent_threshold?: number
          id?: number
          min_call_seconds_for_ai?: number
          missed_call_priority_rules?: NonNullable<Json>
          notifications_enabled?: boolean
          outbound_line_number?: string | null
          recording_sync_enabled?: boolean
          sync_interval_minutes?: number
          transcription_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      call_control_requests: {
        Row: {
          body: NonNullable<Json>
          caller_facts: NonNullable<Json>
          created_at: string
          decision: NonNullable<Json>
          headers: NonNullable<Json>
          id: string
        }
        ComputedFields: never
        Insert: {
          body: NonNullable<Json>
          caller_facts?: NonNullable<Json>
          created_at?: string
          decision: NonNullable<Json>
          headers: NonNullable<Json>
          id?: string
        }
        Update: {
          body?: NonNullable<Json>
          caller_facts?: NonNullable<Json>
          created_at?: string
          decision?: NonNullable<Json>
          headers?: NonNullable<Json>
          id?: string
        }
        Relationships: []
      }
      call_dispositions: {
        Row: {
          color: string
          created_at: string
          display_order: number
          id: string
          is_active: boolean
          is_positive: boolean
          key: string
          label: string
          requires_followup: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          is_positive?: boolean
          key: string
          label: string
          requires_followup?: boolean
          updated_at?: string
        }
        Update: {
          color?: string
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          is_positive?: boolean
          key?: string
          label?: string
          requires_followup?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      call_events: {
        Row: {
          call_id: string | null
          error: string | null
          event_type: string
          id: string
          payload: NonNullable<Json>
          processed_at: string | null
          provider_event_id: string | null
          received_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          call_id?: string | null
          error?: string | null
          event_type: string
          id?: string
          payload?: NonNullable<Json>
          processed_at?: string | null
          provider_event_id?: string | null
          received_at?: string
          status?: string
        }
        Update: {
          call_id?: string | null
          error?: string | null
          event_type?: string
          id?: string
          payload?: NonNullable<Json>
          processed_at?: string | null
          provider_event_id?: string | null
          received_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "call_events_call_id_fkey"
            columns: ["call_id"]
            isOneToOne: false
            referencedRelation: "calls"
            referencedColumns: ["id"]
          },
        ]
      }
      call_followups: {
        Row: {
          agent_id: number | null
          call_id: string | null
          completed_at: string | null
          completed_by: number | null
          created_at: string
          created_by: string
          description: string | null
          due_at: string
          id: string
          lead_id: string | null
          priority: string
          status: string
          title: string
          type: string
          updated_at: string
          user_id: number | null
        }
        ComputedFields: never
        Insert: {
          agent_id?: number | null
          call_id?: string | null
          completed_at?: string | null
          completed_by?: number | null
          created_at?: string
          created_by?: string
          description?: string | null
          due_at?: string
          id?: string
          lead_id?: string | null
          priority?: string
          status?: string
          title: string
          type?: string
          updated_at?: string
          user_id?: number | null
        }
        Update: {
          agent_id?: number | null
          call_id?: string | null
          completed_at?: string | null
          completed_by?: number | null
          created_at?: string
          created_by?: string
          description?: string | null
          due_at?: string
          id?: string
          lead_id?: string | null
          priority?: string
          status?: string
          title?: string
          type?: string
          updated_at?: string
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "call_followups_call_id_fkey"
            columns: ["call_id"]
            isOneToOne: false
            referencedRelation: "calls"
            referencedColumns: ["id"]
          },
        ]
      }
      call_recordings: {
        Row: {
          audio_url: string | null
          call_id: string
          created_at: string
          downloaded_at: string | null
          duration_seconds: number | null
          error: string | null
          id: string
          mime_type: string | null
          provider_recording_id: string | null
          status: string
          storage_path: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          call_id: string
          created_at?: string
          downloaded_at?: string | null
          duration_seconds?: number | null
          error?: string | null
          id?: string
          mime_type?: string | null
          provider_recording_id?: string | null
          status?: string
          storage_path?: string | null
          updated_at?: string
        }
        Update: {
          audio_url?: string | null
          call_id?: string
          created_at?: string
          downloaded_at?: string | null
          duration_seconds?: number | null
          error?: string | null
          id?: string
          mime_type?: string | null
          provider_recording_id?: string | null
          status?: string
          storage_path?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "call_recordings_call_id_fkey"
            columns: ["call_id"]
            isOneToOne: true
            referencedRelation: "calls"
            referencedColumns: ["id"]
          },
        ]
      }
      call_routing_config: {
        Row: {
          config: NonNullable<Json>
          id: number
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          id?: number
        }
        Update: {
          config?: NonNullable<Json>
          id?: number
        }
        Relationships: []
      }
      call_transcripts: {
        Row: {
          call_id: string
          corrected_at: string | null
          correction_model: string | null
          created_at: string
          error: string | null
          id: string
          language: string
          model: string | null
          processing_status: string
          provider: string | null
          raw_transcript: string | null
          segments: Json | null
          speaker_diarization: Json | null
          transcript: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          call_id: string
          corrected_at?: string | null
          correction_model?: string | null
          created_at?: string
          error?: string | null
          id?: string
          language?: string
          model?: string | null
          processing_status?: string
          provider?: string | null
          raw_transcript?: string | null
          segments?: Json | null
          speaker_diarization?: Json | null
          transcript?: string | null
          updated_at?: string
        }
        Update: {
          call_id?: string
          corrected_at?: string | null
          correction_model?: string | null
          created_at?: string
          error?: string | null
          id?: string
          language?: string
          model?: string | null
          processing_status?: string
          provider?: string | null
          raw_transcript?: string | null
          segments?: Json | null
          speaker_diarization?: Json | null
          transcript?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "call_transcripts_call_id_fkey"
            columns: ["call_id"]
            isOneToOne: true
            referencedRelation: "calls"
            referencedColumns: ["id"]
          },
        ]
      }
      callcenter_followup_keys: {
        Row: {
          call_id: string
        }
        ComputedFields: never
        Insert: {
          call_id: string
        }
        Update: {
          call_id?: string
        }
        Relationships: []
      }
      calls: {
        Row: {
          agent_id: number | null
          ai_score: number | null
          answered_at: string | null
          assigned_team_id: string | null
          caller_number: string | null
          caller_number_normalized: string | null
          campaign_id: string | null
          consultation_id: string | null
          created_at: string
          destination_number: string | null
          destination_number_normalized: string | null
          direction: string
          disposition: string | null
          ended_at: string | null
          extension: string | null
          id: string
          last_event_at: string | null
          lead_id: string | null
          link_source: string | null
          match_confidence: string | null
          match_status: string | null
          notes: string | null
          order_id: string | null
          processing_error: string | null
          processing_status: string
          provider: string
          provider_call_id: string
          purchase_intent_score: number | null
          raw_payload: NonNullable<Json>
          recording_id: string | null
          resulted_in_sale: boolean
          source: string | null
          started_at: string | null
          status: string
          support_ticket_id: string | null
          talk_seconds: number | null
          total_seconds: number | null
          updated_at: string
          user_id: number | null
          waiting_seconds: number | null
          webinar_registration_id: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id?: number | null
          ai_score?: number | null
          answered_at?: string | null
          assigned_team_id?: string | null
          caller_number?: string | null
          caller_number_normalized?: string | null
          campaign_id?: string | null
          consultation_id?: string | null
          created_at?: string
          destination_number?: string | null
          destination_number_normalized?: string | null
          direction?: string
          disposition?: string | null
          ended_at?: string | null
          extension?: string | null
          id?: string
          last_event_at?: string | null
          lead_id?: string | null
          link_source?: string | null
          match_confidence?: string | null
          match_status?: string | null
          notes?: string | null
          order_id?: string | null
          processing_error?: string | null
          processing_status?: string
          provider?: string
          provider_call_id: string
          purchase_intent_score?: number | null
          raw_payload?: NonNullable<Json>
          recording_id?: string | null
          resulted_in_sale?: boolean
          source?: string | null
          started_at?: string | null
          status?: string
          support_ticket_id?: string | null
          talk_seconds?: number | null
          total_seconds?: number | null
          updated_at?: string
          user_id?: number | null
          waiting_seconds?: number | null
          webinar_registration_id?: string | null
        }
        Update: {
          agent_id?: number | null
          ai_score?: number | null
          answered_at?: string | null
          assigned_team_id?: string | null
          caller_number?: string | null
          caller_number_normalized?: string | null
          campaign_id?: string | null
          consultation_id?: string | null
          created_at?: string
          destination_number?: string | null
          destination_number_normalized?: string | null
          direction?: string
          disposition?: string | null
          ended_at?: string | null
          extension?: string | null
          id?: string
          last_event_at?: string | null
          lead_id?: string | null
          link_source?: string | null
          match_confidence?: string | null
          match_status?: string | null
          notes?: string | null
          order_id?: string | null
          processing_error?: string | null
          processing_status?: string
          provider?: string
          provider_call_id?: string
          purchase_intent_score?: number | null
          raw_payload?: NonNullable<Json>
          recording_id?: string | null
          resulted_in_sale?: boolean
          source?: string | null
          started_at?: string | null
          status?: string
          support_ticket_id?: string | null
          talk_seconds?: number | null
          total_seconds?: number | null
          updated_at?: string
          user_id?: number | null
          waiting_seconds?: number | null
          webinar_registration_id?: string | null
        }
        Relationships: []
      }
      challenge_activations: {
        Row: {
          activated_at: string | null
          challenge_id: string
          created_at: string
          id: string
          opened_bot_at: string | null
          status: string
          telegram_chat_id: number | null
          telegram_id: number | null
          token: string
          updated_at: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          challenge_id: string
          created_at?: string
          id?: string
          opened_bot_at?: string | null
          status?: string
          telegram_chat_id?: number | null
          telegram_id?: number | null
          token: string
          updated_at?: string
          user_id: number
        }
        Update: {
          activated_at?: string | null
          challenge_id?: string
          created_at?: string
          id?: string
          opened_bot_at?: string | null
          status?: string
          telegram_chat_id?: number | null
          telegram_id?: number | null
          token?: string
          updated_at?: string
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenge_activations_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_daily_metrics: {
        Row: {
          challenge_id: string
          conversations: number
          created_at: string
          date: string
          id: string
          leads: number
          note: string | null
          participant_id: string
          revenue: number
          sales: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          conversations?: number
          created_at?: string
          date: string
          id?: string
          leads?: number
          note?: string | null
          participant_id: string
          revenue?: number
          sales?: number
          updated_at?: string
        }
        Update: {
          challenge_id?: string
          conversations?: number
          created_at?: string
          date?: string
          id?: string
          leads?: number
          note?: string | null
          participant_id?: string
          revenue?: number
          sales?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_daily_metrics_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_daily_metrics_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "challenge_participants"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_days: {
        Row: {
          challenge_id: string
          created_at: string
          day_number: number
          deadline_hours: number | null
          deadline_time: string | null
          estimated_minutes: number | null
          followups: Json | null
          goal: string | null
          id: string
          notification_text: string | null
          required: boolean
          review_mode: string
          short_description: string | null
          sort_order: number
          stage_update_enabled: boolean
          stage_update_prompt: string | null
          stage_update_suggest: string | null
          title: string
          unlock_time: string | null
          updated_at: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          created_at?: string
          day_number: number
          deadline_hours?: number | null
          deadline_time?: string | null
          estimated_minutes?: number | null
          followups?: Json | null
          goal?: string | null
          id?: string
          notification_text?: string | null
          required?: boolean
          review_mode?: string
          short_description?: string | null
          sort_order?: number
          stage_update_enabled?: boolean
          stage_update_prompt?: string | null
          stage_update_suggest?: string | null
          title: string
          unlock_time?: string | null
          updated_at?: string
          xp?: number
        }
        Update: {
          challenge_id?: string
          created_at?: string
          day_number?: number
          deadline_hours?: number | null
          deadline_time?: string | null
          estimated_minutes?: number | null
          followups?: Json | null
          goal?: string | null
          id?: string
          notification_text?: string | null
          required?: boolean
          review_mode?: string
          short_description?: string | null
          sort_order?: number
          stage_update_enabled?: boolean
          stage_update_prompt?: string | null
          stage_update_suggest?: string | null
          title?: string
          unlock_time?: string | null
          updated_at?: string
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenge_days_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_events: {
        Row: {
          challenge_id: string
          channels: NonNullable<Json>
          created_at: string
          delivery_errors: NonNullable<Json>
          id: string
          kind: string
          link: string | null
          message: string | null
          metadata: NonNullable<Json>
          participant_id: string | null
          read_at: string | null
          ref_id: string
          title: string | null
          updated_at: string
          user_id: number | null
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          channels?: NonNullable<Json>
          created_at?: string
          delivery_errors?: NonNullable<Json>
          id?: string
          kind: string
          link?: string | null
          message?: string | null
          metadata?: NonNullable<Json>
          participant_id?: string | null
          read_at?: string | null
          ref_id?: string
          title?: string | null
          updated_at?: string
          user_id?: number | null
        }
        Update: {
          challenge_id?: string
          channels?: NonNullable<Json>
          created_at?: string
          delivery_errors?: NonNullable<Json>
          id?: string
          kind?: string
          link?: string | null
          message?: string | null
          metadata?: NonNullable<Json>
          participant_id?: string | null
          read_at?: string | null
          ref_id?: string
          title?: string | null
          updated_at?: string
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "challenge_events_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_events_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "challenge_participants"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_participants: {
        Row: {
          approval_status: string
          approved_at: string | null
          best_streak: number
          boundless_code: string | null
          budget: string | null
          business_model: string | null
          challenge_id: string
          created_at: string
          current_day: number
          first_sale_at: string | null
          goal: string | null
          id: string
          joined_at: string
          last_activity_at: string
          monthly_revenue: number | null
          profile: NonNullable<Json>
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          socials: string | null
          stage: string | null
          status: string
          streak: number
          updated_at: string
          user_id: number
          website: string | null
          xp: number
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          approved_at?: string | null
          best_streak?: number
          boundless_code?: string | null
          budget?: string | null
          business_model?: string | null
          challenge_id: string
          created_at?: string
          current_day?: number
          first_sale_at?: string | null
          goal?: string | null
          id?: string
          joined_at?: string
          last_activity_at?: string
          monthly_revenue?: number | null
          profile?: NonNullable<Json>
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          socials?: string | null
          stage?: string | null
          status?: string
          streak?: number
          updated_at?: string
          user_id: number
          website?: string | null
          xp?: number
        }
        Update: {
          approval_status?: string
          approved_at?: string | null
          best_streak?: number
          boundless_code?: string | null
          budget?: string | null
          business_model?: string | null
          challenge_id?: string
          created_at?: string
          current_day?: number
          first_sale_at?: string | null
          goal?: string | null
          id?: string
          joined_at?: string
          last_activity_at?: string
          monthly_revenue?: number | null
          profile?: NonNullable<Json>
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          socials?: string | null
          stage?: string | null
          status?: string
          streak?: number
          updated_at?: string
          user_id?: number
          website?: string | null
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenge_participants_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_progress: {
        Row: {
          assignment_id: string | null
          available_at: string
          challenge_id: string
          completed_at: string | null
          created_at: string
          day_id: string
          day_number: number
          deadline_at: string | null
          form_id: string | null
          id: string
          missed_at: string | null
          participant_id: string
          penalty_processed: boolean
          reward_processed: boolean
          started_at: string | null
          status: string
          submission_id: string | null
          submitted_at: string | null
          updated_at: string
          variant_id: string | null
          xp_awarded: number
        }
        ComputedFields: never
        Insert: {
          assignment_id?: string | null
          available_at?: string
          challenge_id: string
          completed_at?: string | null
          created_at?: string
          day_id: string
          day_number: number
          deadline_at?: string | null
          form_id?: string | null
          id?: string
          missed_at?: string | null
          participant_id: string
          penalty_processed?: boolean
          reward_processed?: boolean
          started_at?: string | null
          status?: string
          submission_id?: string | null
          submitted_at?: string | null
          updated_at?: string
          variant_id?: string | null
          xp_awarded?: number
        }
        Update: {
          assignment_id?: string | null
          available_at?: string
          challenge_id?: string
          completed_at?: string | null
          created_at?: string
          day_id?: string
          day_number?: number
          deadline_at?: string | null
          form_id?: string | null
          id?: string
          missed_at?: string | null
          participant_id?: string
          penalty_processed?: boolean
          reward_processed?: boolean
          started_at?: string | null
          status?: string
          submission_id?: string | null
          submitted_at?: string | null
          updated_at?: string
          variant_id?: string | null
          xp_awarded?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenge_progress_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_progress_day_id_fkey"
            columns: ["day_id"]
            isOneToOne: false
            referencedRelation: "challenge_days"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_progress_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "challenge_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_progress_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "challenge_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_variants: {
        Row: {
          assignment_id: string | null
          boundless_codes: string[]
          budgets: string[]
          business_models: string[]
          challenge_id: string
          checklist: NonNullable<Json>
          created_at: string
          day_id: string
          example: string | null
          expected_result: string | null
          form_id: string | null
          id: string
          instructions: string | null
          is_fallback: boolean
          key: string | null
          priority: number
          resources: NonNullable<Json>
          stages: string[]
          tips: NonNullable<Json>
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignment_id?: string | null
          boundless_codes?: string[]
          budgets?: string[]
          business_models?: string[]
          challenge_id: string
          checklist?: NonNullable<Json>
          created_at?: string
          day_id: string
          example?: string | null
          expected_result?: string | null
          form_id?: string | null
          id?: string
          instructions?: string | null
          is_fallback?: boolean
          key?: string | null
          priority?: number
          resources?: NonNullable<Json>
          stages?: string[]
          tips?: NonNullable<Json>
          title?: string | null
          updated_at?: string
        }
        Update: {
          assignment_id?: string | null
          boundless_codes?: string[]
          budgets?: string[]
          business_models?: string[]
          challenge_id?: string
          checklist?: NonNullable<Json>
          created_at?: string
          day_id?: string
          example?: string | null
          expected_result?: string | null
          form_id?: string | null
          id?: string
          instructions?: string | null
          is_fallback?: boolean
          key?: string | null
          priority?: number
          resources?: NonNullable<Json>
          stages?: string[]
          tips?: NonNullable<Json>
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_variants_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_variants_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_variants_day_id_fkey"
            columns: ["day_id"]
            isOneToOne: false
            referencedRelation: "challenge_days"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_variants_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "telegram_forms"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          ai_review_default: boolean
          allow_join_after_start: boolean
          allow_late_submission: boolean
          coach_email: string | null
          coach_review_default: boolean
          cover_image: string | null
          created_at: string
          days_count: number
          default_deadline_time: string
          description: string | null
          eligible_all_boundless: boolean
          eligible_course_ids: string[]
          end_date: string | null
          gamification_enabled: boolean
          hide_daily_checkin: boolean
          hide_leaderboard: boolean
          hide_rewards: boolean
          id: string
          leaderboard_enabled: boolean
          messages: NonNullable<Json>
          notification_settings: NonNullable<Json>
          notifications_enabled: boolean
          onboarding_form_id: string | null
          penalty_rules: NonNullable<Json>
          require_coach_approval: boolean
          require_messenger_activation: boolean
          reward_rules: NonNullable<Json>
          segments: NonNullable<Json>
          slug: string
          start_date: string
          status: string
          streak_enabled: boolean
          timezone: string
          title: string
          unlock_next_on_complete: boolean
          updated_at: string
          xp_rules: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          ai_review_default?: boolean
          allow_join_after_start?: boolean
          allow_late_submission?: boolean
          coach_email?: string | null
          coach_review_default?: boolean
          cover_image?: string | null
          created_at?: string
          days_count?: number
          default_deadline_time?: string
          description?: string | null
          eligible_all_boundless?: boolean
          eligible_course_ids?: string[]
          end_date?: string | null
          gamification_enabled?: boolean
          hide_daily_checkin?: boolean
          hide_leaderboard?: boolean
          hide_rewards?: boolean
          id?: string
          leaderboard_enabled?: boolean
          messages?: NonNullable<Json>
          notification_settings?: NonNullable<Json>
          notifications_enabled?: boolean
          onboarding_form_id?: string | null
          penalty_rules?: NonNullable<Json>
          require_coach_approval?: boolean
          require_messenger_activation?: boolean
          reward_rules?: NonNullable<Json>
          segments?: NonNullable<Json>
          slug: string
          start_date?: string
          status?: string
          streak_enabled?: boolean
          timezone?: string
          title: string
          unlock_next_on_complete?: boolean
          updated_at?: string
          xp_rules?: NonNullable<Json>
        }
        Update: {
          ai_review_default?: boolean
          allow_join_after_start?: boolean
          allow_late_submission?: boolean
          coach_email?: string | null
          coach_review_default?: boolean
          cover_image?: string | null
          created_at?: string
          days_count?: number
          default_deadline_time?: string
          description?: string | null
          eligible_all_boundless?: boolean
          eligible_course_ids?: string[]
          end_date?: string | null
          gamification_enabled?: boolean
          hide_daily_checkin?: boolean
          hide_leaderboard?: boolean
          hide_rewards?: boolean
          id?: string
          leaderboard_enabled?: boolean
          messages?: NonNullable<Json>
          notification_settings?: NonNullable<Json>
          notifications_enabled?: boolean
          onboarding_form_id?: string | null
          penalty_rules?: NonNullable<Json>
          require_coach_approval?: boolean
          require_messenger_activation?: boolean
          reward_rules?: NonNullable<Json>
          segments?: NonNullable<Json>
          slug?: string
          start_date?: string
          status?: string
          streak_enabled?: boolean
          timezone?: string
          title?: string
          unlock_next_on_complete?: boolean
          updated_at?: string
          xp_rules?: NonNullable<Json>
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          created_at: string | null
          id: number
          is_pinned: boolean | null
          message: string
          sender_name: string | null
          sender_role: string
          topic_id: number | null
          user_id: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: number
          is_pinned?: boolean | null
          message: string
          sender_name?: string | null
          sender_role: string
          topic_id?: number | null
          user_id?: number | null
        }
        Update: {
          created_at?: string | null
          id?: number
          is_pinned?: boolean | null
          message?: string
          sender_name?: string | null
          sender_role?: string
          topic_id?: number | null
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "chat_topics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_rooms: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          description: string | null
          id: number
          is_active: boolean | null
          is_boundless_only: boolean | null
          is_super_group: boolean | null
          name: string
          type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          description?: string | null
          id?: number
          is_active?: boolean | null
          is_boundless_only?: boolean | null
          is_super_group?: boolean | null
          name: string
          type: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          description?: string | null
          id?: number
          is_active?: boolean | null
          is_boundless_only?: boolean | null
          is_super_group?: boolean | null
          name?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      chat_sections: {
        Row: {
          created_at: string | null
          icon: string | null
          id: number
          is_active: boolean
          order_index: number
          room_id: number | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          icon?: string | null
          id?: number
          is_active?: boolean
          order_index?: number
          room_id?: number | null
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          icon?: string | null
          id?: number
          is_active?: boolean
          order_index?: number
          room_id?: number | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_sections_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_topics: {
        Row: {
          created_at: string | null
          description: string | null
          icon: string | null
          id: number
          is_active: boolean
          order_index: number | null
          room_id: number | null
          section_id: number | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: number
          is_active?: boolean
          order_index?: number | null
          room_id?: number | null
          section_id?: number | null
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: number
          is_active?: boolean
          order_index?: number | null
          room_id?: number | null
          section_id?: number | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_topics_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_topics_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "chat_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_users: {
        Row: {
          age: number | null
          avatar_url: string | null
          bale_chat_id: number | null
          bale_linked_at: string | null
          bedoun_marz: boolean | null
          bedoun_marz_approved: boolean | null
          bedoun_marz_request: boolean | null
          bio: string | null
          birth_year: number | null
          country: string | null
          country_code: string | null
          created_at: string | null
          education: string | null
          email: string | null
          first_name: string | null
          full_name: string | null
          gender: Database["public"]["Enums"]["gender_type"] | null
          hub_user_id: string | null
          id: number
          is_approved: boolean | null
          is_messenger_admin: boolean | null
          is_support_agent: boolean | null
          job: string | null
          last_name: string | null
          last_seen: string | null
          messenger_telegram_sync: boolean
          name: string
          notification_enabled: boolean | null
          notification_token: string | null
          password_hash: string | null
          phone: string | null
          province: Database["public"]["Enums"]["iran_province_type"] | null
          role: string | null
          sex: string | null
          signup_source: string | null
          specialized_program:
            | Database["public"]["Enums"]["specialized_program_type"]
            | null
          telegram_chat_id: number | null
          telegram_linked_at: string | null
          telegram_username: string | null
          updated_at: string | null
          user_id: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          avatar_url?: string | null
          bale_chat_id?: number | null
          bale_linked_at?: string | null
          bedoun_marz?: boolean | null
          bedoun_marz_approved?: boolean | null
          bedoun_marz_request?: boolean | null
          bio?: string | null
          birth_year?: number | null
          country?: string | null
          country_code?: string | null
          created_at?: string | null
          education?: string | null
          email?: string | null
          first_name?: string | null
          full_name?: string | null
          gender?: Database["public"]["Enums"]["gender_type"] | null
          hub_user_id?: string | null
          id?: number
          is_approved?: boolean | null
          is_messenger_admin?: boolean | null
          is_support_agent?: boolean | null
          job?: string | null
          last_name?: string | null
          last_seen?: string | null
          messenger_telegram_sync?: boolean
          name: string
          notification_enabled?: boolean | null
          notification_token?: string | null
          password_hash?: string | null
          phone?: string | null
          province?: Database["public"]["Enums"]["iran_province_type"] | null
          role?: string | null
          sex?: string | null
          signup_source?: string | null
          specialized_program?:
            | Database["public"]["Enums"]["specialized_program_type"]
            | null
          telegram_chat_id?: number | null
          telegram_linked_at?: string | null
          telegram_username?: string | null
          updated_at?: string | null
          user_id?: string | null
          username?: string | null
        }
        Update: {
          age?: number | null
          avatar_url?: string | null
          bale_chat_id?: number | null
          bale_linked_at?: string | null
          bedoun_marz?: boolean | null
          bedoun_marz_approved?: boolean | null
          bedoun_marz_request?: boolean | null
          bio?: string | null
          birth_year?: number | null
          country?: string | null
          country_code?: string | null
          created_at?: string | null
          education?: string | null
          email?: string | null
          first_name?: string | null
          full_name?: string | null
          gender?: Database["public"]["Enums"]["gender_type"] | null
          hub_user_id?: string | null
          id?: number
          is_approved?: boolean | null
          is_messenger_admin?: boolean | null
          is_support_agent?: boolean | null
          job?: string | null
          last_name?: string | null
          last_seen?: string | null
          messenger_telegram_sync?: boolean
          name?: string
          notification_enabled?: boolean | null
          notification_token?: string | null
          password_hash?: string | null
          phone?: string | null
          province?: Database["public"]["Enums"]["iran_province_type"] | null
          role?: string | null
          sex?: string | null
          signup_source?: string | null
          specialized_program?:
            | Database["public"]["Enums"]["specialized_program_type"]
            | null
          telegram_chat_id?: number | null
          telegram_linked_at?: string | null
          telegram_username?: string | null
          updated_at?: string | null
          user_id?: string | null
          username?: string | null
        }
        Relationships: []
      }
      commission_payments: {
        Row: {
          agent_id: number
          amount: number
          created_at: string
          id: string
          notes: string | null
          paid_at: string
          paid_by: number | null
          payment_method: string | null
          reference_number: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id: number
          amount?: number
          created_at?: string
          id?: string
          notes?: string | null
          paid_at?: string
          paid_by?: number | null
          payment_method?: string | null
          reference_number?: string | null
        }
        Update: {
          agent_id?: number
          amount?: number
          created_at?: string
          id?: string
          notes?: string | null
          paid_at?: string
          paid_by?: number | null
          payment_method?: string | null
          reference_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "commission_payments_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commission_payments_paid_by_fkey"
            columns: ["paid_by"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      consultation_bookings: {
        Row: {
          action_token: string | null
          confirmation_note: string | null
          confirmed_at: string | null
          confirmed_by: number | null
          consultation_link: string | null
          consultation_type: string | null
          created_at: string
          crm_added: boolean | null
          deal_id: string | null
          description: string | null
          email: string | null
          full_name: string
          id: string
          phone: string
          reminder_sent_at: string | null
          slot_id: string
          status: string
          updated_at: string
          user_id: number
          user_notify_status: Json | null
        }
        ComputedFields: never
        Insert: {
          action_token?: string | null
          confirmation_note?: string | null
          confirmed_at?: string | null
          confirmed_by?: number | null
          consultation_link?: string | null
          consultation_type?: string | null
          created_at?: string
          crm_added?: boolean | null
          deal_id?: string | null
          description?: string | null
          email?: string | null
          full_name: string
          id?: string
          phone: string
          reminder_sent_at?: string | null
          slot_id: string
          status?: string
          updated_at?: string
          user_id: number
          user_notify_status?: Json | null
        }
        Update: {
          action_token?: string | null
          confirmation_note?: string | null
          confirmed_at?: string | null
          confirmed_by?: number | null
          consultation_link?: string | null
          consultation_type?: string | null
          created_at?: string
          crm_added?: boolean | null
          deal_id?: string | null
          description?: string | null
          email?: string | null
          full_name?: string
          id?: string
          phone?: string
          reminder_sent_at?: string | null
          slot_id?: string
          status?: string
          updated_at?: string
          user_id?: number
          user_notify_status?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "consultation_bookings_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_bookings_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_bookings_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "consultation_slots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_bookings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      consultation_reservation_settings: {
        Row: {
          card_details: string
          created_at: string
          description: string
          id: number
          is_active: boolean
          price: number
          success_message: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          card_details?: string
          created_at?: string
          description?: string
          id?: number
          is_active?: boolean
          price?: number
          success_message?: string
          title?: string
          updated_at?: string
        }
        Update: {
          card_details?: string
          created_at?: string
          description?: string
          id?: number
          is_active?: boolean
          price?: number
          success_message?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      consultation_reservations: {
        Row: {
          admin_status: string
          amount: number
          created_at: string
          email: string | null
          full_name: string
          gateway_authority: string | null
          gateway_ref_id: string | null
          id: string
          notes: string | null
          payment_method: string
          payment_status: string
          phone: string
          receipt_url: string | null
          source: string
          updated_at: string
          webinar_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_status?: string
          amount?: number
          created_at?: string
          email?: string | null
          full_name: string
          gateway_authority?: string | null
          gateway_ref_id?: string | null
          id?: string
          notes?: string | null
          payment_method?: string
          payment_status?: string
          phone: string
          receipt_url?: string | null
          source?: string
          updated_at?: string
          webinar_id?: string | null
        }
        Update: {
          admin_status?: string
          amount?: number
          created_at?: string
          email?: string | null
          full_name?: string
          gateway_authority?: string | null
          gateway_ref_id?: string | null
          id?: string
          notes?: string | null
          payment_method?: string
          payment_status?: string
          phone?: string
          receipt_url?: string | null
          source?: string
          updated_at?: string
          webinar_id?: string | null
        }
        Relationships: []
      }
      consultation_settings: {
        Row: {
          created_at: string
          default_confirmation_message: string | null
          id: number
          slot_duration: number
          sms_approve_template: string
          sms_fallback_enabled: boolean
          sms_reject_template: string
          telegram_approve_message: string | null
          telegram_notify_enabled: boolean
          telegram_reject_message: string | null
          updated_at: string
          webhook_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_confirmation_message?: string | null
          id?: number
          slot_duration?: number
          sms_approve_template?: string
          sms_fallback_enabled?: boolean
          sms_reject_template?: string
          telegram_approve_message?: string | null
          telegram_notify_enabled?: boolean
          telegram_reject_message?: string | null
          updated_at?: string
          webhook_url?: string | null
        }
        Update: {
          created_at?: string
          default_confirmation_message?: string | null
          id?: number
          slot_duration?: number
          sms_approve_template?: string
          sms_fallback_enabled?: boolean
          sms_reject_template?: string
          telegram_approve_message?: string | null
          telegram_notify_enabled?: boolean
          telegram_reject_message?: string | null
          updated_at?: string
          webhook_url?: string | null
        }
        Relationships: []
      }
      consultation_slots: {
        Row: {
          created_at: string
          created_by: number | null
          date: string
          end_time: string
          id: string
          is_available: boolean
          start_time: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: number | null
          date: string
          end_time: string
          id?: string
          is_available?: boolean
          start_time: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: number | null
          date?: string
          end_time?: string
          id?: string
          is_available?: boolean
          start_time?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultation_slots_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      consultation_sms_claims: {
        Row: {
          action: string
          booking_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          action: string
          booking_id: string
          created_at?: string
        }
        Update: {
          action?: string
          booking_id?: string
          created_at?: string
        }
        Relationships: []
      }
      consultation_telegram_links: {
        Row: {
          activated_at: string | null
          created_at: string
          id: string
          opened_bot_at: string | null
          status: string
          telegram_chat_id: number | null
          token: string
          updated_at: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          created_at?: string
          id?: string
          opened_bot_at?: string | null
          status?: string
          telegram_chat_id?: number | null
          token: string
          updated_at?: string
          user_id: number
        }
        Update: {
          activated_at?: string | null
          created_at?: string
          id?: string
          opened_bot_at?: string | null
          status?: string
          telegram_chat_id?: number | null
          token?: string
          updated_at?: string
          user_id?: number
        }
        Relationships: []
      }
      course_access_windows: {
        Row: {
          best_streak: number
          completed_at: string | null
          completion_days: number | null
          course_id: string
          created_at: string
          enrollment_id: string | null
          expires_at: string
          id: string
          source: string
          started_at: string
          status: string
          streak_count: number
          updated_at: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          best_streak?: number
          completed_at?: string | null
          completion_days?: number | null
          course_id: string
          created_at?: string
          enrollment_id?: string | null
          expires_at: string
          id?: string
          source?: string
          started_at?: string
          status?: string
          streak_count?: number
          updated_at?: string
          user_id: number
        }
        Update: {
          best_streak?: number
          completed_at?: string | null
          completion_days?: number | null
          course_id?: string
          created_at?: string
          enrollment_id?: string | null
          expires_at?: string
          id?: string
          source?: string
          started_at?: string
          status?: string
          streak_count?: number
          updated_at?: string
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "course_access_windows_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_access_windows_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      course_click_logs: {
        Row: {
          action_type: string
          clicked_at: string
          course_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_type: string
          clicked_at?: string
          course_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          action_type?: string
          clicked_at?: string
          course_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_click_logs_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_enrollment_sms_settings: {
        Row: {
          activation_delay_minutes: number
          activation_enabled: boolean
          course_id: string
          created_at: string
          enabled_from: string
          start_delay_minutes: number
          start_enabled: boolean
          updated_at: string
          welcome_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          activation_delay_minutes?: number
          activation_enabled?: boolean
          course_id: string
          created_at?: string
          enabled_from?: string
          start_delay_minutes?: number
          start_enabled?: boolean
          updated_at?: string
          welcome_enabled?: boolean
        }
        Update: {
          activation_delay_minutes?: number
          activation_enabled?: boolean
          course_id?: string
          created_at?: string
          enabled_from?: string
          start_delay_minutes?: number
          start_enabled?: boolean
          updated_at?: string
          welcome_enabled?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "course_enrollment_sms_settings_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: true
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_gamification_notifications: {
        Row: {
          channels: NonNullable<Json>
          course_id: string
          delivery_errors: NonNullable<Json>
          id: string
          kind: string
          last_attempt_at: string | null
          ref_id: string | null
          sent_at: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          channels?: NonNullable<Json>
          course_id: string
          delivery_errors?: NonNullable<Json>
          id?: string
          kind: string
          last_attempt_at?: string | null
          ref_id?: string | null
          sent_at?: string
          user_id: number
        }
        Update: {
          channels?: NonNullable<Json>
          course_id?: string
          delivery_errors?: NonNullable<Json>
          id?: string
          kind?: string
          last_attempt_at?: string | null
          ref_id?: string | null
          sent_at?: string
          user_id?: number
        }
        Relationships: []
      }
      course_gamification_rewards: {
        Row: {
          course_id: string
          created_at: string
          description: string | null
          emoji: string | null
          id: string
          is_active: boolean
          reward_type: string
          reward_value: string | null
          sort_order: number
          title: string
          updated_at: string
          within_days: number
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          description?: string | null
          emoji?: string | null
          id?: string
          is_active?: boolean
          reward_type?: string
          reward_value?: string | null
          sort_order?: number
          title: string
          updated_at?: string
          within_days?: number
        }
        Update: {
          course_id?: string
          created_at?: string
          description?: string | null
          emoji?: string | null
          id?: string
          is_active?: boolean
          reward_type?: string
          reward_value?: string | null
          sort_order?: number
          title?: string
          updated_at?: string
          within_days?: number
        }
        Relationships: [
          {
            foreignKeyName: "course_gamification_rewards_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_gamification_settings: {
        Row: {
          course_id: string
          created_at: string
          enabled: boolean
          fast_finish_days: number
          free_days: number
          messages: NonNullable<Json>
          mission_hours: number
          notifications_enabled: boolean
          reactivation_days: number
          reactivation_price_usd: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          enabled?: boolean
          fast_finish_days?: number
          free_days?: number
          messages?: NonNullable<Json>
          mission_hours?: number
          notifications_enabled?: boolean
          reactivation_days?: number
          reactivation_price_usd?: number
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          enabled?: boolean
          fast_finish_days?: number
          free_days?: number
          messages?: NonNullable<Json>
          mission_hours?: number
          notifications_enabled?: boolean
          reactivation_days?: number
          reactivation_price_usd?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_gamification_settings_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: true
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_lessons: {
        Row: {
          content: string
          course_id: string
          created_at: string
          duration: number | null
          file_url: string | null
          id: string
          lesson_number: number | null
          order_index: number
          section_id: string
          title: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string
          course_id: string
          created_at?: string
          duration?: number | null
          file_url?: string | null
          id?: string
          lesson_number?: number | null
          order_index: number
          section_id: string
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          content?: string
          course_id?: string
          created_at?: string
          duration?: number | null
          file_url?: string | null
          id?: string
          lesson_number?: number | null
          order_index?: number
          section_id?: string
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "course_lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_lessons_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "course_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      course_licenses: {
        Row: {
          activated_at: string | null
          course_id: string
          created_at: string
          expires_at: string | null
          id: string
          license_data: Json | null
          license_key: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          course_id: string
          created_at?: string
          expires_at?: string | null
          id?: string
          license_data?: Json | null
          license_key?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          activated_at?: string | null
          course_id?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          license_data?: Json | null
          license_key?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_licenses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_missions: {
        Row: {
          completed_at: string | null
          course_id: string
          created_at: string
          due_at: string
          id: string
          lesson_id: string
          reminder_sent_at: string | null
          streak_kept: boolean | null
          unlocked_at: string
          updated_at: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          course_id: string
          created_at?: string
          due_at: string
          id?: string
          lesson_id: string
          reminder_sent_at?: string | null
          streak_kept?: boolean | null
          unlocked_at?: string
          updated_at?: string
          user_id: number
        }
        Update: {
          completed_at?: string | null
          course_id?: string
          created_at?: string
          due_at?: string
          id?: string
          lesson_id?: string
          reminder_sent_at?: string | null
          streak_kept?: boolean | null
          unlocked_at?: string
          updated_at?: string
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "course_missions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_missions_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "course_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      course_sections: {
        Row: {
          course_id: string
          created_at: string
          id: string
          is_open: boolean
          order_index: number
          title: string
          title_group_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          is_open?: boolean
          order_index: number
          title: string
          title_group_id?: string | null
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          is_open?: boolean
          order_index?: number
          title?: string
          title_group_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_sections_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_sections_title_group_id_fkey"
            columns: ["title_group_id"]
            isOneToOne: false
            referencedRelation: "course_title_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      course_sms_login_tokens: {
        Row: {
          consumed_at: string | null
          created_at: string
          enrollment_id: string
          expires_at: string
          token_hash: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          consumed_at?: string | null
          created_at?: string
          enrollment_id: string
          expires_at: string
          token_hash: string
          updated_at?: string
        }
        Update: {
          consumed_at?: string | null
          created_at?: string
          enrollment_id?: string
          expires_at?: string
          token_hash?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_sms_login_tokens_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      course_title_groups: {
        Row: {
          course_id: string
          created_at: string | null
          icon: string | null
          id: string
          is_active: boolean
          is_open: boolean
          order_index: number
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          is_open?: boolean
          order_index?: number
          title: string
          updated_at?: string | null
        }
        Update: {
          course_id?: string
          created_at?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          is_open?: boolean
          order_index?: number
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "course_title_groups_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          activation_extra_messages: NonNullable<Json>
          bale_activation_link: string | null
          bale_bot_welcome_message: string | null
          bale_support_activation_enabled: boolean
          create_test_license: boolean | null
          created_at: string
          description: string | null
          digipay_enabled: boolean
          enable_course_access: boolean | null
          gifts_link: string | null
          id: string
          is_active: boolean
          is_free_access: boolean | null
          is_pre_launch_enabled: boolean
          is_sale_enabled: boolean | null
          is_spotplayer_enabled: boolean | null
          launch_date: string | null
          lead_start_date: string | null
          pre_launch_ends_at: string | null
          pre_launch_price: number | null
          price: number
          rafiei_bot_activation_required: boolean
          rafiei_bot_followup_config: NonNullable<Json>
          rafiei_bot_followup_enabled: boolean
          redirect_url: string | null
          sale_expires_at: string | null
          sale_price: number | null
          slug: string
          smart_activation_enabled: boolean
          smart_activation_telegram_link: string | null
          snapppay_enabled: boolean
          spotplayer_course_id: string | null
          support_activation_required: boolean | null
          support_followup_enabled: boolean
          support_followup_max_repeats: number
          support_followup_stage1_delay_minutes: number
          support_followup_stage1_email_body: string | null
          support_followup_stage1_email_subject: string | null
          support_followup_stage1_enabled: boolean
          support_followup_stage1_repeat_delay_minutes: number
          support_followup_stage1_sms_template_url: string | null
          support_followup_stage1_sms_text: string | null
          support_followup_stage2_bot_text: string | null
          support_followup_stage2_buttons: NonNullable<Json>
          support_followup_stage2_delay_minutes: number
          support_followup_stage2_enabled: boolean
          support_followup_stage2_media_type: string | null
          support_followup_stage2_media_url: string | null
          support_followup_stage2_repeat_delay_minutes: number
          support_followup_stage3_business_text: string | null
          support_followup_stage3_buttons: NonNullable<Json>
          support_followup_stage3_delay_minutes: number
          support_followup_stage3_enabled: boolean
          support_followup_stage3_media_type: string | null
          support_followup_stage3_media_url: string | null
          support_followup_stage3_repeat_delay_minutes: number
          support_link: string | null
          support_prefilled_message_template: string | null
          telegram_activation_keyword: string | null
          telegram_activation_required: boolean | null
          telegram_bot_activated_delay_minutes: number
          telegram_bot_activated_enabled: boolean
          telegram_bot_activated_media_items: NonNullable<Json>
          telegram_bot_activated_media_type: string | null
          telegram_bot_activated_media_url: string | null
          telegram_bot_activated_message: string | null
          telegram_bot_activation_buttons: NonNullable<Json>
          telegram_bot_welcome_message: string | null
          telegram_channel_link: string | null
          telegram_course_access_via_bot_enabled: boolean
          telegram_only_access: boolean
          telegram_support_activation_enabled: boolean
          title: string
          updated_at: string
          usd_price: number | null
          use_dollar_price: boolean
          use_enrollments_as_leads: boolean
          use_landing_page_merge: boolean
          vpn_warning_enabled: boolean
          woocommerce_create_access: boolean | null
          woocommerce_product_id: number | null
        }
        ComputedFields: never
        Insert: {
          activation_extra_messages?: NonNullable<Json>
          bale_activation_link?: string | null
          bale_bot_welcome_message?: string | null
          bale_support_activation_enabled?: boolean
          create_test_license?: boolean | null
          created_at?: string
          description?: string | null
          digipay_enabled?: boolean
          enable_course_access?: boolean | null
          gifts_link?: string | null
          id?: string
          is_active?: boolean
          is_free_access?: boolean | null
          is_pre_launch_enabled?: boolean
          is_sale_enabled?: boolean | null
          is_spotplayer_enabled?: boolean | null
          launch_date?: string | null
          lead_start_date?: string | null
          pre_launch_ends_at?: string | null
          pre_launch_price?: number | null
          price?: number
          rafiei_bot_activation_required?: boolean
          rafiei_bot_followup_config?: NonNullable<Json>
          rafiei_bot_followup_enabled?: boolean
          redirect_url?: string | null
          sale_expires_at?: string | null
          sale_price?: number | null
          slug: string
          smart_activation_enabled?: boolean
          smart_activation_telegram_link?: string | null
          snapppay_enabled?: boolean
          spotplayer_course_id?: string | null
          support_activation_required?: boolean | null
          support_followup_enabled?: boolean
          support_followup_max_repeats?: number
          support_followup_stage1_delay_minutes?: number
          support_followup_stage1_email_body?: string | null
          support_followup_stage1_email_subject?: string | null
          support_followup_stage1_enabled?: boolean
          support_followup_stage1_repeat_delay_minutes?: number
          support_followup_stage1_sms_template_url?: string | null
          support_followup_stage1_sms_text?: string | null
          support_followup_stage2_bot_text?: string | null
          support_followup_stage2_buttons?: NonNullable<Json>
          support_followup_stage2_delay_minutes?: number
          support_followup_stage2_enabled?: boolean
          support_followup_stage2_media_type?: string | null
          support_followup_stage2_media_url?: string | null
          support_followup_stage2_repeat_delay_minutes?: number
          support_followup_stage3_business_text?: string | null
          support_followup_stage3_buttons?: NonNullable<Json>
          support_followup_stage3_delay_minutes?: number
          support_followup_stage3_enabled?: boolean
          support_followup_stage3_media_type?: string | null
          support_followup_stage3_media_url?: string | null
          support_followup_stage3_repeat_delay_minutes?: number
          support_link?: string | null
          support_prefilled_message_template?: string | null
          telegram_activation_keyword?: string | null
          telegram_activation_required?: boolean | null
          telegram_bot_activated_delay_minutes?: number
          telegram_bot_activated_enabled?: boolean
          telegram_bot_activated_media_items?: NonNullable<Json>
          telegram_bot_activated_media_type?: string | null
          telegram_bot_activated_media_url?: string | null
          telegram_bot_activated_message?: string | null
          telegram_bot_activation_buttons?: NonNullable<Json>
          telegram_bot_welcome_message?: string | null
          telegram_channel_link?: string | null
          telegram_course_access_via_bot_enabled?: boolean
          telegram_only_access?: boolean
          telegram_support_activation_enabled?: boolean
          title: string
          updated_at?: string
          usd_price?: number | null
          use_dollar_price?: boolean
          use_enrollments_as_leads?: boolean
          use_landing_page_merge?: boolean
          vpn_warning_enabled?: boolean
          woocommerce_create_access?: boolean | null
          woocommerce_product_id?: number | null
        }
        Update: {
          activation_extra_messages?: NonNullable<Json>
          bale_activation_link?: string | null
          bale_bot_welcome_message?: string | null
          bale_support_activation_enabled?: boolean
          create_test_license?: boolean | null
          created_at?: string
          description?: string | null
          digipay_enabled?: boolean
          enable_course_access?: boolean | null
          gifts_link?: string | null
          id?: string
          is_active?: boolean
          is_free_access?: boolean | null
          is_pre_launch_enabled?: boolean
          is_sale_enabled?: boolean | null
          is_spotplayer_enabled?: boolean | null
          launch_date?: string | null
          lead_start_date?: string | null
          pre_launch_ends_at?: string | null
          pre_launch_price?: number | null
          price?: number
          rafiei_bot_activation_required?: boolean
          rafiei_bot_followup_config?: NonNullable<Json>
          rafiei_bot_followup_enabled?: boolean
          redirect_url?: string | null
          sale_expires_at?: string | null
          sale_price?: number | null
          slug?: string
          smart_activation_enabled?: boolean
          smart_activation_telegram_link?: string | null
          snapppay_enabled?: boolean
          spotplayer_course_id?: string | null
          support_activation_required?: boolean | null
          support_followup_enabled?: boolean
          support_followup_max_repeats?: number
          support_followup_stage1_delay_minutes?: number
          support_followup_stage1_email_body?: string | null
          support_followup_stage1_email_subject?: string | null
          support_followup_stage1_enabled?: boolean
          support_followup_stage1_repeat_delay_minutes?: number
          support_followup_stage1_sms_template_url?: string | null
          support_followup_stage1_sms_text?: string | null
          support_followup_stage2_bot_text?: string | null
          support_followup_stage2_buttons?: NonNullable<Json>
          support_followup_stage2_delay_minutes?: number
          support_followup_stage2_enabled?: boolean
          support_followup_stage2_media_type?: string | null
          support_followup_stage2_media_url?: string | null
          support_followup_stage2_repeat_delay_minutes?: number
          support_followup_stage3_business_text?: string | null
          support_followup_stage3_buttons?: NonNullable<Json>
          support_followup_stage3_delay_minutes?: number
          support_followup_stage3_enabled?: boolean
          support_followup_stage3_media_type?: string | null
          support_followup_stage3_media_url?: string | null
          support_followup_stage3_repeat_delay_minutes?: number
          support_link?: string | null
          support_prefilled_message_template?: string | null
          telegram_activation_keyword?: string | null
          telegram_activation_required?: boolean | null
          telegram_bot_activated_delay_minutes?: number
          telegram_bot_activated_enabled?: boolean
          telegram_bot_activated_media_items?: NonNullable<Json>
          telegram_bot_activated_media_type?: string | null
          telegram_bot_activated_media_url?: string | null
          telegram_bot_activated_message?: string | null
          telegram_bot_activation_buttons?: NonNullable<Json>
          telegram_bot_welcome_message?: string | null
          telegram_channel_link?: string | null
          telegram_course_access_via_bot_enabled?: boolean
          telegram_only_access?: boolean
          telegram_support_activation_enabled?: boolean
          title?: string
          updated_at?: string
          usd_price?: number | null
          use_dollar_price?: boolean
          use_enrollments_as_leads?: boolean
          use_landing_page_merge?: boolean
          vpn_warning_enabled?: boolean
          woocommerce_create_access?: boolean | null
          woocommerce_product_id?: number | null
        }
        Relationships: []
      }
      crm_followups: {
        Row: {
          assigned_to: number
          completed_at: string | null
          created_at: string
          crm_activity_id: string
          deal_id: string | null
          due_at: string
          id: string
          status: string
          title: string
          updated_at: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          assigned_to: number
          completed_at?: string | null
          created_at?: string
          crm_activity_id: string
          deal_id?: string | null
          due_at: string
          id?: string
          status?: string
          title: string
          updated_at?: string
          user_id: number
        }
        Update: {
          assigned_to?: number
          completed_at?: string | null
          created_at?: string
          crm_activity_id?: string
          deal_id?: string | null
          due_at?: string
          id?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "crm_followups_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_followups_crm_activity_id_fkey"
            columns: ["crm_activity_id"]
            isOneToOne: false
            referencedRelation: "crm_notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_followups_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_followups_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_notes: {
        Row: {
          content: string
          course_id: string | null
          created_at: string
          created_by: string
          id: string
          status: string | null
          type: string
          updated_at: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          content: string
          course_id?: string | null
          created_at?: string
          created_by: string
          id?: string
          status?: string | null
          type: string
          updated_at?: string
          user_id: number
        }
        Update: {
          content?: string
          course_id?: string | null
          created_at?: string
          created_by?: string
          id?: string
          status?: string | null
          type?: string
          updated_at?: string
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "crm_notes_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_statuses: {
        Row: {
          color: string | null
          created_at: string
          created_by: number | null
          id: string
          is_active: boolean | null
          label: string
          order_index: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          created_by?: number | null
          id?: string
          is_active?: boolean | null
          label: string
          order_index?: number | null
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          created_by?: number | null
          id?: string
          is_active?: boolean | null
          label?: string
          order_index?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_statuses_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      daftareshoma_sync_state: {
        Row: {
          backfill_date: string | null
          backfill_page: number
          calls_synced: number
          created_at: string
          id: number
          last_attempt_at: string | null
          last_call_id: string | null
          last_error: string | null
          last_success_at: string | null
          last_synced_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          backfill_date?: string | null
          backfill_page?: number
          calls_synced?: number
          created_at?: string
          id?: number
          last_attempt_at?: string | null
          last_call_id?: string | null
          last_error?: string | null
          last_success_at?: string | null
          last_synced_at?: string | null
          updated_at?: string
        }
        Update: {
          backfill_date?: string | null
          backfill_page?: number
          calls_synced?: number
          created_at?: string
          id?: number
          last_attempt_at?: string | null
          last_call_id?: string | null
          last_error?: string | null
          last_success_at?: string | null
          last_synced_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      daily_reports: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          notes: string | null
          report_date: string
          role: string
          updated_at: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          notes?: string | null
          report_date?: string
          role: string
          updated_at?: string
          user_id: number
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          notes?: string | null
          report_date?: string
          role?: string
          updated_at?: string
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "daily_reports_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      deal_activities: {
        Row: {
          admin_id: number
          created_at: string
          deal_id: string
          description: string
          id: string
          result: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_id: number
          created_at?: string
          deal_id: string
          description: string
          id?: string
          result?: string | null
          type: string
          updated_at?: string
        }
        Update: {
          admin_id?: number
          created_at?: string
          deal_id?: string
          description?: string
          id?: string
          result?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "deal_activities_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_activities_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
        ]
      }
      deal_stage_history: {
        Row: {
          changed_by: number | null
          created_at: string
          deal_id: string
          from_stage_id: string | null
          id: string
          to_stage_id: string | null
        }
        ComputedFields: never
        Insert: {
          changed_by?: number | null
          created_at?: string
          deal_id: string
          from_stage_id?: string | null
          id?: string
          to_stage_id?: string | null
        }
        Update: {
          changed_by?: number | null
          created_at?: string
          deal_id?: string
          from_stage_id?: string | null
          id?: string
          to_stage_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "deal_stage_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_stage_history_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_stage_history_from_stage_id_fkey"
            columns: ["from_stage_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_stage_history_to_stage_id_fkey"
            columns: ["to_stage_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      deals: {
        Row: {
          assigned_by_id: number
          assigned_salesperson_id: number
          closed_at: string | null
          consultation_id: string | null
          course_id: string
          created_at: string
          current_stage_id: string | null
          enrollment_id: string
          id: string
          notes: string | null
          pipeline_id: string | null
          price: number
          stage_entered_at: string | null
          status: string
          tags: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_by_id: number
          assigned_salesperson_id: number
          closed_at?: string | null
          consultation_id?: string | null
          course_id: string
          created_at?: string
          current_stage_id?: string | null
          enrollment_id: string
          id?: string
          notes?: string | null
          pipeline_id?: string | null
          price?: number
          stage_entered_at?: string | null
          status?: string
          tags?: string[] | null
          updated_at?: string
        }
        Update: {
          assigned_by_id?: number
          assigned_salesperson_id?: number
          closed_at?: string | null
          consultation_id?: string | null
          course_id?: string
          created_at?: string
          current_stage_id?: string | null
          enrollment_id?: string
          id?: string
          notes?: string | null
          pipeline_id?: string | null
          price?: number
          stage_entered_at?: string | null
          status?: string
          tags?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "deals_assigned_by_id_fkey"
            columns: ["assigned_by_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_assigned_salesperson_id_fkey"
            columns: ["assigned_salesperson_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: false
            referencedRelation: "consultation_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_current_stage_id_fkey"
            columns: ["current_stage_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: true
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipelines"
            referencedColumns: ["id"]
          },
        ]
      }
      direct_enrollment_requests: {
        Row: {
          course_id: string
          created_at: string
          direct_contact_id: string
          enrollment_id: string | null
          id: string
          instagram_username: string
          keyword: string | null
          lease_until: string
          owner_token: string
          phone: string
          response_json: Json | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          direct_contact_id: string
          enrollment_id?: string | null
          id?: string
          instagram_username?: string
          keyword?: string | null
          lease_until: string
          owner_token: string
          phone: string
          response_json?: Json | null
          status?: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          direct_contact_id?: string
          enrollment_id?: string | null
          id?: string
          instagram_username?: string
          keyword?: string | null
          lease_until?: string
          owner_token?: string
          phone?: string
          response_json?: Json | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "direct_enrollment_requests_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "direct_enrollment_requests_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      discount_codes: {
        Row: {
          code: string
          course_id: string | null
          created_at: string
          created_by: string | null
          current_uses: number
          discount_type: string | null
          id: string
          is_active: boolean
          max_uses: number | null
          percentage: number
          test_id: string | null
          updated_at: string
          valid_from: string | null
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          course_id?: string | null
          created_at?: string
          created_by?: string | null
          current_uses?: number
          discount_type?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          percentage: number
          test_id?: string | null
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          code?: string
          course_id?: string | null
          created_at?: string
          created_by?: string | null
          current_uses?: number
          discount_type?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          percentage?: number
          test_id?: string | null
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "discount_codes_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_codes_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      earned_commissions: {
        Row: {
          agent_id: number
          amount: number
          commission_payment_id: string | null
          created_at: string
          id: string
          invoice_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          agent_id: number
          amount?: number
          commission_payment_id?: string | null
          created_at?: string
          id?: string
          invoice_id: string
          status?: string
        }
        Update: {
          agent_id?: number
          amount?: number
          commission_payment_id?: string | null
          created_at?: string
          id?: string
          invoice_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "earned_commissions_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "earned_commissions_commission_payment_id_fkey"
            columns: ["commission_payment_id"]
            isOneToOne: false
            referencedRelation: "commission_payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "earned_commissions_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      email_logs: {
        Row: {
          course_id: string | null
          created_at: string
          error_message: string | null
          id: string
          recipient: string
          status: string
          subject: string
          user_id: number | null
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          recipient: string
          status: string
          subject: string
          user_id?: number | null
        }
        Update: {
          course_id?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          recipient?: string
          status?: string
          subject?: string
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "email_logs_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string
          recipient_email: string | null
          status: string
          template_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id: string
          recipient_email?: string | null
          status: string
          template_name?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string
          recipient_email?: string | null
          status?: string
          template_name?: string | null
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          course_id: string | null
          created_at: string
          html_content: string
          id: string
          is_active: boolean
          is_default: boolean
          name: string
          sender_email: string
          sender_name: string
          subject: string
          text_content: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          created_at?: string
          html_content: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          name: string
          sender_email?: string
          sender_name?: string
          subject: string
          text_content?: string | null
          updated_at?: string
        }
        Update: {
          course_id?: string | null
          created_at?: string
          html_content?: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          name?: string
          sender_email?: string
          sender_name?: string
          subject?: string
          text_content?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_templates_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      enrollment_followup_events: {
        Row: {
          enrollment_id: string
          event_type: string
          id: string
          message_text: string | null
          payload: NonNullable<Json>
          reply_text: string | null
          sent_at: string
          user_replied_at: string | null
        }
        ComputedFields: never
        Insert: {
          enrollment_id: string
          event_type: string
          id?: string
          message_text?: string | null
          payload?: NonNullable<Json>
          reply_text?: string | null
          sent_at?: string
          user_replied_at?: string | null
        }
        Update: {
          enrollment_id?: string
          event_type?: string
          id?: string
          message_text?: string | null
          payload?: NonNullable<Json>
          reply_text?: string | null
          sent_at?: string
          user_replied_at?: string | null
        }
        Relationships: []
      }
      enrollment_sms_deliveries: {
        Row: {
          created_at: string
          enrollment_id: string
          error_code: string | null
          kind: string
          provider_message_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enrollment_id: string
          error_code?: string | null
          kind: string
          provider_message_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          enrollment_id?: string
          error_code?: string | null
          kind?: string
          provider_message_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollment_sms_deliveries_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      enrollments: {
        Row: {
          admin_notes: string | null
          approved_at: string | null
          approved_by: string | null
          bale_chat_id: number | null
          bale_linked_at: string | null
          chat_user_id: number | null
          coaching_lessons_since_checkin: number
          country_code: string | null
          course_id: string
          created_at: string
          duplicate_lead_of: string | null
          email: string | null
          followup_hour_tehran: number | null
          followup_last_at: string | null
          followup_state: string
          full_name: string
          id: string
          inactivity_stage: number
          last_activity_at: string | null
          last_lesson_completed_at: string | null
          manual_payment_status:
            | Database["public"]["Enums"]["manual_payment_status"]
            | null
          payment_amount: number
          payment_method: string | null
          payment_status: string
          phone: string | null
          receipt_url: string | null
          spotplayer_license_id: string | null
          spotplayer_license_key: string | null
          spotplayer_license_url: string | null
          telegram_chat_id: number | null
          telegram_linked_at: string | null
          updated_at: string
          woocommerce_order_id: number | null
          zarinpal_authority: string | null
          zarinpal_ref_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          approved_at?: string | null
          approved_by?: string | null
          bale_chat_id?: number | null
          bale_linked_at?: string | null
          chat_user_id?: number | null
          coaching_lessons_since_checkin?: number
          country_code?: string | null
          course_id: string
          created_at?: string
          duplicate_lead_of?: string | null
          email?: string | null
          followup_hour_tehran?: number | null
          followup_last_at?: string | null
          followup_state?: string
          full_name: string
          id?: string
          inactivity_stage?: number
          last_activity_at?: string | null
          last_lesson_completed_at?: string | null
          manual_payment_status?:
            | Database["public"]["Enums"]["manual_payment_status"]
            | null
          payment_amount: number
          payment_method?: string | null
          payment_status?: string
          phone?: string | null
          receipt_url?: string | null
          spotplayer_license_id?: string | null
          spotplayer_license_key?: string | null
          spotplayer_license_url?: string | null
          telegram_chat_id?: number | null
          telegram_linked_at?: string | null
          updated_at?: string
          woocommerce_order_id?: number | null
          zarinpal_authority?: string | null
          zarinpal_ref_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          approved_at?: string | null
          approved_by?: string | null
          bale_chat_id?: number | null
          bale_linked_at?: string | null
          chat_user_id?: number | null
          coaching_lessons_since_checkin?: number
          country_code?: string | null
          course_id?: string
          created_at?: string
          duplicate_lead_of?: string | null
          email?: string | null
          followup_hour_tehran?: number | null
          followup_last_at?: string | null
          followup_state?: string
          full_name?: string
          id?: string
          inactivity_stage?: number
          last_activity_at?: string | null
          last_lesson_completed_at?: string | null
          manual_payment_status?:
            | Database["public"]["Enums"]["manual_payment_status"]
            | null
          payment_amount?: number
          payment_method?: string | null
          payment_status?: string
          phone?: string | null
          receipt_url?: string | null
          spotplayer_license_id?: string | null
          spotplayer_license_key?: string | null
          spotplayer_license_url?: string | null
          telegram_chat_id?: number | null
          telegram_linked_at?: string | null
          updated_at?: string
          woocommerce_order_id?: number | null
          zarinpal_authority?: string | null
          zarinpal_ref_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_chat_user_id_fkey"
            columns: ["chat_user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      exchange_rate_refresh_jobs: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      gmail_credentials: {
        Row: {
          access_token: string
          created_at: string
          email_address: string
          id: string
          refresh_token: string
          token_expires_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          created_at?: string
          email_address: string
          id?: string
          refresh_token: string
          token_expires_at: string
          updated_at?: string
        }
        Update: {
          access_token?: string
          created_at?: string
          email_address?: string
          id?: string
          refresh_token?: string
          token_expires_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      google_auth_settings: {
        Row: {
          id: number
          is_enabled: boolean
          updated_at: string
          updated_by: number | null
        }
        ComputedFields: never
        Insert: {
          id?: number
          is_enabled?: boolean
          updated_at?: string
          updated_by?: number | null
        }
        Update: {
          id?: number
          is_enabled?: boolean
          updated_at?: string
          updated_by?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "google_auth_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_auth_limits: {
        Row: {
          bucket: string
          created_at: string
          hits: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          created_at?: string
          hits?: string[]
          updated_at?: string
        }
        Update: {
          bucket?: string
          created_at?: string
          hits?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      hub_auth_readiness: {
        Row: {
          created_at: string
          method: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          method: string
          verified_at: string
        }
        Update: {
          created_at?: string
          method?: string
          verified_at?: string
        }
        Relationships: []
      }
      hub_auth_requests: {
        Row: {
          attempts: number
          channel: string
          code_hash: string
          consumed_at: string | null
          created_at: string
          delivered: boolean
          destination_hash: string
          expires_at: string
          id: string
          user_id: number | null
          verified_email: string | null
          verified_phone: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          channel: string
          code_hash: string
          consumed_at?: string | null
          created_at?: string
          delivered?: boolean
          destination_hash: string
          expires_at: string
          id: string
          user_id?: number | null
          verified_email?: string | null
          verified_phone?: string | null
        }
        Update: {
          attempts?: number
          channel?: string
          code_hash?: string
          consumed_at?: string | null
          created_at?: string
          delivered?: boolean
          destination_hash?: string
          expires_at?: string
          id?: string
          user_id?: number | null
          verified_email?: string | null
          verified_phone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hub_auth_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_exchange_tickets: {
        Row: {
          audience: string
          authenticated_at: string
          consumed_at: string | null
          created_at: string
          expires_at: string
          ticket_hash: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          audience: string
          authenticated_at?: string
          consumed_at?: string | null
          created_at?: string
          expires_at: string
          ticket_hash: string
          user_id: number
        }
        Update: {
          audience?: string
          authenticated_at?: string
          consumed_at?: string | null
          created_at?: string
          expires_at?: string
          ticket_hash?: string
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "hub_exchange_tickets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_identity_proofs: {
        Row: {
          created_at: string
          email: string | null
          email_verified_at: string | null
          link_authorized_until: string | null
          phone: string | null
          phone_verified_at: string | null
          updated_at: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          email_verified_at?: string | null
          link_authorized_until?: string | null
          phone?: string | null
          phone_verified_at?: string | null
          updated_at?: string
          user_id: number
        }
        Update: {
          created_at?: string
          email?: string | null
          email_verified_at?: string | null
          link_authorized_until?: string | null
          phone?: string | null
          phone_verified_at?: string | null
          updated_at?: string
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "hub_identity_proofs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_messenger_sends: {
        Row: {
          conversation_id: number
          conversation_kind: string
          created_at: string
          idempotency_key: string
          message_id: number
          source: string
          text_hash: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          conversation_id: number
          conversation_kind: string
          created_at?: string
          idempotency_key: string
          message_id: number
          source?: string
          text_hash: string
          user_id: number
        }
        Update: {
          conversation_id?: number
          conversation_kind?: string
          created_at?: string
          idempotency_key?: string
          message_id?: number
          source?: string
          text_hash?: string
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "hub_messenger_sends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      import_logs: {
        Row: {
          course_id: string
          created_at: string
          existing_users_updated: number
          id: string
          new_users_created: number
          total_rows: number
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          existing_users_updated?: number
          id?: string
          new_users_created?: number
          total_rows?: number
          uploaded_by: string
        }
        Update: {
          course_id?: string
          created_at?: string
          existing_users_updated?: number
          id?: string
          new_users_created?: number
          total_rows?: number
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "import_logs_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      installments: {
        Row: {
          amount: number
          created_at: string
          due_date: string
          id: string
          installment_number: number
          invoice_id: string
          notes: string | null
          paid_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          due_date: string
          id?: string
          installment_number?: number
          invoice_id: string
          notes?: string | null
          paid_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          due_date?: string
          id?: string
          installment_number?: number
          invoice_id?: string
          notes?: string | null
          paid_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "installments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      internship_applications: {
        Row: {
          admin_notes: string | null
          age: number
          assigned_mentor: number | null
          availability: string
          city: string
          created_at: string
          desired_department: string
          full_name: string
          id: string
          phone: string
          self_introduction: string | null
          specialization: string | null
          status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          age: number
          assigned_mentor?: number | null
          availability: string
          city: string
          created_at?: string
          desired_department: string
          full_name: string
          id?: string
          phone: string
          self_introduction?: string | null
          specialization?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          age?: number
          assigned_mentor?: number | null
          availability?: string
          city?: string
          created_at?: string
          desired_department?: string
          full_name?: string
          id?: string
          phone?: string
          self_introduction?: string | null
          specialization?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      invoice_items: {
        Row: {
          course_id: string | null
          created_at: string
          description: string
          id: string
          invoice_id: string
          product_id: string | null
          quantity: number
          total_price: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          created_at?: string
          description: string
          id?: string
          invoice_id: string
          product_id?: string | null
          quantity?: number
          total_price?: number
          unit_price?: number
        }
        Update: {
          course_id?: string | null
          created_at?: string
          description?: string
          id?: string
          invoice_id?: string
          product_id?: string | null
          quantity?: number
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          created_at: string
          customer_id: number
          due_date: string | null
          enrollment_id: string | null
          id: string
          invoice_number: string
          is_installment: boolean
          notes: string | null
          paid_amount: number
          payment_review_status: string | null
          payment_type: string
          receipt_url: string | null
          rejection_reason: string | null
          sales_agent_id: number | null
          status: string
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: number
          due_date?: string | null
          enrollment_id?: string | null
          id?: string
          invoice_number: string
          is_installment?: boolean
          notes?: string | null
          paid_amount?: number
          payment_review_status?: string | null
          payment_type?: string
          receipt_url?: string | null
          rejection_reason?: string | null
          sales_agent_id?: number | null
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_id?: number
          due_date?: string | null
          enrollment_id?: string | null
          id?: string
          invoice_number?: string
          is_installment?: boolean
          notes?: string | null
          paid_amount?: number
          payment_review_status?: string | null
          payment_type?: string
          receipt_url?: string | null
          rejection_reason?: string | null
          sales_agent_id?: number | null
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_sales_agent_id_fkey"
            columns: ["sales_agent_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      job_applications: {
        Row: {
          admin_notes: string | null
          age: number
          assigned_manager: number | null
          city: string
          created_at: string
          desired_position: string
          full_name: string
          id: string
          phone: string
          self_introduction: string | null
          status: string | null
          updated_at: string
          work_type: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          age: number
          assigned_manager?: number | null
          city: string
          created_at?: string
          desired_position: string
          full_name: string
          id?: string
          phone: string
          self_introduction?: string | null
          status?: string | null
          updated_at?: string
          work_type: string
        }
        Update: {
          admin_notes?: string | null
          age?: number
          assigned_manager?: number | null
          city?: string
          created_at?: string
          desired_position?: string
          full_name?: string
          id?: string
          phone?: string
          self_introduction?: string | null
          status?: string | null
          updated_at?: string
          work_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_applications_assigned_manager_fkey"
            columns: ["assigned_manager"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_analysis_jobs: {
        Row: {
          completed_at: string | null
          course_id: string
          created_at: string
          created_by: number | null
          end_date: string | null
          error_message: string | null
          id: string
          progress_current: number
          progress_total: number
          results: Json | null
          start_date: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          course_id: string
          created_at?: string
          created_by?: number | null
          end_date?: string | null
          error_message?: string | null
          id?: string
          progress_current?: number
          progress_total?: number
          results?: Json | null
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          course_id?: string
          created_at?: string
          created_by?: number | null
          end_date?: string | null
          error_message?: string | null
          id?: string
          progress_current?: number
          progress_total?: number
          results?: Json | null
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_analysis_jobs_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_analysis_jobs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_assignments: {
        Row: {
          assigned_at: string | null
          assigned_by: number | null
          assignment_type: string | null
          created_at: string | null
          enrollment_id: string | null
          id: number
          sales_agent_id: number | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string | null
          assigned_by?: number | null
          assignment_type?: string | null
          created_at?: string | null
          enrollment_id?: string | null
          id?: number
          sales_agent_id?: number | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: number | null
          assignment_type?: string | null
          created_at?: string | null
          enrollment_id?: string | null
          id?: number
          sales_agent_id?: number | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_assignments_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: true
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_assignments_sales_agent_id_fkey"
            columns: ["sales_agent_id"]
            isOneToOne: false
            referencedRelation: "sales_agent_performance"
            referencedColumns: ["sales_agent_id"]
          },
          {
            foreignKeyName: "lead_assignments_sales_agent_id_fkey"
            columns: ["sales_agent_id"]
            isOneToOne: false
            referencedRelation: "sales_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_distribution_logs: {
        Row: {
          admin_id: number
          count: number
          course_id: string
          created_at: string
          id: string
          method: string
          note: string | null
          sales_agent_id: number
        }
        ComputedFields: never
        Insert: {
          admin_id: number
          count?: number
          course_id: string
          created_at?: string
          id?: string
          method: string
          note?: string | null
          sales_agent_id: number
        }
        Update: {
          admin_id?: number
          count?: number
          course_id?: string
          created_at?: string
          id?: string
          method?: string
          note?: string | null
          sales_agent_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "fk_admin_id"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_course_id"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_sales_agent_id"
            columns: ["sales_agent_id"]
            isOneToOne: false
            referencedRelation: "sales_agent_performance"
            referencedColumns: ["sales_agent_id"]
          },
          {
            foreignKeyName: "fk_sales_agent_id"
            columns: ["sales_agent_id"]
            isOneToOne: false
            referencedRelation: "sales_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_requests: {
        Row: {
          ai_recommendation: Json | null
          answers: Json | null
          assigned_agent_id: number | null
          call_clicks: number | null
          channel: string
          created_at: string
          id: string
          name: string | null
          phone: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_recommendation?: Json | null
          answers?: Json | null
          assigned_agent_id?: number | null
          call_clicks?: number | null
          channel?: string
          created_at?: string
          id?: string
          name?: string | null
          phone: string
          status?: string
          updated_at?: string
        }
        Update: {
          ai_recommendation?: Json | null
          answers?: Json | null
          assigned_agent_id?: number | null
          call_clicks?: number | null
          channel?: string
          created_at?: string
          id?: string
          name?: string | null
          phone?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_requests_assigned_agent_id_fkey"
            columns: ["assigned_agent_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_sections: {
        Row: {
          created_at: string | null
          id: string
          lesson_id: string
          section_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          lesson_id: string
          section_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          lesson_id?: string
          section_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_sections_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "course_lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_sections_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "course_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      license_errors: {
        Row: {
          api_response: string | null
          course_id: string | null
          created_at: string | null
          enrollment_id: string | null
          error_message: string
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          api_response?: string | null
          course_id?: string | null
          created_at?: string | null
          enrollment_id?: string | null
          error_message: string
          id?: string
          user_id?: string | null
        }
        Update: {
          api_response?: string | null
          course_id?: string | null
          created_at?: string | null
          enrollment_id?: string | null
          error_message?: string
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      live_settings: {
        Row: {
          id: number
          is_live: boolean | null
          stream_code: string | null
          title: string | null
          updated_at: string | null
          viewers: number | null
        }
        ComputedFields: never
        Insert: {
          id?: number
          is_live?: boolean | null
          stream_code?: string | null
          title?: string | null
          updated_at?: string | null
          viewers?: number | null
        }
        Update: {
          id?: number
          is_live?: boolean | null
          stream_code?: string | null
          title?: string | null
          updated_at?: string | null
          viewers?: number | null
        }
        Relationships: []
      }
      message_reactions: {
        Row: {
          created_at: string | null
          id: string
          message_id: number
          reaction: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          message_id: number
          reaction: string
          user_id: number
        }
        Update: {
          created_at?: string | null
          id?: string
          message_id?: number
          reaction?: string
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messenger_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      messenger_messages: {
        Row: {
          conversation_id: number | null
          created_at: string | null
          forwarded_from_message_id: number | null
          id: number
          is_read: boolean | null
          media_content: string | null
          media_url: string | null
          message: string
          message_type: string | null
          recipient_id: number | null
          reply_to_message_id: number | null
          room_id: number | null
          sender_id: number | null
          topic_id: number | null
          unread_by_support: boolean | null
        }
        ComputedFields: never
        Insert: {
          conversation_id?: number | null
          created_at?: string | null
          forwarded_from_message_id?: number | null
          id?: number
          is_read?: boolean | null
          media_content?: string | null
          media_url?: string | null
          message: string
          message_type?: string | null
          recipient_id?: number | null
          reply_to_message_id?: number | null
          room_id?: number | null
          sender_id?: number | null
          topic_id?: number | null
          unread_by_support?: boolean | null
        }
        Update: {
          conversation_id?: number | null
          created_at?: string | null
          forwarded_from_message_id?: number | null
          id?: number
          is_read?: boolean | null
          media_content?: string | null
          media_url?: string | null
          message?: string
          message_type?: string | null
          recipient_id?: number | null
          reply_to_message_id?: number | null
          room_id?: number | null
          sender_id?: number | null
          topic_id?: number | null
          unread_by_support?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_messenger_messages_conversation"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "support_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_messenger_messages_recipient"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_messenger_messages_room"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_messenger_messages_sender"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_messenger_messages_topic_id"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "chat_topics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messenger_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "support_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messenger_messages_forwarded_from_message_id_fkey"
            columns: ["forwarded_from_message_id"]
            isOneToOne: false
            referencedRelation: "messenger_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messenger_messages_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messenger_messages_reply_to_message_id_fkey"
            columns: ["reply_to_message_id"]
            isOneToOne: false
            referencedRelation: "messenger_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messenger_messages_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messenger_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      messenger_telegram_links: {
        Row: {
          chat_user_id: number
          conversation_id: number
          created_at: string
          direction: string
          id: number
          kind: string
          message_id: number
          status: string
          telegram_chat_id: number
          telegram_message_id: number | null
        }
        ComputedFields: never
        Insert: {
          chat_user_id: number
          conversation_id: number
          created_at?: string
          direction: string
          id?: number
          kind: string
          message_id: number
          status?: string
          telegram_chat_id: number
          telegram_message_id?: number | null
        }
        Update: {
          chat_user_id?: number
          conversation_id?: number
          created_at?: string
          direction?: string
          id?: number
          kind?: string
          message_id?: number
          status?: string
          telegram_chat_id?: number
          telegram_message_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "messenger_telegram_links_chat_user_id_fkey"
            columns: ["chat_user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          color: string
          course_id: string | null
          created_at: string
          end_date: string | null
          id: number
          is_active: boolean
          link: string | null
          message: string
          notification_type: string
          priority: number
          start_date: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          course_id?: string | null
          created_at?: string
          end_date?: string | null
          id?: number
          is_active?: boolean
          link?: string | null
          message: string
          notification_type?: string
          priority?: number
          start_date?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          color?: string
          course_id?: string | null
          created_at?: string
          end_date?: string | null
          id?: number
          is_active?: boolean
          link?: string | null
          message?: string
          notification_type?: string
          priority?: number
          start_date?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      otp_verifications: {
        Row: {
          created_at: string | null
          expires_at: string
          id: number
          otp_code: string
          phone: string
          updated_at: string | null
          verified: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: number
          otp_code: string
          phone: string
          updated_at?: string | null
          verified?: boolean | null
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: number
          otp_code?: string
          phone?: string
          updated_at?: string | null
          verified?: boolean | null
        }
        Relationships: []
      }
      payment_records: {
        Row: {
          amount: number
          created_at: string
          id: string
          installment_id: string | null
          invoice_id: string
          notes: string | null
          paid_at: string
          payment_method: string
          recorded_by: number | null
          reference_number: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          id?: string
          installment_id?: string | null
          invoice_id: string
          notes?: string | null
          paid_at?: string
          payment_method?: string
          recorded_by?: number | null
          reference_number?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          installment_id?: string | null
          invoice_id?: string
          notes?: string | null
          paid_at?: string
          payment_method?: string
          recorded_by?: number | null
          reference_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_records_installment_id_fkey"
            columns: ["installment_id"]
            isOneToOne: false
            referencedRelation: "installments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_records_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_records_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_verification_logs: {
        Row: {
          created_at: string | null
          enrollment_id: string | null
          error_message: string
          id: string
          resolved_at: string | null
          zarinpal_response: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          enrollment_id?: string | null
          error_message: string
          id?: string
          resolved_at?: string | null
          zarinpal_response?: Json | null
        }
        Update: {
          created_at?: string | null
          enrollment_id?: string | null
          error_message?: string
          id?: string
          resolved_at?: string | null
          zarinpal_response?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_verification_logs_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      pinned_messages: {
        Row: {
          created_at: string | null
          id: string
          message_id: number
          pinned_at: string | null
          pinned_by: number
          room_id: number | null
          summary: string
          topic_id: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          message_id: number
          pinned_at?: string | null
          pinned_by: number
          room_id?: number | null
          summary: string
          topic_id?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          message_id?: number
          pinned_at?: string | null
          pinned_by?: number
          room_id?: number | null
          summary?: string
          topic_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pinned_messages_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messenger_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pinned_messages_pinned_by_fkey"
            columns: ["pinned_by"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pinned_messages_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pinned_messages_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "chat_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      pipeline_stages: {
        Row: {
          color: string | null
          created_at: string
          id: string
          order_index: number
          pipeline_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          order_index?: number
          pipeline_id: string
          title: string
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          order_index?: number
          pipeline_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_stages_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipelines"
            referencedColumns: ["id"]
          },
        ]
      }
      pipelines: {
        Row: {
          assigned_course_ids: string[] | null
          assigned_sales_agent_ids: number[] | null
          created_at: string
          created_by: number | null
          description: string | null
          id: string
          is_active: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_course_ids?: string[] | null
          assigned_sales_agent_ids?: number[] | null
          created_at?: string
          created_by?: number | null
          description?: string | null
          id?: string
          is_active?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          assigned_course_ids?: string[] | null
          assigned_sales_agent_ids?: number[] | null
          created_at?: string
          created_by?: number | null
          description?: string | null
          id?: string
          is_active?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipelines_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      private_conversations: {
        Row: {
          created_at: string | null
          id: number
          last_message_at: string | null
          updated_at: string | null
          user1_id: number
          user2_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: number
          last_message_at?: string | null
          updated_at?: string | null
          user1_id: number
          user2_id: number
        }
        Update: {
          created_at?: string | null
          id?: number
          last_message_at?: string | null
          updated_at?: string | null
          user1_id?: number
          user2_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "private_conversations_user1_id_fkey"
            columns: ["user1_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "private_conversations_user2_id_fkey"
            columns: ["user2_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      private_messages: {
        Row: {
          conversation_id: number
          created_at: string | null
          forwarded_from_message_id: number | null
          id: number
          is_read: boolean | null
          media_content: string | null
          media_url: string | null
          message: string
          message_type: string | null
          reply_to_message_id: number | null
          sender_id: number
        }
        ComputedFields: never
        Insert: {
          conversation_id: number
          created_at?: string | null
          forwarded_from_message_id?: number | null
          id?: number
          is_read?: boolean | null
          media_content?: string | null
          media_url?: string | null
          message: string
          message_type?: string | null
          reply_to_message_id?: number | null
          sender_id: number
        }
        Update: {
          conversation_id?: number
          created_at?: string | null
          forwarded_from_message_id?: number | null
          id?: number
          is_read?: boolean | null
          media_content?: string | null
          media_url?: string | null
          message?: string
          message_type?: string | null
          reply_to_message_id?: number | null
          sender_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "private_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "private_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "private_messages_forwarded_from_message_id_fkey"
            columns: ["forwarded_from_message_id"]
            isOneToOne: false
            referencedRelation: "private_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "private_messages_reply_to_message_id_fkey"
            columns: ["reply_to_message_id"]
            isOneToOne: false
            referencedRelation: "private_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "private_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          course_id: string | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          price: number
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          price?: number
          type?: string
          updated_at?: string
        }
        Update: {
          course_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          price?: number
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      public_exchange_rates: {
        Row: {
          created_at: string
          currency: string
          fetched_at: string
          key: string
          observed_at: string
          rate_toman: number
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency: string
          fetched_at: string
          key: string
          observed_at: string
          rate_toman: number
          source: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          fetched_at?: string
          key?: string
          observed_at?: string
          rate_toman?: number
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      rafiei_meet_settings: {
        Row: {
          description: string | null
          id: number
          is_active: boolean
          meet_url: string | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: number
          is_active?: boolean
          meet_url?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          description?: string | null
          id?: number
          is_active?: boolean
          meet_url?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      rafieipay_debug_logs: {
        Row: {
          created_at: string
          endpoint: string
          enrollment_id: string | null
          error_code: string | null
          error_message: string | null
          id: string
          request_headers: Json | null
          request_payload: Json | null
          response_body: Json | null
          response_status: number | null
          success: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          endpoint: string
          enrollment_id?: string | null
          error_code?: string | null
          error_message?: string | null
          id?: string
          request_headers?: Json | null
          request_payload?: Json | null
          response_body?: Json | null
          response_status?: number | null
          success?: boolean
        }
        Update: {
          created_at?: string
          endpoint?: string
          enrollment_id?: string | null
          error_code?: string | null
          error_message?: string | null
          id?: string
          request_headers?: Json | null
          request_payload?: Json | null
          response_body?: Json | null
          response_status?: number | null
          success?: boolean
        }
        Relationships: []
      }
      report_ai_analysis: {
        Row: {
          accuracy_score: number | null
          analysis_date: string
          anomalies: string[] | null
          created_at: string
          highlights: string[] | null
          id: string
          motivation: string | null
          platform_metrics: Json | null
          raw_analysis: string | null
          suggestions: string[] | null
          user_id: number | null
        }
        ComputedFields: never
        Insert: {
          accuracy_score?: number | null
          analysis_date: string
          anomalies?: string[] | null
          created_at?: string
          highlights?: string[] | null
          id?: string
          motivation?: string | null
          platform_metrics?: Json | null
          raw_analysis?: string | null
          suggestions?: string[] | null
          user_id?: number | null
        }
        Update: {
          accuracy_score?: number | null
          analysis_date?: string
          anomalies?: string[] | null
          created_at?: string
          highlights?: string[] | null
          id?: string
          motivation?: string | null
          platform_metrics?: Json | null
          raw_analysis?: string | null
          suggestions?: string[] | null
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "report_ai_analysis_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      room_memberships: {
        Row: {
          id: number
          joined_at: string | null
          last_read_at: string | null
          room_id: number | null
          user_id: number | null
        }
        ComputedFields: never
        Insert: {
          id?: number
          joined_at?: string | null
          last_read_at?: string | null
          room_id?: number | null
          user_id?: number | null
        }
        Update: {
          id?: number
          joined_at?: string | null
          last_read_at?: string | null
          room_id?: number | null
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "room_memberships_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "room_memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_agent_courses: {
        Row: {
          course_id: string | null
          created_at: string | null
          id: number
          sales_agent_id: number | null
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          created_at?: string | null
          id?: number
          sales_agent_id?: number | null
        }
        Update: {
          course_id?: string | null
          created_at?: string | null
          id?: number
          sales_agent_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_agent_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_agent_courses_sales_agent_id_fkey"
            columns: ["sales_agent_id"]
            isOneToOne: false
            referencedRelation: "sales_agent_performance"
            referencedColumns: ["sales_agent_id"]
          },
          {
            foreignKeyName: "sales_agent_courses_sales_agent_id_fkey"
            columns: ["sales_agent_id"]
            isOneToOne: false
            referencedRelation: "sales_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_agents: {
        Row: {
          created_at: string | null
          id: number
          is_active: boolean | null
          updated_at: string | null
          user_id: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: number
          is_active?: boolean | null
          updated_at?: string | null
          user_id?: number | null
        }
        Update: {
          created_at?: string | null
          id?: number
          is_active?: boolean | null
          updated_at?: string | null
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_agents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      short_links: {
        Row: {
          clicks: number
          created_at: string
          created_by: string | null
          id: string
          original_url: string
          slug: string
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          clicks?: number
          created_at?: string
          created_by?: string | null
          id?: string
          original_url: string
          slug: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          clicks?: number
          created_at?: string
          created_by?: string | null
          id?: string
          original_url?: string
          slug?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      smart_test_submissions: {
        Row: {
          age: number | null
          ai_analysis: Json | null
          ai_response_text: string | null
          assigned_to: number | null
          created_at: string | null
          current_job: string | null
          daily_study_time: string | null
          education_budget: number | null
          education_level: string | null
          email: string | null
          english_level: string | null
          freelance_experience: boolean | null
          full_name: string
          gender: string | null
          goals: string[] | null
          id: string
          learning_preference: string[] | null
          likes_job: boolean | null
          monthly_income: number | null
          phone: string
          province: string | null
          recommended_course_slug: string | null
          recommended_course_title: string | null
          result_token: string | null
          score: number | null
          status: string | null
          updated_at: string | null
          user_id: number | null
          willing_to_invest: boolean | null
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          ai_analysis?: Json | null
          ai_response_text?: string | null
          assigned_to?: number | null
          created_at?: string | null
          current_job?: string | null
          daily_study_time?: string | null
          education_budget?: number | null
          education_level?: string | null
          email?: string | null
          english_level?: string | null
          freelance_experience?: boolean | null
          full_name: string
          gender?: string | null
          goals?: string[] | null
          id?: string
          learning_preference?: string[] | null
          likes_job?: boolean | null
          monthly_income?: number | null
          phone: string
          province?: string | null
          recommended_course_slug?: string | null
          recommended_course_title?: string | null
          result_token?: string | null
          score?: number | null
          status?: string | null
          updated_at?: string | null
          user_id?: number | null
          willing_to_invest?: boolean | null
        }
        Update: {
          age?: number | null
          ai_analysis?: Json | null
          ai_response_text?: string | null
          assigned_to?: number | null
          created_at?: string | null
          current_job?: string | null
          daily_study_time?: string | null
          education_budget?: number | null
          education_level?: string | null
          email?: string | null
          english_level?: string | null
          freelance_experience?: boolean | null
          full_name?: string
          gender?: string | null
          goals?: string[] | null
          id?: string
          learning_preference?: string[] | null
          likes_job?: boolean | null
          monthly_income?: number | null
          phone?: string
          province?: string | null
          recommended_course_slug?: string | null
          recommended_course_title?: string | null
          result_token?: string | null
          score?: number | null
          status?: string | null
          updated_at?: string | null
          user_id?: number | null
          willing_to_invest?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "smart_test_submissions_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "smart_test_submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      smart_test_v2_config: {
        Row: {
          created_at: string
          id: string
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      smart_test_v2_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          metadata: NonNullable<Json>
          session_key: string | null
          step_key: string | null
          submission_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          metadata?: NonNullable<Json>
          session_key?: string | null
          step_key?: string | null
          submission_id?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          metadata?: NonNullable<Json>
          session_key?: string | null
          step_key?: string | null
          submission_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "smart_test_v2_events_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "smart_test_v2_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      smart_test_v2_submissions: {
        Row: {
          adaptive_answers: NonNullable<Json>
          adaptive_questions: NonNullable<Json>
          ai_checkpoints: NonNullable<Json>
          ai_confidence: string | null
          ai_diagnosis: Json | null
          ai_reality_check: string | null
          ai_status: string | null
          alternative_match: number | null
          alternative_path: string | null
          answers: NonNullable<Json>
          best_starting_path: string | null
          chat_user_id: number | null
          completed_at: string | null
          confidence: string | null
          contradictions: NonNullable<Json>
          created_at: string
          cta_clicked: string | null
          cta_clicked_at: string | null
          cta_shown: string | null
          current_step: string | null
          discount_code: Json | null
          duration_seconds: number | null
          email: string | null
          full_name: string | null
          id: string
          long_term_fit: string | null
          maza_progress: number | null
          next_action: string | null
          not_now_match: number | null
          not_now_path: string | null
          path_scores: NonNullable<Json>
          phone: string | null
          primary_objection: string | null
          profile_dimensions: NonNullable<Json>
          profile_type: string | null
          readiness_score: number | null
          recommended_match: number | null
          recommended_path: string | null
          remaining_objections: NonNullable<Json>
          score_evidence: NonNullable<Json>
          secondary_objection: string | null
          session_key: string
          started_at: string
          status: string
          updated_at: string
          user_id: string | null
          version: string
          viewed_objection_blocks: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          adaptive_answers?: NonNullable<Json>
          adaptive_questions?: NonNullable<Json>
          ai_checkpoints?: NonNullable<Json>
          ai_confidence?: string | null
          ai_diagnosis?: Json | null
          ai_reality_check?: string | null
          ai_status?: string | null
          alternative_match?: number | null
          alternative_path?: string | null
          answers?: NonNullable<Json>
          best_starting_path?: string | null
          chat_user_id?: number | null
          completed_at?: string | null
          confidence?: string | null
          contradictions?: NonNullable<Json>
          created_at?: string
          cta_clicked?: string | null
          cta_clicked_at?: string | null
          cta_shown?: string | null
          current_step?: string | null
          discount_code?: Json | null
          duration_seconds?: number | null
          email?: string | null
          full_name?: string | null
          id?: string
          long_term_fit?: string | null
          maza_progress?: number | null
          next_action?: string | null
          not_now_match?: number | null
          not_now_path?: string | null
          path_scores?: NonNullable<Json>
          phone?: string | null
          primary_objection?: string | null
          profile_dimensions?: NonNullable<Json>
          profile_type?: string | null
          readiness_score?: number | null
          recommended_match?: number | null
          recommended_path?: string | null
          remaining_objections?: NonNullable<Json>
          score_evidence?: NonNullable<Json>
          secondary_objection?: string | null
          session_key: string
          started_at?: string
          status?: string
          updated_at?: string
          user_id?: string | null
          version?: string
          viewed_objection_blocks?: NonNullable<Json>
        }
        Update: {
          adaptive_answers?: NonNullable<Json>
          adaptive_questions?: NonNullable<Json>
          ai_checkpoints?: NonNullable<Json>
          ai_confidence?: string | null
          ai_diagnosis?: Json | null
          ai_reality_check?: string | null
          ai_status?: string | null
          alternative_match?: number | null
          alternative_path?: string | null
          answers?: NonNullable<Json>
          best_starting_path?: string | null
          chat_user_id?: number | null
          completed_at?: string | null
          confidence?: string | null
          contradictions?: NonNullable<Json>
          created_at?: string
          cta_clicked?: string | null
          cta_clicked_at?: string | null
          cta_shown?: string | null
          current_step?: string | null
          discount_code?: Json | null
          duration_seconds?: number | null
          email?: string | null
          full_name?: string | null
          id?: string
          long_term_fit?: string | null
          maza_progress?: number | null
          next_action?: string | null
          not_now_match?: number | null
          not_now_path?: string | null
          path_scores?: NonNullable<Json>
          phone?: string | null
          primary_objection?: string | null
          profile_dimensions?: NonNullable<Json>
          profile_type?: string | null
          readiness_score?: number | null
          recommended_match?: number | null
          recommended_path?: string | null
          remaining_objections?: NonNullable<Json>
          score_evidence?: NonNullable<Json>
          secondary_objection?: string | null
          session_key?: string
          started_at?: string
          status?: string
          updated_at?: string
          user_id?: string | null
          version?: string
          viewed_objection_blocks?: NonNullable<Json>
        }
        Relationships: []
      }
      snapppay_payments: {
        Row: {
          amount: number
          amount_rial: number
          callback_payload: Json | null
          cancelled_at: string | null
          course_id: string | null
          created_at: string
          currency: string
          enrollment_type: string
          error_message: string | null
          failed_at: string | null
          id: string
          mobile: string | null
          order_id: string | null
          paid_at: string | null
          payment_page_url: string | null
          provider: string
          provider_payment_token: string | null
          provider_reference_id: string | null
          provider_transaction_id: string
          redirected_at: string | null
          refunded_at: string | null
          settle_response: Json | null
          status: string
          status_response: Json | null
          updated_at: string
          user_id: number | null
          verify_response: Json | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          amount_rial: number
          callback_payload?: Json | null
          cancelled_at?: string | null
          course_id?: string | null
          created_at?: string
          currency?: string
          enrollment_type?: string
          error_message?: string | null
          failed_at?: string | null
          id?: string
          mobile?: string | null
          order_id?: string | null
          paid_at?: string | null
          payment_page_url?: string | null
          provider?: string
          provider_payment_token?: string | null
          provider_reference_id?: string | null
          provider_transaction_id: string
          redirected_at?: string | null
          refunded_at?: string | null
          settle_response?: Json | null
          status?: string
          status_response?: Json | null
          updated_at?: string
          user_id?: number | null
          verify_response?: Json | null
        }
        Update: {
          amount?: number
          amount_rial?: number
          callback_payload?: Json | null
          cancelled_at?: string | null
          course_id?: string | null
          created_at?: string
          currency?: string
          enrollment_type?: string
          error_message?: string | null
          failed_at?: string | null
          id?: string
          mobile?: string | null
          order_id?: string | null
          paid_at?: string | null
          payment_page_url?: string | null
          provider?: string
          provider_payment_token?: string | null
          provider_reference_id?: string | null
          provider_transaction_id?: string
          redirected_at?: string | null
          refunded_at?: string | null
          settle_response?: Json | null
          status?: string
          status_response?: Json | null
          updated_at?: string
          user_id?: number | null
          verify_response?: Json | null
        }
        Relationships: []
      }
      social_accounts: {
        Row: {
          ai_min_confidence: number
          ai_system_prompt: string | null
          auto_reply_comment_enabled: boolean
          auto_reply_enabled: boolean
          can_send_comment: boolean
          can_send_direct: boolean
          can_send_post: boolean
          created_at: string
          id: string
          is_active: boolean
          last_sync_at: string | null
          login_required: boolean
          meta: NonNullable<Json>
          novinhub_account_id: string
          novinhub_identifier: string | null
          profile_pic_url: string | null
          provider: string
          updated_at: string
          username: string
        }
        ComputedFields: never
        Insert: {
          ai_min_confidence?: number
          ai_system_prompt?: string | null
          auto_reply_comment_enabled?: boolean
          auto_reply_enabled?: boolean
          can_send_comment?: boolean
          can_send_direct?: boolean
          can_send_post?: boolean
          created_at?: string
          id?: string
          is_active?: boolean
          last_sync_at?: string | null
          login_required?: boolean
          meta?: NonNullable<Json>
          novinhub_account_id: string
          novinhub_identifier?: string | null
          profile_pic_url?: string | null
          provider?: string
          updated_at?: string
          username: string
        }
        Update: {
          ai_min_confidence?: number
          ai_system_prompt?: string | null
          auto_reply_comment_enabled?: boolean
          auto_reply_enabled?: boolean
          can_send_comment?: boolean
          can_send_direct?: boolean
          can_send_post?: boolean
          created_at?: string
          id?: string
          is_active?: boolean
          last_sync_at?: string | null
          login_required?: boolean
          meta?: NonNullable<Json>
          novinhub_account_id?: string
          novinhub_identifier?: string | null
          profile_pic_url?: string | null
          provider?: string
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      social_ai_logs: {
        Row: {
          action: string
          conversation_id: string | null
          created_at: string
          error: string | null
          id: string
          input: Json | null
          latency_ms: number | null
          model: string | null
          output: Json | null
        }
        ComputedFields: never
        Insert: {
          action: string
          conversation_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          input?: Json | null
          latency_ms?: number | null
          model?: string | null
          output?: Json | null
        }
        Update: {
          action?: string
          conversation_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          input?: Json | null
          latency_ms?: number | null
          model?: string | null
          output?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "social_ai_logs_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "social_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      social_analytics_daily: {
        Row: {
          account_id: string | null
          ai_reply_count: number
          avg_response_seconds: number | null
          comment_count: number
          created_at: string
          day: string
          dm_count: number
          id: string
          lead_count: number
          meta: Json | null
          posts_published: number
          reply_count: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          ai_reply_count?: number
          avg_response_seconds?: number | null
          comment_count?: number
          created_at?: string
          day: string
          dm_count?: number
          id?: string
          lead_count?: number
          meta?: Json | null
          posts_published?: number
          reply_count?: number
          updated_at?: string
        }
        Update: {
          account_id?: string | null
          ai_reply_count?: number
          avg_response_seconds?: number | null
          comment_count?: number
          created_at?: string
          day?: string
          dm_count?: number
          id?: string
          lead_count?: number
          meta?: Json | null
          posts_published?: number
          reply_count?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_analytics_daily_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      social_conversation_notes: {
        Row: {
          author_name: string | null
          author_user_id: number | null
          content: string
          conversation_id: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string | null
          author_user_id?: number | null
          content: string
          conversation_id: string
          created_at?: string
          id?: string
        }
        Update: {
          author_name?: string | null
          author_user_id?: number | null
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_conversation_notes_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "social_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      social_conversations: {
        Row: {
          account_id: string
          assigned_to: number | null
          auto_reply_enabled: boolean
          created_at: string
          customer_status: string | null
          id: string
          is_starred: boolean
          labels: string[]
          last_auto_reply_at: string | null
          last_message_at: string | null
          last_message_direction: string | null
          last_message_preview: string | null
          last_responder: string | null
          lead_score: number
          meta: NonNullable<Json>
          needs_reply: boolean
          participant_meta: NonNullable<Json>
          participant_name: string | null
          participant_pic_url: string | null
          participant_username: string | null
          provider_thread_id: string
          status: string
          unread_count: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          assigned_to?: number | null
          auto_reply_enabled?: boolean
          created_at?: string
          customer_status?: string | null
          id?: string
          is_starred?: boolean
          labels?: string[]
          last_auto_reply_at?: string | null
          last_message_at?: string | null
          last_message_direction?: string | null
          last_message_preview?: string | null
          last_responder?: string | null
          lead_score?: number
          meta?: NonNullable<Json>
          needs_reply?: boolean
          participant_meta?: NonNullable<Json>
          participant_name?: string | null
          participant_pic_url?: string | null
          participant_username?: string | null
          provider_thread_id: string
          status?: string
          unread_count?: number
          updated_at?: string
        }
        Update: {
          account_id?: string
          assigned_to?: number | null
          auto_reply_enabled?: boolean
          created_at?: string
          customer_status?: string | null
          id?: string
          is_starred?: boolean
          labels?: string[]
          last_auto_reply_at?: string | null
          last_message_at?: string | null
          last_message_direction?: string | null
          last_message_preview?: string | null
          last_responder?: string | null
          lead_score?: number
          meta?: NonNullable<Json>
          needs_reply?: boolean
          participant_meta?: NonNullable<Json>
          participant_name?: string | null
          participant_pic_url?: string | null
          participant_username?: string | null
          provider_thread_id?: string
          status?: string
          unread_count?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_conversations_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      social_enrollment_events: {
        Row: {
          attempts: number
          created_at: string
          enrollment_id: string | null
          event_key: string
          event_type: string
          id: string
          last_error: string | null
          locked_at: string | null
          next_attempt_at: string
          payload: NonNullable<Json>
          reply_sent_at: string | null
          rule_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          enrollment_id?: string | null
          event_key: string
          event_type: string
          id?: string
          last_error?: string | null
          locked_at?: string | null
          next_attempt_at?: string
          payload: NonNullable<Json>
          reply_sent_at?: string | null
          rule_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          enrollment_id?: string | null
          event_key?: string
          event_type?: string
          id?: string
          last_error?: string | null
          locked_at?: string | null
          next_attempt_at?: string
          payload?: NonNullable<Json>
          reply_sent_at?: string | null
          rule_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_enrollment_events_rule_id_fkey"
            columns: ["rule_id"]
            isOneToOne: false
            referencedRelation: "social_enrollment_rules"
            referencedColumns: ["id"]
          },
        ]
      }
      social_enrollment_rules: {
        Row: {
          account_id: string
          course_id: string
          created_at: string
          enabled: boolean
          event_type: string
          field_mapping: NonNullable<Json>
          id: string
          missing_fields_message: string
          name: string
          reply_template: string
          trigger_value: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          course_id: string
          created_at?: string
          enabled?: boolean
          event_type?: string
          field_mapping?: NonNullable<Json>
          id?: string
          missing_fields_message?: string
          name: string
          reply_template?: string
          trigger_value: string
          updated_at?: string
        }
        Update: {
          account_id?: string
          course_id?: string
          created_at?: string
          enabled?: boolean
          event_type?: string
          field_mapping?: NonNullable<Json>
          id?: string
          missing_fields_message?: string
          name?: string
          reply_template?: string
          trigger_value?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_enrollment_rules_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_enrollment_rules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      social_knowledge_base: {
        Row: {
          content: string
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          kind: string
          priority: number
          tags: string[] | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          kind?: string
          priority?: number
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          kind?: string
          priority?: number
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      social_leads: {
        Row: {
          account_id: string
          ai_summary: string | null
          assigned_to: string | null
          comment_id: string | null
          conversation_id: string | null
          created_at: string
          crm_note_id: string | null
          email: string | null
          id: string
          meta: NonNullable<Json>
          name: string | null
          notes: string | null
          phone: string | null
          score: number
          source: string
          stage: string
          tags: string[]
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          ai_summary?: string | null
          assigned_to?: string | null
          comment_id?: string | null
          conversation_id?: string | null
          created_at?: string
          crm_note_id?: string | null
          email?: string | null
          id?: string
          meta?: NonNullable<Json>
          name?: string | null
          notes?: string | null
          phone?: string | null
          score?: number
          source?: string
          stage?: string
          tags?: string[]
          updated_at?: string
          username?: string | null
        }
        Update: {
          account_id?: string
          ai_summary?: string | null
          assigned_to?: string | null
          comment_id?: string | null
          conversation_id?: string | null
          created_at?: string
          crm_note_id?: string | null
          email?: string | null
          id?: string
          meta?: NonNullable<Json>
          name?: string | null
          notes?: string | null
          phone?: string | null
          score?: number
          source?: string
          stage?: string
          tags?: string[]
          updated_at?: string
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "social_leads_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_leads_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "social_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      social_notifications: {
        Row: {
          account_id: string | null
          body: string | null
          created_at: string
          id: string
          is_read: boolean
          kind: string
          link: string | null
          meta: Json | null
          title: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          kind: string
          link?: string | null
          meta?: Json | null
          title: string
        }
        Update: {
          account_id?: string | null
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          kind?: string
          link?: string | null
          meta?: Json | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_notifications_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      social_posts: {
        Row: {
          account_id: string
          caption: string | null
          comments_count: number
          created_at: string
          id: string
          likes_count: number
          media_url: string | null
          meta: NonNullable<Json>
          permalink: string | null
          post_type: string | null
          provider_post_id: string
          published_at: string | null
          scheduled_at: string | null
          status: string
          thumbnail_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          caption?: string | null
          comments_count?: number
          created_at?: string
          id?: string
          likes_count?: number
          media_url?: string | null
          meta?: NonNullable<Json>
          permalink?: string | null
          post_type?: string | null
          provider_post_id: string
          published_at?: string | null
          scheduled_at?: string | null
          status?: string
          thumbnail_url?: string | null
          updated_at?: string
        }
        Update: {
          account_id?: string
          caption?: string | null
          comments_count?: number
          created_at?: string
          id?: string
          likes_count?: number
          media_url?: string | null
          meta?: NonNullable<Json>
          permalink?: string | null
          post_type?: string | null
          provider_post_id?: string
          published_at?: string | null
          scheduled_at?: string | null
          status?: string
          thumbnail_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_posts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      social_scheduled_posts: {
        Row: {
          account_id: string
          caption: string | null
          created_at: string
          created_by: string | null
          id: string
          last_error: string | null
          media_urls: Json | null
          meta: Json | null
          post_type: string
          provider_post_id: string | null
          publish_attempts: number
          published_at: string | null
          scheduled_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          caption?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          last_error?: string | null
          media_urls?: Json | null
          meta?: Json | null
          post_type?: string
          provider_post_id?: string | null
          publish_attempts?: number
          published_at?: string | null
          scheduled_at: string
          status?: string
          updated_at?: string
        }
        Update: {
          account_id?: string
          caption?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          last_error?: string | null
          media_urls?: Json | null
          meta?: Json | null
          post_type?: string
          provider_post_id?: string | null
          publish_attempts?: number
          published_at?: string | null
          scheduled_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_scheduled_posts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      social_settings: {
        Row: {
          ai_auto_reply_enabled: boolean
          ai_confidence_threshold: number
          ai_language: string
          ai_tone: string
          business_hours: NonNullable<Json>
          direct_enroll_message_template: string | null
          escalation_rules: NonNullable<Json>
          id: number
          novinhub_default_account_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_auto_reply_enabled?: boolean
          ai_confidence_threshold?: number
          ai_language?: string
          ai_tone?: string
          business_hours?: NonNullable<Json>
          direct_enroll_message_template?: string | null
          escalation_rules?: NonNullable<Json>
          id?: number
          novinhub_default_account_id?: string | null
          updated_at?: string
        }
        Update: {
          ai_auto_reply_enabled?: boolean
          ai_confidence_threshold?: number
          ai_language?: string
          ai_tone?: string
          business_hours?: NonNullable<Json>
          direct_enroll_message_template?: string | null
          escalation_rules?: NonNullable<Json>
          id?: number
          novinhub_default_account_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      sso_tokens: {
        Row: {
          course_slug: string
          created_at: string
          enrollment_id: string | null
          expires_at: string
          id: string
          multi_use: boolean
          token: string
          type: string
          use_count: number
          used: boolean
          used_at: string | null
          user_email: string
        }
        ComputedFields: never
        Insert: {
          course_slug: string
          created_at?: string
          enrollment_id?: string | null
          expires_at?: string
          id?: string
          multi_use?: boolean
          token: string
          type: string
          use_count?: number
          used?: boolean
          used_at?: string | null
          user_email: string
        }
        Update: {
          course_slug?: string
          created_at?: string
          enrollment_id?: string | null
          expires_at?: string
          id?: string
          multi_use?: boolean
          token?: string
          type?: string
          use_count?: number
          used?: boolean
          used_at?: string | null
          user_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "sso_tokens_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      support_activation_custom_followups: {
        Row: {
          bot_text: string | null
          buttons: NonNullable<Json>
          channel: string
          course_id: string
          created_at: string
          delay_minutes: number
          email_body: string | null
          email_subject: string | null
          enabled: boolean
          id: string
          max_repeats: number
          media_items: NonNullable<Json>
          media_type: string | null
          media_url: string | null
          name: string
          only_if_activated: boolean
          repeat_delay_minutes: number
          skip_if_activated: boolean
          sms_template_url: string | null
          sms_text: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bot_text?: string | null
          buttons?: NonNullable<Json>
          channel: string
          course_id: string
          created_at?: string
          delay_minutes?: number
          email_body?: string | null
          email_subject?: string | null
          enabled?: boolean
          id?: string
          max_repeats?: number
          media_items?: NonNullable<Json>
          media_type?: string | null
          media_url?: string | null
          name?: string
          only_if_activated?: boolean
          repeat_delay_minutes?: number
          skip_if_activated?: boolean
          sms_template_url?: string | null
          sms_text?: string | null
          updated_at?: string
        }
        Update: {
          bot_text?: string | null
          buttons?: NonNullable<Json>
          channel?: string
          course_id?: string
          created_at?: string
          delay_minutes?: number
          email_body?: string | null
          email_subject?: string | null
          enabled?: boolean
          id?: string
          max_repeats?: number
          media_items?: NonNullable<Json>
          media_type?: string | null
          media_url?: string | null
          name?: string
          only_if_activated?: boolean
          repeat_delay_minutes?: number
          skip_if_activated?: boolean
          sms_template_url?: string | null
          sms_text?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_activation_custom_followups_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      support_activation_events: {
        Row: {
          course_id: string | null
          created_at: string
          event_type: string
          id: string
          payload_json: NonNullable<Json>
          support_activation_id: string
          user_id: number | null
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          created_at?: string
          event_type: string
          id?: string
          payload_json?: NonNullable<Json>
          support_activation_id: string
          user_id?: number | null
        }
        Update: {
          course_id?: string | null
          created_at?: string
          event_type?: string
          id?: string
          payload_json?: NonNullable<Json>
          support_activation_id?: string
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "support_activation_events_support_activation_id_fkey"
            columns: ["support_activation_id"]
            isOneToOne: false
            referencedRelation: "support_activations"
            referencedColumns: ["id"]
          },
        ]
      }
      support_activation_followup_claims: {
        Row: {
          claimed_at: string
          completed_at: string | null
          custom_followup_id: string
          delivery_number: number
          status: string
          support_activation_id: string | null
          user_id: number
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string
          completed_at?: string | null
          custom_followup_id: string
          delivery_number: number
          status?: string
          support_activation_id?: string | null
          user_id: number
        }
        Update: {
          claimed_at?: string
          completed_at?: string | null
          custom_followup_id?: string
          delivery_number?: number
          status?: string
          support_activation_id?: string | null
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "support_activation_followup_claims_custom_followup_id_fkey"
            columns: ["custom_followup_id"]
            isOneToOne: false
            referencedRelation: "support_activation_custom_followups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_activation_followup_claims_support_activation_id_fkey"
            columns: ["support_activation_id"]
            isOneToOne: false
            referencedRelation: "support_activations"
            referencedColumns: ["id"]
          },
        ]
      }
      support_activation_followup_log: {
        Row: {
          channel: string
          course_id: string | null
          created_at: string
          custom_followup_id: string | null
          error_message: string | null
          id: string
          payload: Json | null
          stage: number
          status: string
          support_activation_id: string
          user_id: number | null
        }
        ComputedFields: never
        Insert: {
          channel: string
          course_id?: string | null
          created_at?: string
          custom_followup_id?: string | null
          error_message?: string | null
          id?: string
          payload?: Json | null
          stage: number
          status?: string
          support_activation_id: string
          user_id?: number | null
        }
        Update: {
          channel?: string
          course_id?: string | null
          created_at?: string
          custom_followup_id?: string | null
          error_message?: string | null
          id?: string
          payload?: Json | null
          stage?: number
          status?: string
          support_activation_id?: string
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "support_activation_followup_log_custom_followup_id_fkey"
            columns: ["custom_followup_id"]
            isOneToOne: false
            referencedRelation: "support_activation_custom_followups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_activation_followup_log_support_activation_id_fkey"
            columns: ["support_activation_id"]
            isOneToOne: false
            referencedRelation: "support_activations"
            referencedColumns: ["id"]
          },
        ]
      }
      support_activations: {
        Row: {
          activated_at: string | null
          activated_by_admin_id: number | null
          activation_channel: string
          activation_token: string
          admin_note: string | null
          assigned_agent_id: number | null
          bale_chat_id: number | null
          bot_deep_link: string
          clicked_support_button_at: string | null
          course_id: string
          created_at: string
          custom_followup_sent_counts: NonNullable<Json>
          enrollment_id: string | null
          followup_count: number
          followup_stage1_sent_count: number
          followup_stage2_sent_count: number
          followup_stage3_sent_count: number
          id: string
          last_followup_at: string | null
          last_followup_sent_at: string | null
          last_followup_stage: number | null
          metadata_json: NonNullable<Json>
          opened_bot_at: string | null
          status: Database["public"]["Enums"]["support_activation_status"]
          support_prefilled_link: string | null
          telegram_first_name: string | null
          telegram_id: number | null
          telegram_last_name: string | null
          telegram_username: string | null
          updated_at: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          activated_by_admin_id?: number | null
          activation_channel?: string
          activation_token: string
          admin_note?: string | null
          assigned_agent_id?: number | null
          bale_chat_id?: number | null
          bot_deep_link: string
          clicked_support_button_at?: string | null
          course_id: string
          created_at?: string
          custom_followup_sent_counts?: NonNullable<Json>
          enrollment_id?: string | null
          followup_count?: number
          followup_stage1_sent_count?: number
          followup_stage2_sent_count?: number
          followup_stage3_sent_count?: number
          id?: string
          last_followup_at?: string | null
          last_followup_sent_at?: string | null
          last_followup_stage?: number | null
          metadata_json?: NonNullable<Json>
          opened_bot_at?: string | null
          status?: Database["public"]["Enums"]["support_activation_status"]
          support_prefilled_link?: string | null
          telegram_first_name?: string | null
          telegram_id?: number | null
          telegram_last_name?: string | null
          telegram_username?: string | null
          updated_at?: string
          user_id: number
        }
        Update: {
          activated_at?: string | null
          activated_by_admin_id?: number | null
          activation_channel?: string
          activation_token?: string
          admin_note?: string | null
          assigned_agent_id?: number | null
          bale_chat_id?: number | null
          bot_deep_link?: string
          clicked_support_button_at?: string | null
          course_id?: string
          created_at?: string
          custom_followup_sent_counts?: NonNullable<Json>
          enrollment_id?: string | null
          followup_count?: number
          followup_stage1_sent_count?: number
          followup_stage2_sent_count?: number
          followup_stage3_sent_count?: number
          id?: string
          last_followup_at?: string | null
          last_followup_sent_at?: string | null
          last_followup_stage?: number | null
          metadata_json?: NonNullable<Json>
          opened_bot_at?: string | null
          status?: Database["public"]["Enums"]["support_activation_status"]
          support_prefilled_link?: string | null
          telegram_first_name?: string | null
          telegram_id?: number | null
          telegram_last_name?: string | null
          telegram_username?: string | null
          updated_at?: string
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "support_activations_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_activations_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_activations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      support_agent_assignments: {
        Row: {
          agent_id: number | null
          assigned_at: string | null
          id: number
          is_active: boolean | null
          thread_type_id: number | null
        }
        ComputedFields: never
        Insert: {
          agent_id?: number | null
          assigned_at?: string | null
          id?: number
          is_active?: boolean | null
          thread_type_id?: number | null
        }
        Update: {
          agent_id?: number | null
          assigned_at?: string | null
          id?: number
          is_active?: boolean | null
          thread_type_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "support_agent_assignments_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_agent_assignments_thread_type_id_fkey"
            columns: ["thread_type_id"]
            isOneToOne: false
            referencedRelation: "support_thread_types"
            referencedColumns: ["id"]
          },
        ]
      }
      support_agents: {
        Row: {
          created_at: string | null
          id: number
          is_active: boolean | null
          phone: string
          user_id: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: number
          is_active?: boolean | null
          phone: string
          user_id?: number | null
        }
        Update: {
          created_at?: string | null
          id?: number
          is_active?: boolean | null
          phone?: string
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "support_agents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      support_conversations: {
        Row: {
          agent_id: number | null
          assigned_agent_name: string | null
          created_at: string | null
          id: number
          initial_message: string | null
          internal_notes: string | null
          last_message_at: string | null
          priority: string | null
          status: string | null
          subject: string | null
          support_room_id: number | null
          tag_list: Database["public"]["Enums"]["support_tag"][] | null
          tags: string[] | null
          thread_type_id: number | null
          updated_at: string | null
          user_id: number | null
        }
        ComputedFields: never
        Insert: {
          agent_id?: number | null
          assigned_agent_name?: string | null
          created_at?: string | null
          id?: number
          initial_message?: string | null
          internal_notes?: string | null
          last_message_at?: string | null
          priority?: string | null
          status?: string | null
          subject?: string | null
          support_room_id?: number | null
          tag_list?: Database["public"]["Enums"]["support_tag"][] | null
          tags?: string[] | null
          thread_type_id?: number | null
          updated_at?: string | null
          user_id?: number | null
        }
        Update: {
          agent_id?: number | null
          assigned_agent_name?: string | null
          created_at?: string | null
          id?: number
          initial_message?: string | null
          internal_notes?: string | null
          last_message_at?: string | null
          priority?: string | null
          status?: string | null
          subject?: string | null
          support_room_id?: number | null
          tag_list?: Database["public"]["Enums"]["support_tag"][] | null
          tags?: string[] | null
          thread_type_id?: number | null
          updated_at?: string | null
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "support_conversations_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_conversations_support_room_id_fkey"
            columns: ["support_room_id"]
            isOneToOne: false
            referencedRelation: "support_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_conversations_thread_type_id_fkey"
            columns: ["thread_type_id"]
            isOneToOne: false
            referencedRelation: "support_thread_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_conversations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      support_messages: {
        Row: {
          created_at: string | null
          id: number
          is_from_support: boolean | null
          message: string
          read_at: string | null
          sender_id: number | null
          user_id: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: number
          is_from_support?: boolean | null
          message: string
          read_at?: string | null
          sender_id?: number | null
          user_id?: number | null
        }
        Update: {
          created_at?: string | null
          id?: number
          is_from_support?: boolean | null
          message?: string
          read_at?: string | null
          sender_id?: number | null
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      support_room_agents: {
        Row: {
          agent_id: number | null
          assigned_at: string | null
          assigned_by: number | null
          id: number
          is_active: boolean | null
          support_room_id: number | null
        }
        ComputedFields: never
        Insert: {
          agent_id?: number | null
          assigned_at?: string | null
          assigned_by?: number | null
          id?: number
          is_active?: boolean | null
          support_room_id?: number | null
        }
        Update: {
          agent_id?: number | null
          assigned_at?: string | null
          assigned_by?: number | null
          id?: number
          is_active?: boolean | null
          support_room_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "support_room_agents_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_room_agents_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_room_agents_support_room_id_fkey"
            columns: ["support_room_id"]
            isOneToOne: false
            referencedRelation: "support_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      support_room_permissions: {
        Row: {
          can_access: boolean | null
          created_at: string | null
          id: number
          support_room_id: number | null
          user_role: string
        }
        ComputedFields: never
        Insert: {
          can_access?: boolean | null
          created_at?: string | null
          id?: number
          support_room_id?: number | null
          user_role: string
        }
        Update: {
          can_access?: boolean | null
          created_at?: string | null
          id?: number
          support_room_id?: number | null
          user_role?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_room_permissions_support_room_id_fkey"
            columns: ["support_room_id"]
            isOneToOne: false
            referencedRelation: "support_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      support_rooms: {
        Row: {
          color: string | null
          created_at: string | null
          created_by: number | null
          description: string | null
          icon: string | null
          id: number
          is_active: boolean | null
          is_default: boolean | null
          name: string
          thread_type_id: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string | null
          created_by?: number | null
          description?: string | null
          icon?: string | null
          id?: number
          is_active?: boolean | null
          is_default?: boolean | null
          name: string
          thread_type_id?: number | null
          updated_at?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          created_by?: number | null
          description?: string | null
          icon?: string | null
          id?: number
          is_active?: boolean | null
          is_default?: boolean | null
          name?: string
          thread_type_id?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_rooms_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_rooms_thread_type_id_fkey"
            columns: ["thread_type_id"]
            isOneToOne: false
            referencedRelation: "support_thread_types"
            referencedColumns: ["id"]
          },
        ]
      }
      support_thread_types: {
        Row: {
          created_at: string | null
          description: string | null
          display_name: string
          id: number
          is_active: boolean | null
          is_boundless_only: boolean | null
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          display_name: string
          id: number
          is_active?: boolean | null
          is_boundless_only?: boolean | null
          name: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_name?: string
          id?: number
          is_active?: boolean | null
          is_boundless_only?: boolean | null
          name?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          reason?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          reason?: string | null
        }
        Relationships: []
      }
      telegram_bot_sessions: {
        Row: {
          channel: string
          chat_id: number
          context: NonNullable<Json>
          expires_at: string
          state: string | null
          updated_at: string
          user_id: number | null
        }
        ComputedFields: never
        Insert: {
          channel?: string
          chat_id: number
          context?: NonNullable<Json>
          expires_at?: string
          state?: string | null
          updated_at?: string
          user_id?: number | null
        }
        Update: {
          channel?: string
          chat_id?: number
          context?: NonNullable<Json>
          expires_at?: string
          state?: string | null
          updated_at?: string
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "telegram_bot_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      telegram_enrollment_report_access: {
        Row: {
          active: boolean
          can_manage: boolean
          chat_id: number
          created_at: string
          granted_by: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          can_manage?: boolean
          chat_id: number
          created_at?: string
          granted_by?: number | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          can_manage?: boolean
          chat_id?: number
          created_at?: string
          granted_by?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      telegram_form_answers: {
        Row: {
          created_at: string
          field_id: string
          file_mime: string | null
          file_url: string | null
          id: string
          submission_id: string
          value_json: Json | null
          value_text: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          field_id: string
          file_mime?: string | null
          file_url?: string | null
          id?: string
          submission_id: string
          value_json?: Json | null
          value_text?: string | null
        }
        Update: {
          created_at?: string
          field_id?: string
          file_mime?: string | null
          file_url?: string | null
          id?: string
          submission_id?: string
          value_json?: Json | null
          value_text?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "telegram_form_answers_field_id_fkey"
            columns: ["field_id"]
            isOneToOne: false
            referencedRelation: "telegram_form_fields"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "telegram_form_answers_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "telegram_form_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      telegram_form_fields: {
        Row: {
          created_at: string
          field_key: string
          field_type: string
          form_id: string
          help_text: string | null
          id: string
          label: string
          options: Json | null
          order_index: number
          required: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          field_key: string
          field_type?: string
          form_id: string
          help_text?: string | null
          id?: string
          label: string
          options?: Json | null
          order_index?: number
          required?: boolean
        }
        Update: {
          created_at?: string
          field_key?: string
          field_type?: string
          form_id?: string
          help_text?: string | null
          id?: string
          label?: string
          options?: Json | null
          order_index?: number
          required?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "telegram_form_fields_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "telegram_forms"
            referencedColumns: ["id"]
          },
        ]
      }
      telegram_form_submissions: {
        Row: {
          ai_response: string | null
          chat_id: number | null
          chat_user_id: number | null
          completed_at: string | null
          created_at: string
          crm_note_id: string | null
          form_id: string
          full_name: string | null
          id: string
          lead_request_id: string | null
          phone: string | null
          source: string
          status: string
        }
        ComputedFields: never
        Insert: {
          ai_response?: string | null
          chat_id?: number | null
          chat_user_id?: number | null
          completed_at?: string | null
          created_at?: string
          crm_note_id?: string | null
          form_id: string
          full_name?: string | null
          id?: string
          lead_request_id?: string | null
          phone?: string | null
          source?: string
          status?: string
        }
        Update: {
          ai_response?: string | null
          chat_id?: number | null
          chat_user_id?: number | null
          completed_at?: string | null
          created_at?: string
          crm_note_id?: string | null
          form_id?: string
          full_name?: string | null
          id?: string
          lead_request_id?: string | null
          phone?: string | null
          source?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "telegram_form_submissions_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "telegram_forms"
            referencedColumns: ["id"]
          },
        ]
      }
      telegram_forms: {
        Row: {
          ai_enabled: boolean
          ai_prompt: string | null
          confirmation_course_id: string | null
          confirmation_message: string | null
          confirmation_test_id: string | null
          confirmation_type: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          redirect_url: string | null
          require_login: boolean
          show_in_bot: boolean
          slug: string | null
          title: string
          updated_at: string
          webhook_url: string | null
        }
        ComputedFields: never
        Insert: {
          ai_enabled?: boolean
          ai_prompt?: string | null
          confirmation_course_id?: string | null
          confirmation_message?: string | null
          confirmation_test_id?: string | null
          confirmation_type?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          redirect_url?: string | null
          require_login?: boolean
          show_in_bot?: boolean
          slug?: string | null
          title: string
          updated_at?: string
          webhook_url?: string | null
        }
        Update: {
          ai_enabled?: boolean
          ai_prompt?: string | null
          confirmation_course_id?: string | null
          confirmation_message?: string | null
          confirmation_test_id?: string | null
          confirmation_type?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          redirect_url?: string | null
          require_login?: boolean
          show_in_bot?: boolean
          slug?: string | null
          title?: string
          updated_at?: string
          webhook_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "telegram_forms_confirmation_course_id_fkey"
            columns: ["confirmation_course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "telegram_forms_confirmation_test_id_fkey"
            columns: ["confirmation_test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      telegram_login_tokens: {
        Row: {
          channel: string
          contact_otp_code: string | null
          contact_otp_expires_at: string | null
          created_at: string
          expires_at: string
          first_name: string | null
          otp_code: string | null
          pending_country_code: string | null
          pending_email: string | null
          pending_first_name: string | null
          pending_phone: string | null
          phone_verified: boolean
          telegram_chat_id: number | null
          telegram_username: string | null
          token: string
          updated_at: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          channel?: string
          contact_otp_code?: string | null
          contact_otp_expires_at?: string | null
          created_at?: string
          expires_at?: string
          first_name?: string | null
          otp_code?: string | null
          pending_country_code?: string | null
          pending_email?: string | null
          pending_first_name?: string | null
          pending_phone?: string | null
          phone_verified?: boolean
          telegram_chat_id?: number | null
          telegram_username?: string | null
          token: string
          updated_at?: string
          verified?: boolean
        }
        Update: {
          channel?: string
          contact_otp_code?: string | null
          contact_otp_expires_at?: string | null
          created_at?: string
          expires_at?: string
          first_name?: string | null
          otp_code?: string | null
          pending_country_code?: string | null
          pending_email?: string | null
          pending_first_name?: string | null
          pending_phone?: string | null
          phone_verified?: boolean
          telegram_chat_id?: number | null
          telegram_username?: string | null
          token?: string
          updated_at?: string
          verified?: boolean
        }
        Relationships: []
      }
      telegram_notification_queue: {
        Row: {
          attempts: number
          chat_id: number
          created_at: string
          id: string
          last_error: string | null
          notification_type: string | null
          payload: NonNullable<Json>
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          chat_id: number
          created_at?: string
          id?: string
          last_error?: string | null
          notification_type?: string | null
          payload: NonNullable<Json>
          sent_at?: string | null
          status?: string
        }
        Update: {
          attempts?: number
          chat_id?: number
          created_at?: string
          id?: string
          last_error?: string | null
          notification_type?: string | null
          payload?: NonNullable<Json>
          sent_at?: string | null
          status?: string
        }
        Relationships: []
      }
      test_enrollments: {
        Row: {
          birth_year: number | null
          created_at: string
          email: string | null
          enrollment_status: string
          esanj_employee_id: number | null
          esanj_uuid: string | null
          full_name: string
          id: string
          payment_amount: number | null
          payment_method: string | null
          payment_status: string
          phone: string | null
          receipt_url: string | null
          result_data: Json | null
          sex: string | null
          test_completed_at: string | null
          test_id: string
          test_started_at: string | null
          updated_at: string
          user_id: number | null
          zarinpal_authority: string | null
          zarinpal_ref_id: string | null
        }
        ComputedFields: never
        Insert: {
          birth_year?: number | null
          created_at?: string
          email?: string | null
          enrollment_status?: string
          esanj_employee_id?: number | null
          esanj_uuid?: string | null
          full_name: string
          id?: string
          payment_amount?: number | null
          payment_method?: string | null
          payment_status?: string
          phone?: string | null
          receipt_url?: string | null
          result_data?: Json | null
          sex?: string | null
          test_completed_at?: string | null
          test_id: string
          test_started_at?: string | null
          updated_at?: string
          user_id?: number | null
          zarinpal_authority?: string | null
          zarinpal_ref_id?: string | null
        }
        Update: {
          birth_year?: number | null
          created_at?: string
          email?: string | null
          enrollment_status?: string
          esanj_employee_id?: number | null
          esanj_uuid?: string | null
          full_name?: string
          id?: string
          payment_amount?: number | null
          payment_method?: string | null
          payment_status?: string
          phone?: string | null
          receipt_url?: string | null
          result_data?: Json | null
          sex?: string | null
          test_completed_at?: string | null
          test_id?: string
          test_started_at?: string | null
          updated_at?: string
          user_id?: number | null
          zarinpal_authority?: string | null
          zarinpal_ref_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "test_enrollments_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      tests: {
        Row: {
          count_ready: number | null
          count_used: number | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          price: number | null
          slug: string
          test_id: number
          title: string
          updated_at: string
          use_html_questionnaire: boolean
        }
        ComputedFields: never
        Insert: {
          count_ready?: number | null
          count_used?: number | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          price?: number | null
          slug: string
          test_id: number
          title: string
          updated_at?: string
          use_html_questionnaire?: boolean
        }
        Update: {
          count_ready?: number | null
          count_used?: number | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          price?: number | null
          slug?: string
          test_id?: number
          title?: string
          updated_at?: string
          use_html_questionnaire?: boolean
        }
        Relationships: []
      }
      user_activity_logs: {
        Row: {
          created_at: string
          event_type: string
          id: string
          metadata: Json | null
          reference: string | null
          user_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          metadata?: Json | null
          reference?: string | null
          user_id: number
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          metadata?: Json | null
          reference?: string | null
          user_id?: number
        }
        Relationships: []
      }
      user_course_progress: {
        Row: {
          completed_lessons: number | null
          course_id: string
          course_page_visited: boolean | null
          created_at: string | null
          id: string
          last_activity_at: string | null
          progress_percentage: number | null
          support_activated: boolean | null
          telegram_joined: boolean | null
          total_lessons: number | null
          total_time_spent: number | null
          updated_at: string | null
          user_id: number
        }
        ComputedFields: never
        Insert: {
          completed_lessons?: number | null
          course_id: string
          course_page_visited?: boolean | null
          created_at?: string | null
          id?: string
          last_activity_at?: string | null
          progress_percentage?: number | null
          support_activated?: boolean | null
          telegram_joined?: boolean | null
          total_lessons?: number | null
          total_time_spent?: number | null
          updated_at?: string | null
          user_id: number
        }
        Update: {
          completed_lessons?: number | null
          course_id?: string
          course_page_visited?: boolean | null
          created_at?: string | null
          id?: string
          last_activity_at?: string | null
          progress_percentage?: number | null
          support_activated?: boolean | null
          telegram_joined?: boolean | null
          total_lessons?: number | null
          total_time_spent?: number | null
          updated_at?: string | null
          user_id?: number
        }
        Relationships: []
      }
      user_course_rewards: {
        Row: {
          course_id: string
          created_at: string
          granted_at: string
          granted_by: string
          id: string
          revoked_at: string | null
          reward_id: string | null
          reward_type: string
          reward_value: string | null
          title: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          granted_at?: string
          granted_by?: string
          id?: string
          revoked_at?: string | null
          reward_id?: string | null
          reward_type?: string
          reward_value?: string | null
          title: string
          user_id: number
        }
        Update: {
          course_id?: string
          created_at?: string
          granted_at?: string
          granted_by?: string
          id?: string
          revoked_at?: string | null
          reward_id?: string | null
          reward_type?: string
          reward_value?: string | null
          title?: string
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "user_course_rewards_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_course_rewards_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "course_gamification_rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      user_lesson_progress: {
        Row: {
          completed_at: string | null
          course_id: string
          created_at: string | null
          first_opened_at: string | null
          id: string
          is_completed: boolean | null
          is_opened: boolean | null
          last_accessed_at: string | null
          lesson_id: string
          total_time_spent: number | null
          updated_at: string | null
          user_id: number
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          course_id: string
          created_at?: string | null
          first_opened_at?: string | null
          id?: string
          is_completed?: boolean | null
          is_opened?: boolean | null
          last_accessed_at?: string | null
          lesson_id: string
          total_time_spent?: number | null
          updated_at?: string | null
          user_id: number
        }
        Update: {
          completed_at?: string | null
          course_id?: string
          created_at?: string | null
          first_opened_at?: string | null
          id?: string
          is_completed?: boolean | null
          is_opened?: boolean | null
          last_accessed_at?: string | null
          lesson_id?: string
          total_time_spent?: number | null
          updated_at?: string | null
          user_id?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          granted_at: string | null
          granted_by: number | null
          id: number
          is_active: boolean | null
          role_name: string
          user_id: number | null
        }
        ComputedFields: never
        Insert: {
          granted_at?: string | null
          granted_by?: number | null
          id?: number
          is_active?: boolean | null
          role_name: string
          user_id?: number | null
        }
        Update: {
          granted_at?: string | null
          granted_by?: number | null
          id?: number
          is_active?: boolean | null
          role_name?: string
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_sessions: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          is_support_agent: boolean | null
          last_activity: string | null
          session_token: string
          user_id: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_support_agent?: boolean | null
          last_activity?: string | null
          session_token: string
          user_id?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_support_agent?: boolean | null
          last_activity?: string | null
          session_token?: string
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "user_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      webhook_configurations: {
        Row: {
          body_template: Json | null
          course_id: string | null
          created_at: string
          created_by: number | null
          event_type: string
          headers: Json | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          body_template?: Json | null
          course_id?: string | null
          created_at?: string
          created_by?: number | null
          event_type: string
          headers?: Json | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
          url: string
        }
        Update: {
          body_template?: Json | null
          course_id?: string | null
          created_at?: string
          created_by?: number | null
          event_type?: string
          headers?: Json | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "webhook_configurations_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "webhook_configurations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      webhook_logs: {
        Row: {
          error_message: string | null
          event_type: string
          id: string
          payload: NonNullable<Json>
          response_body: string | null
          response_status: number | null
          sent_at: string
          success: boolean
          webhook_config_id: string
        }
        ComputedFields: never
        Insert: {
          error_message?: string | null
          event_type: string
          id?: string
          payload: NonNullable<Json>
          response_body?: string | null
          response_status?: number | null
          sent_at?: string
          success?: boolean
          webhook_config_id: string
        }
        Update: {
          error_message?: string | null
          event_type?: string
          id?: string
          payload?: NonNullable<Json>
          response_body?: string | null
          response_status?: number | null
          sent_at?: string
          success?: boolean
          webhook_config_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webhook_logs_webhook_config_id_fkey"
            columns: ["webhook_config_id"]
            isOneToOne: false
            referencedRelation: "webhook_configurations"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_entries: {
        Row: {
          allow_late_responses: boolean
          auto_interactions_enabled: boolean
          chat_enabled: boolean
          chat_mode: string
          created_at: string
          description: string | null
          ended_at: string | null
          host_name: string | null
          id: string
          iframe_embed_code: string | null
          login_method: string
          playback_started_at: string | null
          slug: string
          start_date: string
          status: string
          telegram_bot_enabled: boolean
          telegram_channel_link: string | null
          telegram_support_activated_media_type: string | null
          telegram_support_activated_media_url: string | null
          telegram_support_activated_message: string | null
          telegram_support_activation_buttons: NonNullable<Json>
          telegram_support_prefilled_message: string | null
          telegram_support_username: string | null
          title: string
          updated_at: string
          webinar_link: string
        }
        ComputedFields: never
        Insert: {
          allow_late_responses?: boolean
          auto_interactions_enabled?: boolean
          chat_enabled?: boolean
          chat_mode?: string
          created_at?: string
          description?: string | null
          ended_at?: string | null
          host_name?: string | null
          id?: string
          iframe_embed_code?: string | null
          login_method?: string
          playback_started_at?: string | null
          slug: string
          start_date: string
          status?: string
          telegram_bot_enabled?: boolean
          telegram_channel_link?: string | null
          telegram_support_activated_media_type?: string | null
          telegram_support_activated_media_url?: string | null
          telegram_support_activated_message?: string | null
          telegram_support_activation_buttons?: NonNullable<Json>
          telegram_support_prefilled_message?: string | null
          telegram_support_username?: string | null
          title: string
          updated_at?: string
          webinar_link: string
        }
        Update: {
          allow_late_responses?: boolean
          auto_interactions_enabled?: boolean
          chat_enabled?: boolean
          chat_mode?: string
          created_at?: string
          description?: string | null
          ended_at?: string | null
          host_name?: string | null
          id?: string
          iframe_embed_code?: string | null
          login_method?: string
          playback_started_at?: string | null
          slug?: string
          start_date?: string
          status?: string
          telegram_bot_enabled?: boolean
          telegram_channel_link?: string | null
          telegram_support_activated_media_type?: string | null
          telegram_support_activated_media_url?: string | null
          telegram_support_activated_message?: string | null
          telegram_support_activation_buttons?: NonNullable<Json>
          telegram_support_prefilled_message?: string | null
          telegram_support_username?: string | null
          title?: string
          updated_at?: string
          webinar_link?: string
        }
        Relationships: []
      }
      webinar_followup_log: {
        Row: {
          channel: string | null
          created_at: string
          error_message: string | null
          followup_id: string | null
          id: string
          payload: Json | null
          phone: string | null
          status: string
          user_id: number | null
          webinar_id: string | null
        }
        ComputedFields: never
        Insert: {
          channel?: string | null
          created_at?: string
          error_message?: string | null
          followup_id?: string | null
          id?: string
          payload?: Json | null
          phone?: string | null
          status: string
          user_id?: number | null
          webinar_id?: string | null
        }
        Update: {
          channel?: string | null
          created_at?: string
          error_message?: string | null
          followup_id?: string | null
          id?: string
          payload?: Json | null
          phone?: string | null
          status?: string
          user_id?: number | null
          webinar_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "webinar_followup_log_followup_id_fkey"
            columns: ["followup_id"]
            isOneToOne: false
            referencedRelation: "webinar_followups"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_followup_recipients: {
        Row: {
          attempt_count: number
          claimed_at: string | null
          created_at: string
          delivery_status: string
          followup_id: string
          id: string
          last_error: string | null
          last_sent_at: string | null
          phone: string
          scheduled_at: string | null
          sent_count: number
          updated_at: string
          webinar_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          claimed_at?: string | null
          created_at?: string
          delivery_status?: string
          followup_id: string
          id?: string
          last_error?: string | null
          last_sent_at?: string | null
          phone: string
          scheduled_at?: string | null
          sent_count?: number
          updated_at?: string
          webinar_id: string
        }
        Update: {
          attempt_count?: number
          claimed_at?: string | null
          created_at?: string
          delivery_status?: string
          followup_id?: string
          id?: string
          last_error?: string | null
          last_sent_at?: string | null
          phone?: string
          scheduled_at?: string | null
          sent_count?: number
          updated_at?: string
          webinar_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webinar_followup_recipients_followup_id_fkey"
            columns: ["followup_id"]
            isOneToOne: false
            referencedRelation: "webinar_followups"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_followups: {
        Row: {
          anchor: string
          audience: string
          bot_text: string | null
          buttons: NonNullable<Json>
          channel: string
          created_at: string
          delay_minutes: number
          do_not_send_after_webinar_start: boolean
          email_body: string | null
          email_subject: string | null
          enabled: boolean
          final_lead_minutes: number
          id: string
          max_repeats: number
          media_items: NonNullable<Json>
          media_type: string | null
          media_url: string | null
          min_interval_minutes: number
          name: string
          priority: number
          quiet_hours_end: number | null
          quiet_hours_start: number | null
          repeat_delay_minutes: number
          schedule_mode: string
          sms_template_url: string | null
          sms_text: string | null
          updated_at: string
          webinar_id: string
        }
        ComputedFields: never
        Insert: {
          anchor?: string
          audience?: string
          bot_text?: string | null
          buttons?: NonNullable<Json>
          channel?: string
          created_at?: string
          delay_minutes?: number
          do_not_send_after_webinar_start?: boolean
          email_body?: string | null
          email_subject?: string | null
          enabled?: boolean
          final_lead_minutes?: number
          id?: string
          max_repeats?: number
          media_items?: NonNullable<Json>
          media_type?: string | null
          media_url?: string | null
          min_interval_minutes?: number
          name?: string
          priority?: number
          quiet_hours_end?: number | null
          quiet_hours_start?: number | null
          repeat_delay_minutes?: number
          schedule_mode?: string
          sms_template_url?: string | null
          sms_text?: string | null
          updated_at?: string
          webinar_id: string
        }
        Update: {
          anchor?: string
          audience?: string
          bot_text?: string | null
          buttons?: NonNullable<Json>
          channel?: string
          created_at?: string
          delay_minutes?: number
          do_not_send_after_webinar_start?: boolean
          email_body?: string | null
          email_subject?: string | null
          enabled?: boolean
          final_lead_minutes?: number
          id?: string
          max_repeats?: number
          media_items?: NonNullable<Json>
          media_type?: string | null
          media_url?: string | null
          min_interval_minutes?: number
          name?: string
          priority?: number
          quiet_hours_end?: number | null
          quiet_hours_start?: number | null
          repeat_delay_minutes?: number
          schedule_mode?: string
          sms_template_url?: string | null
          sms_text?: string | null
          updated_at?: string
          webinar_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webinar_followups_webinar_id_fkey"
            columns: ["webinar_id"]
            isOneToOne: false
            referencedRelation: "webinar_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_interactions: {
        Row: {
          activated_at: string | null
          auto_duration_seconds: number | null
          auto_offset_seconds: number | null
          created_at: string
          ended_at: string | null
          id: string
          options: Json | null
          order_index: number
          playback_duration_seconds: number | null
          playback_offset_seconds: number | null
          question: string | null
          settings: NonNullable<Json>
          status: string
          title: string
          type: string
          updated_at: string
          webinar_id: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          auto_duration_seconds?: number | null
          auto_offset_seconds?: number | null
          created_at?: string
          ended_at?: string | null
          id?: string
          options?: Json | null
          order_index?: number
          playback_duration_seconds?: number | null
          playback_offset_seconds?: number | null
          question?: string | null
          settings?: NonNullable<Json>
          status?: string
          title: string
          type: string
          updated_at?: string
          webinar_id: string
        }
        Update: {
          activated_at?: string | null
          auto_duration_seconds?: number | null
          auto_offset_seconds?: number | null
          created_at?: string
          ended_at?: string | null
          id?: string
          options?: Json | null
          order_index?: number
          playback_duration_seconds?: number | null
          playback_offset_seconds?: number | null
          question?: string | null
          settings?: NonNullable<Json>
          status?: string
          title?: string
          type?: string
          updated_at?: string
          webinar_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webinar_interactions_webinar_id_fkey"
            columns: ["webinar_id"]
            isOneToOne: false
            referencedRelation: "webinar_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_login_tokens: {
        Row: {
          channel: string
          created_at: string
          display_name: string | null
          expires_at: string
          id: string
          phone: string
          telegram_chat_id: number | null
          token: string
          updated_at: string
          used_count: number
          webinar_id: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          created_at?: string
          display_name?: string | null
          expires_at?: string
          id?: string
          phone: string
          telegram_chat_id?: number | null
          token: string
          updated_at?: string
          used_count?: number
          webinar_id: string
        }
        Update: {
          channel?: string
          created_at?: string
          display_name?: string | null
          expires_at?: string
          id?: string
          phone?: string
          telegram_chat_id?: number | null
          token?: string
          updated_at?: string
          used_count?: number
          webinar_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webinar_login_tokens_webinar_id_fkey"
            columns: ["webinar_id"]
            isOneToOne: false
            referencedRelation: "webinar_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_messages: {
        Row: {
          created_at: string
          display_name: string
          id: string
          is_private: boolean
          message: string
          participant_id: string
          webinar_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          id?: string
          is_private?: boolean
          message: string
          participant_id: string
          webinar_id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          is_private?: boolean
          message?: string
          participant_id?: string
          webinar_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webinar_messages_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "webinar_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "webinar_messages_webinar_id_fkey"
            columns: ["webinar_id"]
            isOneToOne: false
            referencedRelation: "webinar_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_participants: {
        Row: {
          display_name: string | null
          id: string
          interactions_completed: number
          is_active_badge: boolean
          joined_at: string
          last_seen_at: string | null
          phone: string
          webinar_id: string
        }
        ComputedFields: never
        Insert: {
          display_name?: string | null
          id?: string
          interactions_completed?: number
          is_active_badge?: boolean
          joined_at?: string
          last_seen_at?: string | null
          phone: string
          webinar_id: string
        }
        Update: {
          display_name?: string | null
          id?: string
          interactions_completed?: number
          is_active_badge?: boolean
          joined_at?: string
          last_seen_at?: string | null
          phone?: string
          webinar_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webinar_participants_webinar_id_fkey"
            columns: ["webinar_id"]
            isOneToOne: false
            referencedRelation: "webinar_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_question_upvotes: {
        Row: {
          created_at: string
          id: string
          participant_id: string
          question_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          participant_id: string
          question_id: string
        }
        Update: {
          created_at?: string
          id?: string
          participant_id?: string
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webinar_question_upvotes_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "webinar_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "webinar_question_upvotes_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "webinar_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_questions: {
        Row: {
          created_at: string
          id: string
          is_answered: boolean
          is_featured: boolean
          is_hidden: boolean
          is_pinned: boolean
          participant_id: string
          question_text: string
          updated_at: string
          upvotes: number
          webinar_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_answered?: boolean
          is_featured?: boolean
          is_hidden?: boolean
          is_pinned?: boolean
          participant_id: string
          question_text: string
          updated_at?: string
          upvotes?: number
          webinar_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_answered?: boolean
          is_featured?: boolean
          is_hidden?: boolean
          is_pinned?: boolean
          participant_id?: string
          question_text?: string
          updated_at?: string
          upvotes?: number
          webinar_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webinar_questions_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "webinar_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "webinar_questions_webinar_id_fkey"
            columns: ["webinar_id"]
            isOneToOne: false
            referencedRelation: "webinar_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_reactions: {
        Row: {
          created_at: string
          id: string
          participant_id: string
          reaction_type: string
          webinar_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          participant_id: string
          reaction_type: string
          webinar_id: string
        }
        Update: {
          created_at?: string
          id?: string
          participant_id?: string
          reaction_type?: string
          webinar_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webinar_reactions_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "webinar_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "webinar_reactions_webinar_id_fkey"
            columns: ["webinar_id"]
            isOneToOne: false
            referencedRelation: "webinar_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_registrations: {
        Row: {
          created_at: string | null
          id: string
          mobile_number: string
          registered_at: string | null
          webinar_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          mobile_number: string
          registered_at?: string | null
          webinar_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          mobile_number?: string
          registered_at?: string | null
          webinar_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webinar_registrations_webinar_id_fkey"
            columns: ["webinar_id"]
            isOneToOne: false
            referencedRelation: "webinar_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_responses: {
        Row: {
          answer: NonNullable<Json>
          created_at: string
          id: string
          interaction_id: string
          is_correct: boolean | null
          participant_id: string
          points: number | null
        }
        ComputedFields: never
        Insert: {
          answer: NonNullable<Json>
          created_at?: string
          id?: string
          interaction_id: string
          is_correct?: boolean | null
          participant_id: string
          points?: number | null
        }
        Update: {
          answer?: NonNullable<Json>
          created_at?: string
          id?: string
          interaction_id?: string
          is_correct?: boolean | null
          participant_id?: string
          points?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "webinar_responses_interaction_id_fkey"
            columns: ["interaction_id"]
            isOneToOne: false
            referencedRelation: "webinar_interactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "webinar_responses_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "webinar_participants"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_signups: {
        Row: {
          id: string
          mobile_number: string
          signup_time: string
          webinar_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          mobile_number: string
          signup_time?: string
          webinar_id: string
        }
        Update: {
          id?: string
          mobile_number?: string
          signup_time?: string
          webinar_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webinar_signups_webinar_id_fkey"
            columns: ["webinar_id"]
            isOneToOne: false
            referencedRelation: "webinar_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_support_activations: {
        Row: {
          activated_at: string | null
          bale_chat_id: number | null
          created_at: string
          id: string
          phone: string | null
          status: string
          telegram_chat_id: number
          updated_at: string
          webinar_id: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          bale_chat_id?: number | null
          created_at?: string
          id?: string
          phone?: string | null
          status?: string
          telegram_chat_id: number
          updated_at?: string
          webinar_id: string
        }
        Update: {
          activated_at?: string | null
          bale_chat_id?: number | null
          created_at?: string
          id?: string
          phone?: string | null
          status?: string
          telegram_chat_id?: number
          updated_at?: string
          webinar_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      sales_agent_performance: {
        Row: {
          agent_name: string | null
          agent_phone: string | null
          agent_user_id: number | null
          claimed_leads: number | null
          conversion_rate_percentage: number | null
          crm_activities_count: number | null
          sales_agent_id: number | null
          successful_conversions: number | null
          total_amount_sold: number | null
          total_assigned_leads: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "sales_agents_user_id_fkey"
            columns: ["agent_user_id"]
            isOneToOne: false
            referencedRelation: "chat_users"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_dashboard_stats: {
        Row: {
          enrollments_month: number | null
          enrollments_today: number | null
          enrollments_week: number | null
          enrollments_yesterday: number | null
          leads_assigned_today: number | null
          revenue_month: number | null
          revenue_today: number | null
          revenue_week: number | null
          revenue_yesterday: number | null
          unassigned_leads_total: number | null
          untouched_leads_total: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      assert_webinar_followup_admin: {
        Args: { p_session_token: string }
        Returns: number
      }
      assign_courses_to_sales_agent: {
        Args: { p_agent_user_id: number; p_course_ids: string[] }
        Returns: boolean
      }
      assign_lead_to_agent: {
        Args: {
          p_agent_user_id: number
          p_assigned_by: number
          p_enrollment_id: string
        }
        Returns: boolean
      }
      bytea_to_text: { Args: { data: string }; Returns: string }
      callcenter_caller_facts: {
        Args: { at_time?: string; canonical_phone: string }
        Returns: Json
      }
      callcenter_claim_outgoing: {
        Args: { agent_user: number; customer_phone: string }
        Returns: {
          agent_id: number | null
          ai_score: number | null
          answered_at: string | null
          assigned_team_id: string | null
          caller_number: string | null
          caller_number_normalized: string | null
          campaign_id: string | null
          consultation_id: string | null
          created_at: string
          destination_number: string | null
          destination_number_normalized: string | null
          direction: string
          disposition: string | null
          ended_at: string | null
          extension: string | null
          id: string
          last_event_at: string | null
          lead_id: string | null
          link_source: string | null
          match_confidence: string | null
          match_status: string | null
          notes: string | null
          order_id: string | null
          processing_error: string | null
          processing_status: string
          provider: string
          provider_call_id: string
          purchase_intent_score: number | null
          raw_payload: NonNullable<Json>
          recording_id: string | null
          resulted_in_sale: boolean
          source: string | null
          started_at: string | null
          status: string
          support_ticket_id: string | null
          talk_seconds: number | null
          total_seconds: number | null
          updated_at: string
          user_id: number | null
          waiting_seconds: number | null
          webinar_registration_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "calls"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      callcenter_claim_scheduled_job: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          error: string | null
          finished_at: string | null
          id: string
          kind: string
          result: Json | null
          started_at: string | null
          status: string
        }[]
        SetofOptions: {
          from: "*"
          to: "call_center_jobs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      callcenter_enqueue_scheduled_jobs: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      callcenter_normalize_phone: { Args: { phone: string }; Returns: string }
      callcenter_pending_analysis: {
        Args: { batch_size?: number }
        Returns: {
          agent_id: number | null
          ai_score: number | null
          answered_at: string | null
          assigned_team_id: string | null
          caller_number: string | null
          caller_number_normalized: string | null
          campaign_id: string | null
          consultation_id: string | null
          created_at: string
          destination_number: string | null
          destination_number_normalized: string | null
          direction: string
          disposition: string | null
          ended_at: string | null
          extension: string | null
          id: string
          last_event_at: string | null
          lead_id: string | null
          link_source: string | null
          match_confidence: string | null
          match_status: string | null
          notes: string | null
          order_id: string | null
          processing_error: string | null
          processing_status: string
          provider: string
          provider_call_id: string
          purchase_intent_score: number | null
          raw_payload: NonNullable<Json>
          recording_id: string | null
          resulted_in_sale: boolean
          source: string | null
          started_at: string | null
          status: string
          support_ticket_id: string | null
          talk_seconds: number | null
          total_seconds: number | null
          updated_at: string
          user_id: number | null
          waiting_seconds: number | null
          webinar_registration_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "calls"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      callcenter_pending_recordings: {
        Args: { batch_size?: number }
        Returns: {
          agent_id: number | null
          ai_score: number | null
          answered_at: string | null
          assigned_team_id: string | null
          caller_number: string | null
          caller_number_normalized: string | null
          campaign_id: string | null
          consultation_id: string | null
          created_at: string
          destination_number: string | null
          destination_number_normalized: string | null
          direction: string
          disposition: string | null
          ended_at: string | null
          extension: string | null
          id: string
          last_event_at: string | null
          lead_id: string | null
          link_source: string | null
          match_confidence: string | null
          match_status: string | null
          notes: string | null
          order_id: string | null
          processing_error: string | null
          processing_status: string
          provider: string
          provider_call_id: string
          purchase_intent_score: number | null
          raw_payload: NonNullable<Json>
          recording_id: string | null
          resulted_in_sale: boolean
          source: string | null
          started_at: string | null
          status: string
          support_ticket_id: string | null
          talk_seconds: number | null
          total_seconds: number | null
          updated_at: string
          user_id: number | null
          waiting_seconds: number | null
          webinar_registration_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "calls"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      callcenter_phone_records: {
        Args: { canonical_phone: string; source_table: string }
        Returns: {
          record: Json
        }[]
      }
      callcenter_stats_qa: {
        Args: {
          from_date?: string
          question_kind: string
          self_agent?: number
          to_date?: string
        }
        Returns: Json
      }
      check_sales_agent_lead_access: {
        Args: { p_agent_user_id: number; p_enrollment_id: string }
        Returns: boolean
      }
      claim_direct_enrollment: {
        Args: {
          p_contact_id: string
          p_course_id: string
          p_keyword?: string
          p_owner: string
          p_phone: string
          p_username: string
        }
        Returns: Json
      }
      claim_exchange_rate_refresh: { Args: { p_id: string }; Returns: boolean }
      claim_social_enrollment_event: {
        Args: Record<PropertyKey, never>
        Returns: {
          attempts: number
          created_at: string
          enrollment_id: string | null
          event_key: string
          event_type: string
          id: string
          last_error: string | null
          locked_at: string | null
          next_attempt_at: string
          payload: NonNullable<Json>
          reply_sent_at: string | null
          rule_id: string | null
          status: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "social_enrollment_events"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_support_custom_followup: {
        Args: {
          _custom_followup_id: string
          _delivery_number: number
          _support_activation_id: string
          _user_id: number
        }
        Returns: boolean
      }
      claim_webinar_followup_delivery: {
        Args: {
          p_followup_id: string
          p_max_deliveries?: number
          p_phone: string
          p_scheduled_at: string
          p_webinar_id: string
        }
        Returns: boolean
      }
      cleanup_expired_sso_tokens: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_inactive_sessions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      complete_support_custom_followup: {
        Args: {
          _custom_followup_id: string
          _delivery_number: number
          _status: string
          _user_id: number
        }
        Returns: undefined
      }
      consume_course_sms_login: {
        Args: { p_hash: string; p_session: string }
        Returns: Json
      }
      create_webinar_followup: {
        Args: { p_session_token: string; p_webinar_id: string }
        Returns: {
          anchor: string
          audience: string
          bot_text: string | null
          buttons: NonNullable<Json>
          channel: string
          created_at: string
          delay_minutes: number
          do_not_send_after_webinar_start: boolean
          email_body: string | null
          email_subject: string | null
          enabled: boolean
          final_lead_minutes: number
          id: string
          max_repeats: number
          media_items: NonNullable<Json>
          media_type: string | null
          media_url: string | null
          min_interval_minutes: number
          name: string
          priority: number
          quiet_hours_end: number | null
          quiet_hours_start: number | null
          repeat_delay_minutes: number
          schedule_mode: string
          sms_template_url: string | null
          sms_text: string | null
          updated_at: string
          webinar_id: string
        }
        SetofOptions: {
          from: "*"
          to: "webinar_followups"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      delete_webinar_followup: {
        Args: { p_id: string; p_session_token: string }
        Returns: boolean
      }
      detect_country_code_from_phone: {
        Args: { phone_number: string }
        Returns: string
      }
      direct_keyword_report: {
        Args: { p_end: string; p_start: string }
        Returns: Json
      }
      dispatch_enrollment_sms: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      distribute_lead_and_create_deal: {
        Args: {
          p_agent_user_id: number
          p_assigned_by: number
          p_deal_course_id: string
          p_deal_price: number
          p_enrollment_id: string
        }
        Returns: boolean
      }
      distribute_lead_to_agent: {
        Args: {
          p_agent_user_id: number
          p_assigned_by: number
          p_enrollment_id: string
        }
        Returns: boolean
      }
      enqueue_exchange_rate_refresh: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      enrollment_sms_candidates: {
        Args: Record<PropertyKey, never>
        Returns: Json[]
      }
      enrollment_sms_worker_key: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      ensure_support_activation: {
        Args: {
          p_course_id: string
          p_enrollment_id?: string
          p_user_id: number
        }
        Returns: {
          activated_at: string | null
          activated_by_admin_id: number | null
          activation_channel: string
          activation_token: string
          admin_note: string | null
          assigned_agent_id: number | null
          bale_chat_id: number | null
          bot_deep_link: string
          clicked_support_button_at: string | null
          course_id: string
          created_at: string
          custom_followup_sent_counts: NonNullable<Json>
          enrollment_id: string | null
          followup_count: number
          followup_stage1_sent_count: number
          followup_stage2_sent_count: number
          followup_stage3_sent_count: number
          id: string
          last_followup_at: string | null
          last_followup_sent_at: string | null
          last_followup_stage: number | null
          metadata_json: NonNullable<Json>
          opened_bot_at: string | null
          status: Database["public"]["Enums"]["support_activation_status"]
          support_prefilled_link: string | null
          telegram_first_name: string | null
          telegram_id: number | null
          telegram_last_name: string | null
          telegram_username: string | null
          updated_at: string
          user_id: number
        }
        SetofOptions: {
          from: "*"
          to: "support_activations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      finalize_snapppay_payment: {
        Args: { p_payment_id: string }
        Returns: Json
      }
      finalize_webinar_followup_delivery: {
        Args: {
          p_delivered: boolean
          p_error?: string
          p_followup_id: string
          p_phone: string
          p_status: string
        }
        Returns: undefined
      }
      find_duplicate_enrollments: {
        Args: { p_course_id?: string; p_session_token: string }
        Returns: {
          course_id: string
          course_title: string
          created_at: string
          duplicate_id: string
          email: string
          full_name: string
          keep_id: string
          payment_amount: number
          payment_status: string
          phone: string
        }[]
      }
      fix_payment_status_inconsistencies: {
        Args: Record<PropertyKey, never>
        Returns: {
          enrollment_id: string
          full_name: string
          new_status: string
          old_status: string
          ref_id: string
        }[]
      }
      gen_activation_token: { Args: { p_length?: number }; Returns: string }
      generate_invoice_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_lesson_numbers: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      generate_unique_user_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_academy_user_role: {
        Args: { user_uuid: string }
        Returns: Database["public"]["Enums"]["academy_user_role"]
      }
      get_lead_assignments: {
        Args: { agent_user_id: number }
        Returns: {
          assigned_at: string
          assignment_id: number
          course_title: string
          email: string
          enrollment_id: string
          full_name: string
          payment_amount: number
          phone: string
          status: string
        }[]
      }
      get_lesson_by_number: {
        Args: { course_slug_param: string; lesson_num: number }
        Returns: {
          content: string
          course_id: string
          created_at: string
          duration: number
          file_url: string
          id: string
          lesson_number: number
          order_index: number
          section_id: string
          title: string
          updated_at: string
          video_url: string
        }[]
      }
      get_or_create_private_conversation: {
        Args: { p_user1_id: number; p_user2_id: number }
        Returns: number
      }
      get_sales_agent_courses: {
        Args: { agent_user_id: number }
        Returns: {
          course_id: string
          course_slug: string
          course_title: string
        }[]
      }
      get_support_room_agents: {
        Args: { room_id_param: number }
        Returns: {
          agent_id: number
          agent_name: string
          agent_phone: string
          conversation_count: number
          is_active: boolean
        }[]
      }
      get_support_unread_count: { Args: { conv_id: number }; Returns: number }
      get_user_avatar_color: { Args: { user_name: string }; Returns: string }
      get_user_courses_by_phone: {
        Args: { user_phone: string }
        Returns: {
          course_description: string
          course_id: string
          course_price: number
          course_redirect_url: string
          course_title: string
          enrollment_date: string
          enrollment_id: string
          payment_amount: number
          payment_status: string
          spotplayer_license_id: string
          spotplayer_license_key: string
          spotplayer_license_url: string
        }[]
      }
      get_user_courses_for_sales_agent: {
        Args: { agent_user_id: number }
        Returns: {
          assigned_to_agent: string
          course_title: string
          created_at: string
          email: string
          enrollment_id: string
          full_name: string
          is_assigned: boolean
          payment_amount: number
          payment_status: string
          phone: string
        }[]
      }
      get_user_from_session: {
        Args: { session_token_param: string }
        Returns: number
      }
      get_user_licenses_by_phone: {
        Args: { user_phone: string }
        Returns: {
          activated_at: string
          course_id: string
          course_title: string
          created_at: string
          enrollment_id: string
          expires_at: string
          license_data: Json
          license_id: string
          license_key: string
          license_status: string
        }[]
      }
      get_user_support_rooms: {
        Args: { user_id_param: number }
        Returns: {
          color: string
          description: string
          icon: string
          id: number
          name: string
          thread_type_id: number
        }[]
      }
      get_webinar_followup_logs: {
        Args: {
          p_limit?: number
          p_session_token: string
          p_webinar_id: string
        }
        Returns: {
          channel: string
          created_at: string
          error_message: string
          followup_id: string
          id: string
          payload: Json
          phone: string
          status: string
          user_id: number
          webinar_id: string
        }[]
      }
      get_webinar_followup_queue: {
        Args: { p_session_token: string; p_webinar_id: string }
        Returns: {
          eligible_count: number
          failed_count: number
          followup_id: string
          last_sent_at: string
          pending_count: number
          processing_count: number
          sent_count: number
        }[]
      }
      get_webinar_followup_recipients: {
        Args: { p_session_token: string; p_webinar_id: string }
        Returns: {
          followup_id: string
          id: string
          last_sent_at: string
          phone: string
          sent_count: number
          webinar_id: string
        }[]
      }
      http: {
        Args: { request: Database["public"]["CompositeTypes"]["http_request"] }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "http_request"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_delete:
        | {
            Args: { uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { content: string; content_type: string; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      http_get:
        | {
            Args: { uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { data: Json; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      http_head: {
        Args: { uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "*"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_header: {
        Args: { field: string; value: string }
        Returns: Database["public"]["CompositeTypes"]["http_header"]
        SetofOptions: {
          from: "*"
          to: "http_header"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_list_curlopt: {
        Args: Record<PropertyKey, never>
        Returns: {
          curlopt: string
          value: string
        }[]
      }
      http_patch: {
        Args: { content: string; content_type: string; uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "*"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_post:
        | {
            Args: { content: string; content_type: string; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { data: Json; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      http_put: {
        Args: { content: string; content_type: string; uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "*"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_reset_curlopt: { Args: Record<PropertyKey, never>; Returns: boolean }
      http_set_curlopt: {
        Args: { curlopt: string; value: string }
        Returns: boolean
      }
      hub_account_resolve: { Args: { p_email: string }; Returns: Json }
      hub_auth_exchange: {
        Args: {
          p_audience: string
          p_email_continuation?: boolean
          p_hash: string
        }
        Returns: Json
      }
      hub_auth_lookup: {
        Args: { p_channel: string; p_identifier: string }
        Returns: Json
      }
      hub_auth_rate: {
        Args: {
          p_bucket: string
          p_gap?: number
          p_max: number
          p_window: number
        }
        Returns: boolean
      }
      hub_auth_verify: {
        Args: { p_code_hash: string; p_id: string; p_ticket_hash: string }
        Returns: Json
      }
      hub_link_account: {
        Args: { p_email: string; p_hub_user_id: string; p_user_id: number }
        Returns: Json
      }
      hub_msg_can_access: {
        Args: { p_id: number; p_kind: string; p_user: number }
        Returns: boolean
      }
      hub_msg_conversations: {
        Args: { p_user: number }
        Returns: {
          avatar_url: string
          id: number
          kind: string
          last_activity_at: string
          peer_id: number
          status: string
          title: string
        }[]
      }
      hub_msg_private_start: {
        Args: { p_target: number; p_user: number }
        Returns: number
      }
      hub_msg_send: {
        Args: {
          p_id: number
          p_key: string
          p_kind: string
          p_text: string
          p_user: number
        }
        Returns: Json
      }
      hub_resolve_user: {
        Args: { p_email: string; p_hub_user_id: string; p_name: string }
        Returns: Json
      }
      increment_lead_call_clicks: {
        Args: { lead_id: string }
        Returns: undefined
      }
      increment_short_link_clicks: {
        Args: { link_slug: string }
        Returns: undefined
      }
      increment_views: { Args: { announcement_id: number }; Returns: undefined }
      is_academy_admin: { Args: { user_uuid: string }; Returns: boolean }
      is_academy_admin_safe: { Args: { user_uuid: string }; Returns: boolean }
      is_iranian_phone: { Args: { phone_number: string }; Returns: boolean }
      is_sales_manager: { Args: { user_uuid: string }; Returns: boolean }
      is_session_valid: {
        Args: { session_token_param: string }
        Returns: boolean
      }
      log_payment_verification_issue: {
        Args: {
          p_enrollment_id: string
          p_error_message: string
          p_zarinpal_response?: Json
        }
        Returns: string
      }
      log_user_activity: {
        Args: {
          p_event_type: string
          p_metadata?: Json
          p_reference?: string
          p_user_id: number
        }
        Returns: string
      }
      normalize_phone: { Args: { p_phone: string }; Returns: string }
      remove_course_from_sales_agent: {
        Args: { p_agent_user_id: number; p_course_id: string }
        Returns: boolean
      }
      remove_duplicate_enrollments: {
        Args: {
          p_course_id?: string
          p_ids?: string[]
          p_session_token: string
        }
        Returns: number
      }
      save_public_exchange_rate: {
        Args: {
          p_currency: string
          p_fetched_at: string
          p_observed_at: string
          p_rate: number
          p_source: string
        }
        Returns: undefined
      }
      search_users: {
        Args: { search_term: string }
        Returns: {
          id: number
          is_approved: boolean
          name: string
          phone: string
          username: string
        }[]
      }
      set_session_context: {
        Args: { session_token: string }
        Returns: undefined
      }
      social_cleanup_stale_data: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      telegram_enrollment_report: {
        Args: { p_from: string; p_to: string }
        Returns: {
          completed: number
          completed_amount: number
          course_id: string
          failed: number
          free_completed: number
          other: number
          paid_completed: number
          pending: number
          title: string
          total: number
        }[]
      }
      text_to_bytea: { Args: { data: string }; Returns: string }
      tg_append_session_media: {
        Args: { p_chat_id: number; p_media: Json }
        Returns: undefined
      }
      update_user_presence: {
        Args: { p_is_online?: boolean; p_user_id: number }
        Returns: undefined
      }
      update_webinar_followup: {
        Args: {
          p_anchor: string
          p_audience: string
          p_bot_text: string
          p_channel: string
          p_delay_minutes: number
          p_email_body: string
          p_email_subject: string
          p_enabled: boolean
          p_id: string
          p_max_repeats: number
          p_name: string
          p_repeat_delay_minutes: number
          p_session_token: string
          p_sms_template_url: string
          p_sms_text: string
        }
        Returns: {
          anchor: string
          audience: string
          bot_text: string | null
          buttons: NonNullable<Json>
          channel: string
          created_at: string
          delay_minutes: number
          do_not_send_after_webinar_start: boolean
          email_body: string | null
          email_subject: string | null
          enabled: boolean
          final_lead_minutes: number
          id: string
          max_repeats: number
          media_items: NonNullable<Json>
          media_type: string | null
          media_url: string | null
          min_interval_minutes: number
          name: string
          priority: number
          quiet_hours_end: number | null
          quiet_hours_start: number | null
          repeat_delay_minutes: number
          schedule_mode: string
          sms_template_url: string | null
          sms_text: string | null
          updated_at: string
          webinar_id: string
        }
        SetofOptions: {
          from: "*"
          to: "webinar_followups"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_webinar_followup_v2: {
        Args: {
          p_anchor: string
          p_audience: string
          p_bot_text: string
          p_channel: string
          p_delay_minutes: number
          p_do_not_send_after_webinar_start: boolean
          p_email_body: string
          p_email_subject: string
          p_enabled: boolean
          p_final_lead_minutes: number
          p_id: string
          p_max_repeats: number
          p_min_interval_minutes: number
          p_name: string
          p_priority: number
          p_quiet_hours_end: number
          p_quiet_hours_start: number
          p_repeat_delay_minutes: number
          p_schedule_mode: string
          p_session_token: string
          p_sms_template_url: string
          p_sms_text: string
        }
        Returns: {
          anchor: string
          audience: string
          bot_text: string | null
          buttons: NonNullable<Json>
          channel: string
          created_at: string
          delay_minutes: number
          do_not_send_after_webinar_start: boolean
          email_body: string | null
          email_subject: string | null
          enabled: boolean
          final_lead_minutes: number
          id: string
          max_repeats: number
          media_items: NonNullable<Json>
          media_type: string | null
          media_url: string | null
          min_interval_minutes: number
          name: string
          priority: number
          quiet_hours_end: number | null
          quiet_hours_start: number | null
          repeat_delay_minutes: number
          schedule_mode: string
          sms_template_url: string | null
          sms_text: string | null
          updated_at: string
          webinar_id: string
        }
        SetofOptions: {
          from: "*"
          to: "webinar_followups"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_webinar_followup_v3: {
        Args: {
          p_anchor: string
          p_audience: string
          p_bot_text: string
          p_buttons: Json
          p_channel: string
          p_delay_minutes: number
          p_do_not_send_after_webinar_start: boolean
          p_email_body: string
          p_email_subject: string
          p_enabled: boolean
          p_final_lead_minutes: number
          p_id: string
          p_max_repeats: number
          p_media_type: string
          p_media_url: string
          p_min_interval_minutes: number
          p_name: string
          p_priority: number
          p_quiet_hours_end: number
          p_quiet_hours_start: number
          p_repeat_delay_minutes: number
          p_schedule_mode: string
          p_session_token: string
          p_sms_template_url: string
          p_sms_text: string
        }
        Returns: {
          anchor: string
          audience: string
          bot_text: string | null
          buttons: NonNullable<Json>
          channel: string
          created_at: string
          delay_minutes: number
          do_not_send_after_webinar_start: boolean
          email_body: string | null
          email_subject: string | null
          enabled: boolean
          final_lead_minutes: number
          id: string
          max_repeats: number
          media_items: NonNullable<Json>
          media_type: string | null
          media_url: string | null
          min_interval_minutes: number
          name: string
          priority: number
          quiet_hours_end: number | null
          quiet_hours_start: number | null
          repeat_delay_minutes: number
          schedule_mode: string
          sms_template_url: string | null
          sms_text: string | null
          updated_at: string
          webinar_id: string
        }
        SetofOptions: {
          from: "*"
          to: "webinar_followups"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_webinar_followup_v4: {
        Args: {
          p_anchor: string
          p_audience: string
          p_bot_text: string
          p_buttons: Json
          p_channel: string
          p_delay_minutes: number
          p_do_not_send_after_webinar_start: boolean
          p_email_body: string
          p_email_subject: string
          p_enabled: boolean
          p_final_lead_minutes: number
          p_id: string
          p_max_repeats: number
          p_media_items: Json
          p_media_type: string
          p_media_url: string
          p_min_interval_minutes: number
          p_name: string
          p_priority: number
          p_quiet_hours_end: number
          p_quiet_hours_start: number
          p_repeat_delay_minutes: number
          p_schedule_mode: string
          p_session_token: string
          p_sms_template_url: string
          p_sms_text: string
        }
        Returns: {
          anchor: string
          audience: string
          bot_text: string | null
          buttons: NonNullable<Json>
          channel: string
          created_at: string
          delay_minutes: number
          do_not_send_after_webinar_start: boolean
          email_body: string | null
          email_subject: string | null
          enabled: boolean
          final_lead_minutes: number
          id: string
          max_repeats: number
          media_items: NonNullable<Json>
          media_type: string | null
          media_url: string | null
          min_interval_minutes: number
          name: string
          priority: number
          quiet_hours_end: number | null
          quiet_hours_start: number | null
          repeat_delay_minutes: number
          schedule_mode: string
          sms_template_url: string | null
          sms_text: string | null
          updated_at: string
          webinar_id: string
        }
        SetofOptions: {
          from: "*"
          to: "webinar_followups"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      url_encode: { Args: { input: string }; Returns: string }
      urlencode:
        | { Args: { data: Json }; Returns: string }
        | {
            Args: { string: string }
            Returns: {
              error: true
            } & "Could not choose the best candidate function between: public.urlencode(string => bytea), public.urlencode(string => varchar). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
          }
        | {
            Args: { string: string }
            Returns: {
              error: true
            } & "Could not choose the best candidate function between: public.urlencode(string => bytea), public.urlencode(string => varchar). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
          }
      validate_user_session: {
        Args: { session_token_param: string }
        Returns: {
          is_valid: boolean
          user_id: number
        }[]
      }
    }
    Enums: {
      academy_user_role: "student" | "admin" | "sales_manager"
      course_status: "active" | "closed" | "full"
      course_type: "free" | "paid"
      enrollment_status: "enrolled" | "completed"
      gender_type: "male" | "female"
      iran_province_type:
        | "آذربایجان شرقی"
        | "آذربایجان غربی"
        | "اردبیل"
        | "اصفهان"
        | "البرز"
        | "ایلام"
        | "بوشهر"
        | "تهران"
        | "چهارمحال و بختیاری"
        | "خراسان جنوبی"
        | "خراسان رضوی"
        | "خراسان شمالی"
        | "خوزستان"
        | "زنجان"
        | "سمنان"
        | "سیستان و بلوچستان"
        | "فارس"
        | "قزوین"
        | "قم"
        | "کردستان"
        | "کرمان"
        | "کرمانشاه"
        | "کهگیلویه و بویراحمد"
        | "گلستان"
        | "گیلان"
        | "لرستان"
        | "مازندران"
        | "مرکزی"
        | "هرمزگان"
        | "همدان"
        | "یزد"
      manual_payment_status: "pending" | "approved" | "rejected"
      specialized_program_type:
        | "drop_shipping"
        | "drop_servicing"
        | "digital_goods"
        | "ai"
      support_activation_status:
        | "not_started"
        | "opened_bot"
        | "clicked_support_button"
        | "pending_manual_confirmation"
        | "activated"
        | "needs_followup"
        | "failed"
      support_tag:
        | "technical"
        | "billing"
        | "general"
        | "account"
        | "bug_report"
        | "feature_request"
        | "urgent"
        | "follow_up"
      transaction_status: "success" | "pending" | "failed"
      webhook_event_type:
        | "enrollment_created"
        | "enrollment_paid_successful"
        | "enrollment_manual_payment_submitted"
        | "enrollment_manual_payment_approved"
        | "enrollment_manual_payment_rejected"
        | "user_created"
        | "email_linked_existing_account"
    }
    CompositeTypes: {
      http_header: {
        field: string | null
        value: string | null
      }
      http_request: {
        method: unknown
        uri: string | null
        headers: Database["public"]["CompositeTypes"]["http_header"][] | null
        content_type: string | null
        content: string | null
      }
      http_response: {
        status: number | null
        content_type: string | null
        headers: Database["public"]["CompositeTypes"]["http_header"][] | null
        content: string | null
      }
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
      academy_user_role: ["student", "admin", "sales_manager"],
      course_status: ["active", "closed", "full"],
      course_type: ["free", "paid"],
      enrollment_status: ["enrolled", "completed"],
      gender_type: ["male", "female"],
      iran_province_type: [
        "آذربایجان شرقی",
        "آذربایجان غربی",
        "اردبیل",
        "اصفهان",
        "البرز",
        "ایلام",
        "بوشهر",
        "تهران",
        "چهارمحال و بختیاری",
        "خراسان جنوبی",
        "خراسان رضوی",
        "خراسان شمالی",
        "خوزستان",
        "زنجان",
        "سمنان",
        "سیستان و بلوچستان",
        "فارس",
        "قزوین",
        "قم",
        "کردستان",
        "کرمان",
        "کرمانشاه",
        "کهگیلویه و بویراحمد",
        "گلستان",
        "گیلان",
        "لرستان",
        "مازندران",
        "مرکزی",
        "هرمزگان",
        "همدان",
        "یزد",
      ],
      manual_payment_status: ["pending", "approved", "rejected"],
      specialized_program_type: [
        "drop_shipping",
        "drop_servicing",
        "digital_goods",
        "ai",
      ],
      support_activation_status: [
        "not_started",
        "opened_bot",
        "clicked_support_button",
        "pending_manual_confirmation",
        "activated",
        "needs_followup",
        "failed",
      ],
      support_tag: [
        "technical",
        "billing",
        "general",
        "account",
        "bug_report",
        "feature_request",
        "urgent",
        "follow_up",
      ],
      transaction_status: ["success", "pending", "failed"],
      webhook_event_type: [
        "enrollment_created",
        "enrollment_paid_successful",
        "enrollment_manual_payment_submitted",
        "enrollment_manual_payment_approved",
        "enrollment_manual_payment_rejected",
        "user_created",
        "email_linked_existing_account",
      ],
    },
  },
} as const
