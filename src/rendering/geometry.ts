import type { Phenotype } from '../genetics/phenotype';
export type Vec3 = [number,number,number];
export const add=(a:Vec3,b:Vec3):Vec3=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const sub=(a:Vec3,b:Vec3):Vec3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const mul=(a:Vec3,s:number):Vec3=>[a[0]*s,a[1]*s,a[2]*s];
export const cross=(a:Vec3,b:Vec3):Vec3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=(a:Vec3)=>mul(a,1/(Math.hypot(...a)||1));
export interface Triangle { vertices:[Vec3,Vec3,Vec3];normal:Vec3;material:number }
export function decodeMesh(buffer:ArrayBuffer):Triangle[]{if(buffer.byteLength%84!==0||!buffer.byteLength)throw new Error('Invalid model asset');const v=new Float32Array(buffer),triangles:Triangle[]=[];const vec=(i:number):Vec3=>[v[i],v[i+1],v[i+2]];for(let i=0;i<v.length;i+=21)triangles.push({vertices:[vec(i),vec(i+7),vec(i+14)],normal:vec(i+3),material:v[i+6]});return triangles;}
export function triangle(a:Vec3,b:Vec3,c:Vec3,material:number):Triangle{return {vertices:[a,b,c],normal:unit(cross(sub(b,a),sub(c,a))),material};}
function feather(out:Triangle[],base:Vec3,tip:Vec3,width:number,material:number){const d=sub(tip,base),w=mul(unit(cross(d,[0,1,.1])),width),mid=add(base,mul(d,.42)),l=add(mid,w),r=sub(mid,w),ridge=add(mid,[0,width*.45,0]);out.push(triangle(base,l,ridge,material),triangle(base,ridge,r,material),triangle(l,tip,ridge,material),triangle(ridge,tip,r,material));}
export function ornaments(p:Phenotype):Triangle[]{const out:Triangle[]=[];if(p.crest)for(let i=0;i<9;i++){const a=(i-4)/4;feather(out,[a*.022,.331+.006*(1-a*a),.082],[a*.034,.393-.016*Math.abs(a),.060-.009*Math.abs(a)],.009,10);}
 if(p.slipper||p.grouse)for(const side of [-1,1]){const n=p.slipper&&p.grouse?12:p.slipper?5+p.slipper*2:5,len=p.slipper&&p.grouse?.055+p.slipper*.019:p.slipper?.022+p.slipper*.012:.035;for(let i=0;i<n;i++){const a=-1.2+2.4*i/(n-1),x=side*.047;feather(out,[x,.025+(p.grouse?.012:0),.012],[x+side*Math.cos(a)*len,.001,.012+Math.sin(a)*len],.007+(p.slipper&&p.grouse?.005:0),11);}}return out;}
