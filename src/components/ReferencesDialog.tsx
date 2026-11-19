import { InfoDialog } from './InfoDialog';
import { References } from './References';
import { SiteCredit } from './SiteFooter';

/**
 * Mobile only: the references and credit in a modal. On desktop they live under the
 * viewer and in the footer, so the button is hidden.
 */
export function ReferencesDialog() {
  return (
    <InfoDialog
      label="References"
      title="References and credits"
      buttonClassName="references-button hidden max-[760px]:inline-flex"
    >
      <References />
      <p className="note">
        <SiteCredit />
      </p>
    </InfoDialog>
  );
}
