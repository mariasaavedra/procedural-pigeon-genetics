import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { GenotypeEditor } from '../src/features/genotype-editor/components/GenotypeEditor';
import { wildType } from '../src/utils/genetics/model';

it('emits immutable allele changes', async () => {
  const onChange = vi.fn();
  const genotype = wildType();
  render(<GenotypeEditor value={genotype} onChange={onChange} />);

  await userEvent.selectOptions(screen.getByLabelText('Wing pattern allele 1'), '3');

  expect(onChange).toHaveBeenCalledWith({ ...genotype, pattern: [3, 1] });
});

it('hides the second Z allele in females', () => {
  render(<GenotypeEditor value={wildType('ZW')} onChange={() => {}} />);
  expect(screen.queryByLabelText('Major color allele 2')).not.toBeInTheDocument();
});
