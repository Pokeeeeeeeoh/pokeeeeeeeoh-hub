CREATE SEQUENCE public.gift_card_number_seq AS integer MINVALUE 1;
SELECT setval('public.gift_card_number_seq', GREATEST(49, COALESCE((SELECT MAX(number) FROM public.gift_cards), 0)), true);
REVOKE ALL ON SEQUENCE public.gift_card_number_seq FROM PUBLIC, anon, authenticated;
GRANT ALL ON SEQUENCE public.gift_card_number_seq TO service_role;
CREATE FUNCTION public.assign_gift_card_number() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF TG_OP = 'INSERT' THEN
  NEW.number := nextval('public.gift_card_number_seq');
 ELSIF NEW.number IS DISTINCT FROM OLD.number THEN
  RAISE EXCEPTION 'Gift card numbers cannot be changed';
 END IF;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.assign_gift_card_number() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER gift_card_permanent_number BEFORE INSERT OR UPDATE OF number ON public.gift_cards FOR EACH ROW EXECUTE FUNCTION public.assign_gift_card_number();
CREATE FUNCTION public.get_next_gift_card_number() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE next_number integer;
BEGIN
 IF NOT public.is_admin(auth.uid()) THEN RAISE EXCEPTION 'Forbidden'; END IF;
 SELECT CASE WHEN is_called THEN last_value + 1 ELSE last_value END INTO next_number FROM public.gift_card_number_seq;
 RETURN next_number;
END;
$$;
REVOKE ALL ON FUNCTION public.get_next_gift_card_number() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_next_gift_card_number() TO authenticated;
COMMENT ON SEQUENCE public.gift_card_number_seq IS 'Permanent issued-number high water mark; includes historical deleted card 49. Never reset or derive from remaining cards.';