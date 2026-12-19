# Columba

A client-side React + TypeScript pigeon generator based on the University of Utah's Pigeon Breeding: Genetics at Work curriculum and the supplied Studio Ochi model.



## Run locally

Requires Node.js 22+ and npm. From this directory:

```bash
npm install
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173). No backend, API keys, environment variables or database are required.

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
npx playwright install chromium webkit
npm run test:e2e
```

Deploy `dist/` to any static host. Use an HTTP server rather than opening `dist/index.html` directly, since the app uses ES modules and fetches a local model asset. The relative Vite base supports deployment beneath a subdirectory.

## Architecture

```
src/
├── main.tsx          # Entry point
├── app/              # App.tsx (page composition) and global styles.css
├── components/       # Shared UI: SiteHeader, SiteFooter, Note, ChipList
├── features/
│   ├── specimen/         # Current specimen: preview, seed form, useSpecimen state hook
│   ├── pigeon-stage/     # Interactive 3D canvas: PigeonStage, usePigeonRenderer, useCameraControls
│   ├── genotype-editor/  # Controlled allele editor (GenotypeEditor, GeneRow)
│   └── breeding/         # Breeding laboratory (BreedingPanel, ParentSlot, OffspringList)
├── types/genetics.ts # Genotype, Phenotype and allele types
└── utils/
    ├── genetics/     # model (alleles, editing), phenotype (dominance/masking),
    │                 # inheritance (random generation, crosses), random (seeded RNG)
    ├── rendering/    # Canvas 2D renderer, palette, mesh decoding, ornaments, vector math
    └── download.ts   # File download and genotype JSON export
```

React state is the source of truth; the canvas updates imperatively via refs and effects. The renderer is an independent Canvas 2D projected-triangle renderer with no WebGL requirement.

- `tests/`: Vitest genetics tests, React Testing Library interaction tests and Playwright Chromium/mobile WebKit tests.
- `.github/workflows/ci.yml`: lint, test, build and browser checks.

## Assets

| Path                                          | Purpose                                                        |
| --------------------------------------------- | -------------------------------------------------------------- |
| `public/models/pigeon.glb`                    | Original multi-pose Studio Ochi GLB, unchanged                 |
| `public/models/pigeon-standing.f32`           | Runtime geometry extracted from standing mesh 0; 904 triangles |
| `public/models/reference.jpg`                 | Original reference image                                       |
| `assets/source/Studio Ochi Pigeon.blend`      | Editable Blender source                                        |
| `assets/source/StudioOchi_Mapper_Color.png`   | Original color map                                             |
| `assets/source/Studio Ochi  Pigeon UVmap.png` | Original UV reference                                          |
| `scripts/extract-model.py`                    | Reproducible extraction; Python 3 standard library only        |

The runtime mesh is a little-endian float32 stream with seven floats per vertex: x, y, z, nx, ny, nz, material index. Three consecutive vertices form one triangle. Primitive 5 uses a derived material ID (10) to distinguish head plumage from body plumage. Material 11 is reserved for generated foot feathers. The original geometry is not modified by extraction. Run `npm run assets:extract` to regenerate the asset after replacing the GLB (the script expects the original asset's layout).

## Genetics and rendering scope

Eight core loci: major color, dilute, wing pattern, spread, recessive red, crest, slipper and grouse. The phenotype resolver retains masked alleles. Color and dilution are sex-linked; the crossing engine models 40% recombination in the sire and independent assortment of other modeled loci, matching the earlier prototype's educational simplification. Random allele weights are illustrative, not measured wild-population frequencies. Gallery-only mutations are not implemented. See https://learn.genetics.utah.edu/content/pigeons/.

The renderer projects original 3D triangles to a Canvas 2D surface with depth sorting and lighting. This avoids WebGL dependency and keeps the rendering engine independent of React. It is not a physically based or rigged renderer. Wing masks and color palettes are approximations, not validated feather maps. The original mesh has low-poly surface boundaries; some remain visible. Crest and foot feathers are generated at runtime rather than baked into separate models. PNG exports contain the canvas only, with its background.

The seed represents generated specimens only; manual edits and breeding clear the seed-match indicator. Genotype JSON includes the complete genotype, resolved phenotype, schema version and seed if applicable.

## Verification status

The pure TypeScript genetics/rendering modules passed standalone strict compilation, direct assertions (including 1,000 offspring checks), and a Chromium renderer smoke test using the real binary asset. The full React build, npm-dependent test suites and mobile WebKit tests were not executed in the delivery environment because npm registry DNS was unavailable. No dependency lockfile could be generated. Run `npm install` and commit the generated `package-lock.json`, then change CI's install step to `npm ci` for reproducible installations.

## Attribution

Pigeon model and original textures: Studio Ochi, supplied by the user. The upload did not include a license; verify redistribution/commercial rights before publishing. Genetics reference: Genetic Science Learning Center, University of Utah. No license is asserted for the supplied assets.
