import { GenotypeEditor } from '../features/genotype-editor/components/GenotypeEditor';
import { SeedForm } from '../features/specimen/components/SeedForm';
import { SpecimenPreview } from '../features/specimen/components/SpecimenPreview';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { useSpecimen } from '../features/specimen/hooks/useSpecimen';
import { downloadGenotype } from '../utils/download';
import { freshSeed } from '../utils/genetics/random';

export default function App() {
  const {
    genotype,
    phenotype,
    seed,
    seedMatches,
    isWildType,
    select,
    generateFromSeed,
    setSeed,
    toggleWildType,
  } = useSpecimen();

  const exportGenotype = () =>
    downloadGenotype({ seed: seedMatches ? Number(seed) : null, genotype, phenotype });

  return (
    <>
      <SiteHeader />
      <main>
        <SpecimenPreview genotype={genotype} phenotype={phenotype}>
          <SeedForm
            seed={seed}
            seedMatches={seedMatches}
            onSeedChange={setSeed}
            onGenerate={generateFromSeed}
          />
        </SpecimenPreview>

        <aside className="panel">
          <div className="actions">
            <button className="primary" onClick={() => generateFromSeed(freshSeed())}>
              Generate pigeon ↻
            </button>
            <button aria-pressed={isWildType} onClick={toggleWildType}>
              Wild type
            </button>
          </div>
          <GenotypeEditor value={genotype} onChange={select} />
          <button onClick={exportGenotype}>Export genotype JSON</button>
        </aside>
        {/* Breeding laboratory is hidden for now. To restore it, render:
            <BreedingPanel current={genotype} onSelect={select} /> */}
      </main>
      <SiteFooter />
    </>
  );
}
