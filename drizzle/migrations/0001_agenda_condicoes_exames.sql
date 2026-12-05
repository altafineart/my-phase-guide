ALTER TABLE public.agenda_exames ADD COLUMN dois_normais boolean NOT NULL DEFAULT false;
ALTER TABLE public.agenda_exames ADD COLUMN proxima_data date;
ALTER TABLE public.profiles ADD COLUMN menstruacao_quiz text CHECK (menstruacao_quiz IN ('regular','irregular','parou'));