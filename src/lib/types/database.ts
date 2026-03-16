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
      categories: {
        Row: {
          id: string;
          name_en: string;
          name_ru: string;
          name_uk: string;
          slug: string;
          parent_id: string | null;
          image_url: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name_en: string;
          name_ru: string;
          name_uk: string;
          slug: string;
          parent_id?: string | null;
          image_url?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name_en?: string;
          name_ru?: string;
          name_uk?: string;
          slug?: string;
          parent_id?: string | null;
          image_url?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          id: string;
          name_en: string;
          name_ru: string;
          name_uk: string;
          description_en: string;
          description_ru: string;
          description_uk: string;
          price: number;
          sizes: string[];
          category_id: string;
          is_published: boolean;
          sort_order: number;
          view_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name_en: string;
          name_ru: string;
          name_uk: string;
          description_en?: string;
          description_ru?: string;
          description_uk?: string;
          price: number;
          sizes?: string[];
          category_id: string;
          is_published?: boolean;
          sort_order?: number;
          view_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name_en?: string;
          name_ru?: string;
          name_uk?: string;
          description_en?: string;
          description_ru?: string;
          description_uk?: string;
          price?: number;
          sizes?: string[];
          category_id?: string;
          is_published?: boolean;
          sort_order?: number;
          view_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          image_url: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          image_url: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          image_url?: string;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      homepage_blocks: {
        Row: {
          id: string;
          block_number: number;
          image_url: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          block_number: number;
          image_url?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          block_number?: number;
          image_url?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      homepage_featured_categories: {
        Row: {
          id: string;
          category_id: string;
          cover_image_url: string | null;
          sort_order: number;
        };
        Insert: {
          id?: string;
          category_id: string;
          cover_image_url?: string | null;
          sort_order?: number;
        };
        Update: {
          id?: string;
          category_id?: string;
          cover_image_url?: string | null;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "homepage_featured_categories_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      homepage_featured_products: {
        Row: {
          id: string;
          product_id: string;
          sort_order: number;
        };
        Insert: {
          id?: string;
          product_id: string;
          sort_order?: number;
        };
        Update: {
          id?: string;
          product_id?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "homepage_featured_products_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      page_views: {
        Row: {
          id: string;
          page_path: string;
          visitor_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          page_path: string;
          visitor_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          page_path?: string;
          visitor_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      product_views: {
        Row: {
          id: string;
          product_id: string;
          visitor_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          visitor_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          visitor_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_views_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      wishlist: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          product_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "wishlist_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          id: string;
          user_id: string | null;
          status: string;
          customer_name: string;
          customer_phone: string;
          customer_city: string;
          customer_branch: string;
          payment_method: string;
          no_call_confirm: boolean;
          total_amount: number;
          notes: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          status?: string;
          customer_name: string;
          customer_phone: string;
          customer_city: string;
          customer_branch: string;
          payment_method: string;
          no_call_confirm?: boolean;
          total_amount: number;
          notes?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          status?: string;
          customer_name?: string;
          customer_phone?: string;
          customer_city?: string;
          customer_branch?: string;
          payment_method?: string;
          no_call_confirm?: boolean;
          total_amount?: number;
          notes?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string;
          product_name: string;
          size: string | null;
          quantity: number;
          price: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id: string;
          product_name: string;
          size?: string | null;
          quantity?: number;
          price: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string;
          product_name?: string;
          size?: string | null;
          quantity?: number;
          price?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      saved_addresses: {
        Row: {
          id: string;
          user_id: string;
          customer_name: string;
          customer_phone: string;
          customer_city: string;
          customer_branch: string;
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          customer_name: string;
          customer_phone: string;
          customer_city: string;
          customer_branch: string;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          customer_name?: string;
          customer_phone?: string;
          customer_city?: string;
          customer_branch?: string;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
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
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

// Удобные типовые алиасы
export type Category = Database['public']['Tables']['categories']['Row'];
export type CategoryInsert = Database['public']['Tables']['categories']['Insert'];
export type CategoryUpdate = Database['public']['Tables']['categories']['Update'];

export type Product = Database['public']['Tables']['products']['Row'];
export type ProductInsert = Database['public']['Tables']['products']['Insert'];
export type ProductUpdate = Database['public']['Tables']['products']['Update'];

export type ProductImage = Database['public']['Tables']['product_images']['Row'];
export type ProductImageInsert = Database['public']['Tables']['product_images']['Insert'];

export type HomepageBlock = Database['public']['Tables']['homepage_blocks']['Row'];
export type HomepageFeaturedCategory = Database['public']['Tables']['homepage_featured_categories']['Row'];
export type HomepageFeaturedProduct = Database['public']['Tables']['homepage_featured_products']['Row'];

export type PageView = Database['public']['Tables']['page_views']['Row'];
export type ProductView = Database['public']['Tables']['product_views']['Row'];

export type WishlistItem = Database['public']['Tables']['wishlist']['Row'];
export type Order = Database['public']['Tables']['orders']['Row'];
export type OrderInsert = Database['public']['Tables']['orders']['Insert'];
export type OrderItem = Database['public']['Tables']['order_items']['Row'];
export type OrderItemInsert = Database['public']['Tables']['order_items']['Insert'];
export type SavedAddress = Database['public']['Tables']['saved_addresses']['Row'];
export type SavedAddressInsert = Database['public']['Tables']['saved_addresses']['Insert'];

// Расширенные типы с вложенными данными
export type ProductWithImages = Product & {
  product_images: ProductImage[];
};

export type CategoryWithChildren = Category & {
  children?: CategoryWithChildren[];
};

export type FeaturedCategoryWithDetails = HomepageFeaturedCategory & {
  categories: Category;
};

export type FeaturedProductWithDetails = HomepageFeaturedProduct & {
  products: ProductWithImages;
};
