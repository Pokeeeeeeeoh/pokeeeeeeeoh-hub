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
      admin_settings: {
        Row: {
          booking_link_key: string | null
          google_calendar_id: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_link_key?: string | null
          google_calendar_id?: string | null
          id?: string
          updated_at?: string
        }
        Update: {
          booking_link_key?: string | null
          google_calendar_id?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      admin_users: {
        Row: {
          created_at: string
          email: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      appointments: {
        Row: {
          booking_request_id: string
          client_id: string
          created_at: string
          end_time: string
          google_event_id: string | null
          google_sync_attempts: number
          google_sync_error: string | null
          google_sync_last_attempt_at: string | null
          google_sync_last_success_at: string | null
          google_sync_status: string
          id: string
          reminder_sent: boolean
          slot_id: string | null
          start_time: string
        }
        ComputedFields: never
        Insert: {
          booking_request_id: string
          client_id: string
          created_at?: string
          end_time: string
          google_event_id?: string | null
          google_sync_attempts?: number
          google_sync_error?: string | null
          google_sync_last_attempt_at?: string | null
          google_sync_last_success_at?: string | null
          google_sync_status?: string
          id?: string
          reminder_sent?: boolean
          slot_id?: string | null
          start_time: string
        }
        Update: {
          booking_request_id?: string
          client_id?: string
          created_at?: string
          end_time?: string
          google_event_id?: string | null
          google_sync_attempts?: number
          google_sync_error?: string | null
          google_sync_last_attempt_at?: string | null
          google_sync_last_success_at?: string | null
          google_sync_status?: string
          id?: string
          reminder_sent?: boolean
          slot_id?: string | null
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_booking_request_id_fkey"
            columns: ["booking_request_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "availability_slots"
            referencedColumns: ["id"]
          },
        ]
      }
      availability_rules: {
        Row: {
          created_at: string
          day_of_week: number | null
          end_date: string | null
          end_time: string
          id: string
          is_active: boolean
          repeat_type: string
          start_date: string
          start_time: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_of_week?: number | null
          end_date?: string | null
          end_time: string
          id?: string
          is_active?: boolean
          repeat_type?: string
          start_date: string
          start_time: string
        }
        Update: {
          created_at?: string
          day_of_week?: number | null
          end_date?: string | null
          end_time?: string
          id?: string
          is_active?: boolean
          repeat_type?: string
          start_date?: string
          start_time?: string
        }
        Relationships: []
      }
      availability_slots: {
        Row: {
          created_at: string
          end_time: string
          id: string
          is_blocked: boolean
          is_booked: boolean
          notes: string | null
          start_time: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_time: string
          id?: string
          is_blocked?: boolean
          is_booked?: boolean
          notes?: string | null
          start_time: string
        }
        Update: {
          created_at?: string
          end_time?: string
          id?: string
          is_blocked?: boolean
          is_booked?: boolean
          notes?: string | null
          start_time?: string
        }
        Relationships: []
      }
      booking_attempts: {
        Row: {
          created_at: string
          id: string
          ip_hash: string
          link_key: string | null
          success: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip_hash: string
          link_key?: string | null
          success?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          ip_hash?: string
          link_key?: string | null
          success?: boolean
        }
        Relationships: []
      }
      booking_requests: {
        Row: {
          admin_notes: string | null
          approval_token: string | null
          approval_token_expires_at: string | null
          archived_at: string | null
          attention_note: string | null
          client_id: string
          created_at: string
          decline_reason: string | null
          form_responses: NonNullable<Json>
          id: string
          images: string[] | null
          status: Database["public"]["Enums"]["request_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          approval_token?: string | null
          approval_token_expires_at?: string | null
          archived_at?: string | null
          attention_note?: string | null
          client_id: string
          created_at?: string
          decline_reason?: string | null
          form_responses?: NonNullable<Json>
          id?: string
          images?: string[] | null
          status?: Database["public"]["Enums"]["request_status"]
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          approval_token?: string | null
          approval_token_expires_at?: string | null
          archived_at?: string | null
          attention_note?: string | null
          client_id?: string
          created_at?: string
          decline_reason?: string | null
          form_responses?: NonNullable<Json>
          id?: string
          images?: string[] | null
          status?: Database["public"]["Enums"]["request_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_requests_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string
          notes: string | null
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      email_log: {
        Row: {
          booking_request_id: string | null
          created_at: string
          error_message: string | null
          id: string
          metadata: Json | null
          recipient: string
          status: string
          subject: string | null
          template_key: string | null
        }
        ComputedFields: never
        Insert: {
          booking_request_id?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          metadata?: Json | null
          recipient: string
          status?: string
          subject?: string | null
          template_key?: string | null
        }
        Update: {
          booking_request_id?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          metadata?: Json | null
          recipient?: string
          status?: string
          subject?: string | null
          template_key?: string | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          body_html: string
          id: string
          key: string
          name: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body_html: string
          id?: string
          key: string
          name: string
          subject: string
          updated_at?: string
        }
        Update: {
          body_html?: string
          id?: string
          key?: string
          name?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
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
      form_config: {
        Row: {
          aftercare_content: string | null
          contact_fields: NonNullable<Json>
          fields: NonNullable<Json>
          id: string
          info_content: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aftercare_content?: string | null
          contact_fields?: NonNullable<Json>
          fields?: NonNullable<Json>
          id?: string
          info_content?: string | null
          updated_at?: string
        }
        Update: {
          aftercare_content?: string | null
          contact_fields?: NonNullable<Json>
          fields?: NonNullable<Json>
          id?: string
          info_content?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      gift_cards: {
        Row: {
          access_token: string
          created_at: string
          emailed_at: string | null
          expires_at: string | null
          id: string
          issue_date: string
          notes: string | null
          number: number
          pdf_path: string | null
          recipient_email: string | null
          recipient_name: string | null
          status: string
          updated_at: string
          used_on: string | null
          value: number
        }
        ComputedFields: never
        Insert: {
          access_token?: string
          created_at?: string
          emailed_at?: string | null
          expires_at?: string | null
          id?: string
          issue_date?: string
          notes?: string | null
          number: number
          pdf_path?: string | null
          recipient_email?: string | null
          recipient_name?: string | null
          status?: string
          updated_at?: string
          used_on?: string | null
          value: number
        }
        Update: {
          access_token?: string
          created_at?: string
          emailed_at?: string | null
          expires_at?: string | null
          id?: string
          issue_date?: string
          notes?: string | null
          number?: number
          pdf_path?: string | null
          recipient_email?: string | null
          recipient_name?: string | null
          status?: string
          updated_at?: string
          used_on?: string | null
          value?: number
        }
        Relationships: []
      }
      google_calendar_deletion_queue: {
        Row: {
          attempts: number
          created_at: string
          google_event_id: string
          id: string
          last_attempt_at: string | null
          last_error: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          google_event_id: string
          id?: string
          last_attempt_at?: string | null
          last_error?: string | null
        }
        Update: {
          attempts?: number
          created_at?: string
          google_event_id?: string
          id?: string
          last_attempt_at?: string | null
          last_error?: string | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          address: string
          email: string
          gdpr_full: string
          gdpr_short: string
          id: string
          site_name: string
          tagline: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          email?: string
          gdpr_full?: string
          gdpr_short?: string
          id?: string
          site_name?: string
          tagline?: string
          updated_at?: string
        }
        Update: {
          address?: string
          email?: string
          gdpr_full?: string
          gdpr_short?: string
          id?: string
          site_name?: string
          tagline?: string
          updated_at?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      ui_text: {
        Row: {
          category: string
          id: string
          key: string
          label: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          id?: string
          key: string
          label: string
          updated_at?: string
          value?: string
        }
        Update: {
          category?: string
          id?: string
          key?: string
          label?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      archive_past_bookings: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      dispatch_appointment_reminders: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      get_booking_by_token: { Args: { _token: string }; Returns: Json }
      get_gift_card_by_token: {
        Args: { p_token: string }
        Returns: {
          card_expires_at: string
          card_issue_date: string
          card_number: number
          card_recipient_name: string
          card_status: string
          card_value: number
        }[]
      }
      get_next_gift_card_number: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_valid_booking_link_key: { Args: { _key: string }; Returns: boolean }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      retry_pending_google_calendar_sync: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      upsert_client_for_booking: {
        Args: { _email: string; _name: string; _phone: string }
        Returns: string
      }
    }
    Enums: {
      request_status:
        | "new"
        | "approved"
        | "declined"
        | "booked"
        | "completed"
        | "cancelled"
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
      request_status: [
        "new",
        "approved",
        "declined",
        "booked",
        "completed",
        "cancelled",
      ],
    },
  },
} as const
