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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          cover_url: string
          created_at: string
          description: string
          id: string
          service_blurb: string
          service_image_url: string
          service_points: string[]
          service_title: string
          slug: string
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          cover_url?: string
          created_at?: string
          description?: string
          id?: string
          service_blurb?: string
          service_image_url?: string
          service_points?: string[]
          service_title?: string
          slug: string
          sort_order?: number
          title: string
        }
        Update: {
          cover_url?: string
          created_at?: string
          description?: string
          id?: string
          service_blurb?: string
          service_image_url?: string
          service_points?: string[]
          service_title?: string
          slug?: string
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      enquiries: {
        Row: {
          created_at: string
          email: string
          event_date: string | null
          id: string
          message: string
          name: string
          phone: string
          project_type: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          event_date?: string | null
          id?: string
          message: string
          name: string
          phone?: string
          project_type: string
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          event_date?: string | null
          id?: string
          message?: string
          name?: string
          phone?: string
          project_type?: string
          status?: string
        }
        Relationships: []
      }
      media_items: {
        Row: {
          category_id: string
          created_at: string
          description: string
          height: number | null
          id: string
          kind: string
          poster_url: string | null
          project_id: string | null
          sort_order: number
          thumb_url: string | null
          title: string
          url: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          description?: string
          height?: number | null
          id?: string
          kind?: string
          poster_url?: string | null
          project_id?: string | null
          sort_order?: number
          thumb_url?: string | null
          title?: string
          url: string
          width?: number | null
        }
        Update: {
          category_id?: string
          created_at?: string
          description?: string
          height?: number | null
          id?: string
          kind?: string
          poster_url?: string | null
          project_id?: string | null
          sort_order?: number
          thumb_url?: string | null
          title?: string
          url?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "media_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "media_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_setup_codes: {
        Row: {
          code_hash: string
          used_at: string | null
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          code_hash?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: []
      }
      projects: {
        Row: {
          category_id: string
          cover_url: string
          created_at: string
          description: string
          featured: boolean
          id: string
          published: boolean
          slug: string
          sort_order: number
          title: string
          year: number
        }
        ComputedFields: never
        Insert: {
          category_id: string
          cover_url?: string
          created_at?: string
          description?: string
          featured?: boolean
          id?: string
          published?: boolean
          slug: string
          sort_order?: number
          title: string
          year?: number
        }
        Update: {
          category_id?: string
          cover_url?: string
          created_at?: string
          description?: string
          featured?: boolean
          id?: string
          published?: boolean
          slug?: string
          sort_order?: number
          title?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "projects_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          about_image_url: string
          about_text: string
          clients_count: string
          events_count: string
          facebook_url: string
          hero_image_url: string
          id: number
          instagram_url: string
          instagram_url_2: string
          showreel_url: string
          updated_at: string
          videos_count: string
          whatsapp: string
          youtube_url: string
        }
        ComputedFields: never
        Insert: {
          about_image_url?: string
          about_text?: string
          clients_count?: string
          events_count?: string
          facebook_url?: string
          hero_image_url?: string
          id?: number
          instagram_url?: string
          instagram_url_2?: string
          showreel_url?: string
          updated_at?: string
          videos_count?: string
          whatsapp?: string
          youtube_url?: string
        }
        Update: {
          about_image_url?: string
          about_text?: string
          clients_count?: string
          events_count?: string
          facebook_url?: string
          hero_image_url?: string
          id?: number
          instagram_url?: string
          instagram_url_2?: string
          showreel_url?: string
          updated_at?: string
          videos_count?: string
          whatsapp?: string
          youtube_url?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          created_at: string
          id: string
          is_sample: boolean
          name: string
          photo_url: string
          project_category: string
          quote: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_sample?: boolean
          name: string
          photo_url?: string
          project_category?: string
          quote: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_sample?: boolean
          name?: string
          photo_url?: string
          project_category?: string
          quote?: string
          sort_order?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      claim_studio_ownership: { Args: { _code: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_public_media: { Args: { _url: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
