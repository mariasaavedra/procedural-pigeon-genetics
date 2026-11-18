import type { ReactNode } from 'react';

/** Small secondary text used for hints and explanations. */
export function Note({ children }: { children: ReactNode }) {
  return <p className="note">{children}</p>;
}
