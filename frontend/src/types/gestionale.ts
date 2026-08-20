export type TipoConsumoPacchetto = 'A_INCONTRI' | 'A_DURATA' | 'INCONTRO_SINGOLO';
export type StatoEffettivoAcquisto = 'ATTIVO' | 'TERMINATO' | 'ANNULLATO';

export interface PacchettoResponse {
  id: number;
  nome: string;
  descrizione: string | null;
  prezzoListino: number;
  diciturafattura: string | null;
  tipoConsumo: TipoConsumoPacchetto;
  numeroIncontriInclusi: number | null;
  durataMesi: number | null;
}

export interface PacchettoRequest {
  nome: string;
  descrizione?: string;
  prezzoListino: number;
  diciturafattura?: string;
  tipoConsumo: TipoConsumoPacchetto;
  numeroIncontriInclusi?: number;
  durataMesi?: number;
}

export interface AcquistoPacchettoResponse {
  id: number;
  clienteId: number;
  pacchettoId: number;
  pacchettoNome: string;
  tipoConsumo: TipoConsumoPacchetto;
  prezzoPattuito: number;
  dataAcquisto: string;
  incontriTotali: number | null;
  incontriResidui: number | null;
  dataScadenza: string | null;
  statoEffettivo: StatoEffettivoAcquisto;
}

export interface AcquistoRequest {
  clienteId: number;
  pacchettoId: number;
  prezzoPattuito: number;
  dataAcquisto: string;
}

export const TIPI_CONSUMO_PACCHETTO: TipoConsumoPacchetto[] = ['A_INCONTRI', 'A_DURATA', 'INCONTRO_SINGOLO'];

export type StatoPagamento = 'PAGATA' | 'NON_PAGATA';

export interface DocumentoRigaRequest {
  acquistoPacchettoId: number;
  descrizione?: string;
  importo: number;
}

export interface DocumentoRigaResponse extends DocumentoRigaRequest {
  id: number;
}

export interface DocumentoRequest {
  clienteId: number;
  dataEmissione: string;
  regimeForfettario: boolean;
  applicaEnpab: boolean;
  aliquotaIva?: number;
  noteAdmin?: string;
  righe: DocumentoRigaRequest[];
}

export interface DocumentoResponse {
  id: number;
  numeroProgressivo: string;
  clienteId: number;
  clienteNome: string;
  dataEmissione: string;
  regimeForfettario: boolean;
  applicaEnpab: boolean;
  aliquotaIva: number | null;
  noteAdmin: string | null;
  statoPagamento: StatoPagamento;
  imponibile: number;
  cassaEnpab: number;
  iva: number;
  bollo: number;
  totale: number;
  righe: DocumentoRigaResponse[];
}

export interface DocumentiListParams {
  page: number;
  size: number;
  clienteId?: number;
  statoPagamento?: StatoPagamento;
  anno?: number;
  dataDa?: string;
  dataA?: string;
}

export interface DashboardFatturato {
  totale: number;
  incassato: number;
  daIncassare: number;
  numeroFatture: number;
}

export interface AcquistoInScadenza {
  acquistoId: number;
  clienteId: number;
  clienteNome: string;
  pacchettoNome: string;
  dataScadenza: string;
  giorniRimanenti: number;
}

export interface DashboardResponse {
  clientiAttivi: number;
  clientiSospesi: number;
  clientiCessati: number;
  fatturato: DashboardFatturato;
  acquistiInScadenza: AcquistoInScadenza[];
}

export interface DashboardParams {
  dataDa?: string;
  dataA?: string;
  giorniScadenza?: number;
}