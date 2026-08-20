export interface AnteprimaFattura {
  imponibile: number;
  cassaEnpab: number;
  iva: number;
  bollo: number;
  totale: number;
}

/**
 * Replica lato client la formula di calcolo del backend, SOLO per anteprima UX
 * durante la composizione della fattura. Il valore autorevole/persistito resta
 * sempre quello restituito da DocumentoResponse dopo il salvataggio.
 */
export function calcolaAnteprimaFattura(
  righe: { importo: number }[],
  applicaEnpab: boolean,
  regimeForfettario: boolean,
  aliquotaIva: number | null | undefined,
): AnteprimaFattura {
  const imponibile = righe.reduce((sum, r) => sum + (r.importo || 0), 0);
  const cassaEnpab = applicaEnpab ? imponibile * 0.04 : 0;
  const iva = regimeForfettario ? 0 : (imponibile + cassaEnpab) * ((aliquotaIva ?? 0) / 100);
  const totaleAnteBollo = imponibile + cassaEnpab + iva;
  const bollo = regimeForfettario && totaleAnteBollo > 77.47 ? 2 : 0;
  const totale = totaleAnteBollo + bollo;

  return { imponibile, cassaEnpab, iva, bollo, totale };
}