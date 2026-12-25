-- Hitung potongan dengan aturan yang sama persis dengan checkout,
-- lalu batalkan semua perubahannya (tidak ada pesanan yang tersimpan)
create function public.preview_order(p_voucher text, p_product uuid default null, p_size text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_result jsonb;
begin
  begin
    v_id := public.place_order('preview', 'preview', 'preview', 'JNE',
      'Cash on Delivery', p_voucher, null, p_product, p_size);
    select jsonb_build_object('discount', discount_amount, 'total', final_price)
      into v_result from public.transactions where id = v_id;
    raise exception using errcode = 'P0099';
  exception when sqlstate 'P0099' then null; -- rollback blok ini
  end;
  return v_result;
end $$;
revoke execute on function public.preview_order(text, uuid, text) from public, anon;
grant execute on function public.preview_order(text, uuid, text) to authenticated;
