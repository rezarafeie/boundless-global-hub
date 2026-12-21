DROP POLICY "Anyone can manage Black Friday discounts" ON public.black_friday_discounts;
REVOKE INSERT, UPDATE, DELETE ON public.black_friday_discounts FROM anon, authenticated;
GRANT SELECT ON public.black_friday_discounts TO anon, authenticated;
GRANT ALL ON public.black_friday_discounts TO service_role;