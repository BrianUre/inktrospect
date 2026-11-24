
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
            "categories": {
                  Row: {
                    "id": number,"slug": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never,"slug": string
                  }
                  Update: {
                    "id"?: never,"slug"?: string
                  }
                  Relationships: [
                    
                  ]
                },"category_contents": {
                  Row: {
                    "category_id": number,"language": Database["public"]['Enums']["language"],"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id": number,"language": Database["public"]['Enums']["language"],"name": string
                  }
                  Update: {
                    "category_id"?: number,"language"?: Database["public"]['Enums']["language"],"name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fk_category_contents_categories"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id"]
    }
                  ]
                },"collection_prompts": {
                  Row: {
                    "added_at": string,"collection_id": number,"prompt_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "added_at"?: string,"collection_id": number,"prompt_id": number
                  }
                  Update: {
                    "added_at"?: string,"collection_id"?: number,"prompt_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "fk_collection_prompts_collections"
      columns: ["collection_id"]
isOneToOne: false
      referencedRelation: "collections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fk_collection_prompts_prompts"
      columns: ["prompt_id"]
isOneToOne: false
      referencedRelation: "prompts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fk_collection_prompts_prompts"
      columns: ["prompt_id"]
isOneToOne: false
      referencedRelation: "untranslated_prompts"
      referencedColumns: ["prompt_id"]
    }
                  ]
                },"collections": {
                  Row: {
                    "created_at": string,"id": number,"slug": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: never,"slug": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: never,"slug"?: string
                  }
                  Relationships: [
                    
                  ]
                },"daily_prompts": {
                  Row: {
                    "date": string,"prompt_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "date": string,"prompt_id": number
                  }
                  Update: {
                    "date"?: string,"prompt_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "fk_daily_prompts_prompts"
      columns: ["prompt_id"]
isOneToOne: false
      referencedRelation: "prompts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fk_daily_prompts_prompts"
      columns: ["prompt_id"]
isOneToOne: false
      referencedRelation: "untranslated_prompts"
      referencedColumns: ["prompt_id"]
    }
                  ]
                },"inspo_ideas": {
                  Row: {
                    "category_id": number | null,"completed_at": string | null,"created_at": string,"description": string | null,"id": number,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id"?: number | null,"completed_at"?: string | null,"created_at"?: string,"description"?: string | null,"id"?: never,"title": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "category_id"?: number | null,"completed_at"?: string | null,"created_at"?: string,"description"?: string | null,"id"?: never,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fk_inspo_ideas_categories"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id"]
    }
                  ]
                },"journal_entries": {
                  Row: {
                    "body": Json | null,"body_ciphertext": string | null,"body_iv": string | null,"created_at": string,"id": string,"preview": Json | null,"preview_ciphertext": string | null,"preview_iv": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: Json | null,"body_ciphertext"?: string | null,"body_iv"?: string | null,"created_at"?: string,"id": string,"preview"?: Json | null,"preview_ciphertext"?: string | null,"preview_iv"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "body"?: Json | null,"body_ciphertext"?: string | null,"body_iv"?: string | null,"created_at"?: string,"id"?: string,"preview"?: Json | null,"preview_ciphertext"?: string | null,"preview_iv"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"journal_keys": {
                  Row: {
                    "created_at": string,"credential_id": string | null,"id": string,"iv": string,"kdf_params": Json | null,"kind": Database["public"]['Enums']["journal_key_kind"],"label": string | null,"salt": string,"updated_at": string,"user_id": string,"wrapped_key": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"credential_id"?: string | null,"id"?: string,"iv": string,"kdf_params"?: Json | null,"kind": Database["public"]['Enums']["journal_key_kind"],"label"?: string | null,"salt": string,"updated_at"?: string,"user_id"?: string,"wrapped_key": string
                  }
                  Update: {
                    "created_at"?: string,"credential_id"?: string | null,"id"?: string,"iv"?: string,"kdf_params"?: Json | null,"kind"?: Database["public"]['Enums']["journal_key_kind"],"label"?: string | null,"salt"?: string,"updated_at"?: string,"user_id"?: string,"wrapped_key"?: string
                  }
                  Relationships: [
                    
                  ]
                },"profiles": {
                  Row: {
                    "avatar_url": string | null,"created_at": string,"display_name": string | null,"id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_url"?: string | null,"created_at"?: string,"display_name"?: string | null,"id": string,"updated_at"?: string
                  }
                  Update: {
                    "avatar_url"?: string | null,"created_at"?: string,"display_name"?: string | null,"id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"prompt_contents": {
                  Row: {
                    "content": string,"language": Database["public"]['Enums']["language"],"prompt_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "content": string,"language": Database["public"]['Enums']["language"],"prompt_id": number
                  }
                  Update: {
                    "content"?: string,"language"?: Database["public"]['Enums']["language"],"prompt_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "fk_prompt_contents_prompts"
      columns: ["prompt_id"]
isOneToOne: false
      referencedRelation: "prompts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fk_prompt_contents_prompts"
      columns: ["prompt_id"]
isOneToOne: false
      referencedRelation: "untranslated_prompts"
      referencedColumns: ["prompt_id"]
    }
                  ]
                },"prompt_reports": {
                  Row: {
                    "created_at": string,"prompt_id": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"prompt_id": number,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"prompt_id"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fk_prompt_reports_prompts"
      columns: ["prompt_id"]
isOneToOne: false
      referencedRelation: "prompts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fk_prompt_reports_prompts"
      columns: ["prompt_id"]
isOneToOne: false
      referencedRelation: "untranslated_prompts"
      referencedColumns: ["prompt_id"]
    }
                  ]
                },"prompt_tags": {
                  Row: {
                    "created_at": string,"prompt_id": number,"tag_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"prompt_id": number,"tag_id": number
                  }
                  Update: {
                    "created_at"?: string,"prompt_id"?: number,"tag_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "fk_prompt_tags_prompts"
      columns: ["prompt_id"]
isOneToOne: false
      referencedRelation: "prompts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fk_prompt_tags_prompts"
      columns: ["prompt_id"]
isOneToOne: false
      referencedRelation: "untranslated_prompts"
      referencedColumns: ["prompt_id"]
    },{
      foreignKeyName: "fk_prompt_tags_tags"
      columns: ["tag_id"]
isOneToOne: false
      referencedRelation: "tags"
      referencedColumns: ["id"]
    }
                  ]
                },"prompt_votes": {
                  Row: {
                    "created_at": string,"prompt_id": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"prompt_id": number,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"prompt_id"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fk_prompt_votes_prompts"
      columns: ["prompt_id"]
isOneToOne: false
      referencedRelation: "prompts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fk_prompt_votes_prompts"
      columns: ["prompt_id"]
isOneToOne: false
      referencedRelation: "untranslated_prompts"
      referencedColumns: ["prompt_id"]
    }
                  ]
                },"prompts": {
                  Row: {
                    "author_id": string | null,"category_id": number,"created_at": string,"hidden_at": string | null,"id": number,"is_active": boolean,"is_anonymous": boolean,"original_language": Database["public"]['Enums']["language"] | null,"vote_count": number
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string | null,"category_id": number,"created_at"?: string,"hidden_at"?: string | null,"id"?: never,"is_active"?: boolean,"is_anonymous"?: boolean,"original_language"?: Database["public"]['Enums']["language"] | null,"vote_count"?: number
                  }
                  Update: {
                    "author_id"?: string | null,"category_id"?: number,"created_at"?: string,"hidden_at"?: string | null,"id"?: never,"is_active"?: boolean,"is_anonymous"?: boolean,"original_language"?: Database["public"]['Enums']["language"] | null,"vote_count"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "fk_prompts_categories"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id"]
    }
                  ]
                },"tag_contents": {
                  Row: {
                    "language": Database["public"]['Enums']["language"],"name": string,"tag_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "language": Database["public"]['Enums']["language"],"name": string,"tag_id": number
                  }
                  Update: {
                    "language"?: Database["public"]['Enums']["language"],"name"?: string,"tag_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "fk_tag_contents_tags"
      columns: ["tag_id"]
isOneToOne: false
      referencedRelation: "tags"
      referencedColumns: ["id"]
    }
                  ]
                },"tags": {
                  Row: {
                    "id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never
                  }
                  Update: {
                    "id"?: never
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            "untranslated_prompts": {
                  Row: {
                    "missing_languages": (Database["public"]['Enums']["language"])[] | null,"original_language": Database["public"]['Enums']["language"] | null,"prompt_id": number
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "delete_community_prompt":
{ Args: { "target_prompt_id": number }; Returns: boolean
                           },
"get_categories":
{ Args: { "target_language": Database["public"]['Enums']["language"] }; Returns: {
              "id": number,"name": string,"slug": string
            }[]
                           },
"get_collection_prompts":
{ Args: { "collection_slug": string,"filter_category_id"?: number,"page_offset"?: number,"page_size"?: number,"sort_order"?: string,"target_language": Database["public"]['Enums']["language"] }; Returns: {
              "added_at": string,"author_name": string,"card": Json,"has_voted": boolean,"is_anonymous": boolean,"is_mine": boolean,"vote_count": number
            }[]
                           },
"get_daily_prompt":
{ Args: { "target_date"?: string,"target_language": Database["public"]['Enums']["language"] }; Returns: Json
                           },
"get_popular_tags":
{ Args: { "collection_slug"?: string,"result_limit"?: number,"target_language": Database["public"]['Enums']["language"] }; Returns: {
              "id": number,"name": string,"prompt_count": number
            }[]
                           },
"get_random_prompts":
{ Args: { "batch_size"?: number,"collection_slug"?: string,"exclude_ids"?: (number)[],"filter_category_id"?: number,"filter_tag_id"?: number,"target_language": Database["public"]['Enums']["language"] }; Returns: Json[]
                           },
"prompt_author_name":
{ Args: { "target_prompt_id": number }; Returns: string
                           },
"prompt_card":
{ Args: { "target_language": Database["public"]['Enums']["language"],"target_prompt_id": number }; Returns: Json
                           },
"reset_journal":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"submit_community_prompt":
{ Args: { "is_anonymous"?: boolean,"prompt_category_id": number,"prompt_content": string,"prompt_language": Database["public"]['Enums']["language"] }; Returns: number
                           }
          }
          Enums: {
            "journal_key_kind": "recovery"|"passphrase"|"passkey","language": "en"|"es"|"fr"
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
            "journal_key_kind": ["recovery", "passphrase", "passkey"],"language": ["en", "es", "fr"]
          }
        }
} as const
