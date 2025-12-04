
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

// The exact JSON structure required by the backend
export interface CalculationPayload {
  P_ton: number;
  cobrimento_e: number;
  tipo_solo: 'Arenoso' | 'Argiloso';
  SPT: number;
  Fck: number;
  a: number; // Dimensão pilar a
  b: number; // Dimensão pilar b
  hb: number; // Altura bloco inferior
  N_solo: number; // Divisor do solo
}

// Extended interface for the frontend/DB which includes the project name
export interface CalculationInput extends CalculationPayload {
  projectName: string;
}

export interface CalculationResult {
  // Dimensions
  SS_bruto: number; // Calculated side before rounding
  SS: number; // Final Side (Square)
  h: number; // Total height
  d: number; // Effective height

  // Punching
  Ap: number; // Punching area
  sigma_max: number;
  sigma_min: number;
  punchingStatus: 'OK' | 'CRITICAL';

  // Moments
  Ma: number;
  Mb: number;

  // Compressions
  Ca: number;
  Cb: number;
  Clim: number;
  compressionStatus: 'OK' | 'CRITICAL';

  // Reinforcement
  AsA: number;
  AsB: number;
  Q1: number; // Quantity bars A
  Q2: number; // Quantity bars B
  spacingA: number;
  spacingB: number;

  // Volume
  vc: number; // m³
}
