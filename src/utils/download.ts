import type { Genotype, Phenotype } from '../types/genetics';

/** Delay before releasing the object URL, so the browser has time to start the download. */
const REVOKE_DELAY_MS = 1000;

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}

export interface GenotypeExport {
  version: 1;
  /** The seed that reproduces this genotype, or null if it was edited or bred. */
  seed: number | null;
  genotype: Genotype;
  phenotype: Phenotype;
}

export function downloadGenotype(data: Omit<GenotypeExport, 'version'>) {
  const payload: GenotypeExport = { version: 1, ...data };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  downloadBlob(blob, 'pigeon-genotype.json');
}
