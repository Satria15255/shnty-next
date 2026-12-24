create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

grant insert, update, delete on public.products, public.product_variants to authenticated;
create policy "admin write" on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admin write" on public.product_variants for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admin read" on public.transactions for select to authenticated using (public.is_admin());
create policy "admin read" on public.transaction_items for select to authenticated using (public.is_admin());

-- stok: {"S": 10, "M": 5}. Ukuran yang tidak disebut akan dihapus
create function public.set_variants(p_product uuid, p_stock jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Khusus admin'; end if;
  delete from public.product_variants where product_id = p_product and not (p_stock ? size);
  insert into public.product_variants (product_id, size, stock)
  select p_product, key, value::int from jsonb_each_text(p_stock)
  on conflict (product_id, size) do update set stock = excluded.stock, updated_at = now();
end $$;

create function public.admin_set_status(p_order uuid, p_status text)
returns void language plpgsql security definer set search_path = '' as $$
declare o public.transactions;
begin
  if not public.is_admin() then raise exception 'Khusus admin'; end if;
  select * into o from public.transactions where id = p_order for update;
  if not found or not (
    (o.status = 'Processing' and p_status in ('Shipped','Cancelled')) or
    (o.status = 'Shipped' and p_status = 'Delivered') or
    (o.status = 'Pending' and p_status = 'Cancelled')
  ) then raise exception 'Perubahan status tidak valid'; end if;

  update public.transactions set status = p_status, updated_at = now() where id = p_order;
  if p_status = 'Cancelled' then
    update public.product_variants v set stock = v.stock + i.quantity
    from public.transaction_items i
    where i.transaction_id = p_order and v.product_id = i.product_id and v.size = i.size;
    update public.vouchers set used_count = greatest(used_count - 1, 0) where code = o.voucher_code;
  end if;
end $$;

revoke execute on function public.admin_set_status(uuid, text), public.set_variants(uuid, jsonb) from public, anon;
grant execute on function public.admin_set_status(uuid, text), public.set_variants(uuid, jsonb) to authenticated;
