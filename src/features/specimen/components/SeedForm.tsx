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

/** Recreate a specific pigeon from its seed number. */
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
          className="min-w-0 flex-1 font-mono tabular-nums"
          inputMode="numeric"
          placeholder="e.g. 42"
          value={seed}
          onChange={(event) => onSeedChange(event.target.value)}
        />
        <Button variant="outline" disabled={!valid} type="submit">
          Load seed
        </Button>
      </form>
      <Note>
        {seedMatches
          ? 'This pigeon matches the seed, so the page link reproduces it.'
          : 'Each seed makes the same pigeon every time. Editing genes or choosing wild type clears the match.'}
      </Note>
    </>
  );
}
