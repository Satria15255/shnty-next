create function public.cancel_order(p_order uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_code text;
begin
  update public.transactions set status = 'Cancelled', updated_at = now()
  where id = p_order and user_id = auth.uid() and status in ('Pending','Processing')
  returning voucher_code into v_code;
  if not found then raise exception 'Pesanan tidak bisa dibatalkan'; end if;

  update public.product_variants v set stock = v.stock + i.quantity
  from public.transaction_items i
  where i.transaction_id = p_order and v.product_id = i.product_id and v.size = i.size;

  update public.vouchers set used_count = greatest(used_count - 1, 0) where code = v_code;
end $$;

create function public.confirm_received(p_order uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.transactions set status = 'Completed', updated_at = now()
  where id = p_order and user_id = auth.uid() and status = 'Delivered';
  if not found then raise exception 'Pesanan belum berstatus Delivered'; end if;

  update public.products p set total_sold = p.total_sold + s.qty
  from (select product_id, sum(quantity)::int as qty from public.transaction_items
        where transaction_id = p_order group by product_id) s
  where p.id = s.product_id;

  -- 4 produk terlaris
  update public.products set is_best_seller = id in (
    select id from public.products where total_sold > 0 order by total_sold desc limit 4
  ) where true;
end $$;

revoke execute on function public.cancel_order(uuid), public.confirm_received(uuid) from public, anon;
grant execute on function public.cancel_order(uuid), public.confirm_received(uuid) to authenticated;
