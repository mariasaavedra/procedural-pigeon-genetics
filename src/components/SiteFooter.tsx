const GENETICS_SOURCE_URL = 'https://learn.genetics.utah.edu/content/pigeons/';
const PIEBALD_SOURCE_URL = 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10588866/';

export function SiteFooter() {
  return (
    <footer>
      Genetics:{' '}
      <a href={GENETICS_SOURCE_URL}>University of Utah — Pigeon Breeding: Genetics at Work</a>.
      Piebald: <a href={PIEBALD_SOURCE_URL}>Maclary et al. 2023, PLoS Genetics</a>. Model: Studio
      Ochi, supplied asset. Plumage and ornaments are stylized approximations.
    </footer>
  );
}
