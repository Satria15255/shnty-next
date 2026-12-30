-- Pesan error database dalam bahasa Inggris (logika function tidak berubah)

create or replace function public.set_cart_item(p_product uuid, p_size text, p_quantity int, p_add boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_price numeric;
  v_discount numeric;
  v_stock int;
  v_qty int := p_quantity;
begin
  if v_user is null then raise exception 'Please log in first'; end if;
  if p_quantity is null or p_quantity < 1 then raise exception 'Invalid quantity'; end if;

  select p.price, v.stock into v_price, v_stock
  from public.products p
  join public.product_variants v on v.product_id = p.id
  where p.id = p_product and v.size = p_size;
  if not found then raise exception 'This size is not available'; end if;

  if p_add then
    v_qty := v_qty + coalesce((select quantity from public.cart_items
      where user_id = v_user and product_id = p_product and size = p_size), 0);
  end if;
  if v_qty > v_stock then raise exception 'Only % in stock', v_stock; end if;

  select coalesce(max(discount_percent), 0) into v_discount
  from public.daily_discounts where product_id = p_product and expires_at > now();

  insert into public.cart_items (user_id, product_id, size, quantity, price, discount_percent, final_price)
  values (v_user, p_product, p_size, v_qty, v_price, v_discount, v_price * (1 - v_discount / 100))
  on conflict (user_id, product_id, size) do update set
    quantity = excluded.quantity,
    price = excluded.price,
    discount_percent = excluded.discount_percent,
    final_price = excluded.final_price;
end $$;

create or replace function public.place_order(
  p_name text, p_phone text, p_address text, p_shipping text,
  p_payment text, p_voucher text default null, p_message text default null,
  p_product uuid default null, p_size text default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_order uuid := gen_random_uuid();
  v_code text := nullif(upper(trim(p_voucher)), '');
  v public.vouchers;
  i record;
  v_price numeric; v_count int := 0; v_total numeric := 0;
  v_eligible numeric; v_cut numeric := 0;
begin
  if v_user is null then raise exception 'Please log in first'; end if;
  if coalesce(trim(p_name), '') = '' or coalesce(trim(p_phone), '') = ''
     or coalesce(trim(p_address), '') = '' then
    raise exception 'Name, phone, and address are required';
  end if;
  if p_shipping is null or p_shipping not in ('JNE','JNT','TIKI') then
    raise exception 'Invalid courier';
  end if;

  -- cegah dua checkout bersamaan dari user yang sama
  perform 1 from public.profiles where id = v_user for update;

  insert into public.transactions (id, user_id, name, phone_number, status, total_products,
    total_price, message, shipping_method, shipping_address, payment_method, payment_expired_at)
  values (v_order, v_user, p_name, p_phone,
    case when p_payment = 'Transfer' then 'Pending' else 'Processing' end, 0, 0,
    p_message, p_shipping, p_address, p_payment,
    case when p_payment = 'Transfer' then now() + interval '1 hour' end);

  for i in
    select c.product_id, c.size, c.quantity, p.name, p.brand, p.image, p.price,
           va.id as variant_id, va.stock,
           coalesce((select max(d.discount_percent) from public.daily_discounts d
             where d.product_id = p.id and d.expires_at > now()), 0) as discount
    from (
      select ci.product_id, ci.size, ci.quantity from public.cart_items ci
        where p_product is null and ci.user_id = v_user
      union all
      select p_product, p_size, 1 where p_product is not null
    ) c
    join public.products p on p.id = c.product_id
    join public.product_variants va on va.product_id = c.product_id and va.size = upper(trim(c.size))
    order by va.id
    for update of va
  loop
    if i.stock < i.quantity then
      raise exception '% size %: only % left', i.name, i.size, i.stock;
    end if;
    v_price := round(i.price * (1 - i.discount / 100), 2);
    insert into public.transaction_items (transaction_id, product_id, name, brand, image, size,
      quantity, original_price, discount_percent, price_per_unit, subtotal)
    values (v_order, i.product_id, i.name, i.brand, i.image, i.size, i.quantity, i.price,
      i.discount, v_price, v_price * i.quantity);
    update public.product_variants set stock = stock - i.quantity, updated_at = now()
      where id = i.variant_id;
    v_count := v_count + i.quantity;
    v_total := v_total + v_price * i.quantity;
  end loop;

  if v_count = 0 then raise exception 'There are no products to order'; end if;
  if (select count(*) from public.transaction_items where transaction_id = v_order)
     <> (case when p_product is null
       then (select count(*) from public.cart_items where user_id = v_user) else 1 end) then
    raise exception 'A size in your cart is no longer available';
  end if;

  if v_code is not null then
    select * into v from public.vouchers where code = v_code for update;
    if not found or not v.is_active or now() not between v.start_date and v.end_date then
      raise exception 'Invalid or expired voucher';
    end if;
    if v.usage_limit is not null and v.used_count >= v.usage_limit then
      raise exception 'This voucher has been fully redeemed';
    end if;
    if v.usage_per_user is not null and (select count(*) from public.transactions
        where user_id = v_user and voucher_code = v_code
          and status not in ('Cancelled','Expired')) >= v.usage_per_user then
      raise exception 'You have reached the usage limit for this voucher';
    end if;
    select coalesce(sum(subtotal), 0) into v_eligible from public.transaction_items ti
      where ti.transaction_id = v_order and (v.scope = 'All' or exists (
        select 1 from public.voucher_products vp
        where vp.voucher_id = v.id and vp.product_id = ti.product_id));
    if v_eligible <= 0 then raise exception 'This voucher does not apply to these products'; end if;
    if v_eligible < v.min_purchase then
      raise exception 'Minimum purchase is %', v.min_purchase;
    end if;
    v_cut := case when v.discount_type = 'percentage'
      then least(v_eligible * v.discount_value / 100, coalesce(v.max_discount, v_eligible))
      else least(v.discount_value, v_eligible) end;
    v_cut := round(v_cut, 2);
    update public.vouchers set used_count = used_count + 1 where id = v.id;
  end if;

  update public.transactions set total_products = v_count, total_price = v_total,
    voucher_code = v_code, discount_amount = v_cut, final_price = v_total - v_cut
    where id = v_order;
  update public.profiles set total_orders = total_orders + 1 where id = v_user;
  if p_product is null then
    delete from public.cart_items where user_id = v_user;
  end if;
  return v_order;
end $$;

create or replace function public.pay_order(p_order uuid, p_provider text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.transactions set payment_status = 'Paid', paid_at = now(),
    status = 'Processing', transfer_provider = p_provider, updated_at = now()
  where id = p_order and user_id = auth.uid() and payment_method = 'Transfer'
    and status = 'Pending' and payment_status = 'Unpaid' and payment_expired_at > now();
  if not found then raise exception 'This order cannot be paid or has expired'; end if;
end $$;

create or replace function public.cancel_order(p_order uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_code text;
begin
  update public.transactions set status = 'Cancelled', updated_at = now()
  where id = p_order and user_id = auth.uid() and status in ('Pending','Processing')
  returning voucher_code into v_code;
  if not found then raise exception 'This order cannot be cancelled'; end if;

  update public.product_variants v set stock = v.stock + i.quantity
  from public.transaction_items i
  where i.transaction_id = p_order and v.product_id = i.product_id and v.size = i.size;

  update public.vouchers set used_count = greatest(used_count - 1, 0) where code = v_code;
end $$;

create or replace function public.confirm_received(p_order uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.transactions set status = 'Completed', updated_at = now()
  where id = p_order and user_id = auth.uid() and status = 'Delivered';
  if not found then raise exception 'The order has not been delivered yet'; end if;

  update public.products p set total_sold = p.total_sold + s.qty
  from (select product_id, sum(quantity)::int as qty from public.transaction_items
        where transaction_id = p_order group by product_id) s
  where p.id = s.product_id;

  -- 4 produk terlaris
  update public.products set is_best_seller = id in (
    select id from public.products where total_sold > 0 order by total_sold desc limit 4
  ) where true;
end $$;

create or replace function public.set_default_address(p_id uuid)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  update public.addresses set is_default = false where user_id = auth.uid() and is_default;
  update public.addresses set is_default = true where user_id = auth.uid() and id = p_id;
  if not found then raise exception 'Address not found'; end if;
end $$;

create or replace function public.set_variants(p_product uuid, p_stock jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  delete from public.product_variants where product_id = p_product and not (p_stock ? size);
  insert into public.product_variants (product_id, size, stock)
  select p_product, key, value::int from jsonb_each_text(p_stock)
  on conflict (product_id, size) do update set stock = excluded.stock, updated_at = now();
end $$;

create or replace function public.admin_set_status(p_order uuid, p_status text)
returns void language plpgsql security definer set search_path = '' as $$
declare o public.transactions;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  select * into o from public.transactions where id = p_order for update;
  if not found or not (
    (o.status = 'Processing' and p_status in ('Shipped','Cancelled')) or
    (o.status = 'Shipped' and p_status = 'Delivered') or
    (o.status = 'Pending' and p_status = 'Cancelled')
  ) then raise exception 'Invalid status change'; end if;

  update public.transactions set status = p_status, updated_at = now() where id = p_order;
  if p_status = 'Cancelled' then
    update public.product_variants v set stock = v.stock + i.quantity
    from public.transaction_items i
    where i.transaction_id = p_order and v.product_id = i.product_id and v.size = i.size;
    update public.vouchers set used_count = greatest(used_count - 1, 0) where code = o.voucher_code;
  end if;
end $$;

create or replace function public.admin_summary()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  return jsonb_build_object(
    'users', (select count(*) from public.profiles),
    'products', (select count(*) from public.products),
    'orders', (select count(*) from public.transactions),
    'revenue', (select coalesce(sum(final_price), 0) from public.transactions where status = 'Completed'),
    'sales', (select jsonb_agg(jsonb_build_object('day', d::date, 'total',
        (select coalesce(sum(final_price), 0) from public.transactions
         where status = 'Completed' and (created_at at time zone 'Asia/Jakarta')::date = d::date)) order by d)
      from generate_series((now() at time zone 'Asia/Jakarta')::date - 6,
        (now() at time zone 'Asia/Jakarta')::date, interval '1 day') d)
  );
end $$;
