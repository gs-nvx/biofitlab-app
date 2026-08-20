export type StatoCliente = 'ATTIVO' | 'SOSPESO' | 'CESSATO';

export interface ClienteResponse {
  id: number;
  email: string;
  nome: string;
  cognome: string;
  dataInizioCollaborazione: string | null;
  noteAdmin: string | null;
  stato: StatoCliente;
  codiceFiscale: string | null;
  partitaIva: string | null;
  indirizzo: string | null;
  citta: string | null;
  cap: string | null;
  provincia: string | null;
  pec: string | null;
  codiceSdi: string | null;
}

export interface CreateClienteRequest {
  email: string;
  password: string;
  nome: string;
  cognome: string;
  dataInizioCollaborazione?: string;
  noteAdmin?: string;
}

export interface UpdateClienteRequest {
  nome: string;
  cognome: string;
  dataInizioCollaborazione?: string | null;
  noteAdmin?: string;
  stato: StatoCliente;
  codiceFiscale?: string;
  partitaIva?: string;
  indirizzo?: string;
  citta?: string;
  cap?: string;
  provincia?: string;
  pec?: string;
  codiceSdi?: string;
}