# A small writer and reader for glTF 2.0 binary files (.glb), for the picture women's bodies (src/ladybody.py, src/pics.py). Only what those need: one buffer, accessors that are tightly packed,
# one mesh of several primitives that share their corners, a skin, pictures by name beside the file, and extras. The files open in Blender and other tools; the game reads them with glbRead (75l-layers)
import json,struct,numpy as np
CT={'i1':5120,'u1':5121,'i2':5122,'u2':5123,'u4':5125,'f4':5126};TY={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'}
class Glb:
    def __init__(s):s.bin=bytearray();s.views=[];s.acc=[]
    def add(s,a,kind='f4',norm=False,target=None,minmax=False):
        """one accessor from an array of count x width numbers; gives its number"""
        a=np.asarray(a);a=a.reshape(len(a),-1) if a.ndim>1 else a.reshape(-1,1);b=np.ascontiguousarray(a.astype('<'+kind));s.bin+=b'\0'*(-len(s.bin)%4);v={'buffer':0,'byteOffset':len(s.bin),'byteLength':b.nbytes}
        if target:v['target']=target
        s.bin+=b.tobytes();s.views.append(v);q={'bufferView':len(s.views)-1,'componentType':CT[kind],'count':int(a.shape[0]),'type':TY[a.shape[1]]}
        if norm:q['normalized']=True
        if minmax:q['min']=[float(x) for x in b.min(0)];q['max']=[float(x) for x in b.max(0)]
        s.acc.append(q);return len(s.acc)-1
    def index(s,I):return s.add(np.asarray(I).reshape(-1),'u2' if np.max(I,initial=0)<65535 else 'u4',target=34963)
    def write(s,path,doc):
        s.bin+=b'\0'*(-len(s.bin)%4);doc={'asset':{'version':'2.0','generator':'Big Bight src/glb.py'},**doc,'buffers':[{'byteLength':len(s.bin)}],'bufferViews':s.views,'accessors':s.acc}
        j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(path,'wb').write(struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(s.bin))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(s.bin),b'BIN\0')+bytes(s.bin))
def skin(g,names,parents,J):
    """nodes and a skin for joints at J (world places), each under its parent; gives (nodes, skin)"""
    kids=[[] for _ in names];nodes=[]
    for i,p in enumerate(parents):
        if p>=0:kids[p].append(i)
    for i,n in enumerate(names):
        t=J[i]-(J[parents[i]] if parents[i]>=0 else 0);q={'name':n,'translation':[float(x) for x in t]}
        if kids[i]:q['children']=kids[i]
        nodes.append(q)
    M=np.tile(np.eye(4,dtype='f4').reshape(16),(len(names),1));M[:,12:15]=-J
    return nodes,{'joints':list(range(len(names))),'inverseBindMatrices':g.add(M),'skeleton':[i for i,p in enumerate(parents) if p<0][0]}
def read(path):
    """gives (the document, a function that returns accessor i as an array)"""
    b=open(path,'rb').read();assert b[:4]==b'glTF';n=struct.unpack('<I',b[12:16])[0];doc=json.loads(b[20:20+n]);o=20+n;m=struct.unpack('<I',b[o:o+4])[0];B=b[o+8:o+8+m];W={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16};K={v:k for k,v in CT.items()}
    def acc(i):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];w=W[a['type']];q=np.frombuffer(B,'<'+K[a['componentType']],a['count']*w,v.get('byteOffset',0)+a.get('byteOffset',0));return q.reshape(-1,w) if w>1 else q
    return doc,acc
