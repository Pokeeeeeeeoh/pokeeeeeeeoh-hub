CREATE TABLE public.gift_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number integer NOT NULL UNIQUE,
  issue_date date NOT NULL DEFAULT current_date,
  expires_at date,
  value integer NOT NULL,
  recipient_name text,
  recipient_email text,
  status text NOT NULL DEFAULT 'active',
  notes text,
  pdf_path text,
  emailed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.gift_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage gift cards" ON public.gift_cards FOR ALL TO authenticated
  USING ((select public.is_admin((select auth.uid())))) WITH CHECK ((select public.is_admin((select auth.uid()))));
CREATE TRIGGER trg_gift_cards_updated BEFORE UPDATE ON public.gift_cards FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE POLICY "Admins read gift card pdfs" ON storage.objects FOR SELECT TO authenticated USING (bucket_id='gift-cards' AND (select public.is_admin((select auth.uid()))));
CREATE POLICY "Admins upload gift card pdfs" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='gift-cards' AND (select public.is_admin((select auth.uid()))));
CREATE POLICY "Admins update gift card pdfs" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id='gift-cards' AND (select public.is_admin((select auth.uid()))));

INSERT INTO public.gift_cards (number, issue_date, expires_at, value, status, notes) SELECT n, d::date, (d::date + interval '1 year')::date, v, s, nt FROM (VALUES
(1,'2018-11-15',1500,'used','Year not recorded (assumed 2018)'),
(2,'2018-11-30',500,'active','Year not recorded (assumed 2018)'),
(3,'2018-12-19',1500,'active',NULL),(4,'2018-12-19',1500,'used',NULL),(5,'2018-12-26',750,'active',NULL),
(6,'2019-02-04',2000,'used',NULL),(7,'2019-04-18',1000,'used',NULL),(8,'2019-06-12',2000,'used',NULL),
(9,'2019-10-01',1500,'used',NULL),(10,'2019-11-16',1300,'used',NULL),(11,'2019-12-04',500,'active',NULL),
(12,'2019-12-04',2000,'used',NULL),(13,'2020-04-24',600,'used',NULL),(14,'2020-05-28',1500,'used',NULL),
(15,'2020-06-25',2000,'used',NULL),(16,'2020-07-22',2000,'used',NULL),(17,'2020-08-23',1800,'used',NULL),
(18,'2021-08-12',3200,'used',NULL),(19,'2021-08-25',1000,'used',NULL),(20,'2021-10-25',2000,'used',NULL),
(21,'2021-12-06',1750,'used',NULL),(22,'2022-07-07',2000,'used',NULL),(23,'2022-11-21',1800,'used',NULL),
(24,'2022-12-22',1500,'used',NULL),(25,'2023-02-18',1800,'used',NULL),(26,'2023-04-04',777,'used',NULL),
(27,'2023-06-05',2000,'used',NULL),(28,'2023-06-22',2000,'used',NULL),(29,'2023-07-19',1800,'used',NULL),
(30,'2023-07-21',1250,'used',NULL),(31,'2023-08-25',1500,'active',NULL),(32,'2023-10-26',2550,'used',NULL),
(33,'2023-11-03',1800,'used',NULL),(34,'2023-12-10',1000,'active',NULL),(35,'2023-12-20',1337,'used',NULL),
(36,'2024-01-27',1200,'used',NULL),(37,'2024-04-22',3700,'used',NULL),(38,'2024-08-09',2000,'used',NULL),
(39,'2024-12-04',775,'active',NULL),(40,'2024-01-09',500,'active','Recorded as 9/01/2024 (maybe 2025?)'),
(41,'2025-08-07',1800,'used',NULL),(42,'2025-09-21',1500,'used',NULL),(43,'2026-01-23',1800,'used',NULL),
(44,'2026-01-30',1500,'active','Marked "No ??" in old list — check'),(45,'2026-05-17',1800,'used',NULL),
(46,'2026-07-18',800,'active',NULL)
) AS t(n,d,v,s,nt);