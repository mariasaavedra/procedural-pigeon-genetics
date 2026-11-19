import { useEffect, useState } from 'react';
import { ChevronUpIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Toggle } from '@/components/ui/toggle';
import { GenotypeEditor } from '../features/genotype-editor/components/GenotypeEditor';
import { SeedForm } from '../features/specimen/components/SeedForm';
import { SpecimenPreview } from '../features/specimen/components/SpecimenPreview';
import { References } from '../components/References';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { useSpecimen } from '../features/specimen/hooks/useSpecimen';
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
  /** Mobile only: whether the genetic editor drawer is expanded. */
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (drawerOpen) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [drawerOpen]);

  return (
    <>
      <SiteHeader />
      <main>
        <SpecimenPreview
          genotype={genotype}
          phenotype={phenotype}
          onShuffle={() => generateFromSeed(freshSeed())}
        >
          <References className="desktop-only" />
        </SpecimenPreview>

        <aside className="panel" data-open={drawerOpen}>
          <button
            type="button"
            className="panel-handle"
            aria-expanded={drawerOpen}
            aria-controls="editor-body"
            onClick={() => setDrawerOpen((open) => !open)}
          >
            {drawerOpen ? 'Close genetic editor' : 'Open genetic editor'}
            <ChevronUpIcon aria-hidden className="panel-handle-icon" />
          </button>
          <div id="editor-body" className="panel-body">
            <section aria-labelledby="generate-heading" className="generate">
              <h2 id="generate-heading">Generate</h2>
              <div className="actions">
                <Button className="flex-1" onClick={() => generateFromSeed(freshSeed())}>
                  Random pigeon ↻
                </Button>
                <Toggle variant="outline" pressed={isWildType} onPressedChange={toggleWildType}>
                  Wild type
                </Toggle>
              </div>
              <SeedForm
                seed={seed}
                seedMatches={seedMatches}
                onSeedChange={setSeed}
                onGenerate={generateFromSeed}
              />
            </section>
            <GenotypeEditor value={genotype} onChange={select} />
          </div>
        </aside>
        {/* Breeding laboratory is hidden for now. To restore it, render:
            <BreedingPanel current={genotype} onSelect={select} /> */}
      </main>
      <SiteFooter />
    </>
  );
}
