export type GiornoSettimana =
  | 'LUNEDI'
  | 'MARTEDI'
  | 'MERCOLEDI'
  | 'GIOVEDI'
  | 'VENERDI'
  | 'SABATO'
  | 'DOMENICA';

export type StatoScheda = 'ATTIVA' | 'CONCLUSA';

export type GruppoMuscolare =
  | 'PETTO'
  | 'SCHIENA'
  | 'SPALLE'
  | 'BICIPITI'
  | 'TRICIPITI'
  | 'GAMBE'
  | 'GLUTEI'
  | 'ADDOME'
  | 'CARDIO'
  | 'FULL_BODY';

export interface EsercizioResponse {
  id: number;
  nome: string;
  gruppoMuscolare: GruppoMuscolare | null;
  descrizione: string | null;
  videoDisponibile: boolean;
  attrezzaturaRichiesta: string | null;
}

export interface EsercizioRequest {
  nome: string;
  gruppoMuscolare?: GruppoMuscolare;
  descrizione?: string;
  attrezzaturaRichiesta?: string;
}

export interface EsercizioGiornoRequest {
  esercizioId: number;
  ordine: number;
  serie: number;
  ripetizioni: number;
  caricoKg?: number | null;
  tempoRiposoSecondi?: number | null;
  noteAdmin?: string;
  progressioneAutomatica: boolean;
  incrementoKg?: number | null;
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
  clienteId: number | null;
  nome: string;
  dataInizio: string;
  dataFine: string | null;
  noteGenerali?: string;
  stato: StatoScheda;
  template: boolean;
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
  template: boolean;
}

export interface SchedaDuplicaRequest {
  clienteId?: number;
  nome?: string;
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