import type { GiornoSettimana } from './allenamenti';

export type TipoAppuntamento = 'ONBOARDING' | 'VISITA_MISURE' | 'ALLENAMENTO_STUDIO' | 'ALTRO' | 'BLOCCO';
export type StatoAppuntamento = 'RICHIESTO' | 'CONFERMATO' | 'RIFIUTATO' | 'ANNULLATO' | 'COMPLETATO';

export interface DisponibilitaResponse {
  id: number;
  giornoSettimana: GiornoSettimana;
  oraInizio: string;
  oraFine: string;
}

export interface DisponibilitaRequest {
  giornoSettimana: GiornoSettimana;
  oraInizio: string;
  oraFine: string;
}

export interface AppuntamentoResponse {
  id: number;
  clienteId: number | null;
  clienteNome: string | null;
  acquistoPacchettoId: number | null;
  pacchettoNome: string | null;
  tipo: TipoAppuntamento;
  dataOraInizio: string;
  dataOraFine: string;
  stato: StatoAppuntamento;
  note: string | null;
}

export interface AppuntamentoRequest {
  clienteId?: number;
  acquistoPacchettoId?: number;
  tipo: TipoAppuntamento;
  dataOraInizio: string;
  durataMinuti: number;
  note?: string;
}

export interface AppuntamentiListParams {
  page: number;
  size: number;
  clienteId?: number;
  stato?: StatoAppuntamento;
  dataDa: string;
  dataA: string;
}

export const TIPI_APPUNTAMENTO: TipoAppuntamento[] = [
  'ONBOARDING',
  'VISITA_MISURE',
  'ALLENAMENTO_STUDIO',
  'ALTRO',
  'BLOCCO',
];

export const STATI_APPUNTAMENTO: StatoAppuntamento[] = [
  'RICHIESTO',
  'CONFERMATO',
  'RIFIUTATO',
  'ANNULLATO',
  'COMPLETATO',
];