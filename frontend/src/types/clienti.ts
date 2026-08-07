export type StatoCliente = 'ATTIVO' | 'SOSPESO' | 'CESSATO';

export interface ClienteResponse {
  id: number;
  email: string;
  nome: string;
  cognome: string;
  dataInizioCollaborazione: string | null;
  noteAdmin: string | null;
  stato: StatoCliente;
}

export interface CreateClienteRequest {
  email: string;
  password: string;
  nome: string;
  cognome: string;
  dataInizioCollaborazione?: string;
  noteAdmin?: string;
}