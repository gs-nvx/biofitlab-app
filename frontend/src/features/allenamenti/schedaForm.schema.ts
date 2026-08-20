import { z } from 'zod';

export const esercizioGiornoSchema = z.object({
  esercizioId: z.string().min(1, 'Seleziona un esercizio'),
  serie: z.number({ error: 'Campo obbligatorio' }).min(1, 'Minimo 1'),
  ripetizioni: z.number({ error: 'Campo obbligatorio' }).min(1, 'Minimo 1'),
  caricoKg: z.number().nullable().optional(),
  tempoRiposoSecondi: z.number().nullable().optional(),
  noteAdmin: z.string().optional(),
  progressioneAutomatica: z.boolean(),
  incrementoKg: z.number().nullable().optional(),
});

export const giornoSchema = z.object({
  nomeGiorno: z.string().min(1, 'Campo obbligatorio'),
  giornoSettimana: z.enum([
    'LUNEDI',
    'MARTEDI',
    'MERCOLEDI',
    'GIOVEDI',
    'VENERDI',
    'SABATO',
    'DOMENICA',
  ]),
  esercizi: z.array(esercizioGiornoSchema).min(1, 'Aggiungi almeno un esercizio'),
});

export const schedaFormSchema = z.object({
  nome: z.string().min(1, 'Campo obbligatorio'),
  dataInizio: z.string().min(1, 'Campo obbligatorio'),
  dataFine: z.string().nullable().optional(),
  noteGenerali: z.string().optional(),
  stato: z.enum(['ATTIVA', 'CONCLUSA']),
  giorni: z.array(giornoSchema).min(1, 'Aggiungi almeno un giorno'),
});

export type SchedaFormValues = z.infer<typeof schedaFormSchema>;