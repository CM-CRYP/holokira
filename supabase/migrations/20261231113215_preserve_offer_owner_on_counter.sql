create function private.hk_keep_member() returns trigger language plpgsql set search_path='' as $$begin new.member:=old.member;return new;end$$;
create trigger preserve_owner before update of member on public.hk_offers for each row execute function private.hk_keep_member();
