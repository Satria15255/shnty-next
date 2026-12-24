grant insert, update on public.vouchers to authenticated;
grant select on public.vouchers to authenticated;
grant select, insert, delete on public.voucher_products to authenticated;
-- hanya admin yang bisa melihat/mengubah voucher (checkout tetap lewat function)
create policy "admin only" on public.vouchers for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admin only" on public.voucher_products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admin read" on public.profiles for select to authenticated using (public.is_admin());

create function public.admin_summary()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Khusus admin'; end if;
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
revoke execute on function public.admin_summary() from public, anon;
grant execute on function public.admin_summary() to authenticated;
