# repack the 3D files (python3 src/pack3d.py [file.json ...], without a name all whose .json is newer; -f all): same bytes, reordered so they compress far better. x.json -> x.pk (gzip). The .json stays as the fallback
import json,gzip,base64,struct,glob,os,sys,numpy as np
from multiprocessing import Pool
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../');CH=24576
def zz(x):x=x.astype('<i2').astype('i4');return ((x<<1)^(x>>15)).astype('<u2')
def sh(b):a=np.frombuffer(b,'u1');n=len(a)//2*2;return a[:n].reshape(-1,2).T.tobytes()+a[n:].tobytes()
def tf(c,m):
    if m==0:return c
    if m==1:return sh(c)
    n=len(c)//2*2;i=np.frombuffer(c[:n],'<i2').astype('i4');k={2:1,3:2,4:3,5:4}.get(m)
    if k:d=i.copy();d[k:]=i[k:]-i[:-k];return sh(zz(d).tobytes())+c[n:]
    # 6..8: single bytes, step of 2, 3 or 4
    k={6:2,7:3,8:4}[m];a=np.frombuffer(c,'u1').astype('i4');d=a.copy();d[k:]=a[k:]-a[:-k];return (d&255).astype('u1').tobytes()
def one(f):
    d=json.load(open(f));b=base64.b64decode(d.pop('bin'));ms=[];out=[]
    for o in range(0,len(b),CH):
        c=b[o:o+CH];best=min(range(9),key=lambda m:len(gzip.compress(tf(c,m),6)));ms.append(best);out.append(tf(c,best))
    h=json.dumps(d,separators=(',',':'),ensure_ascii=False).encode();raw=struct.pack('<4sIII',b'BBP1',len(h),len(b),CH)+h+bytes(ms)+b''.join(out)
    z=gzip.compress(raw,9,mtime=0);p=f[:-5]+'.pk';open(p,'wb').write(z);return os.path.basename(f),len(gzip.compress(open(f,'rb').read(),9)),len(z)
if __name__=='__main__':
    F=[O+'people/people.json',O+'people/moves.json']+sorted(glob.glob(O+'pov/*.json'))
    A=[a for a in sys.argv[1:] if a!='-f']
    if A:F=A
    elif '-f' not in sys.argv:F=[f for f in F if not os.path.exists(f[:-5]+'.pk') or os.path.getmtime(f[:-5]+'.pk')<os.path.getmtime(f)]
    with Pool(2) as p:r=p.map(one,F)
    for n,a,b in r:print(f'{n:14s} {a//1024:5d} KB -> {b//1024:5d} KB')
    if r:print('total',sum(x[1] for x in r)//1024,'->',sum(x[2] for x in r)//1024,'KB')
