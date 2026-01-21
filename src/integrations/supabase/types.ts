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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      check_ins: {
        Row: {
          check_in_date: string
          created_at: string
          energy_tags: string[] | null
          id: string
          mood: string
          reflection: string | null
          user_id: string
        }
        Insert: {
          check_in_date?: string
          created_at?: string
          energy_tags?: string[] | null
          id?: string
          mood: string
          reflection?: string | null
          user_id: string
        }
        Update: {
          check_in_date?: string
          created_at?: string
          energy_tags?: string[] | null
          id?: string
          mood?: string
          reflection?: string | null
          user_id?: string
        }
        Relationships: []
      }
      favorite_foods: {
        Row: {
          base_calories: number
          base_serving: number
          carbs: number
          created_at: string
          emoji: string
          fat: number
          id: string
          name: string
          protein: number
          serving_unit: string
          user_id: string
        }
        Insert: {
          base_calories: number
          base_serving?: number
          carbs?: number
          created_at?: string
          emoji?: string
          fat?: number
          id?: string
          name: string
          protein?: number
          serving_unit?: string
          user_id: string
        }
        Update: {
          base_calories?: number
          base_serving?: number
          carbs?: number
          created_at?: string
          emoji?: string
          fat?: number
          id?: string
          name?: string
          protein?: number
          serving_unit?: string
          user_id?: string
        }
        Relationships: []
      }
      food_logs: {
        Row: {
          created_at: string
          foods: Json
          id: string
          log_date: string
          meal_type: string
          total_calories: number
          user_id: string
        }
        Insert: {
          created_at?: string
          foods?: Json
          id?: string
          log_date?: string
          meal_type: string
          total_calories?: number
          user_id: string
        }
        Update: {
          created_at?: string
          foods?: Json
          id?: string
          log_date?: string
          meal_type?: string
          total_calories?: number
          user_id?: string
        }
        Relationships: []
      }
      habits: {
        Row: {
          category: string
          completed: boolean
          completed_at: string | null
          created_at: string
          icon: string
          id: string
          note: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category?: string
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          icon?: string
          id?: string
          note?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          icon?: string
          id?: string
          note?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      habit_events: {
        Row: {
          created_at: string
          event_date: string
          event_time: string
          event_type: Database["public"]["Enums"]["habit_event_type"]
          habit_id: string | null
          habit_title: string | null
          id: string
          mood: string | null
          time_of_day: string
          user_id: string
          weekday: string
        }
        Insert: {
          created_at?: string
          event_date: string
          event_time: string
          event_type: Database["public"]["Enums"]["habit_event_type"]
          habit_id?: string | null
          habit_title?: string | null
          id?: string
          mood?: string | null
          time_of_day: string
          user_id: string
          weekday: string
        }
        Update: {
          created_at?: string
          event_date?: string
          event_time?: string
          event_type?: Database["public"]["Enums"]["habit_event_type"]
          habit_id?: string | null
          habit_title?: string | null
          id?: string
          mood?: string | null
          time_of_day?: string
          user_id?: string
          weekday?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_events_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      habit_suggestions: {
        Row: {
          accepted: boolean
          generated_at: string
          id: string
          source_model: Database["public"]["Enums"]["suggestion_source_model"]
          suggestion: Json
          user_id: string
          weight: number
        }
        Insert: {
          accepted?: boolean
          generated_at?: string
          id?: string
          source_model?: Database["public"]["Enums"]["suggestion_source_model"]
          suggestion: Json
          user_id: string
          weight?: number
        }
        Update: {
          accepted?: boolean
          generated_at?: string
          id?: string
          source_model?: Database["public"]["Enums"]["suggestion_source_model"]
          suggestion?: Json
          user_id?: string
          weight?: number
        }
        Relationships: []
      }
      badges: {
        Row: {
          category: string | null
          created_at: string
          criteria: Json | null
          description: string | null
          icon: string | null
          id: string
          name: string
          slug: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          criteria?: Json | null
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          slug: string
        }
        Update: {
          category?: string | null
          created_at?: string
          criteria?: Json | null
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      goals: {
        Row: {
          adjusted_target_value: number | null
          adjustment_reason: string | null
          category: string | null
          created_at: string
          current_value: number
          description: string | null
          end_date: string | null
          id: string
          parent_goal_id: string | null
          start_date: string
          status: string
          target_value: number
          title: string
          unit: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          adjusted_target_value?: number | null
          adjustment_reason?: string | null
          category?: string | null
          created_at?: string
          current_value?: number
          description?: string | null
          end_date?: string | null
          id?: string
          parent_goal_id?: string | null
          start_date?: string
          status?: string
          target_value: number
          title: string
          unit?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          adjusted_target_value?: number | null
          adjustment_reason?: string | null
          category?: string | null
          created_at?: string
          current_value?: number
          description?: string | null
          end_date?: string | null
          id?: string
          parent_goal_id?: string | null
          start_date?: string
          status?: string
          target_value?: number
          title?: string
          unit?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_parent_goal_id_fkey"
            columns: ["parent_goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      imported_activities: {
        Row: {
          activity_date: string
          activity_type: string
          created_at: string
          id: string
          metadata: Json | null
          provider: string
          unit: string | null
          user_id: string
          value: number
          workout_id: string | null
        }
        Insert: {
          activity_date: string
          activity_type: string
          created_at?: string
          id?: string
          metadata?: Json | null
          provider: string
          unit?: string | null
          user_id: string
          value: number
          workout_id?: string | null
        }
        Update: {
          activity_date?: string
          activity_type?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          provider?: string
          unit?: string | null
          user_id?: string
          value?: number
          workout_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "imported_activities_workout_id_fkey"
            columns: ["workout_id"]
            isOneToOne: false
            referencedRelation: "workouts"
            referencedColumns: ["id"]
          },
        ]
      }
      integration_tokens: {
        Row: {
          access_token: string
          created_at: string
          expires_at: string | null
          id: string
          metadata: Json | null
          provider: string
          refresh_token: string | null
          scope: string | null
          token_type: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          access_token: string
          created_at?: string
          expires_at?: string | null
          id?: string
          metadata?: Json | null
          provider: string
          refresh_token?: string | null
          scope?: string | null
          token_type?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          metadata?: Json | null
          provider?: string
          refresh_token?: string | null
          scope?: string | null
          token_type?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      narratives: {
        Row: {
          content: string
          created_at: string
          id: string
          mood_summary: Json | null
          narrative_month: string | null
          narrative_type: string
          persona: string | null
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          mood_summary?: Json | null
          narrative_month?: string | null
          narrative_type?: string
          persona?: string | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          mood_summary?: Json | null
          narrative_month?: string | null
          narrative_type?: string
          persona?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_badges: {
        Row: {
          badge_id: string
          earned_at: string
          id: string
          metadata: Json | null
          user_id: string
        }
        Insert: {
          badge_id: string
          earned_at?: string
          id?: string
          metadata?: Json | null
          user_id: string
        }
        Update: {
          badge_id?: string
          earned_at?: string
          id?: string
          metadata?: Json | null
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
      profiles: {
        Row: {
          activity_level: string | null
          accent_color: string | null
          ai_tone: string | null
          commitment: string | null
          created_at: string
          current_weight_unit: string | null
          current_weight_value: number | null
          experience: string | null
          fitness_goal: string | null
          focus_mode_enabled: boolean
          focus_areas: string[] | null
          health_integration_enabled: boolean
          height_unit: string | null
          height_value: number | null
          id: string
          location: Json | null
          location_enabled: boolean
          nutrition_integration_enabled: boolean
          persona_override: string | null
          personal_habits: string[] | null
          professional_habits: string[] | null
          target_weight_unit: string | null
          target_weight_value: number | null
          theme_mode: string | null
          time_commitment: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          activity_level?: string | null
          accent_color?: string | null
          ai_tone?: string | null
          commitment?: string | null
          created_at?: string
          current_weight_unit?: string | null
          current_weight_value?: number | null
          experience?: string | null
          fitness_goal?: string | null
          focus_mode_enabled?: boolean
          focus_areas?: string[] | null
          health_integration_enabled?: boolean
          height_unit?: string | null
          height_value?: number | null
          id?: string
          location?: Json | null
          location_enabled?: boolean
          nutrition_integration_enabled?: boolean
          persona_override?: string | null
          personal_habits?: string[] | null
          professional_habits?: string[] | null
          target_weight_unit?: string | null
          target_weight_value?: number | null
          theme_mode?: string | null
          time_commitment?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          activity_level?: string | null
          accent_color?: string | null
          ai_tone?: string | null
          commitment?: string | null
          created_at?: string
          current_weight_unit?: string | null
          current_weight_value?: number | null
          experience?: string | null
          fitness_goal?: string | null
          focus_mode_enabled?: boolean
          focus_areas?: string[] | null
          health_integration_enabled?: boolean
          height_unit?: string | null
          height_value?: number | null
          id?: string
          location?: Json | null
          location_enabled?: boolean
          nutrition_integration_enabled?: boolean
          persona_override?: string | null
          personal_habits?: string[] | null
          professional_habits?: string[] | null
          target_weight_unit?: string | null
          target_weight_value?: number | null
          theme_mode?: string | null
          time_commitment?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reflections: {
        Row: {
          content: string
          created_at: string
          id: string
          mood: string | null
          reflection_date: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          mood?: string | null
          reflection_date?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          mood?: string | null
          reflection_date?: string
          user_id?: string
        }
        Relationships: []
      }
      reminders: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          icon: string
          id: string
          reminder_time: string
          title: string
          updated_at: string
          urgent: boolean
          user_id: string
        }
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          icon?: string
          id?: string
          reminder_time: string
          title: string
          updated_at?: string
          urgent?: boolean
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          icon?: string
          id?: string
          reminder_time?: string
          title?: string
          updated_at?: string
          urgent?: boolean
          user_id?: string
        }
        Relationships: []
      }
      weight_logs: {
        Row: {
          created_at: string
          id: string
          log_date: string
          notes: string | null
          user_id: string
          weight_unit: string
          weight_value: number
        }
        Insert: {
          created_at?: string
          id?: string
          log_date?: string
          notes?: string | null
          user_id: string
          weight_unit?: string
          weight_value: number
        }
        Update: {
          created_at?: string
          id?: string
          log_date?: string
          notes?: string | null
          user_id?: string
          weight_unit?: string
          weight_value?: number
        }
        Relationships: []
      }
      workouts: {
        Row: {
          calories: number | null
          created_at: string
          duration_minutes: number | null
          exercise_name: string
          id: string
          notes: string | null
          reps: number | null
          sets: number | null
          user_id: string
          weight_unit: string | null
          weight_value: number | null
          workout_date: string
          workout_type: string
        }
        Insert: {
          calories?: number | null
          created_at?: string
          duration_minutes?: number | null
          exercise_name: string
          id?: string
          notes?: string | null
          reps?: number | null
          sets?: number | null
          user_id: string
          weight_unit?: string | null
          weight_value?: number | null
          workout_date?: string
          workout_type: string
        }
        Update: {
          calories?: number | null
          created_at?: string
          duration_minutes?: number | null
          exercise_name?: string
          id?: string
          notes?: string | null
          reps?: number | null
          sets?: number | null
          user_id?: string
          weight_unit?: string | null
          weight_value?: number | null
          workout_date?: string
          workout_type?: string
        }
        Relationships: []
      }
      micro_challenge_participation: {
        Row: {
          id: string
          notification_id: string | null
          responded_at: string | null
          status: string
          user_id: string
        }
        Insert: {
          id?: string
          notification_id?: string | null
          responded_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          id?: string
          notification_id?: string | null
          responded_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "micro_challenge_participation_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "notifications"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          archived: boolean
          body: string | null
          created_at: string
          data: Json | null
          id: string
          read: boolean
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Insert: {
          archived?: boolean
          body?: string | null
          created_at?: string
          data?: Json | null
          id?: string
          read?: boolean
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          archived?: boolean
          body?: string | null
          created_at?: string
          data?: Json | null
          id?: string
          read?: boolean
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: []
      }
      virtual_pets: {
        Row: {
          attributes: Json | null
          health: number
          id: string
          last_updated: string
          mood: string | null
          pet_type: Database["public"]["Enums"]["pet_type"]
          user_id: string
        }
        Insert: {
          attributes?: Json | null
          health?: number
          id?: string
          last_updated?: string
          mood?: string | null
          pet_type?: Database["public"]["Enums"]["pet_type"]
          user_id: string
        }
        Update: {
          attributes?: Json | null
          health?: number
          id?: string
          last_updated?: string
          mood?: string | null
          pet_type?: Database["public"]["Enums"]["pet_type"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      habit_event_type: "completed" | "missed"
      notification_type: "reminder" | "micro_challenge" | "weather_alert" | "insight"
      pet_type: "plant" | "animal"
      suggestion_source_model: "rule-based" | "ml" | "llm" | "persona"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      habit_event_type: ["completed", "missed"],
      notification_type: ["reminder", "micro_challenge", "weather_alert", "insight"],
      pet_type: ["plant", "animal"],
      suggestion_source_model: ["rule-based", "ml", "llm", "persona"],
    },
  },
} as const
