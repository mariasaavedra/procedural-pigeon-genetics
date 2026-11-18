import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { isValidSeed } from '../../../utils/genetics/random';
import { Note } from '../../../components/Note';

interface SeedFormProps {
  seed: string;
  seedMatches: boolean;
  onSeedChange: (seed: string) => void;
  onGenerate: (seed: number) => void;
}

/** Reproduce a specimen from a numeric seed. */
export function SeedForm({ seed, seedMatches, onSeedChange, onGenerate }: SeedFormProps) {
  const valid = isValidSeed(seed);

  return (
    <>
      <form
        className="seed"
        onSubmit={(event) => {
          event.preventDefault();
          if (valid) onGenerate(Number(seed));
        }}
      >
        <label htmlFor="seed" className="text-sm">
          Seed
        </label>
        <Input
          id="seed"
          className="w-40 font-mono tabular-nums"
          inputMode="numeric"
          value={seed}
          onChange={(event) => onSeedChange(event.target.value)}
        />
        <Button variant="outline" disabled={!valid} type="submit">
          Generate
        </Button>
      </form>
      <Note>
        {seedMatches
          ? 'Current specimen matches this seed.'
          : 'Generate from a seed to reproduce a specimen.'}
      </Note>
    </>
  );
}
