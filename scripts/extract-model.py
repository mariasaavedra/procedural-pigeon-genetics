"""Extract the original standing pose as interleaved triangle positions, normals and material IDs. No dependencies."""
from pathlib import Path
import json, struct, math
ROOT=Path(__file__).resolve().parents[1]; b=(ROOT/'public/models/pigeon.glb').read_bytes(); n=struct.unpack_from('<I',b,12)[0]; doc=json.loads(b[20:20+n]); data=b[28+n:]
def accessor(i):
 a=doc['accessors'][i]; v=doc['bufferViews'][a['bufferView']]; fmt={5126:'f',5123:'H',5125:'I'}[a['componentType']]; width={'VEC3':3,'SCALAR':1}[a['type']]; size=struct.calcsize('<'+fmt*width); stride=v.get('byteStride',size); start=v.get('byteOffset',0)+a.get('byteOffset',0); return [struct.unpack_from('<'+fmt*width,data,start+k*stride) for k in range(a['count'])]
out=[]
for pi,p in enumerate(doc['meshes'][0]['primitives']):
 # Primitive 5 is the head; it gets its own material ID (10) so it can be colored separately.
 pos=accessor(p['attributes']['POSITION']); indices=accessor(p['indices']); mat=10 if pi==5 else p['material']
 for i in range(0,len(indices),3):
  a,b,c=[pos[indices[i+j][0]] for j in range(3)]; u=[b[k]-a[k] for k in range(3)];v=[c[k]-a[k] for k in range(3)]; norm=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]; length=math.sqrt(sum(x*x for x in norm)) or 1; norm=[x/length for x in norm]
  for point in (a,b,c):out.extend((*point,*norm,mat))
(ROOT/'public/models/pigeon-standing.f32').write_bytes(struct.pack('<'+'f'*len(out),*out)); print(f'{len(out)//21} triangles')
