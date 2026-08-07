export type GiornoSettimana =
  | 'LUNEDI'
  | 'MARTEDI'
  | 'MERCOLEDI'
  | 'GIOVEDI'
  | 'VENERDI'
  | 'SABATO'
  | 'DOMENICA';

export type StatoScheda = 'ATTIVA' | 'CONCLUSA';

export interface EsercizioResponse {
  id: number;
  nome: string;
  gruppoMuscolare: string | null;
  descrizione: string | null;
  videoDisponibile: boolean;
  attrezzaturaRichiesta: string | null;
}

export interface EsercizioRequest {
  nome: string;
  gruppoMuscolare?: string;
  descrizione?: string;
  attrezzaturaRichiesta?: string;
}

export interface EsercizioGiornoRequest {
  esercizioId: number;
  ordine: number;
  serie: number;
  ripetizioni: number;
  caricoKg?: number;
  tempoRiposoSecondi?: number;
  noteAdmin?: string;
}

export interface EsercizioGiornoResponse extends EsercizioGiornoRequest {
  id: number;
  esercizioNome: string;
}

export interface GiornoAllenamentoRequest {
  nomeGiorno: string;
  giornoSettimana: GiornoSettimana;
  esercizi: EsercizioGiornoRequest[];
}

export interface GiornoAllenamentoResponse extends Omit<GiornoAllenamentoRequest, 'esercizi'> {
  id: number;
  esercizi: EsercizioGiornoResponse[];
}

export interface SchedaAllenamentoRequest {
  clienteId: number;
  nome: string;
  dataInizio: string;
  dataFine: string | null;
  noteGenerali?: string;
  stato: StatoScheda;
  giorni: GiornoAllenamentoRequest[];
}

export interface SchedaAllenamentoResponse extends Omit<SchedaAllenamentoRequest, 'giorni'> {
  id: number;
  giorni: GiornoAllenamentoResponse[];
}

export interface SchedaAllenamentoSummary {
  id: number;
  nome: string;
  dataInizio: string;
  dataFine: string | null;
  stato: StatoScheda;
}

export const GIORNI_SETTIMANA: GiornoSettimana[] = [
  'LUNEDI',
  'MARTEDI',
  'MERCOLEDI',
  'GIOVEDI',
  'VENERDI',
  'SABATO',
  'DOMENICA',
];