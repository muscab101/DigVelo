// ============================================================================
// DigiVelo — Supabase Database types
// Hand-authored to mirror supabase/migrations. Once the project is linked,
// regenerate with:  supabase gen types typescript --linked > src/lib/supabase/types.ts
// ============================================================================

export type UserRole = "user" | "admin";
export type ProductStatus = "active" | "inactive" | "sold_out";
export type OrderStatus = "pending" | "completed" | "failed" | "refunded";
export type TxnType = "credit" | "debit" | "refund" | "adjustment";
export type TxnStatus = "pending" | "success" | "failed" | "reversed";
export type TicketStatus = "open" | "pending" | "resolved" | "closed";
export type TicketPriority = "low" | "medium" | "high";

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  is_banned: boolean;
  wallet_balance: number;
  created_at: string;
  updated_at: string;
}

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  sort_order: number;
  created_at: string;
}

export type Product = {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  image_url: string | null;
  status: ProductStatus;
  auto_delivery: boolean;
  featured: boolean;
  created_at: string;
  updated_at: string;
}

export type Order = {
  id: string;
  user_id: string;
  product_id: string | null;
  quantity: number;
  unit_price: number;
  total: number;
  status: OrderStatus;
  created_at: string;
}

export type WalletTransaction = {
  id: string;
  user_id: string;
  type: TxnType;
  amount: number;
  balance_after: number;
  status: TxnStatus;
  reference: string | null;
  description: string | null;
  metadata: Json;
  created_at: string;
}

export type Notification = {
  id: string;
  user_id: string;
  title: string;
  body: string | null;
  type: string;
  is_read: boolean;
  created_at: string;
}

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Partial<Profile>; Update: Partial<Profile>; Relationships: [] };
      categories: { Row: Category; Insert: Partial<Category>; Update: Partial<Category>; Relationships: [] };
      products: { Row: Product; Insert: Partial<Product>; Update: Partial<Product>; Relationships: [] };
      product_stock: {
        Row: { id: string; product_id: string; secret: string; is_sold: boolean; order_id: string | null; created_at: string };
        Insert: { product_id: string; secret: string; is_sold?: boolean };
        Update: Partial<{ is_sold: boolean; order_id: string | null }>;
        Relationships: [];
      };
      orders: { Row: Order; Insert: Partial<Order>; Update: Partial<Order>; Relationships: [] };
      order_items: {
        Row: { id: string; order_id: string; stock_id: string | null; content: string; created_at: string };
        Insert: { order_id: string; content: string; stock_id?: string | null };
        Update: Partial<{ content: string }>;
        Relationships: [];
      };
      wallet_transactions: { Row: WalletTransaction; Insert: Partial<WalletTransaction>; Update: Partial<WalletTransaction>; Relationships: [] };
      payments: {
        Row: { id: string; user_id: string; gateway: string; reference: string; amount: number; status: TxnStatus; raw: Json; created_at: string };
        Insert: { user_id: string; reference: string; amount: number; gateway?: string; status?: TxnStatus; raw?: Json };
        Update: Partial<{ status: TxnStatus; raw: Json }>;
        Relationships: [];
      };
      notifications: { Row: Notification; Insert: Partial<Notification>; Update: Partial<Notification>; Relationships: [] };
      support_tickets: {
        Row: { id: string; user_id: string; subject: string; status: TicketStatus; priority: TicketPriority; created_at: string; updated_at: string };
        Insert: { user_id: string; subject: string; priority?: TicketPriority };
        Update: Partial<{ status: TicketStatus; priority: TicketPriority }>;
        Relationships: [];
      };
      ticket_messages: {
        Row: { id: string; ticket_id: string; sender_id: string; body: string; created_at: string };
        Insert: { ticket_id: string; sender_id: string; body: string };
        Update: Partial<{ body: string }>;
        Relationships: [];
      };
      banners: {
        Row: { id: string; title: string; subtitle: string | null; image_url: string | null; link: string | null; active: boolean; sort_order: number; created_at: string };
        Insert: Partial<{ title: string; subtitle: string; image_url: string; link: string; active: boolean; sort_order: number }>;
        Update: Partial<{ title: string; active: boolean; sort_order: number }>;
        Relationships: [];
      };
      blog_posts: {
        Row: { id: string; title: string; slug: string; excerpt: string | null; content: string | null; cover_url: string | null; published: boolean; author_id: string | null; created_at: string };
        Insert: Partial<{ title: string; slug: string; excerpt: string; content: string; published: boolean; author_id: string }>;
        Update: Partial<{ title: string; content: string; published: boolean }>;
        Relationships: [];
      };
      faqs: {
        Row: { id: string; question: string; answer: string; category: string | null; sort_order: number };
        Insert: { question: string; answer: string; category?: string; sort_order?: number };
        Update: Partial<{ question: string; answer: string; sort_order: number }>;
        Relationships: [];
      };
      audit_logs: {
        Row: { id: string; actor_id: string | null; action: string; target: string | null; metadata: Json; created_at: string };
        Insert: { actor_id?: string; action: string; target?: string; metadata?: Json };
        Update: Partial<{ action: string }>;
        Relationships: [];
      };
    };
    Views: {
      product_listings: {
        Row: {
          id: string;
          category_id: string | null;
          name: string;
          slug: string;
          description: string | null;
          price: number;
          image_url: string | null;
          status: ProductStatus;
          auto_delivery: boolean;
          featured: boolean;
          created_at: string;
          category_name: string | null;
          category_slug: string | null;
          stock: number;
        };
        Relationships: [];
      };
    };
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
      purchase_product: { Args: { p_product_id: string; p_quantity?: number }; Returns: Json };
      credit_wallet: { Args: { p_user_id: string; p_amount: number; p_reference: string; p_gateway?: string }; Returns: Json };
    };
    Enums: {
      user_role: UserRole;
      product_status: ProductStatus;
      order_status: OrderStatus;
      txn_type: TxnType;
      txn_status: TxnStatus;
      ticket_status: TicketStatus;
      ticket_priority: TicketPriority;
    };
    CompositeTypes: { [_ in never]: never };
  };
}
