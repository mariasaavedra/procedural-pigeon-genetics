/** Model credit and the note about stylization and assumptions. */
export function SiteCredit() {
  return (
    <>
      Model: Studio Ochi, supplied asset. Plumage and ornaments are stylized approximations. Where
      the sources leave a rule open, the app makes an assumption and says so in the genotype
      editor.
    </>
  );
}

/** Page footer. Hidden on mobile, where the credit lives in the drawer instead. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <SiteCredit />
    </footer>
  );
}
