import { z } from 'zod';

export const pastoAlimentoSchema = z.object({
  alimentoId: z.string().min(1, 'Seleziona un alimento'),
  quantita: z.number({ error: 'Campo obbligatorio' }).min(1, 'Minimo 1g'),
});

export const pastoSchema = z.object({
  tipoPasto: z.enum(['COLAZIONE', 'PRANZO', 'CENA', 'SPUNTINO']),
  alimenti: z.array(pastoAlimentoSchema).min(1, 'Aggiungi almeno un alimento'),
});

export const giornoPianoSchema = z.object({
  giornoSettimana: z.enum([
    'LUNEDI',
    'MARTEDI',
    'MERCOLEDI',
    'GIOVEDI',
    'VENERDI',
    'SABATO',
    'DOMENICA',
  ]),
  noteGiorno: z.string().optional(),
  pasti: z.array(pastoSchema).min(1, 'Aggiungi almeno un pasto'),
});

export const pianoFormSchema = z.object({
  nome: z.string().min(1, 'Campo obbligatorio'),
  dataInizio: z.string().min(1, 'Campo obbligatorio'),
  dataFine: z.string().nullable().optional(),
  noteGenerali: z.string().optional(),
  stato: z.enum(['ATTIVO', 'CONCLUSO']),
  giorni: z.array(giornoPianoSchema).min(1, 'Aggiungi almeno un giorno'),
});

export type PianoFormValues = z.infer<typeof pianoFormSchema>;