grant select on public.transactions, public.transaction_items, public.addresses to authenticated;
create policy "read own orders" on public.transactions for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "read own order items" on public.transaction_items for select to authenticated
  using (exists (select 1 from public.transactions t
    where t.id = transaction_id and t.user_id = (select auth.uid())));
create policy "read own addresses" on public.addresses for select to authenticated
  using ((select auth.uid()) = user_id);

create function public.place_order(
  p_name text, p_phone text, p_address text, p_shipping text,
  p_payment text, p_voucher text default null, p_message text default null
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
  if v_user is null then raise exception 'Silakan login dulu'; end if;
  if coalesce(trim(p_name), '') = '' or coalesce(trim(p_phone), '') = ''
     or coalesce(trim(p_address), '') = '' then
    raise exception 'Nama, telepon, dan alamat wajib diisi';
  end if;
  if p_shipping is null or p_shipping not in ('JNE','JNT','TIKI') then
    raise exception 'Kurir tidak valid';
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
    from public.cart_items c
    join public.products p on p.id = c.product_id
    join public.product_variants va on va.product_id = c.product_id and va.size = upper(trim(c.size))
    where c.user_id = v_user
    order by va.id
    for update of va
  loop
    if i.stock < i.quantity then
      raise exception '% ukuran % hanya tersisa %', i.name, i.size, i.stock;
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

  if v_count = 0 then raise exception 'Keranjang kosong'; end if;
  if (select count(*) from public.transaction_items where transaction_id = v_order)
     <> (select count(*) from public.cart_items where user_id = v_user) then
    raise exception 'Ada item keranjang yang ukurannya sudah tidak tersedia';
  end if;

  if v_code is not null then
    select * into v from public.vouchers where code = v_code for update;
    if not found or not v.is_active or now() not between v.start_date and v.end_date then
      raise exception 'Voucher tidak valid atau kedaluwarsa';
    end if;
    if v.usage_limit is not null and v.used_count >= v.usage_limit then
      raise exception 'Kuota voucher habis';
    end if;
    if v.usage_per_user is not null and (select count(*) from public.transactions
        where user_id = v_user and voucher_code = v_code
          and status not in ('Cancelled','Expired')) >= v.usage_per_user then
      raise exception 'Batas pemakaian voucher sudah tercapai';
    end if;
    select coalesce(sum(subtotal), 0) into v_eligible from public.transaction_items ti
      where ti.transaction_id = v_order and (v.scope = 'All' or exists (
        select 1 from public.voucher_products vp
        where vp.voucher_id = v.id and vp.product_id = ti.product_id));
    if v_eligible <= 0 then raise exception 'Voucher tidak berlaku untuk produk ini'; end if;
    if v_eligible < v.min_purchase then
      raise exception 'Minimal belanja %', v.min_purchase;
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
  delete from public.cart_items where user_id = v_user;
  return v_order;
end $$;

-- simulasi pembayaran, sama seperti aplikasi lama
create function public.pay_order(p_order uuid, p_provider text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.transactions set payment_status = 'Paid', paid_at = now(),
    status = 'Processing', transfer_provider = p_provider, updated_at = now()
  where id = p_order and user_id = auth.uid() and payment_method = 'Transfer'
    and status = 'Pending' and payment_status = 'Unpaid' and payment_expired_at > now();
  if not found then raise exception 'Pesanan tidak bisa dibayar atau sudah kedaluwarsa'; end if;
end $$;

-- batalkan pesanan transfer yang lewat waktu, kembalikan stok & kuota voucher
create function public.expire_orders()
returns void language plpgsql security definer set search_path = '' as $$
declare o record; i record;
begin
  for o in
    update public.transactions set status = 'Expired', payment_status = 'Expired', updated_at = now()
    where status = 'Pending' and payment_status = 'Unpaid' and payment_method = 'Transfer'
      and payment_expired_at <= now()
    returning id, voucher_code
  loop
    for i in select product_id, size, quantity from public.transaction_items where transaction_id = o.id
    loop
      update public.product_variants set stock = stock + i.quantity
        where product_id = i.product_id and size = i.size;
    end loop;
    update public.vouchers set used_count = greatest(used_count - 1, 0) where code = o.voucher_code;
  end loop;
end $$;

revoke execute on function public.place_order(text,text,text,text,text,text,text),
  public.pay_order(uuid,text), public.expire_orders() from public, anon, authenticated;
grant execute on function public.place_order(text,text,text,text,text,text,text),
  public.pay_order(uuid,text) to authenticated;

select cron.schedule('expire-orders', '* * * * *', 'select public.expire_orders()');
