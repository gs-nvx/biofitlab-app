import { z } from 'zod';

export const documentoRigaSchema = z.object({
  acquistoPacchettoId: z.number(),
  descrizione: z.string().optional(),
  importo: z.number({ error: 'Campo obbligatorio' }).min(0.01, 'Deve essere maggiore di zero'),
});

export const documentoFormSchema = z
  .object({
    clienteId: z.string().min(1, 'Seleziona un cliente'),
    dataEmissione: z.string().min(1, 'Campo obbligatorio'),
    regimeForfettario: z.boolean(),
    applicaEnpab: z.boolean(),
    aliquotaIva: z.number().nullable().optional(),
    noteAdmin: z.string().optional(),
    righe: z.array(documentoRigaSchema).min(1, 'Seleziona almeno un acquisto'),
  })
  .superRefine((data, ctx) => {
    if (!data.regimeForfettario && (data.aliquotaIva === null || data.aliquotaIva === undefined)) {
      ctx.addIssue({
        code: 'custom',
        path: ['aliquotaIva'],
        message: "Obbligatoria se non in regime forfettario",
      });
    }
  });

export type DocumentoFormValues = z.infer<typeof documentoFormSchema>;