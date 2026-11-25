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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      friendships: {
        Row: {
          created_at: string
          friend_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          friend_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          friend_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "friendships_friend_id_fkey"
            columns: ["friend_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "friendships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      human_or_ai_votes: {
        Row: {
          correct: boolean
          created_at: string
          guess: string
          item_id: string
          round_id: string
          user_id: string
        }
        Insert: {
          correct: boolean
          created_at?: string
          guess: string
          item_id: string
          round_id: string
          user_id?: string
        }
        Update: {
          correct?: boolean
          created_at?: string
          guess?: string
          item_id?: string
          round_id?: string
          user_id?: string
        }
        Relationships: []
      }
      league_members: {
        Row: {
          league_id: number
          user_id: string
          week_start: string
          weekly_xp: number
        }
        Insert: {
          league_id: number
          user_id: string
          week_start: string
          weekly_xp?: number
        }
        Update: {
          league_id?: number
          user_id?: string
          week_start?: string
          weekly_xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "league_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "league_members_week_start_league_id_fkey"
            columns: ["week_start", "league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["week_start", "league_id"]
          },
        ]
      }
      leagues: {
        Row: {
          league_id: number
          tier: string
          week_start: string
        }
        Insert: {
          league_id?: never
          tier: string
          week_start: string
        }
        Update: {
          league_id?: never
          tier?: string
          week_start?: string
        }
        Relationships: []
      }
      live_sessions: {
        Row: {
          puzzle_id: string
          session_id: string
          state: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          puzzle_id: string
          session_id?: string
          state: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          puzzle_id?: string
          session_id?: string
          state?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          friend_code: string
          id: string
          nickname: string
          puzzle_rating: number
        }
        Insert: {
          created_at?: string
          friend_code?: string
          id?: string
          nickname: string
          puzzle_rating?: number
        }
        Update: {
          created_at?: string
          friend_code?: string
          id?: string
          nickname?: string
          puzzle_rating?: number
        }
        Relationships: []
      }
      promptathon_submissions: {
        Row: {
          body: string
          challenge_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          body: string
          challenge_id: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Update: {
          body?: string
          challenge_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "promptathon_submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      promptathon_votes: {
        Row: {
          created_at: string
          score: number
          submission_id: string
          voter_id: string
        }
        Insert: {
          created_at?: string
          score: number
          submission_id: string
          voter_id: string
        }
        Update: {
          created_at?: string
          score?: number
          submission_id?: string
          voter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "promptathon_votes_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "promptathon_submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promptathon_votes_voter_id_fkey"
            columns: ["voter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      puzzle_attempts: {
        Row: {
          correct: boolean
          created_at: string
          hint_used: boolean
          id: number
          ms: number
          puzzle_id: string
          rating_after: number
          rating_before: number
          user_id: string
        }
        Insert: {
          correct: boolean
          created_at?: string
          hint_used: boolean
          id?: never
          ms: number
          puzzle_id: string
          rating_after: number
          rating_before: number
          user_id?: string
        }
        Update: {
          correct?: boolean
          created_at?: string
          hint_used?: boolean
          id?: never
          ms?: number
          puzzle_id?: string
          rating_after?: number
          rating_before?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "puzzle_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_friend_by_code: { Args: { p_friend_code: string }; Returns: string }
      get_fastest_solves: {
        Args: { p_limit?: number; p_puzzle_id: string }
        Returns: {
          hint_used: boolean
          ms: number
          nickname: string
        }[]
      }
      get_friends_leaderboard: {
        Args: { p_limit?: number }
        Returns: {
          nickname: string
          puzzle_rating: number
        }[]
      }
      get_global_leaderboard: {
        Args: { p_limit?: number }
        Returns: {
          nickname: string
          puzzle_rating: number
        }[]
      }
      get_human_or_ai_stats: {
        Args: { p_item_id: string; p_round_id: string }
        Returns: {
          percent_correct: number
          vote_count: number
        }[]
      }
      get_league_standings: {
        Args: { p_league_id: number }
        Returns: {
          nickname: string
          weekly_xp: number
        }[]
      }
      get_live_sessions: {
        Args: { p_puzzle_id: string }
        Returns: {
          nickname: string
          progress: number
          session_id: string
        }[]
      }
      get_promptathon_results: {
        Args: { p_challenge_id: string; p_limit?: number; p_offset?: number }
        Returns: {
          average_score: number
          body: string
          nickname: string
          submission_id: string
          vote_count: number
        }[]
      }
      get_ranked_solves: {
        Args: { p_friends_only: boolean; p_limit?: number; p_puzzle_id: string }
        Returns: {
          ms: number
          nickname: string
        }[]
      }
      join_weekly_league: {
        Args: never
        Returns: {
          league_id: number
          tier: string
          week_start: string
        }[]
      }
      publish_live_session: {
        Args: { p_progress: number; p_puzzle_id: string }
        Returns: string
      }
      set_nickname: {
        Args: { p_nickname: string }
        Returns: {
          friend_code: string
          nickname: string
          puzzle_rating: number
        }[]
      }
      stop_live_session: { Args: never; Returns: undefined }
      submit_attempt: {
        Args: {
          p_correct: boolean
          p_hint_used: boolean
          p_ms: number
          p_puzzle_id: string
        }
        Returns: {
          rating_after: number
          rating_before: number
        }[]
      }
      submit_promptathon: {
        Args: { p_body: string; p_challenge_id: string }
        Returns: string
      }
      vote_human_or_ai: {
        Args: {
          p_correct: boolean
          p_guess: string
          p_item_id: string
          p_round_id: string
        }
        Returns: boolean
      }
      vote_promptathon: {
        Args: { p_score: number; p_submission_id: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
