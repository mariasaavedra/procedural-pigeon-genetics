import { useRef, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface InfoDialogProps {
  /** Text on the button that opens the dialog. */
  label: string;
  /** Accessible name for the dialog. */
  title: string;
  /** Extra class for the opening button (e.g. to hide it at some breakpoints). */
  buttonClassName?: string;
  children: ReactNode;
}

/** A button that opens its content in a modal. Esc, the backdrop and Close all dismiss it. */
export function InfoDialog({ label, title, buttonClassName, children }: InfoDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <Button
        variant="dark"
        size="sm"
        className={buttonClassName}
        onClick={() => dialogRef.current?.showModal()}
      >
        {label}
      </Button>
      <dialog
        ref={dialogRef}
        className="info-dialog"
        aria-label={title}
        // A click on the backdrop lands on the dialog element itself; clicks inside land on children.
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        {children}
        <Button variant="dark" size="sm" onClick={() => dialogRef.current?.close()}>
          Close
        </Button>
      </dialog>
    </>
  );
}
