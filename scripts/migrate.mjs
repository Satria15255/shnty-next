// MongoDB -> Supabase. Aman dijalankan ulang (upsert).
import { MongoClient } from "mongodb";
import { createClient } from "@supabase/supabase-js";

const { MONGO_URI, SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
const sb = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});
const mongo = new MongoClient(MONGO_URI);
await mongo.connect();
const all = (name) => mongo.db().collection(name).find().toArray();

const ok = ({ data, error }) => {
  if (error) throw error;
  return data;
};
const id = (v) => (v ? String(v) : null);
const up = (s) =>
  String(s ?? "One Size")
    .trim()
    .toUpperCase();
const stamps = (d) => ({
  created_at: d.createdAt ?? new Date(),
  updated_at: d.updatedAt ?? new Date(),
});
const save = async (table, row, onConflict = "legacy_id") =>
  ok(await sb.from(table).upsert(row, { onConflict }).select().single());
const skip = (what, doc) => console.warn(`SKIP ${what}: ${doc._id}`);

const userMap = new Map();
const productMap = new Map();

// 1. Users + alamat
const users = await all("users");
const authByEmail = new Map();
for (let page = 1; ; page++) {
  const list = ok(await sb.auth.admin.listUsers({ page, perPage: 1000 })).users;
  list.forEach((u) => authByEmail.set(u.email, u.id));
  if (list.length < 1000) break;
}
for (const u of users) {
  const email = u.email.trim().toLowerCase();
  let uid = authByEmail.get(email);
  if (!uid) {
    uid = ok(
      await sb.auth.admin.createUser({
        email,
        password_hash: u.password,
        email_confirm: true,
        user_metadata: { name: u.name },
      }),
    ).user.id;
  }
  await save(
    "profiles",
    {
      id: uid,
      legacy_id: id(u._id),
      name: u.name,
      phone_number: u.phoneNumber ?? "",
      role: u.role ?? "user",
      total_orders: u.totalOrders ?? 0,
      ...stamps(u),
    },
    "id",
  );
  userMap.set(id(u._id), uid);

  let hasDefault = false;
  for (const a of u.address ?? []) {
    const isDefault = Boolean(a.isDefault) && !hasDefault;
    hasDefault ||= isDefault;
    await save("addresses", {
      legacy_id: id(a._id),
      user_id: uid,
      label: a.label ?? "Home",
      full_name: a.fullName ?? "",
      phone: a.phone ?? "",
      country: a.country ?? "",
      city: a.city ?? "",
      specific_address: a.specificAddress ?? "",
      is_default: isDefault,
    });
  }
}

// 2. Produk
for (const p of await all("products")) {
  const row = await save("products", {
    legacy_id: id(p._id),
    name: p.name,
    brand: p.brand,
    price: p.price,
    category: p.category,
    type: p.type,
    material: p.material,
    color: p.color,
    image: p.image,
    description: p.description ?? "",
    total_sold: p.totalSold ?? 0,
    is_best_seller: p.isBestSeller ?? false,
    created_by: userMap.get(id(p.createdBy)) ?? null,
    ...stamps(p),
  });
  productMap.set(id(p._id), row.id);
}

// 3. Variant
for (const v of await all("productvariants")) {
  const product_id = productMap.get(id(v.product));
  if (!product_id) {
    skip("variant", v);
    continue;
  }
  await save("product_variants", {
    legacy_id: id(v._id),
    product_id,
    size: up(v.size),
    stock: v.stock ?? 0,
    ...stamps(v),
  });
}

// 4. Diskon harian
for (const d of await all("dailydiscounts")) {
  const product_id = productMap.get(id(d.productId));
  if (!product_id) {
    skip("discount", d);
    continue;
  }
  await save("daily_discounts", {
    legacy_id: id(d._id),
    product_id,
    discount_percent: d.discountPercent ?? 30,
    discount_price: d.discountPrice,
    expires_at: d.expiresAt,
  });
}

// 5. Favorit
for (const u of users) {
  for (const fav of u.favorites ?? []) {
    const product_id = productMap.get(id(fav));
    if (product_id)
      await save(
        "favorites",
        { user_id: userMap.get(id(u._id)), product_id },
        "user_id,product_id",
      );
  }
}

// 6. Cart (item kembar digabung)
const cartRows = new Map();
for (const c of await all("carts")) {
  const user_id = userMap.get(id(c.userId));
  if (!user_id) {
    skip("cart", c);
    continue;
  }
  for (const i of c.items ?? []) {
    const product_id = productMap.get(id(i.productId));
    if (!product_id) continue;
    const size = i.size ?? "One Size";
    const key = `${user_id}|${product_id}|${size}`;
    const prev = cartRows.get(key)?.quantity ?? 0;
    cartRows.set(key, {
      user_id,
      product_id,
      size,
      quantity: prev + (i.quantity ?? 1),
      price: i.price,
      discount_percent: i.discountPercent ?? 0,
      final_price: i.finalPrice,
    });
  }
}
for (const row of cartRows.values())
  await save("cart_items", row, "user_id,product_id,size");

// 7. Voucher
for (const v of await all("vouchers")) {
  const row = await save("vouchers", {
    legacy_id: id(v._id),
    code: up(v.code),
    description: v.description ?? "",
    discount_type: v.discount.type,
    discount_value: v.discount.value,
    min_purchase: v.minPurchase ?? 0,
    max_discount: v.maxDiscount ?? null,
    usage_limit: v.usage?.limit ?? null,
    used_count: v.usage?.usedCount ?? 0,
    usage_per_user: v.usagePerUser ?? null,
    start_date: v.validity.startDate,
    end_date: v.validity.endDate,
    scope: v.scope?.type ?? "All",
    is_active: v.isActive ?? true,
    ...stamps(v),
  });
  for (const pid of v.scope?.products ?? []) {
    const product_id = productMap.get(id(pid));
    if (product_id)
      await save(
        "voucher_products",
        { voucher_id: row.id, product_id },
        "voucher_id,product_id",
      );
  }
}

// 8. Transaksi + item
for (const t of await all("transactions")) {
  const user_id = userMap.get(id(t.user));
  if (!user_id) {
    skip("transaction", t);
    continue;
  }
  const row = await save("transactions", {
    legacy_id: id(t._id),
    user_id,
    name: t.name,
    phone_number: t.phoneNumber,
    status: t.status,
    total_products: t.totalProducts,
    total_price: t.totalPrice,
    voucher_code: t.voucherCode || null,
    discount_amount: t.discountAmount ?? 0,
    final_price: t.finalPrice ?? t.totalPrice,
    message: t.message,
    shipping_method: t.shippingMethod,
    shipping_address: t.shippingAddress,
    payment_method: t.paymentMethod,
    transfer_provider: t.transferProvider || null,
    payment_status: t.paymentStatus ?? "Unpaid",
    payment_expired_at: t.paymentExpiredAt ?? null,
    paid_at: t.paidAt ?? null,
    ...stamps(t),
  });
  ok(await sb.from("transaction_items").delete().eq("transaction_id", row.id));
  const items = (t.products ?? []).map((i) => ({
    transaction_id: row.id,
    product_id: productMap.get(id(i.product)) ?? null,
    name: i.name,
    brand: i.brand,
    image: i.image,
    size: up(i.size),
    quantity: i.quantity,
    original_price: i.originalPrice ?? i.pricePerUnit,
    discount_percent: i.discountPercent ?? 0,
    price_per_unit: i.pricePerUnit,
    subtotal: i.subtotal,
  }));
  if (items.length) ok(await sb.from("transaction_items").insert(items));
}

console.log("Migrasi selesai");
await mongo.close();
