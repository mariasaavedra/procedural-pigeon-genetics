import { AboutOverlay } from './AboutOverlay';
import { ReferencesDialog } from './ReferencesDialog';

export function SiteHeader() {
  return (
    <header>
      <div className="header-actions">
        <span className="header-tagline">Field study / 001 — genetics</span>
        <AboutOverlay />
        <ReferencesDialog />
      </div>
    </header>
  );
}
