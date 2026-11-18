const GENETICS_SOURCE_URL = 'https://learn.genetics.utah.edu/content/pigeons/';

export function SiteFooter() {
  return (
    <footer>
      Genetics:{' '}
      <a href={GENETICS_SOURCE_URL}>University of Utah — Pigeon Breeding: Genetics at Work</a>.
      Model: Studio Ochi, supplied asset. Plumage and ornaments are stylized approximations.
    </footer>
  );
}
