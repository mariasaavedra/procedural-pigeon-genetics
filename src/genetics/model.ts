export type Sex = 'ZZ' | 'ZW';
export type Color = 0 | 1 | 2;
export type Pattern = 0 | 1 | 2 | 3;
export type Binary = 0 | 1;
export type Pair<T> = readonly [T,T];
export interface ZChromosome { readonly color: Color; readonly dilute: Binary }
interface Autosomal { readonly pattern: Pair<Pattern>; readonly spread: Pair<Binary>; readonly red: Pair<Binary>; readonly crest: Pair<Binary>; readonly slipper: Pair<Binary>; readonly grouse: Pair<Binary> }
export type Genotype = Autosomal & ({readonly sex:'ZZ';readonly z:Pair<ZChromosome>} | {readonly sex:'ZW';readonly z:readonly [ZChromosome]});
export const AUTOSOMAL = ['pattern','spread','red','crest','slipper','grouse'] as const;
export type AutosomalGene = typeof AUTOSOMAL[number];
export type Gene = AutosomalGene | 'color' | 'dilute';
export const ALLELES = {color:['Brown','Blue','Ash-red'],dilute:['Normal','Dilute'],pattern:['Barless','Bar','Check','T-check'],spread:['Not spread','Spread'],red:['Not recessive red','Recessive red'],crest:['No crest','Crest'],slipper:['No slipper','Slipper'],grouse:['No grouse','Grouse']} as const;
export const LABELS: Record<Gene,string> = {color:'Major color',dilute:'Dilute',pattern:'Wing pattern',spread:'Spread',red:'Recessive red',crest:'Crest',slipper:'Slipper',grouse:'Grouse'};
export function wildType(sex:Sex='ZZ'):Genotype { const z:ZChromosome={color:1,dilute:0};const a:Autosomal={pattern:[1,1],spread:[0,0],red:[0,0],crest:[0,0],slipper:[0,0],grouse:[0,0]};return sex==='ZZ'?{...a,sex,z:[z,{...z}]}:{...a,sex,z:[z]}; }
export function changeSex(g:Genotype,sex:Sex):Genotype {return sex==='ZZ'?{...g,sex,z:[g.z[0],g.z[1]??{...g.z[0]}]}:{...g,sex,z:[g.z[0]]};}
export function changeAllele(g:Genotype,gene:Gene,index:0|1,value:number):Genotype {
 if(!Number.isInteger(value)||value<0||value>=ALLELES[gene].length)throw new RangeError('Invalid allele');
 if(gene==='color'||gene==='dilute'){if(index===1&&g.sex==='ZW')throw new RangeError('W has no allele');const update=(z:ZChromosome):ZChromosome=>gene==='color'?{...z,color:value as Color}:{...z,dilute:value as Binary};return g.sex==='ZZ'?{...g,z:index===0?[update(g.z[0]),g.z[1]]:[g.z[0],update(g.z[1])]}:{...g,z:[update(g.z[0])]};}
 if(gene==='pattern'){const pair:Pair<Pattern>=index===0?[value as Pattern,g.pattern[1]]:[g.pattern[0],value as Pattern];return {...g,pattern:pair};}
 const pair:Pair<Binary>=index===0?[value as Binary,g[gene][1]]:[g[gene][0],value as Binary];return {...g,[gene]:pair};
}
