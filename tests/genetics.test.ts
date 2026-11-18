import { describe, expect, it } from 'vitest';
import { cross, randomGenotype } from '../src/utils/genetics/inheritance';
import { changeAllele, changeSex, wildType } from '../src/utils/genetics/model';
import { resolvePhenotype } from '../src/utils/genetics/phenotype';
import { seededRandom } from '../src/utils/genetics/random';

describe('genetics', () => {
  it('resolves wild type', () => {
    expect(resolvePhenotype(wildType()).name).toBe('Blue bar');
  });

  it('applies color dominance and sex-linked dilution', () => {
    let genotype = changeAllele(wildType(), 'color', 0, 2);
    genotype = changeAllele(genotype, 'dilute', 0, 1);
    expect(resolvePhenotype(genotype)).toMatchObject({ color: 2, dilute: false });
    expect(resolvePhenotype(changeSex(genotype, 'ZW')).dilute).toBe(true);
  });

  it('uses Utah names for dilute colors', () => {
    const female = (color: number, spread = 0) => {
      let genotype = changeAllele(wildType('ZW'), 'color', 0, color);
      genotype = changeAllele(genotype, 'dilute', 0, 1);
      return resolvePhenotype(changeAllele(genotype, 'spread', 0, spread)).name;
    };
    expect([female(0), female(1), female(2)]).toEqual(['Khaki bar', 'Dun bar', 'Yellow bar']);
    expect([female(0, 1), female(1, 1), female(2, 1)]).toEqual([
      'Spread khaki',
      'Dun',
      'Spread yellow',
    ]);
  });

  describe('eye color', () => {
    const set = (
      gene: 'eye' | 'albino' | 'piebald',
      first: number,
      second: number,
      from = wildType(),
    ) => changeAllele(changeAllele(from, gene, 0, first), gene, 1, second);

    it('is orange unless both alleles are pearl', () => {
      expect(resolvePhenotype(set('eye', 1, 0)).eyeColor).toBe('orange');
      expect(resolvePhenotype(set('eye', 1, 1)).eyeColor).toBe('pearl');
    });

    it('gives recessive white birds bull eyes over pearl', () => {
      expect(resolvePhenotype(set('piebald', 5, 5, set('eye', 1, 1))).eyeColor).toBe('bull');
    });

    it('makes albino epistatic to everything', () => {
      const albino = resolvePhenotype(set('albino', 1, 1, set('piebald', 5, 5)));
      expect(albino).toMatchObject({ name: 'Albino', eyeColor: 'albino', albino: true });
      expect(albino.whiteRegions).toHaveLength(9);
      expect(resolvePhenotype(set('albino', 1, 0)).albino).toBe(false);
    });
  });

  describe('piebald', () => {
    const withPiebald = (first: number, second: number, genotype = wildType()) =>
      resolvePhenotype(
        changeAllele(changeAllele(genotype, 'piebald', 0, first), 'piebald', 1, second),
      );

    it('makes two recessive white copies entirely white with bull eyes', () => {
      const dilute = changeAllele(changeAllele(wildType(), 'dilute', 0, 1), 'dilute', 1, 1);
      const phenotype = withPiebald(5, 5, dilute);
      expect(phenotype).toMatchObject({ name: 'Recessive white', eyeColor: 'bull' });
      expect(phenotype.whiteRegions).toHaveLength(9);
    });

    it('hides a single recessive white copy', () => {
      expect(withPiebald(5, 0)).toMatchObject({
        whiteRegions: [],
        piebald: null,
        eyeColor: 'orange',
      });
    });

    it('shows the other piebald allele over one recessive white copy', () => {
      expect(withPiebald(2, 5)).toMatchObject({ piebald: 'Helmet', eyeColor: 'orange' });
      expect(withPiebald(2, 5).whiteRegions).not.toContain('head');
    });

    it('combines two different piebald alleles', () => {
      const phenotype = withPiebald(2, 4);
      expect(phenotype.piebald).toBe('Helmet + Baldhead');
      expect(phenotype.whiteRegions).toEqual(expect.arrayContaining(['head', 'neck', 'flights']));
      expect(phenotype.name).toBe('Blue bar');
    });
  });

  it('masks pattern without deleting genotype', () => {
    let genotype = changeAllele(wildType(), 'pattern', 0, 3);
    genotype = changeAllele(genotype, 'spread', 0, 1);
    expect(resolvePhenotype(genotype)).toMatchObject({ name: 'Black', pattern: 3 });

    genotype = changeAllele(changeAllele(genotype, 'red', 0, 1), 'red', 1, 1);
    expect(resolvePhenotype(genotype).name).toBe('Recessive red');
    expect(genotype.pattern).toEqual([3, 1]);
  });

  it('requires both crest alleles and distinguishes foot feather doses', () => {
    let genotype = changeAllele(wildType(), 'crest', 0, 1);
    expect(resolvePhenotype(genotype).crest).toBe(false);

    genotype = changeAllele(genotype, 'crest', 1, 1);
    genotype = changeAllele(genotype, 'slipper', 0, 1);
    expect(resolvePhenotype(genotype)).toMatchObject({ crest: true, feet: 'Partial slipper' });

    genotype = changeAllele(changeAllele(genotype, 'grouse', 0, 1), 'grouse', 1, 1);
    expect(resolvePhenotype(genotype).feet).toBe('Partial muff');
  });

  it('reproduces seeds', () => {
    expect(randomGenotype(seededRandom(42))).toEqual(randomGenotype(seededRandom(42)));
  });

  it('keeps seeded output stable across refactors', () => {
    // Seeds are user-facing, so changing the order of random() calls is a breaking change.
    const random = seededRandom(42);
    const sire = randomGenotype(random, 'ZZ');
    const dam = randomGenotype(random, 'ZW');
    expect([randomGenotype(seededRandom(42)), cross(sire, dam, random)]).toMatchInlineSnapshot(`
      [
        {
          "albino": [
            0,
            0,
          ],
          "crest": [
            0,
            0,
          ],
          "eye": [
            0,
            1,
          ],
          "grouse": [
            0,
            0,
          ],
          "pattern": [
            1,
            3,
          ],
          "piebald": [
            0,
            0,
          ],
          "red": [
            0,
            1,
          ],
          "sex": "ZW",
          "slipper": [
            0,
            1,
          ],
          "spread": [
            0,
            1,
          ],
          "z": [
            {
              "color": 0,
              "dilute": 1,
            },
          ],
        },
        {
          "albino": [
            0,
            0,
          ],
          "crest": [
            0,
            1,
          ],
          "eye": [
            1,
            0,
          ],
          "grouse": [
            1,
            0,
          ],
          "pattern": [
            1,
            0,
          ],
          "piebald": [
            0,
            0,
          ],
          "red": [
            1,
            1,
          ],
          "sex": "ZZ",
          "slipper": [
            0,
            0,
          ],
          "spread": [
            0,
            1,
          ],
          "z": [
            {
              "color": 2,
              "dilute": 1,
            },
            {
              "color": 0,
              "dilute": 0,
            },
          ],
        },
      ]
    `);
  });

  it('passes maternal Z only to sons', () => {
    const sire = wildType('ZZ');
    const dam = changeAllele(wildType('ZW'), 'color', 0, 0);
    const random = seededRandom(25);
    for (let i = 0; i < 100; i++) {
      const child = cross(sire, dam, random);
      expect(child.z[0].color).toBe(1);
      if (child.sex === 'ZZ') expect(child.z[1].color).toBe(0);
      else expect(child.z).toHaveLength(1);
    }
  });

  it('rejects edits to W', () => {
    expect(() => changeAllele(wildType('ZW'), 'color', 1, 0)).toThrow();
  });

  it('does not mutate a parent', () => {
    const genotype = wildType();
    changeAllele(genotype, 'pattern', 0, 3);
    expect(genotype.pattern).toEqual([1, 1]);
  });
});
