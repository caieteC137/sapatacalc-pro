
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      calculations: {
        Row: {
          id: number
          created_at: string
          user_id: string
          name: string
          input_data: Json
          results_data: Json
        }
        Insert: {
          id?: number
          created_at?: string
          user_id: string
          name: string
          input_data: Json
          results_data: Json
        }
        Update: {
          id?: number
          created_at?: string
          user_id?: string
          name?: string
          input_data?: Json
          results_data?: Json
        }
        Relationships: [
          {
            foreignKeyName: "calculations_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export interface CalculationInput {
    name: string;
    axialLoad: number;
    momentX: number;
    momentY: number;
    soilPressure: number;
    concreteStrength: number;
    steelStrength: number;
}

export interface CalculationResult {
    footingBaseX: number;
    footingBaseY: number;
    footingHeight: number;
    steelAreaX: number;
    steelAreaY: number;
    maxSoilPressure: number;
    punchingCheck: 'OK' | 'FAIL';
}
