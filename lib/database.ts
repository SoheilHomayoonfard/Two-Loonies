import type { IncomeType, Person } from "@/lib/types";

export type Database = {
  public: {
    Tables: {
      expenses: {
        Row: {
          id: string;
          item_name: string;
          amount: number;
          store: string;
          category: string;
          date: string;
          created_by: Person | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          item_name: string;
          amount: number;
          store: string;
          category: string;
          date: string;
          created_by?: Person | null;
          created_at?: string;
        };
        Update: {
          item_name?: string;
          amount?: number;
          store?: string;
          category?: string;
          date?: string;
        };
        Relationships: [];
      };
      incomes: {
        Row: {
          id: string;
          person: Person;
          type: IncomeType;
          source: string;
          amount: number;
          date: string;
          period_start: string | null;
          period_end: string | null;
          hours_worked: number | null;
          reason: string | null;
          created_by: Person | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          person: Person;
          type: IncomeType;
          source: string;
          amount: number;
          date: string;
          period_start?: string | null;
          period_end?: string | null;
          hours_worked?: number | null;
          reason?: string | null;
          created_by?: Person | null;
          created_at?: string;
        };
        Update: {
          person?: Person;
          type?: IncomeType;
          source?: string;
          amount?: number;
          date?: string;
          period_start?: string | null;
          period_end?: string | null;
          hours_worked?: number | null;
          reason?: string | null;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          color: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          color: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          name?: string;
          color?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      person_type: Person;
      income_type: IncomeType;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
