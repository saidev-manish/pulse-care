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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      cycle_records: {
        Row: {
          created_at: string | null
          cycle_length: number | null
          id: string
          period_end_date: string | null
          period_start_date: string
          predicted_next_period: string | null
          predicted_ovulation_date: string | null
          profile_id: string
        }
        Insert: {
          created_at?: string | null
          cycle_length?: number | null
          id?: string
          period_end_date?: string | null
          period_start_date: string
          predicted_next_period?: string | null
          predicted_ovulation_date?: string | null
          profile_id: string
        }
        Update: {
          created_at?: string | null
          cycle_length?: number | null
          id?: string
          period_end_date?: string | null
          period_start_date?: string
          predicted_next_period?: string | null
          predicted_ovulation_date?: string | null
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cycle_records_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_log_symptoms: {
        Row: {
          daily_log_id: string
          id: string
          severity: number | null
          symptom_id: string
        }
        Insert: {
          daily_log_id: string
          id?: string
          severity?: number | null
          symptom_id: string
        }
        Update: {
          daily_log_id?: string
          id?: string
          severity?: number | null
          symptom_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_log_symptoms_daily_log_id_fkey"
            columns: ["daily_log_id"]
            isOneToOne: false
            referencedRelation: "daily_logs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_log_symptoms_symptom_id_fkey"
            columns: ["symptom_id"]
            isOneToOne: false
            referencedRelation: "symptoms"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_logs: {
        Row: {
          created_at: string | null
          exercise_minutes: number | null
          exercise_type: string | null
          food_quality: string | null
          id: string
          log_date: string | null
          mood: string | null
          notes: string | null
          profile_id: string
          sleep_hours: number | null
          stress_level: number | null
          water_intake_liters: number | null
          weight_kg: number | null
        }
        Insert: {
          created_at?: string | null
          exercise_minutes?: number | null
          exercise_type?: string | null
          food_quality?: string | null
          id?: string
          log_date?: string | null
          mood?: string | null
          notes?: string | null
          profile_id: string
          sleep_hours?: number | null
          stress_level?: number | null
          water_intake_liters?: number | null
          weight_kg?: number | null
        }
        Update: {
          created_at?: string | null
          exercise_minutes?: number | null
          exercise_type?: string | null
          food_quality?: string | null
          id?: string
          log_date?: string | null
          mood?: string | null
          notes?: string | null
          profile_id?: string
          sleep_hours?: number | null
          stress_level?: number | null
          water_intake_liters?: number | null
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_logs_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      education_content: {
        Row: {
          category: string | null
          content: string | null
          created_at: string | null
          id: string
          image_url: string | null
          published: boolean | null
          slug: string | null
          summary: string | null
          title: string
        }
        Insert: {
          category?: string | null
          content?: string | null
          created_at?: string | null
          id?: string
          image_url?: string | null
          published?: boolean | null
          slug?: string | null
          summary?: string | null
          title: string
        }
        Update: {
          category?: string | null
          content?: string | null
          created_at?: string | null
          id?: string
          image_url?: string | null
          published?: boolean | null
          slug?: string | null
          summary?: string | null
          title?: string
        }
        Relationships: []
      }
      insights: {
        Row: {
          confidence_level: string | null
          created_at: string | null
          description: string | null
          id: string
          insight_type: string | null
          profile_id: string
          title: string
        }
        Insert: {
          confidence_level?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          insight_type?: string | null
          profile_id: string
          title: string
        }
        Update: {
          confidence_level?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          insight_type?: string | null
          profile_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "insights_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string | null
          id: string
          profile_id: string
          read: boolean | null
          title: string
          type: string | null
        }
        Insert: {
          body?: string | null
          created_at?: string | null
          id?: string
          profile_id: string
          read?: boolean | null
          title: string
          type?: string | null
        }
        Update: {
          body?: string | null
          created_at?: string | null
          id?: string
          profile_id?: string
          read?: boolean | null
          title?: string
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          language_preference: string | null
          onboarding_complete: boolean | null
          phone: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          language_preference?: string | null
          onboarding_complete?: boolean | null
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          language_preference?: string | null
          onboarding_complete?: boolean | null
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      recommendations: {
        Row: {
          category: string
          created_at: string | null
          description: string | null
          id: string
          recommendation_type: string | null
          target_group: string | null
          title: string
        }
        Insert: {
          category: string
          created_at?: string | null
          description?: string | null
          id?: string
          recommendation_type?: string | null
          target_group?: string | null
          title: string
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string | null
          id?: string
          recommendation_type?: string | null
          target_group?: string | null
          title?: string
        }
        Relationships: []
      }
      risk_flags: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          profile_id: string
          risk_type: string
          severity: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          profile_id: string
          risk_type: string
          severity?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          profile_id?: string
          risk_type?: string
          severity?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "risk_flags_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_articles: {
        Row: {
          created_at: string | null
          education_content_id: string
          id: string
          profile_id: string
        }
        Insert: {
          created_at?: string | null
          education_content_id: string
          id?: string
          profile_id: string
        }
        Update: {
          created_at?: string | null
          education_content_id?: string
          id?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_articles_education_content_id_fkey"
            columns: ["education_content_id"]
            isOneToOne: false
            referencedRelation: "education_content"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_articles_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      symptoms: {
        Row: {
          category: string | null
          id: string
          name: string
        }
        Insert: {
          category?: string | null
          id?: string
          name: string
        }
        Update: {
          category?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      user_health_profiles: {
        Row: {
          age: number | null
          average_cycle_length: number | null
          average_period_length: number | null
          created_at: string | null
          goals: string | null
          health_focus: string | null
          height_cm: number | null
          id: string
          last_period_start: string | null
          pcos_duration_category: string | null
          profile_id: string
          updated_at: string | null
          weight_kg: number | null
        }
        Insert: {
          age?: number | null
          average_cycle_length?: number | null
          average_period_length?: number | null
          created_at?: string | null
          goals?: string | null
          health_focus?: string | null
          height_cm?: number | null
          id?: string
          last_period_start?: string | null
          pcos_duration_category?: string | null
          profile_id: string
          updated_at?: string | null
          weight_kg?: number | null
        }
        Update: {
          age?: number | null
          average_cycle_length?: number | null
          average_period_length?: number | null
          created_at?: string | null
          goals?: string | null
          health_focus?: string | null
          height_cm?: number | null
          id?: string
          last_period_start?: string | null
          pcos_duration_category?: string | null
          profile_id?: string
          updated_at?: string | null
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "user_health_profiles_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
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
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
