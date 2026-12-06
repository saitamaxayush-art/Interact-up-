// Generated from the Supabase project schema (generate_typescript_types). Do not edit by hand.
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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activity_log: {
        Row: {
          activity_date: string
          created_at: string
          kind: Database["public"]["Enums"]["activity_kind"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_date: string
          created_at?: string
          kind: Database["public"]["Enums"]["activity_kind"]
          user_id: string
        }
        Update: {
          activity_date?: string
          created_at?: string
          kind?: Database["public"]["Enums"]["activity_kind"]
          user_id?: string
        }
        Relationships: []
      }
      announcements: {
        Row: {
          body: string
          created_at: string
          id: string
          published_at: string | null
          sample: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          published_at?: string | null
          sample?: boolean
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          published_at?: string | null
          sample?: boolean
          title?: string
        }
        Relationships: []
      }
      badges: {
        Row: {
          color: string
          created_at: string
          description: string
          event_id: string | null
          kind: Database["public"]["Enums"]["badge_kind"]
          name: string
          slug: string
          sort_order: number
          streak_days: number | null
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          description?: string
          event_id?: string | null
          kind: Database["public"]["Enums"]["badge_kind"]
          name: string
          slug: string
          sort_order?: number
          streak_days?: number | null
        }
        Update: {
          color?: string
          created_at?: string
          description?: string
          event_id?: string | null
          kind?: Database["public"]["Enums"]["badge_kind"]
          name?: string
          slug?: string
          sort_order?: number
          streak_days?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "badges_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      certificates: {
        Row: {
          code: string
          holder_name: string
          id: string
          issued_at: string
          streak_days: number
          title: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          holder_name: string
          id?: string
          issued_at?: string
          streak_days: number
          title: string
          user_id?: string | null
        }
        Update: {
          code?: string
          holder_name?: string
          id?: string
          issued_at?: string
          streak_days?: number
          title?: string
          user_id?: string | null
        }
        Relationships: []
      }
      circles: {
        Row: {
          created_at: string
          format: string
          id: string
          name: string
          slug: string
          sort_order: number
          summary: string
          tags: Database["public"]["Enums"]["circle_tag"][]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          format?: string
          id?: string
          name: string
          slug: string
          sort_order?: number
          summary: string
          tags?: Database["public"]["Enums"]["circle_tag"][]
        }
        Update: {
          created_at?: string
          format?: string
          id?: string
          name?: string
          slug?: string
          sort_order?: number
          summary?: string
          tags?: Database["public"]["Enums"]["circle_tag"][]
        }
        Relationships: []
      }
      event_registrations: {
        Row: {
          college: string
          created_at: string
          email: string
          event_id: string
          id: string
          name: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          college?: string
          created_at?: string
          email: string
          event_id: string
          id?: string
          name: string
          user_id?: string | null
        }
        Update: {
          college?: string
          created_at?: string
          email?: string
          event_id?: string
          id?: string
          name?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          capacity: number | null
          city: string
          created_at: string
          details: string[]
          format: Database["public"]["Enums"]["event_format"]
          id: string
          kind: Database["public"]["Enums"]["event_kind"]
          sample: boolean
          slug: string
          starts_at: string
          status: Database["public"]["Enums"]["event_status"]
          summary: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          city: string
          created_at?: string
          details?: string[]
          format?: Database["public"]["Enums"]["event_format"]
          id?: string
          kind: Database["public"]["Enums"]["event_kind"]
          sample?: boolean
          slug: string
          starts_at: string
          status?: Database["public"]["Enums"]["event_status"]
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          capacity?: number | null
          city?: string
          created_at?: string
          details?: string[]
          format?: Database["public"]["Enums"]["event_format"]
          id?: string
          kind?: Database["public"]["Enums"]["event_kind"]
          sample?: boolean
          slug?: string
          starts_at?: string
          status?: Database["public"]["Enums"]["event_status"]
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      impact_stats: {
        Row: {
          id: string
          label: string
          sort_order: number
          source_note: string
          suffix: string
          value: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          label: string
          sort_order?: number
          source_note: string
          suffix?: string
          value: number
        }
        Update: {
          id?: string
          label?: string
          sort_order?: number
          source_note?: string
          suffix?: string
          value?: number
        }
        Relationships: []
      }
      inquiries: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          org: string
          status: Database["public"]["Enums"]["review_status"]
          type: Database["public"]["Enums"]["inquiry_type"]
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          org?: string
          status?: Database["public"]["Enums"]["review_status"]
          type: Database["public"]["Enums"]["inquiry_type"]
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          org?: string
          status?: Database["public"]["Enums"]["review_status"]
          type?: Database["public"]["Enums"]["inquiry_type"]
          user_id?: string | null
        }
        Relationships: []
      }
      media: {
        Row: {
          alt_text: string
          created_at: string
          event_id: string
          id: string
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          alt_text?: string
          created_at?: string
          event_id: string
          id?: string
          storage_path: string
        }
        Update: {
          alt_text?: string
          created_at?: string
          event_id?: string
          id?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      pitches: {
        Row: {
          created_at: string
          email: string
          id: string
          looking_for: Database["public"]["Enums"]["pitch_need"]
          name: string
          stage: Database["public"]["Enums"]["pitch_stage"]
          status: Database["public"]["Enums"]["review_status"]
          summary: string
          title: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          looking_for: Database["public"]["Enums"]["pitch_need"]
          name: string
          stage: Database["public"]["Enums"]["pitch_stage"]
          status?: Database["public"]["Enums"]["review_status"]
          summary: string
          title: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          looking_for?: Database["public"]["Enums"]["pitch_need"]
          name?: string
          stage?: Database["public"]["Enums"]["pitch_stage"]
          status?: Database["public"]["Enums"]["review_status"]
          summary?: string
          title?: string
          user_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          city: string | null
          college: string | null
          created_at: string
          full_name: string | null
          id: string
          show_on_leaderboard: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          city?: string | null
          college?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          show_on_leaderboard?: boolean
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          city?: string | null
          college?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          show_on_leaderboard?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      quiz_results: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          id: string
          matched_circle_ids: string[]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          created_at?: string
          id?: string
          matched_circle_ids?: string[]
          user_id?: string
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          id?: string
          matched_circle_ids?: string[]
          user_id?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          count: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          key: string
          window_start: string
        }
        Update: {
          count?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      speak_attempts: {
        Row: {
          created_at: string
          duration_s: number
          id: string
          metrics: NonNullable<Json>
          prompt_id: string | null
          prompt_text: string
          score: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_s: number
          id?: string
          metrics: NonNullable<Json>
          prompt_id?: string | null
          prompt_text: string
          score: number
          user_id?: string
        }
        Update: {
          created_at?: string
          duration_s?: number
          id?: string
          metrics?: NonNullable<Json>
          prompt_id?: string | null
          prompt_text?: string
          score?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "speak_attempts_prompt_id_fkey"
            columns: ["prompt_id"]
            isOneToOne: false
            referencedRelation: "speak_prompts"
            referencedColumns: ["id"]
          },
        ]
      }
      speak_prompts: {
        Row: {
          active: boolean
          difficulty: Database["public"]["Enums"]["prompt_difficulty"]
          id: string
          sort_order: number
          text: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          difficulty: Database["public"]["Enums"]["prompt_difficulty"]
          id?: string
          sort_order?: number
          text: string
        }
        Update: {
          active?: boolean
          difficulty?: Database["public"]["Enums"]["prompt_difficulty"]
          id?: string
          sort_order?: number
          text?: string
        }
        Relationships: []
      }
      user_badges: {
        Row: {
          awarded_at: string
          badge_slug: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          awarded_at?: string
          badge_slug: string
          user_id: string
        }
        Update: {
          awarded_at?: string
          badge_slug?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_badge_slug_fkey"
            columns: ["badge_slug"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["slug"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      award_badge_by_email: {
        Args: { p_badge: string; p_email: string }
        Returns: boolean
      }
      award_event_badge: { Args: { p_badge: string }; Returns: number }
      check_rate_limit: {
        Args: { p_key: string; p_max: number; p_window_seconds: number }
        Returns: boolean
      }
      leaderboard: {
        Args: { p_limit?: number }
        Returns: {
          badges: number
          college: string
          display_name: string
          is_me: boolean
          rank: number
          streak: number
        }[]
      }
      my_streak: { Args: Record<PropertyKey, never>; Returns: number }
      record_activity: {
        Args: { p_kind: Database["public"]["Enums"]["activity_kind"] }
        Returns: {
          certificate_code: string
          new_badges: string[]
          streak_days: number
        }[]
      }
      register_for_event: {
        Args: {
          p_college: string
          p_email: string
          p_name: string
          p_slug: string
        }
        Returns: string
      }
      submit_inquiry: {
        Args: {
          p_email: string
          p_message: string
          p_name: string
          p_org: string
          p_type: Database["public"]["Enums"]["inquiry_type"]
        }
        Returns: string
      }
      submit_pitch: {
        Args: {
          p_email: string
          p_looking_for: Database["public"]["Enums"]["pitch_need"]
          p_name: string
          p_stage: Database["public"]["Enums"]["pitch_stage"]
          p_summary: string
          p_title: string
        }
        Returns: string
      }
      verify_certificate: {
        Args: { p_code: string }
        Returns: {
          holder_name: string
          issued_at: string
          streak_days: number
          title: string
        }[]
      }
    }
    Enums: {
      activity_kind: "speak" | "event" | "quiz"
      app_role: "member" | "admin"
      badge_kind: "streak" | "event" | "special"
      circle_tag:
        | "speaking"
        | "wellness"
        | "skills"
        | "startup"
        | "creative"
        | "career"
      event_format: "Online" | "In person"
      event_kind: "competition" | "workshop" | "challenge" | "meetup"
      event_status: "draft" | "published" | "cancelled"
      inquiry_type: "college" | "partner" | "coaching"
      pitch_need: "feedback" | "cofounder" | "testers"
      pitch_stage: "idea" | "prototype" | "mvp" | "revenue"
      prompt_difficulty: "warm-up" | "steady" | "stretch"
      review_status: "new" | "in_progress" | "closed"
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
      activity_kind: ["speak", "event", "quiz"],
      app_role: ["member", "admin"],
      badge_kind: ["streak", "event", "special"],
      circle_tag: [
        "speaking",
        "wellness",
        "skills",
        "startup",
        "creative",
        "career",
      ],
      event_format: ["Online", "In person"],
      event_kind: ["competition", "workshop", "challenge", "meetup"],
      event_status: ["draft", "published", "cancelled"],
      inquiry_type: ["college", "partner", "coaching"],
      pitch_need: ["feedback", "cofounder", "testers"],
      pitch_stage: ["idea", "prototype", "mvp", "revenue"],
      prompt_difficulty: ["warm-up", "steady", "stretch"],
      review_status: ["new", "in_progress", "closed"],
    },
  },
} as const
