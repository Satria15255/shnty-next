grant select, insert, delete on public.favorites to authenticated;
create policy "own favorites" on public.favorites for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- hanya nama & telepon yang bisa diubah; role tidak bisa disentuh client
grant update (name, phone_number) on public.profiles to authenticated;
create policy "update own profile" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

grant insert, update, delete on public.addresses to authenticated;
create policy "write own addresses" on public.addresses for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create function public.set_default_address(p_id uuid)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  update public.addresses set is_default = false where user_id = auth.uid() and is_default;
  update public.addresses set is_default = true where user_id = auth.uid() and id = p_id;
  if not found then raise exception 'Alamat tidak ditemukan'; end if;
end $$;
