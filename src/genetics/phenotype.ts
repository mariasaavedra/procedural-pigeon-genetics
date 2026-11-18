import { ALLELES, type Color, type Genotype, type Pattern } from './model';
export interface Phenotype {color:Color;pattern:Pattern;dilute:boolean;red:boolean;spread:boolean;crest:boolean;slipper:0|1|2;grouse:boolean;feet:string;name:string;mask:string}
export function resolvePhenotype(g:Genotype):Phenotype {
 const color=Math.max(...g.z.map(z=>z.color)) as Color, pattern=Math.max(...g.pattern) as Pattern;
 const dilute=g.z.every(z=>z.dilute===1),red=g.red.every(x=>x===1),spread=g.spread.includes(1),crest=g.crest.every(x=>x===1),slipper=(g.slipper[0]+g.slipper[1]) as 0|1|2,grouse=g.grouse.every(x=>x===1);
 const feet=slipper&&grouse?(slipper===2?'Full muff':'Partial muff'):grouse?'Grouse':slipper===2?'Slipper':slipper?'Partial slipper':'Clean feet';
 const name=red?(dilute?'Recessive yellow':'Recessive red'):spread?(dilute?['Khaki','Dun','Dilute spread ash-red'][color]:['Spread brown','Black','Spread ash-red'][color]):`${dilute?['Khaki','Dilute blue','Dilute ash-red'][color]:ALLELES.color[color]} ${ALLELES.pattern[pattern].toLowerCase()}`;
 return {color,pattern,dilute,red,spread,crest,slipper,grouse,feet,name,mask:red?'Recessive red masks major color, spread and wing pattern.':spread?'Spread masks wing pattern. Hidden alleles remain inheritable.':'Major color and wing pattern are expressed.'};
}
