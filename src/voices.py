# Packs the lines Rick records into voice/*.json. Run: python3 src/voices.py FOLDER   (FOLDER holds manifest.json and <Who>/<CN|EN>/<common|personal>_NN.wav, one channel, 16 bit)
# The order of the numbers is the order of the lists in src/voices-order.json: common = the captains' shared lines, own = each captain's five, pals = the companions' shared lines, pal = each companion's own twelve
# Needs a Mac (afconvert). Every clip: silence off both ends, soft edges, the same loudness as the rest
import sys,json,wave,array,math,subprocess,base64,os,tempfile
from concurrent.futures import ThreadPoolExecutor
R=sys.argv[1];L=json.load(open(R+'/manifest.json',encoding='utf8'))['lines'];O=json.load(open('src/voices-order.json',encoding='utf8'));SR=24000;LOUD=-18.2
def clip(k):
    w=wave.open(f'{R}/{k}');assert (w.getframerate(),w.getnchannels(),w.getsampwidth())==(SR,1,2),k
    a=[x/32768 for x in array.array('h',w.readframes(w.getnframes()))];f=240;E=[math.sqrt(sum(x*x for x in a[i:i+f])/f) for i in range(0,len(a),f)];top=sorted(E)[int(len(E)*.95)];on=[i for i,e in enumerate(E) if e>max(.0022,top*.022)]
    a=a[max(0,on[0]*f-720):min(len(a),(on[-1]+1)*f+2400)];v=[e for e in E if e>top*.08];g=10**(LOUD/20)/math.sqrt(sum(e*e for e in v)/len(v));n=len(a);fi,fo=120,min(1200,n//4)
    # louder than .8 bends softly towards .97 instead of breaking
    s=lambda x:x if abs(x)<.8 else math.copysign(.8+.17*math.tanh((abs(x)-.8)/.17),x)
    a=[s(x*g)*min(1,i/fi,(n-1-i)/fo) for i,x in enumerate(a)]+[0]*480;t=tempfile.mktemp();q=wave.open(t+'.wav','wb');q.setnchannels(1);q.setsampwidth(2);q.setframerate(SR);q.writeframes(array.array('h',[int(x*32767) for x in a]).tobytes());q.close()
    subprocess.run(['afconvert','-f','m4af','-d','aac','-b','40000',t+'.wav',t+'.m4a'],check=True);b=base64.b64encode(open(t+'.m4a','rb').read()).decode();os.remove(t+'.wav');os.remove(t+'.m4a');return b
with ThreadPoolExecutor(6) as X:C=dict(zip(L,X.map(clip,L)))
flat=lambda s:s.replace('’',"'").replace('“','"').replace('”','"')
rd=lambda f:json.load(open(f'voice/{f}.json',encoding='utf8')) if os.path.exists(f'voice/{f}.json') else {}
def wr(f,d):json.dump(d,open(f'voice/{f}.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));print(f,len(d),os.path.getsize(f'voice/{f}.json')//1024,'KB')
used=set()
def take(who,D,kind,i,text):
    k=f'{who}/{D}/{kind}_{i+1:02d}.wav'
    if k not in C:return None
    assert flat(L[k])==flat(text),(k,L[k],text);used.add(k);return C[k]
for j,(l,D) in enumerate((('en','EN'),('zh','CN'))):
    V,P,S=rd(l),rd(l+'-cap'),rd('star-'+l)
    for i,q in enumerate(O['common']):
        b=take('General',D,'common',i,q[1+j])
        if b:
            if q[0] in V:V[q[0]]=b
            else:S[q[1+j]]['walt']=b
        b=take('Dee',D,'common',i,q[1+j])
        if b:P[q[0]+'.d']=b
    for c,q in O['own'].items():
        for i,x in enumerate(q):
            b=take(c.title(),D,'personal',i,x[1+j])
            if b:P[x[0]]=b
    wr(l,V);wr(l+'-cap',P);wr('star-'+l,S);G=rd('pal-'+l)
    for c,(who,q) in O['pal'].items():
        N={}
        for kind,T in (('common',O['pals']),('personal',q)):
            for i,x in enumerate(T):
                b=take(who,D,kind,i,x[j])
                if b:
                    N[x[j]]={c:b}
                    # nobody else says her own lines: the old recording goes
                    if kind=='personal':G.pop(x[j],None)
        if N:wr(f'pal-{c}-{l}',N)
    wr('pal-'+l,G)
print('used',len(used),'of',len(L),'left over',sorted(set(L)-used)[:9])
