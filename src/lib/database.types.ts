
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "child_secrets": {
                  Row: {
                    "child_id": string,"picture_password_hash": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "child_id": string,"picture_password_hash": string,"updated_at"?: string
                  }
                  Update: {
                    "child_id"?: string,"picture_password_hash"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "child_secrets_child_id_fkey"
      columns: ["child_id"]
isOneToOne: true
      referencedRelation: "children"
      referencedColumns: ["id"]
    }
                  ]
                },"children": {
                  Row: {
                    "archived_at": string | null,"avatar": string,"birth_year": number | null,"created_at": string,"daily_limit_minutes": number | null,"id": string,"nickname": string,"tenant_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "archived_at"?: string | null,"avatar"?: string,"birth_year"?: number | null,"created_at"?: string,"daily_limit_minutes"?: number | null,"id"?: string,"nickname": string,"tenant_id": string,"updated_at"?: string
                  }
                  Update: {
                    "archived_at"?: string | null,"avatar"?: string,"birth_year"?: number | null,"created_at"?: string,"daily_limit_minutes"?: number | null,"id"?: string,"nickname"?: string,"tenant_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "children_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"lesson_progress": {
                  Row: {
                    "attempts": number,"child_id": string,"completed_at": string | null,"lesson_id": string,"stars": number,"tenant_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "attempts"?: number,"child_id": string,"completed_at"?: string | null,"lesson_id": string,"stars"?: number,"tenant_id": string,"updated_at"?: string
                  }
                  Update: {
                    "attempts"?: number,"child_id"?: string,"completed_at"?: string | null,"lesson_id"?: string,"stars"?: number,"tenant_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lesson_progress_child_id_fkey"
      columns: ["child_id"]
isOneToOne: false
      referencedRelation: "children"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lesson_progress_lesson_id_fkey"
      columns: ["lesson_id"]
isOneToOne: false
      referencedRelation: "lessons"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lesson_progress_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"lessons": {
                  Row: {
                    "id": string,"is_boss": boolean,"sort_order": number,"title": string,"world_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id": string,"is_boss"?: boolean,"sort_order": number,"title": string,"world_id": string
                  }
                  Update: {
                    "id"?: string,"is_boss"?: boolean,"sort_order"?: number,"title"?: string,"world_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lessons_world_id_fkey"
      columns: ["world_id"]
isOneToOne: false
      referencedRelation: "worlds"
      referencedColumns: ["id"]
    }
                  ]
                },"parental_consents": {
                  Row: {
                    "consented_at": string,"id": string,"policy_version": string,"tenant_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "consented_at"?: string,"id"?: string,"policy_version": string,"tenant_id": string,"user_id": string
                  }
                  Update: {
                    "consented_at"?: string,"id"?: string,"policy_version"?: string,"tenant_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "parental_consents_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"play_sessions": {
                  Row: {
                    "child_id": string,"ended_at": string | null,"id": string,"started_at": string,"tenant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "child_id": string,"ended_at"?: string | null,"id"?: string,"started_at"?: string,"tenant_id": string
                  }
                  Update: {
                    "child_id"?: string,"ended_at"?: string | null,"id"?: string,"started_at"?: string,"tenant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "play_sessions_child_id_fkey"
      columns: ["child_id"]
isOneToOne: false
      referencedRelation: "children"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "play_sessions_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"rewards": {
                  Row: {
                    "child_id": string,"reward_id": string,"tenant_id": string,"unlocked_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "child_id": string,"reward_id": string,"tenant_id": string,"unlocked_at"?: string
                  }
                  Update: {
                    "child_id"?: string,"reward_id"?: string,"tenant_id"?: string,"unlocked_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "rewards_child_id_fkey"
      columns: ["child_id"]
isOneToOne: false
      referencedRelation: "children"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rewards_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"tenant_members": {
                  Row: {
                    "created_at": string,"role": Database["public"]['Enums']["member_role"],"tenant_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"role"?: Database["public"]['Enums']["member_role"],"tenant_id": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"role"?: Database["public"]['Enums']["member_role"],"tenant_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tenant_members_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"tenants": {
                  Row: {
                    "created_at": string,"id": string,"kind": Database["public"]['Enums']["tenant_kind"],"name": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["tenant_kind"],"name": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["tenant_kind"],"name"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"word_mastery": {
                  Row: {
                    "box": number,"child_id": string,"correct_count": number,"next_review_at": string,"tenant_id": string,"updated_at": string,"word_id": string,"wrong_count": number
                  }
                  ComputedFields: never
                  Insert: {
                    "box"?: number,"child_id": string,"correct_count"?: number,"next_review_at"?: string,"tenant_id": string,"updated_at"?: string,"word_id": string,"wrong_count"?: number
                  }
                  Update: {
                    "box"?: number,"child_id"?: string,"correct_count"?: number,"next_review_at"?: string,"tenant_id"?: string,"updated_at"?: string,"word_id"?: string,"wrong_count"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "word_mastery_child_id_fkey"
      columns: ["child_id"]
isOneToOne: false
      referencedRelation: "children"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "word_mastery_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "word_mastery_word_id_fkey"
      columns: ["word_id"]
isOneToOne: false
      referencedRelation: "words"
      referencedColumns: ["id"]
    }
                  ]
                },"words": {
                  Row: {
                    "id": string,"text": string,"world_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id": string,"text": string,"world_id": string
                  }
                  Update: {
                    "id"?: string,"text"?: string,"world_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "words_world_id_fkey"
      columns: ["world_id"]
isOneToOne: false
      referencedRelation: "worlds"
      referencedColumns: ["id"]
    }
                  ]
                },"worlds": {
                  Row: {
                    "id": string,"min_age": number,"sort_order": number,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id": string,"min_age"?: number,"sort_order": number,"title": string
                  }
                  Update: {
                    "id"?: string,"min_age"?: number,"sort_order"?: number,"title"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "child_has_picture_password":
{ Args: { "p_child_id": string }; Returns: boolean
                           },
"create_family":
{ Args: { "p_name": string,"p_policy_version": string }; Returns: string
                           },
"delete_family":
{ Args: { "p_tenant_id": string }; Returns: undefined
                           },
"delete_my_account":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"is_tenant_member":
{ Args: { "p_tenant_id": string }; Returns: boolean
                           },
"is_tenant_owner":
{ Args: { "p_tenant_id": string }; Returns: boolean
                           },
"list_children":
{ Args: { "p_tenant_id": string }; Returns: {
              "avatar": string,"birth_year": number,"created_at": string,"daily_limit_minutes": number,"has_picture_password": boolean,"id": string,"nickname": string,"tenant_id": string
            }[]
                           },
"normalize_picture_password":
{ Args: { "p_sequence": (string)[] }; Returns: string
                           },
"set_child_picture_password":
{ Args: { "p_child_id": string,"p_sequence": (string)[] }; Returns: undefined
                           },
"verify_child_picture_password":
{ Args: { "p_child_id": string,"p_sequence": (string)[] }; Returns: boolean
                           }
          }
          Enums: {
            "member_role": "owner"|"guardian"|"teacher","tenant_kind": "family"|"school"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "member_role": ["owner", "guardian", "teacher"],"tenant_kind": ["family", "school"]
          }
        }
} as const
