grant select, delete on public.cart_items to authenticated;

create policy "read own cart" on public.cart_items
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "delete own cart" on public.cart_items
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Tambah/ubah item lewat function, supaya harga tidak bisa dimanipulasi client.
-- p_add true = tambah jumlah, false = ganti jumlah
create function public.set_cart_item(p_product uuid, p_size text, p_quantity int, p_add boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_price numeric;
  v_discount numeric;
  v_stock int;
  v_qty int := p_quantity;
begin
  if v_user is null then raise exception 'Silakan login dulu'; end if;
  if p_quantity is null or p_quantity < 1 then raise exception 'Jumlah tidak valid'; end if;

  select p.price, v.stock into v_price, v_stock
  from public.products p
  join public.product_variants v on v.product_id = p.id
  where p.id = p_product and v.size = p_size;
  if not found then raise exception 'Ukuran tidak tersedia'; end if;

  if p_add then
    v_qty := v_qty + coalesce((select quantity from public.cart_items
      where user_id = v_user and product_id = p_product and size = p_size), 0);
  end if;
  if v_qty > v_stock then raise exception 'Stok hanya %', v_stock; end if;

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

revoke execute on function public.set_cart_item(uuid, text, int, boolean) from public, anon;
grant execute on function public.set_cart_item(uuid, text, int, boolean) to authenticated;
