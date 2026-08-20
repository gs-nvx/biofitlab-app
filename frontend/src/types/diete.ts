import type { GiornoSettimana } from './allenamenti';

export type NutrienteRiferimento = 'PROTEINE' | 'CARBOIDRATI' | 'LIPIDI' | 'LIBERA';

export interface CategoriaAlimentoResponse {
  id: number;
  nome: string;
  nutrienteRiferimento: NutrienteRiferimento;
}

export interface CategoriaAlimentoRequest {
  nome: string;
  nutrienteRiferimento: NutrienteRiferimento;
}

export interface AlimentoResponse {
  id: number;
  nome: string;
  categoriaId: number;
  categoriaNome: string;
  kcal100g: number;
  proteine100g: number;
  carboidrati100g: number;
  lipidi100g: number;
}

export interface AlimentoRequest {
  nome: string;
  categoriaId: number;
  kcal100g: number;
  proteine100g: number;
  carboidrati100g: number;
  lipidi100g: number;
}

export const NUTRIENTI_RIFERIMENTO: NutrienteRiferimento[] = [
  'PROTEINE',
  'CARBOIDRATI',
  'LIPIDI',
  'LIBERA',
];

export type StatoPiano = 'ATTIVO' | 'CONCLUSO';
export type TipoPasto = 'COLAZIONE' | 'PRANZO' | 'CENA' | 'SPUNTINO';

export interface PastoAlimentoRequest {
  alimentoId: number;
  quantita: number;
}

export interface PastoAlimentoResponse extends PastoAlimentoRequest {
  id: number;
  alimentoNome: string;
}

export interface PastoRequest {
  tipoPasto: TipoPasto;
  ordine: number;
  alimenti: PastoAlimentoRequest[];
}

export interface PastoResponse extends Omit<PastoRequest, 'alimenti'> {
  id: number;
  alimenti: PastoAlimentoResponse[];
}

export interface GiornoPianoRequest {
  giornoSettimana: GiornoSettimana;
  noteGiorno?: string;
  pasti: PastoRequest[];
}

export interface GiornoPianoResponse extends Omit<GiornoPianoRequest, 'pasti'> {
  id: number;
  pasti: PastoResponse[];
}

export interface PianoAlimentareRequest {
  clienteId: number | null;
  nome: string;
  dataInizio: string;
  dataFine: string | null;
  noteGenerali?: string;
  stato: StatoPiano;
  template: boolean;
  giorni: GiornoPianoRequest[];
}

export interface PianoAlimentareResponse extends Omit<PianoAlimentareRequest, 'giorni'> {
  id: number;
  giorni: GiornoPianoResponse[];
}

export interface PianoAlimentareSummary {
  id: number;
  nome: string;
  dataInizio: string;
  dataFine: string | null;
  stato: StatoPiano;
  template: boolean;
}

export interface PianoDuplicaRequest {
  clienteId?: number;
  nome?: string;
}

export const TIPI_PASTO: TipoPasto[] = ['COLAZIONE', 'PRANZO', 'CENA', 'SPUNTINO'];