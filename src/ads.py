# What the boat radio says between two songs (src/game/86i-radio.js): spoken adverts and station calls, made for this game or free to use in it (CREDITS.md says which).
# Packed like the songs (songs.py): AAC, one channel, as loud as each other, into voice/radio/aN.bin, which only the game reads.
# A letter in front of the number makes another kind: the K-pop songs of src/kpop.js are k1, k2, k3 (python3 src/ads.py k1 kp1.wav kp2.wav kp3.wav).
# On a Mac: python3 src/ads.py 1 one.mp3 two.mp3 ...   (the number is where counting starts, so that later ones are added and none is replaced)
import sys,os,subprocess,tempfile,wave,numpy as np
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','voice','radio');SR=32000
K=sys.argv[1].rstrip('0123456789') or 'a'
for i,f in enumerate(sys.argv[2:],int(sys.argv[1].lstrip('abcdefghijklmnopqrstuvwxyz'))):
    w=tempfile.mktemp('.wav');t=tempfile.mktemp('.m4a');subprocess.run(['afconvert','-f','WAVE','-d',f'LEI16@{SR}','-c','1',f,w],check=True)
    r=wave.open(w);a=np.frombuffer(r.readframes(r.getnframes()),'<i2').astype('f8')/32768;r.close()
    k=np.where(np.abs(a)>.004)[0];a=a[max(0,k[0]-SR//20):k[-1]+SR//4];a*=10**(-17/20)/np.sqrt((a**2).mean());p=np.abs(a).max()
    if p>.97:a=np.tanh(a/.97*1.2)/np.tanh(1.2)*.97
    n=SR//40;a[:n]*=np.linspace(0,1,n);a[-n:]*=np.linspace(1,0,n)
    r=wave.open(w,'wb');r.setnchannels(1);r.setsampwidth(2);r.setframerate(SR);r.writeframes(np.round(a*32767).astype('<i2').tobytes());r.close()
    subprocess.run(['afconvert','-f','m4af','-d','aac','-b','56000','-q','127',w,t],check=True);m=open(t,'rb').read();os.remove(t);os.remove(w)
    open(os.path.join(OUT,f'{K}{i}.bin'),'wb').write(b'BBR1'+bytes(c^((j*73+(j>>8)*151+91)&255) for j,c in enumerate(m)));print(f'{K}{i}',round(len(a)/SR,1),'s',len(m)//1024,'kb')
