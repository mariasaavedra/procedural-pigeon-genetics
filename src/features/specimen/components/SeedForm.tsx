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
        <label htmlFor="seed">Seed</label>
        <input
          id="seed"
          inputMode="numeric"
          value={seed}
          onChange={(event) => onSeedChange(event.target.value)}
        />
        <button disabled={!valid} type="submit">
          Generate
        </button>
      </form>
      <Note>
        {seedMatches
          ? 'Current specimen matches this seed.'
          : 'Generate from a seed to reproduce a specimen.'}
      </Note>
    </>
  );
}
