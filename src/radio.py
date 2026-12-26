# The songs of the skipper's stereo (src/game/86i-radio.js): free music from OpenTracks, see CREDITS.md.
# Their licence asks that the songs are not handed on as sound files anyone can copy, so they are not kept here as such: each is cut to at most two and a half minutes,
# made one channel at 24 kHz the way a small wheelhouse speaker sounds, and packed into voice/radio/sN.bin, which only the game reads. Please do not unpack them; get the songs from OpenTracks.
# Needs: pip install lameenc numpy. Run: python3 src/radio.py one.wav two.wav ...   (one channel, 24 kHz, 16 bit; on a Mac: afconvert -f WAVE -d LEI16@24000 -c 1 song.mp3 one.wav)
import sys,os,wave,numpy as np,lameenc
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','voice','radio');os.makedirs(OUT,exist_ok=True);SR=24000;LONG=150
for i,f in enumerate(sys.argv[1:]):
    w=wave.open(f);assert w.getframerate()==SR and w.getnchannels()==1 and w.getsampwidth()==2,f
    a=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype('f8')/32768
    # silence at either end goes
    k=np.where(np.abs(a)>.004)[0];a=a[max(0,k[0]-SR//10):k[-1]+SR//4]
    if len(a)>LONG*SR:
        a=a[:LONG*SR];n=5*SR;a[-n:]*=np.linspace(1,0,n)**2
    a[:SR//5]*=np.linspace(0,1,SR//5)
    # every song as loud as the others
    a*=10**(-17/20)/np.sqrt((a**2).mean());p=np.abs(a).max()
    if p>.97:a=np.tanh(a/.97*1.2)/np.tanh(1.2)*.97
    e=lameenc.Encoder();e.set_bit_rate(48);e.set_in_sample_rate(SR);e.set_channels(1);e.set_quality(2);e.silence()
    m=bytes(e.encode(np.round(a*32767).astype('<i2').tobytes())+e.flush());j=np.arange(len(m),dtype=np.int64)
    b=(np.frombuffer(m,'u1')^((j*73+(j>>8)*151+91)&255).astype('u1')).tobytes()
    open(os.path.join(OUT,f's{i+1}.bin'),'wb').write(b'BBR1'+b);print(f's{i+1}',round(len(a)/SR,1),'s',len(b)//1024,'kb')
