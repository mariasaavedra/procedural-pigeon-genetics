import {add,mul,ornaments,type Triangle,type Vec3} from './geometry';
import {isWing,pigment} from './palette';
import type {Phenotype} from '../genetics/phenotype';
export interface Camera {yaw:number;pitch:number}
export const DEFAULT_CAMERA:Camera={yaw:1.05,pitch:.10};
const center=(v:[Vec3,Vec3,Vec3]):Vec3=>mul(add(add(v[0],v[1]),v[2]),1/3);
function refine(t:Triangle,depth:number):Triangle[]{if(depth===0)return [t];const [a,b,c]=t.vertices,ab=mul(add(a,b),.5),bc=mul(add(b,c),.5),ca=mul(add(c,a),.5);return ([[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]] as [Vec3,Vec3,Vec3][]).flatMap(vertices=>refine({...t,vertices},depth-1));}
export class PigeonRenderer {
 private mesh:Triangle[];private prepared:Triangle[]=[];private key='';private ctx:CanvasRenderingContext2D;
 constructor(private canvas:HTMLCanvasElement,mesh:Triangle[]){const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw new Error('Canvas is unavailable');this.ctx=ctx;this.mesh=mesh;}
 draw(p:Phenotype,camera:Camera){const {canvas,ctx}=this,dpr=Math.min(window.devicePixelRatio||1,2),w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}const key=[p.pattern,p.red,p.spread,p.crest,p.slipper,p.grouse].join(':');if(key!==this.key){this.key=key;this.prepared=[...this.mesh,...ornaments(p)].flatMap(t=>{const c=center(t.vertices);return refine(t,!p.red&&!p.spread&&isWing(c,t.material)?2:0);});}
 const co=Math.cos(camera.yaw),si=Math.sin(camera.yaw),a=Math.cos(camera.pitch),b=Math.sin(camera.pitch),scale=Math.min(h*1.88,w*1.85);const rot=([x,y,z]:Vec3):Vec3=>{const X=co*x-si*z,Z=si*x+co*z;return [X,a*y-b*Z,b*y+a*Z];};const proj=(v:Vec3):Vec3=>{const q=rot([v[0],v[1]-.165,v[2]+.04]);return [w/2+q[0]*scale,h/2-q[1]*scale,q[2]];};
 ctx.fillStyle='#e8e9e0';ctx.fillRect(0,0,w,h);const faces=this.prepared.flatMap(t=>{const n=rot(t.normal);if(n[2]<-.02)return [];const points=t.vertices.map(proj),depth=points.reduce((sum,q)=>sum+q[2],0)/3,light=t.material===8?1:.66+.34*Math.max(0,(-.45*n[0]+.8*n[1]+.65*n[2])/1.12)+.10*Math.max(0,(.7*n[0]+.1*n[1]-.5*n[2])/.87);const rgb=pigment(p,t.material,center(t.vertices)).map(v=>Math.round(Math.min(1,v*light)*255));return [{points,depth,fill:`rgb(${rgb.join(',')})`}];});faces.sort((a,b)=>a.depth-b.depth);for(const f of faces){ctx.beginPath();ctx.moveTo(f.points[0][0],f.points[0][1]);for(const q of f.points.slice(1))ctx.lineTo(q[0],q[1]);ctx.closePath();ctx.fillStyle=f.fill;ctx.strokeStyle=f.fill;ctx.lineWidth=.6;ctx.fill();ctx.stroke();}}
}
