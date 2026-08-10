import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  integer,
  numeric,
  timestamp,
  date,
  jsonb,
  uniqueIndex,
  index,
  primaryKey,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ============================================================
// USERS & AUTHENTICATION
// ============================================================

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: varchar('email', { length: 255 }),
    phone: varchar('phone', { length: 20 }),
    fullName: varchar('full_name', { length: 255 }).notNull(),
    avatarUrl: text('avatar_url'),
    role: varchar('role', { length: 20 }).notNull().default('buyer'), // 'buyer' | 'seller' | 'admin'
    isActive: boolean('is_active').notNull().default(true),
    isEmailVerified: boolean('is_email_verified').notNull().default(false),
    isPhoneVerified: boolean('is_phone_verified').notNull().default(false),
    province: varchar('province', { length: 100 }),
    city: varchar('city', { length: 100 }),
    preferences: jsonb('preferences').default({}),
    metadata: jsonb('metadata').default({}),
    deletedAt: timestamp('deleted_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    roleIdx: index('idx_users_role').on(table.role),
  })
);

export const sessions = pgTable(
  'sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    token: text('token').notNull().unique(),
    ipAddress: varchar('ip_address', { length: 45 }),
    userAgent: text('user_agent'),
    expiresAt: timestamp('expires_at').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    userIdx: index('idx_sessions_user_id').on(table.userId),
    tokenIdx: index('idx_sessions_token').on(table.token),
  })
);

export const otpVerifications = pgTable(
  'otp_verifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    identifier: varchar('identifier', { length: 255 }).notNull(),
    identifierType: varchar('identifier_type', { length: 10 }).notNull(), // 'email' | 'phone'
    otpCode: varchar('otp_code', { length: 10 }).notNull(),
    purpose: varchar('purpose', { length: 30 }).notNull(), // 'register' | 'login' | 'reset_password' | 'verify_phone'
    isUsed: boolean('is_used').notNull().default(false),
    attemptCount: integer('attempt_count').notNull().default(0),
    expiresAt: timestamp('expires_at').notNull(),
    usedAt: timestamp('used_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => ({
    identifierIdx: index('idx_otp_identifier').on(table.identifier, table.identifierType),
  })
);

// ============================================================
// USER ADDRESSES
// ============================================================

export const userAddresses = pgTable(
  'user_addresses',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    label: varchar('label', { length: 50 }).notNull().default('Rumah'), // 'Rumah' | 'Kantor' | 'Kos' | 'Lainnya'
    recipientName: varchar('recipient_name', { length: 255 }).notNull(),
    phone: varchar('phone', { length: 20 }).notNull(),
    addressLine: text('address_line').notNull(),
    kelurahan: varchar('kelurahan', { length: 100 }),
    kecamatan: varchar('kecamatan', { length: 100 }),
    city: varchar('city', { length: 100 }).notNull(),
    province: varchar('province', { length: 100 }).notNull(),
    postalCode: varchar('postal_code', { length: 10 }).notNull(),
    rajaongkirCityId: integer('rajaongkir_city_id'),
    isDefault: boolean('is_default').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    userIdx: index('idx_user_addresses_user_id').on(table.userId),
  })
);

// ============================================================
// SELLER PROFILES
// ============================================================

export const sellerProfiles = pgTable(
  'seller_profiles',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: 'cascade' }),
    brandName: varchar('brand_name', { length: 255 }).notNull().unique(),
    brandSlug: varchar('brand_slug', { length: 255 }).notNull().unique(),
    brandLogoUrl: text('brand_logo_url'),
    brandBannerUrl: text('brand_banner_url'),
    brandDescription: text('brand_description'),
    province: varchar('province', { length: 100 }),
    city: varchar('city', { length: 100 }),
    whatsappNumber: varchar('whatsapp_number', { length: 20 }),
    isVerified: boolean('is_verified').notNull().default(false),
    isActive: boolean('is_active').notNull().default(true),
    totalProducts: integer('total_products').notNull().default(0),
    totalOrdersFulfilled: integer('total_orders_fulfilled').notNull().default(0),
    averageRating: numeric('average_rating', { precision: 3, scale: 2 }),
    ratingCount: integer('rating_count').notNull().default(0),
    bankName: varchar('bank_name', { length: 100 }),
    bankAccountNumber: varchar('bank_account_number', { length: 50 }),
    bankAccountName: varchar('bank_account_name', { length: 255 }),
    metadata: jsonb('metadata').default({}),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    slugIdx: index('idx_seller_profiles_slug').on(table.brandSlug),
  })
);

// ============================================================
// CATEGORIES
// ============================================================

export const categories = pgTable(
  'categories',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    parentId: uuid('parent_id'),
    name: varchar('name', { length: 100 }).notNull(),
    slug: varchar('slug', { length: 100 }).notNull().unique(),
    iconUrl: text('icon_url'),
    displayOrder: integer('display_order').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    slugIdx: index('idx_categories_slug').on(table.slug),
  })
);

// ============================================================
// PRODUCTS & VARIANTS
// ============================================================

export const products = pgTable(
  'products',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    sellerId: uuid('seller_id')
      .notNull()
      .references(() => sellerProfiles.id, { onDelete: 'restrict' }),
    categoryId: uuid('category_id')
      .notNull()
      .references(() => categories.id, { onDelete: 'restrict' }),
    name: varchar('name', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 255 }).notNull(),
    description: text('description'),
    material: varchar('material', { length: 100 }),
    brandLabel: varchar('brand_label', { length: 100 }),
    basePriceIdr: integer('base_price_idr').notNull(),
    salePriceIdr: integer('sale_price_idr'),
    isOnSale: boolean('is_on_sale').notNull().default(false),
    status: varchar('status', { length: 20 }).notNull().default('draft'), // 'draft' | 'active' | 'archived' | 'out_of_stock'
    weightGram: integer('weight_gram'),
    totalStock: integer('total_stock').notNull().default(0),
    totalSold: integer('total_sold').notNull().default(0),
    averageRating: numeric('average_rating', { precision: 3, scale: 2 }),
    ratingCount: integer('rating_count').notNull().default(0),
    viewCount: integer('view_count').notNull().default(0),
    isFeatured: boolean('is_featured').notNull().default(false),
    metadata: jsonb('metadata').default({}),
    deletedAt: timestamp('deleted_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    sellerIdx: index('idx_products_seller_id').on(table.sellerId),
    categoryIdx: index('idx_products_category_id').on(table.categoryId),
    priceIdx: index('idx_products_price').on(table.basePriceIdr, table.salePriceIdr),
  })
);

export const productImages = pgTable(
  'product_images',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    imageUrl: text('image_url').notNull(),
    cloudflareR2Key: text('cloudflare_r2_key'),
    altText: varchar('alt_text', { length: 255 }),
    displayOrder: integer('display_order').notNull().default(0),
    isPrimary: boolean('is_primary').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => ({
    productIdx: index('idx_product_images_product_id').on(table.productId),
  })
);

export const productVariants = pgTable(
  'product_variants',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    size: varchar('size', { length: 10 }).notNull(),
    color: varchar('color', { length: 50 }).notNull(),
    colorHex: varchar('color_hex', { length: 7 }),
    sku: varchar('sku', { length: 100 }).notNull().unique(),
    priceIdr: integer('price_idr'),
    stock: integer('stock').notNull().default(0),
    weightGram: integer('weight_gram'),
    imageUrl: text('image_url'),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    productIdx: index('idx_product_variants_product_id').on(table.productId),
    skuIdx: index('idx_product_variants_sku').on(table.sku),
  })
);

// ============================================================
// BANNERS
// ============================================================

export const banners = pgTable('banners', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: varchar('title', { length: 255 }).notNull(),
  subtitle: varchar('subtitle', { length: 255 }),
  imageUrl: text('image_url').notNull(),
  imageMobileUrl: text('image_mobile_url'),
  linkUrl: text('link_url'),
  linkType: varchar('link_type', { length: 20 }).default('external'), // 'external' | 'product' | 'category' | 'none'
  linkedEntityId: uuid('linked_entity_id'),
  position: varchar('position', { length: 20 }).notNull().default('hero'),
  displayOrder: integer('display_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  startsAt: timestamp('starts_at'),
  endsAt: timestamp('ends_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================================
// CARTS
// ============================================================

export const carts = pgTable('carts', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  sessionToken: varchar('session_token', { length: 255 }),
  expiresAt: timestamp('expires_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const cartItems = pgTable(
  'cart_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    cartId: uuid('cart_id')
      .notNull()
      .references(() => carts.id, { onDelete: 'cascade' }),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    variantId: uuid('variant_id')
      .notNull()
      .references(() => productVariants.id, { onDelete: 'cascade' }),
    quantity: integer('quantity').notNull().default(1),
    priceIdr: integer('price_idr').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    cartIdx: index('idx_cart_items_cart_id').on(table.cartId),
  })
);

// ============================================================
// COUPONS
// ============================================================

export const coupons = pgTable('coupons', {
  id: uuid('id').primaryKey().defaultRandom(),
  sellerId: uuid('seller_id').references(() => sellerProfiles.id, { onDelete: 'cascade' }),
  code: varchar('code', { length: 50 }).notNull().unique(),
  description: varchar('description', { length: 255 }),
  discountType: varchar('discount_type', { length: 20 }).notNull(), // 'percentage' | 'fixed_idr' | 'free_shipping'
  discountValue: integer('discount_value').notNull(),
  maxDiscountIdr: integer('max_discount_idr'),
  minOrderIdr: integer('min_order_idr').notNull().default(0),
  usageLimit: integer('usage_limit'),
  usageCount: integer('usage_count').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  startsAt: timestamp('starts_at'),
  expiresAt: timestamp('expires_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================================
// ORDERS & PAYMENTS
// ============================================================

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderNumber: varchar('order_number', { length: 50 }).notNull().unique(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    sellerId: uuid('seller_id')
      .notNull()
      .references(() => sellerProfiles.id, { onDelete: 'restrict' }),
    couponId: uuid('coupon_id').references(() => coupons.id, { onDelete: 'set null' }),
    status: varchar('status', { length: 30 }).notNull().default('pending_payment'),
    subtotalIdr: integer('subtotal_idr').notNull(),
    shippingCostIdr: integer('shipping_cost_idr').notNull().default(0),
    discountIdr: integer('discount_idr').notNull().default(0),
    totalIdr: integer('total_idr').notNull(),
    shippingAddress: jsonb('shipping_address').notNull(),
    shippingCourier: varchar('shipping_courier', { length: 50 }),
    shippingService: varchar('shipping_service', { length: 50 }),
    trackingNumber: varchar('tracking_number', { length: 100 }),
    rajaongkirWaybillResponse: jsonb('rajaongkir_waybill_response'),
    estimatedDeliveryDate: date('estimated_delivery_date'),
    notes: text('notes'),
    paymentMethod: varchar('payment_method', { length: 50 }),
    paymentChannel: varchar('payment_channel', { length: 50 }),
    isCod: boolean('is_cod').notNull().default(false),
    metadata: jsonb('metadata').default({}),
    packedAt: timestamp('packed_at'),
    shippedAt: timestamp('shipped_at'),
    deliveredAt: timestamp('delivered_at'),
    completedAt: timestamp('completed_at'),
    cancelledAt: timestamp('cancelled_at'),
    cancellationReason: text('cancellation_reason'),
    deletedAt: timestamp('deleted_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    userIdx: index('idx_orders_user_id').on(table.userId),
    sellerIdx: index('idx_orders_seller_id').on(table.sellerId),
    statusIdx: index('idx_orders_status').on(table.status),
    orderNumberIdx: index('idx_orders_order_number').on(table.orderNumber),
  })
);

export const orderItems = pgTable(
  'order_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'restrict' }),
    variantId: uuid('variant_id')
      .notNull()
      .references(() => productVariants.id, { onDelete: 'restrict' }),
    productName: varchar('product_name', { length: 255 }).notNull(),
    variantSize: varchar('variant_size', { length: 10 }).notNull(),
    variantColor: varchar('variant_color', { length: 50 }).notNull(),
    productImageUrl: text('product_image_url'),
    sku: varchar('sku', { length: 100 }).notNull(),
    quantity: integer('quantity').notNull(),
    unitPriceIdr: integer('unit_price_idr').notNull(),
    subtotalIdr: integer('subtotal_idr').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => ({
    orderIdx: index('idx_order_items_order_id').on(table.orderId),
  })
);

export const payments = pgTable(
  'payments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id')
      .notNull()
      .unique()
      .references(() => orders.id, { onDelete: 'restrict' }),
    gateway: varchar('gateway', { length: 20 }).notNull(), // 'midtrans' | 'tripay' | 'cod' | 'manual'
    gatewayTransactionId: varchar('gateway_transaction_id', { length: 255 }).unique(),
    gatewayOrderId: varchar('gateway_order_id', { length: 255 }),
    paymentType: varchar('payment_type', { length: 50 }),
    paymentChannel: varchar('payment_channel', { length: 50 }),
    amountIdr: integer('amount_idr').notNull(),
    status: varchar('status', { length: 20 }).notNull().default('pending'),
    vaNumber: varchar('va_number', { length: 100 }),
    qrCodeUrl: text('qr_code_url'),
    deeplinkUrl: text('deeplink_url'),
    expiryTime: timestamp('expiry_time'),
    paidAt: timestamp('paid_at'),
    gatewayResponse: jsonb('gateway_response').default({}),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    orderIdx: index('idx_payments_order_id').on(table.orderId),
  })
);

export const orderStatusHistories = pgTable('order_status_histories', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  previousStatus: varchar('previous_status', { length: 30 }),
  newStatus: varchar('new_status', { length: 30 }).notNull(),
  note: text('note'),
  changedByUserId: uuid('changed_by_user_id').references(() => users.id, { onDelete: 'set null' }),
  isNotified: boolean('is_notified').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const shippingTrackings = pgTable('shipping_trackings', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  trackingNumber: varchar('tracking_number', { length: 100 }).notNull(),
  courier: varchar('courier', { length: 50 }).notNull(),
  rajaongkirLastResponse: jsonb('rajaongkir_last_response'),
  currentStatus: varchar('current_status', { length: 100 }),
  currentDescription: text('current_description'),
  lastCheckedAt: timestamp('last_checked_at'),
  isDelivered: boolean('is_delivered').notNull().default(false),
  deliveredAt: timestamp('delivered_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================================
// REVIEWS, WISHLIST, NOTIFICATIONS & SUBSCRIBERS
// ============================================================

export const productReviews = pgTable('product_reviews', {
  id: uuid('id').primaryKey().defaultRandom(),
  productId: uuid('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  orderItemId: uuid('order_item_id')
    .notNull()
    .unique()
    .references(() => orderItems.id, { onDelete: 'cascade' }),
  rating: integer('rating').notNull(),
  comment: text('comment'),
  imageUrls: jsonb('image_urls').default([]),
  isVerifiedPurchase: boolean('is_verified_purchase').notNull().default(true),
  sellerReply: text('seller_reply'),
  sellerReplyAt: timestamp('seller_reply_at'),
  isVisible: boolean('is_visible').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const wishlists = pgTable('wishlists', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  productId: uuid('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const notifications = pgTable('notifications', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  type: varchar('type', { length: 50 }).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  body: text('body').notNull(),
  imageUrl: text('image_url'),
  referenceType: varchar('reference_type', { length: 50 }),
  referenceId: uuid('reference_id'),
  channel: varchar('channel', { length: 20 }).notNull().default('in_app'),
  isRead: boolean('is_read').notNull().default(false),
  readAt: timestamp('read_at'),
  metadata: jsonb('metadata').default({}),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const subscribers = pgTable('subscribers', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  source: varchar('source', { length: 50 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// ============================================================
// RELATIONS
// ============================================================

export const usersRelations = relations(users, ({ many, one }) => ({
  sessions: many(sessions),
  sellerProfile: one(sellerProfiles, {
    fields: [users.id],
    references: [sellerProfiles.userId],
  }),
  userAddresses: many(userAddresses),
  carts: many(carts),
  orders: many(orders),
  productReviews: many(productReviews),
  wishlists: many(wishlists),
  notifications: many(notifications),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  seller: one(sellerProfiles, {
    fields: [products.sellerId],
    references: [sellerProfiles.id],
  }),
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  images: many(productImages),
  variants: many(productVariants),
  reviews: many(productReviews),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  seller: one(sellerProfiles, {
    fields: [orders.sellerId],
    references: [sellerProfiles.id],
  }),
  items: many(orderItems),
  payment: one(payments, {
    fields: [orders.id],
    references: [payments.orderId],
  }),
  statusHistories: many(orderStatusHistories),
  shippingTracking: one(shippingTrackings, {
    fields: [orders.id],
    references: [shippingTrackings.orderId],
  }),
}));
