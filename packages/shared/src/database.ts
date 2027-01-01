
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "businesses": {
                  Row: {
                    "created_at": string,"gstin": string | null,"id": string,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"gstin"?: string | null,"id"?: string,"name": string
                  }
                  Update: {
                    "created_at"?: string,"gstin"?: string | null,"id"?: string,"name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"credit_note_items": {
                  Row: {
                    "business_id": string,"credit_note_id": string,"id": string,"imei": string | null,"quantity": number,"sale_item_id": string,"shop_id": string,"tax_paise": number,"taxable_paise": number,"total_paise": number
                  }
                  ComputedFields: never
                  Insert: {
                    "business_id": string,"credit_note_id": string,"id"?: string,"imei"?: string | null,"quantity": number,"sale_item_id": string,"shop_id": string,"tax_paise": number,"taxable_paise": number,"total_paise": number
                  }
                  Update: {
                    "business_id"?: string,"credit_note_id"?: string,"id"?: string,"imei"?: string | null,"quantity"?: number,"sale_item_id"?: string,"shop_id"?: string,"tax_paise"?: number,"taxable_paise"?: number,"total_paise"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "credit_note_items_line_fkey"
      columns: ["sale_item_id","business_id"]
isOneToOne: false
      referencedRelation: "sale_items"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "credit_note_items_note_fkey"
      columns: ["credit_note_id","business_id"]
isOneToOne: false
      referencedRelation: "credit_notes"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "credit_note_items_shop_fkey"
      columns: ["shop_id","business_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id","business_id"]
    }
                  ]
                },"credit_notes": {
                  Row: {
                    "business_id": string,"cgst_paise": number,"due_lowered_paise": number,"financial_year": string,"id": string,"issued_at": string,"issued_by": string,"note_number": string,"reason": string,"refund_method": Database["public"]['Enums']["payment_method"] | null,"refund_paise": number,"request_md5": string,"sale_id": string,"sequence": number,"sgst_paise": number,"shop_id": string,"taxable_paise": number,"total_paise": number
                  }
                  ComputedFields: never
                  Insert: {
                    "business_id": string,"cgst_paise": number,"due_lowered_paise": number,"financial_year": string,"id": string,"issued_at"?: string,"issued_by": string,"note_number": string,"reason": string,"refund_method"?: Database["public"]['Enums']["payment_method"] | null,"refund_paise": number,"request_md5": string,"sale_id": string,"sequence": number,"sgst_paise": number,"shop_id": string,"taxable_paise": number,"total_paise": number
                  }
                  Update: {
                    "business_id"?: string,"cgst_paise"?: number,"due_lowered_paise"?: number,"financial_year"?: string,"id"?: string,"issued_at"?: string,"issued_by"?: string,"note_number"?: string,"reason"?: string,"refund_method"?: Database["public"]['Enums']["payment_method"] | null,"refund_paise"?: number,"request_md5"?: string,"sale_id"?: string,"sequence"?: number,"sgst_paise"?: number,"shop_id"?: string,"taxable_paise"?: number,"total_paise"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "credit_notes_sale_fkey"
      columns: ["sale_id","business_id"]
isOneToOne: false
      referencedRelation: "sales"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "credit_notes_shop_fkey"
      columns: ["shop_id","business_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "credit_notes_staff_fkey"
      columns: ["issued_by","business_id"]
isOneToOne: false
      referencedRelation: "staff"
      referencedColumns: ["id","business_id"]
    }
                  ]
                },"customer_dues": {
                  Row: {
                    "amount_paise": number,"business_id": string,"credit_note_id": string | null,"customer_id": string,"id": number,"kind": Database["public"]['Enums']["due_kind"],"made_at": string,"note": string | null,"payment_id": string | null,"sale_id": string | null,"shop_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_paise": number,"business_id": string,"credit_note_id"?: string | null,"customer_id": string,"id"?: never,"kind": Database["public"]['Enums']["due_kind"],"made_at"?: string,"note"?: string | null,"payment_id"?: string | null,"sale_id"?: string | null,"shop_id": string
                  }
                  Update: {
                    "amount_paise"?: number,"business_id"?: string,"credit_note_id"?: string | null,"customer_id"?: string,"id"?: never,"kind"?: Database["public"]['Enums']["due_kind"],"made_at"?: string,"note"?: string | null,"payment_id"?: string | null,"sale_id"?: string | null,"shop_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "customer_dues_credit_note_fkey"
      columns: ["credit_note_id","business_id"]
isOneToOne: false
      referencedRelation: "credit_notes"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "customer_dues_customer_id_business_id_fkey"
      columns: ["customer_id","business_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "customer_dues_payment_id_business_id_fkey"
      columns: ["payment_id","business_id"]
isOneToOne: false
      referencedRelation: "payments"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "customer_dues_sale_id_business_id_fkey"
      columns: ["sale_id","business_id"]
isOneToOne: false
      referencedRelation: "sales"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "customer_dues_shop_id_business_id_fkey"
      columns: ["shop_id","business_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id","business_id"]
    }
                  ]
                },"customers": {
                  Row: {
                    "address": string | null,"business_id": string,"created_at": string,"gstin": string | null,"id": string,"name": string,"phone": string | null,"promo_consent_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"business_id": string,"created_at"?: string,"gstin"?: string | null,"id"?: string,"name": string,"phone"?: string | null,"promo_consent_at"?: string | null
                  }
                  Update: {
                    "address"?: string | null,"business_id"?: string,"created_at"?: string,"gstin"?: string | null,"id"?: string,"name"?: string,"phone"?: string | null,"promo_consent_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "customers_business_id_fkey"
      columns: ["business_id"]
isOneToOne: false
      referencedRelation: "businesses"
      referencedColumns: ["id"]
    }
                  ]
                },"invoice_counters": {
                  Row: {
                    "financial_year": string,"last_number": number,"shop_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "financial_year": string,"last_number"?: number,"shop_id": string
                  }
                  Update: {
                    "financial_year"?: string,"last_number"?: number,"shop_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "invoice_counters_shop_id_fkey"
      columns: ["shop_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id"]
    }
                  ]
                },"payments": {
                  Row: {
                    "amount_paise": number,"business_id": string,"credit_note_id": string | null,"customer_id": string | null,"id": string,"method": Database["public"]['Enums']["payment_method"],"received_at": string,"received_by": string | null,"sale_id": string | null,"shop_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_paise": number,"business_id": string,"credit_note_id"?: string | null,"customer_id"?: string | null,"id"?: string,"method": Database["public"]['Enums']["payment_method"],"received_at"?: string,"received_by"?: string | null,"sale_id"?: string | null,"shop_id": string
                  }
                  Update: {
                    "amount_paise"?: number,"business_id"?: string,"credit_note_id"?: string | null,"customer_id"?: string | null,"id"?: string,"method"?: Database["public"]['Enums']["payment_method"],"received_at"?: string,"received_by"?: string | null,"sale_id"?: string | null,"shop_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "payments_credit_note_fkey"
      columns: ["credit_note_id","business_id"]
isOneToOne: false
      referencedRelation: "credit_notes"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "payments_customer_id_business_id_fkey"
      columns: ["customer_id","business_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "payments_received_by_business_id_fkey"
      columns: ["received_by","business_id"]
isOneToOne: false
      referencedRelation: "staff"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "payments_sale_id_business_id_fkey"
      columns: ["sale_id","business_id"]
isOneToOne: false
      referencedRelation: "sales"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "payments_shop_id_business_id_fkey"
      columns: ["shop_id","business_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id","business_id"]
    }
                  ]
                },"product_costs": {
                  Row: {
                    "business_id": string,"last_cost_paise": number,"product_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "business_id": string,"last_cost_paise": number,"product_id": string,"updated_at"?: string
                  }
                  Update: {
                    "business_id"?: string,"last_cost_paise"?: number,"product_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_costs_product_id_business_id_fkey"
      columns: ["product_id","business_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id","business_id"]
    }
                  ]
                },"products": {
                  Row: {
                    "active": boolean,"barcode": string | null,"brand": string | null,"business_id": string,"created_at": string,"gst_rate_bp": number,"hsn": string | null,"id": string,"kind": Database["public"]['Enums']["product_kind"],"low_stock_limit": number | null,"name": string,"price_paise": number,"sku": string,"variant": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"barcode"?: string | null,"brand"?: string | null,"business_id": string,"created_at"?: string,"gst_rate_bp": number,"hsn"?: string | null,"id"?: string,"kind": Database["public"]['Enums']["product_kind"],"low_stock_limit"?: number | null,"name": string,"price_paise": number,"sku": string,"variant"?: string | null
                  }
                  Update: {
                    "active"?: boolean,"barcode"?: string | null,"brand"?: string | null,"business_id"?: string,"created_at"?: string,"gst_rate_bp"?: number,"hsn"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["product_kind"],"low_stock_limit"?: number | null,"name"?: string,"price_paise"?: number,"sku"?: string,"variant"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "products_business_id_fkey"
      columns: ["business_id"]
isOneToOne: false
      referencedRelation: "businesses"
      referencedColumns: ["id"]
    }
                  ]
                },"purchase_items": {
                  Row: {
                    "business_id": string,"cost_paise": number | null,"gst_rate_bp": number,"id": string,"labels_needed": number,"product_id": string,"purchase_id": string,"quantity": number,"tax_paise": number,"unit_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "business_id": string,"cost_paise"?: number | null,"gst_rate_bp": number,"id"?: string,"labels_needed"?: number,"product_id": string,"purchase_id": string,"quantity": number,"tax_paise"?: number,"unit_id"?: string | null
                  }
                  Update: {
                    "business_id"?: string,"cost_paise"?: number | null,"gst_rate_bp"?: number,"id"?: string,"labels_needed"?: number,"product_id"?: string,"purchase_id"?: string,"quantity"?: number,"tax_paise"?: number,"unit_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "purchase_items_product_id_business_id_fkey"
      columns: ["product_id","business_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "purchase_items_purchase_id_business_id_fkey"
      columns: ["purchase_id","business_id"]
isOneToOne: false
      referencedRelation: "purchases"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "purchase_items_unit_id_business_id_fkey"
      columns: ["unit_id","business_id"]
isOneToOne: false
      referencedRelation: "stock_units"
      referencedColumns: ["id","business_id"]
    }
                  ]
                },"purchases": {
                  Row: {
                    "bill_date": string,"bill_number": string | null,"business_id": string,"created_at": string,"created_by": string | null,"id": string,"kind": Database["public"]['Enums']["purchase_kind"],"photo_path": string | null,"request_md5": string | null,"shop_id": string,"tax_paise": number,"total_paise": number | null,"vendor_id": string | null,"with_gst": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "bill_date": string,"bill_number"?: string | null,"business_id": string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["purchase_kind"],"photo_path"?: string | null,"request_md5"?: string | null,"shop_id": string,"tax_paise"?: number,"total_paise"?: number | null,"vendor_id"?: string | null,"with_gst"?: boolean
                  }
                  Update: {
                    "bill_date"?: string,"bill_number"?: string | null,"business_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["purchase_kind"],"photo_path"?: string | null,"request_md5"?: string | null,"shop_id"?: string,"tax_paise"?: number,"total_paise"?: number | null,"vendor_id"?: string | null,"with_gst"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "purchases_created_by_business_id_fkey"
      columns: ["created_by","business_id"]
isOneToOne: false
      referencedRelation: "staff"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "purchases_shop_id_business_id_fkey"
      columns: ["shop_id","business_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "purchases_vendor_id_business_id_fkey"
      columns: ["vendor_id","business_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["id","business_id"]
    }
                  ]
                },"sale_items": {
                  Row: {
                    "business_id": string,"description": string,"gst_rate_bp": number,"hsn": string | null,"id": string,"imei": string | null,"line_no": number,"list_price_paise": number | null,"product_id": string,"quantity": number,"sale_id": string,"tax_paise": number,"taxable_paise": number,"total_paise": number,"unit_id": string | null,"unit_price_paise": number
                  }
                  ComputedFields: never
                  Insert: {
                    "business_id": string,"description": string,"gst_rate_bp": number,"hsn"?: string | null,"id"?: string,"imei"?: string | null,"line_no"?: number,"list_price_paise"?: number | null,"product_id": string,"quantity": number,"sale_id": string,"tax_paise": number,"taxable_paise": number,"total_paise": number,"unit_id"?: string | null,"unit_price_paise": number
                  }
                  Update: {
                    "business_id"?: string,"description"?: string,"gst_rate_bp"?: number,"hsn"?: string | null,"id"?: string,"imei"?: string | null,"line_no"?: number,"list_price_paise"?: number | null,"product_id"?: string,"quantity"?: number,"sale_id"?: string,"tax_paise"?: number,"taxable_paise"?: number,"total_paise"?: number,"unit_id"?: string | null,"unit_price_paise"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "sale_items_product_id_business_id_fkey"
      columns: ["product_id","business_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "sale_items_sale_id_business_id_fkey"
      columns: ["sale_id","business_id"]
isOneToOne: false
      referencedRelation: "sales"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "sale_items_unit_id_business_id_fkey"
      columns: ["unit_id","business_id"]
isOneToOne: false
      referencedRelation: "stock_units"
      referencedColumns: ["id","business_id"]
    }
                  ]
                },"sales": {
                  Row: {
                    "business_id": string,"buyer_gstin": string | null,"cancel_reason": string | null,"cancelled_at": string | null,"cancelled_by": string | null,"cgst_paise": number,"customer_id": string | null,"discount_paise": number,"financial_year": string,"id": string,"igst_paise": number,"invoice_number": string,"kind": Database["public"]['Enums']["bill_kind"],"link_token": string,"request_md5": string | null,"sequence": number,"sgst_paise": number,"shop_id": string,"sold_at": string,"sold_by": string | null,"status": Database["public"]['Enums']["sale_status"],"taxable_paise": number,"total_paise": number
                  }
                  ComputedFields: never
                  Insert: {
                    "business_id": string,"buyer_gstin"?: string | null,"cancel_reason"?: string | null,"cancelled_at"?: string | null,"cancelled_by"?: string | null,"cgst_paise"?: number,"customer_id"?: string | null,"discount_paise"?: number,"financial_year": string,"id"?: string,"igst_paise"?: number,"invoice_number": string,"kind"?: Database["public"]['Enums']["bill_kind"],"link_token"?: string,"request_md5"?: string | null,"sequence": number,"sgst_paise"?: number,"shop_id": string,"sold_at"?: string,"sold_by"?: string | null,"status"?: Database["public"]['Enums']["sale_status"],"taxable_paise": number,"total_paise": number
                  }
                  Update: {
                    "business_id"?: string,"buyer_gstin"?: string | null,"cancel_reason"?: string | null,"cancelled_at"?: string | null,"cancelled_by"?: string | null,"cgst_paise"?: number,"customer_id"?: string | null,"discount_paise"?: number,"financial_year"?: string,"id"?: string,"igst_paise"?: number,"invoice_number"?: string,"kind"?: Database["public"]['Enums']["bill_kind"],"link_token"?: string,"request_md5"?: string | null,"sequence"?: number,"sgst_paise"?: number,"shop_id"?: string,"sold_at"?: string,"sold_by"?: string | null,"status"?: Database["public"]['Enums']["sale_status"],"taxable_paise"?: number,"total_paise"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "sales_cancelled_by_business_id_fkey"
      columns: ["cancelled_by","business_id"]
isOneToOne: false
      referencedRelation: "staff"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "sales_customer_id_business_id_fkey"
      columns: ["customer_id","business_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "sales_shop_id_business_id_fkey"
      columns: ["shop_id","business_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "sales_sold_by_business_id_fkey"
      columns: ["sold_by","business_id"]
isOneToOne: false
      referencedRelation: "staff"
      referencedColumns: ["id","business_id"]
    }
                  ]
                },"shops": {
                  Row: {
                    "active": boolean,"address": string | null,"business_id": string,"created_at": string,"id": string,"invoice_code": string,"name": string,"phone": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"address"?: string | null,"business_id": string,"created_at"?: string,"id"?: string,"invoice_code": string,"name": string,"phone"?: string | null
                  }
                  Update: {
                    "active"?: boolean,"address"?: string | null,"business_id"?: string,"created_at"?: string,"id"?: string,"invoice_code"?: string,"name"?: string,"phone"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "shops_business_id_fkey"
      columns: ["business_id"]
isOneToOne: false
      referencedRelation: "businesses"
      referencedColumns: ["id"]
    }
                  ]
                },"staff": {
                  Row: {
                    "active": boolean,"business_id": string,"created_at": string,"id": string,"name": string,"phone": string | null,"role": Database["public"]['Enums']["staff_role"],"shop_id": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"business_id": string,"created_at"?: string,"id"?: string,"name": string,"phone"?: string | null,"role": Database["public"]['Enums']["staff_role"],"shop_id"?: string | null,"user_id": string
                  }
                  Update: {
                    "active"?: boolean,"business_id"?: string,"created_at"?: string,"id"?: string,"name"?: string,"phone"?: string | null,"role"?: Database["public"]['Enums']["staff_role"],"shop_id"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "staff_business_id_fkey"
      columns: ["business_id"]
isOneToOne: false
      referencedRelation: "businesses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "staff_shop_id_business_id_fkey"
      columns: ["shop_id","business_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id","business_id"]
    }
                  ]
                },"stock_levels": {
                  Row: {
                    "business_id": string,"product_id": string,"quantity": number,"shop_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "business_id": string,"product_id": string,"quantity"?: number,"shop_id": string
                  }
                  Update: {
                    "business_id"?: string,"product_id"?: string,"quantity"?: number,"shop_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "stock_levels_product_id_business_id_fkey"
      columns: ["product_id","business_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "stock_levels_shop_id_business_id_fkey"
      columns: ["shop_id","business_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id","business_id"]
    }
                  ]
                },"stock_movements": {
                  Row: {
                    "business_id": string,"change": number,"credit_note_id": string | null,"id": number,"made_at": string,"made_by": string | null,"product_id": string,"purchase_id": string | null,"reason": Database["public"]['Enums']["movement_reason"],"sale_id": string | null,"shop_id": string,"unit_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "business_id": string,"change": number,"credit_note_id"?: string | null,"id"?: never,"made_at"?: string,"made_by"?: string | null,"product_id": string,"purchase_id"?: string | null,"reason": Database["public"]['Enums']["movement_reason"],"sale_id"?: string | null,"shop_id": string,"unit_id"?: string | null
                  }
                  Update: {
                    "business_id"?: string,"change"?: number,"credit_note_id"?: string | null,"id"?: never,"made_at"?: string,"made_by"?: string | null,"product_id"?: string,"purchase_id"?: string | null,"reason"?: Database["public"]['Enums']["movement_reason"],"sale_id"?: string | null,"shop_id"?: string,"unit_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "stock_movements_credit_note_fkey"
      columns: ["credit_note_id","business_id"]
isOneToOne: false
      referencedRelation: "credit_notes"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "stock_movements_made_by_business_id_fkey"
      columns: ["made_by","business_id"]
isOneToOne: false
      referencedRelation: "staff"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "stock_movements_product_id_business_id_fkey"
      columns: ["product_id","business_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "stock_movements_purchase_id_business_id_fkey"
      columns: ["purchase_id","business_id"]
isOneToOne: false
      referencedRelation: "purchases"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "stock_movements_sale_id_business_id_fkey"
      columns: ["sale_id","business_id"]
isOneToOne: false
      referencedRelation: "sales"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "stock_movements_shop_id_business_id_fkey"
      columns: ["shop_id","business_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "stock_movements_unit_id_business_id_fkey"
      columns: ["unit_id","business_id"]
isOneToOne: false
      referencedRelation: "stock_units"
      referencedColumns: ["id","business_id"]
    }
                  ]
                },"stock_units": {
                  Row: {
                    "business_id": string,"created_at": string,"id": string,"product_id": string,"shop_id": string,"status": Database["public"]['Enums']["unit_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "business_id": string,"created_at"?: string,"id"?: string,"product_id": string,"shop_id": string,"status"?: Database["public"]['Enums']["unit_status"]
                  }
                  Update: {
                    "business_id"?: string,"created_at"?: string,"id"?: string,"product_id"?: string,"shop_id"?: string,"status"?: Database["public"]['Enums']["unit_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "stock_units_product_id_business_id_fkey"
      columns: ["product_id","business_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "stock_units_shop_id_business_id_fkey"
      columns: ["shop_id","business_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id","business_id"]
    }
                  ]
                },"unit_imeis": {
                  Row: {
                    "business_id": string,"imei": string,"slot": number,"unit_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "business_id": string,"imei": string,"slot": number,"unit_id": string
                  }
                  Update: {
                    "business_id"?: string,"imei"?: string,"slot"?: number,"unit_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "unit_imeis_unit_id_business_id_fkey"
      columns: ["unit_id","business_id"]
isOneToOne: false
      referencedRelation: "stock_units"
      referencedColumns: ["id","business_id"]
    }
                  ]
                },"vendor_dues": {
                  Row: {
                    "amount_paise": number,"business_id": string,"id": number,"kind": Database["public"]['Enums']["due_kind"],"made_at": string,"note": string | null,"payment_id": string | null,"purchase_id": string | null,"shop_id": string,"vendor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_paise": number,"business_id": string,"id"?: never,"kind": Database["public"]['Enums']["due_kind"],"made_at"?: string,"note"?: string | null,"payment_id"?: string | null,"purchase_id"?: string | null,"shop_id": string,"vendor_id": string
                  }
                  Update: {
                    "amount_paise"?: number,"business_id"?: string,"id"?: never,"kind"?: Database["public"]['Enums']["due_kind"],"made_at"?: string,"note"?: string | null,"payment_id"?: string | null,"purchase_id"?: string | null,"shop_id"?: string,"vendor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "vendor_dues_payment_id_business_id_fkey"
      columns: ["payment_id","business_id"]
isOneToOne: false
      referencedRelation: "vendor_payments"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "vendor_dues_purchase_id_business_id_fkey"
      columns: ["purchase_id","business_id"]
isOneToOne: false
      referencedRelation: "purchases"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "vendor_dues_shop_id_business_id_fkey"
      columns: ["shop_id","business_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "vendor_dues_vendor_id_business_id_fkey"
      columns: ["vendor_id","business_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["id","business_id"]
    }
                  ]
                },"vendor_payments": {
                  Row: {
                    "amount_paise": number,"business_id": string,"id": string,"method": Database["public"]['Enums']["payment_method"],"paid_at": string,"paid_by": string | null,"purchase_id": string | null,"shop_id": string,"vendor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_paise": number,"business_id": string,"id"?: string,"method": Database["public"]['Enums']["payment_method"],"paid_at"?: string,"paid_by"?: string | null,"purchase_id"?: string | null,"shop_id": string,"vendor_id": string
                  }
                  Update: {
                    "amount_paise"?: number,"business_id"?: string,"id"?: string,"method"?: Database["public"]['Enums']["payment_method"],"paid_at"?: string,"paid_by"?: string | null,"purchase_id"?: string | null,"shop_id"?: string,"vendor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "vendor_payments_paid_by_business_id_fkey"
      columns: ["paid_by","business_id"]
isOneToOne: false
      referencedRelation: "staff"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "vendor_payments_purchase_id_business_id_fkey"
      columns: ["purchase_id","business_id"]
isOneToOne: false
      referencedRelation: "purchases"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "vendor_payments_shop_id_business_id_fkey"
      columns: ["shop_id","business_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id","business_id"]
    },{
      foreignKeyName: "vendor_payments_vendor_id_business_id_fkey"
      columns: ["vendor_id","business_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["id","business_id"]
    }
                  ]
                },"vendors": {
                  Row: {
                    "address": string | null,"business_id": string,"created_at": string,"gstin": string | null,"id": string,"name": string,"phone": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"business_id": string,"created_at"?: string,"gstin"?: string | null,"id"?: string,"name": string,"phone"?: string | null
                  }
                  Update: {
                    "address"?: string | null,"business_id"?: string,"created_at"?: string,"gstin"?: string | null,"id"?: string,"name"?: string,"phone"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "vendors_business_id_fkey"
      columns: ["business_id"]
isOneToOne: false
      referencedRelation: "businesses"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "gst_register": {
                  Row: {
                    "against_day": string | null,"against_number": string | null,"business_id": string | null,"buyer_gstin": string | null,"cgst_paise": number | null,"day": string | null,"doc": string | null,"gst_rate_bp": number | null,"hsn": string | null,"kind": Database["public"]['Enums']["bill_kind"] | null,"number": string | null,"quantity": number | null,"sale_id": string | null,"sgst_paise": number | null,"shop_id": string | null,"taxable_paise": number | null,"total_paise": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"shop_stock": {
                  Row: {
                    "business_id": string | null,"product_id": string | null,"quantity": number | null,"shop_id": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "add_staff":
{ Args: { "p": Json,"p_by": string,"p_user": string }; Returns: string
                           },
"add_stock":
{ Args: { "p": Json }; Returns: Json
                           },
"cancel_sale":
{ Args: { "p_reason"?: string,"p_sale": string }; Returns: undefined
                           },
"check_new_staff":
{ Args: { "p": Json,"p_by": string }; Returns: Json
                           },
"create_return":
{ Args: { "p": Json }; Returns: Json
                           },
"create_sale":
{ Args: { "p": Json }; Returns: Json
                           },
"customer_ledger":
{ Args: { "p_customer": string,"p_shop"?: string }; Returns: {
              "amount_paise": number,"at": string,"kind": string,"pending_paise": number,"reference": string,"sale_id": string,"status": string,"title": string
            }[]
                           },
"customer_purchase_report":
{ Args: { "p_from": string,"p_product"?: string,"p_shop"?: string,"p_to": string }; Returns: {
              "consent": boolean,"customer_id": string,"last_bought_at": string,"name": string,"orders": number,"phone": string,"pieces": number,"spent_paise": number
            }[]
                           },
"customers_overview":
{ Args: { "p_search"?: string,"p_shop"?: string }; Returns: {
              "id": string,"name": string,"oldest_at": string,"owed_paise": number,"phone": string
            }[]
                           },
"enter_purchase_cost":
{ Args: { "p": Json }; Returns: undefined
                           },
"find_bills":
{ Args: { "p_shop"?: string,"p_text"?: string }; Returns: {
              "customer_name": string,"id": string,"invoice_number": string,"returned_paise": number,"sale_item_id": string,"shop_name": string,"sold_at": string,"status": string,"total_paise": number
            }[]
                           },
"find_for_sale":
{ Args: { "p_shop": string,"p_text": string }; Returns: {
              "exact": boolean,"gst_rate_bp": number,"imei": string,"in_stock": number,"kind": Database["public"]['Enums']["product_kind"],"name": string,"price_paise": number,"product_id": string,"status": string,"unit_id": string,"variant": string
            }[]
                           },
"find_products":
{ Args: { "p_text": string }; Returns: {
              "barcode": string,"brand": string,"gst_rate_bp": number,"id": string,"kind": Database["public"]['Enums']["product_kind"],"name": string,"price_paise": number,"sku": string,"variant": string
            }[]
                           },
"home_numbers":
{ Args: { "p_shop"?: string }; Returns: Json
                           },
"home_summary":
{ Args: { "p_shop"?: string }; Returns: Json
                           },
"money_summary":
{ Args: { "p_period"?: string,"p_shop"?: string }; Returns: Json
                           },
"pay_vendor":
{ Args: { "p": Json }; Returns: Json
                           },
"save_business":
{ Args: { "p": Json }; Returns: undefined
                           },
"save_shop":
{ Args: { "p": Json }; Returns: undefined
                           },
"save_staff":
{ Args: { "p": Json }; Returns: undefined
                           },
"set_purchase_photo":
{ Args: { "p": Json }; Returns: undefined
                           },
"set_staff_active":
{ Args: { "p_active": boolean,"p_staff": string }; Returns: undefined
                           },
"staff_login":
{ Args: { "p_by": string,"p_staff": string }; Returns: string
                           },
"stock_item":
{ Args: { "p_product": string,"p_shop"?: string }; Returns: Json
                           },
"stock_overview":
{ Args: { "p_kind"?: string,"p_search"?: string,"p_shop"?: string,"p_sort"?: string }; Returns: {
              "barcode": string,"elsewhere": Json,"gst_rate_bp": number,"id": string,"kind": Database["public"]['Enums']["product_kind"],"low": boolean,"low_stock_limit": number,"name": string,"price_paise": number,"qty": number,"sku": string,"variant": string
            }[]
                           },
"take_payment":
{ Args: { "p": Json }; Returns: Json
                           },
"vendor_ledger":
{ Args: { "p_shop"?: string,"p_vendor": string }; Returns: {
              "amount_paise": number,"at": string,"kind": string,"pending_paise": number,"purchase_id": string,"reference": string,"title": string
            }[]
                           },
"vendors_overview":
{ Args: { "p_search"?: string,"p_shop"?: string }; Returns: {
              "id": string,"name": string,"oldest_at": string,"owed_paise": number,"phone": string
            }[]
                           }
          }
          Enums: {
            "bill_kind": "simple"|"gst","due_kind": "opening"|"bill"|"payment"|"cancelled"|"correction"|"return","movement_reason": "opening"|"purchase"|"sale"|"sale_cancelled"|"customer_return"|"vendor_return"|"transfer_out"|"transfer_in"|"repair_use"|"correction","payment_method": "cash"|"upi"|"card"|"bank","product_kind": "phone"|"accessory","purchase_kind": "vendor_bill"|"opening","sale_status": "done"|"cancelled","staff_role": "owner"|"staff","unit_status": "in_stock"|"sold"|"returned_to_vendor"|"in_transit"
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
  "public": {
          Enums: {
            "bill_kind": ["simple", "gst"],"due_kind": ["opening", "bill", "payment", "cancelled", "correction", "return"],"movement_reason": ["opening", "purchase", "sale", "sale_cancelled", "customer_return", "vendor_return", "transfer_out", "transfer_in", "repair_use", "correction"],"payment_method": ["cash", "upi", "card", "bank"],"product_kind": ["phone", "accessory"],"purchase_kind": ["vendor_bill", "opening"],"sale_status": ["done", "cancelled"],"staff_role": ["owner", "staff"],"unit_status": ["in_stock", "sold", "returned_to_vendor", "in_transit"]
          }
        }
} as const
