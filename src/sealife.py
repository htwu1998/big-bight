# Real whales and dolphins for src/game/51e-sealife.js, cut out of free recordings (who made them and where they are from: CREDITS.md) and packed into voice/sea.json.
# Out of the water: whales breathing beside a whale watching boat, dolphins breathing beside another. Under it: dolphins and a humpback at the Channel Islands, from NOAA's listening stations.
# Needs: pip install numpy scipy lameenc, and ffmpeg. Run: python3 src/sealife.py folder-with-the-recordings   (names as in CUT below)
import sys,os,json,base64,subprocess,numpy as np,lameenc
from scipy.signal import stft,istft,butter,sosfiltfilt
IN=sys.argv[1];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','voice','sea.json');SR=44100
WH,DO='59197.mp3','dol.mp3';N='SanctSound_CI0'
# name: file, from, how long, a quiet stretch just beside it (what the sea and the boat sound like without the animal), lowest pitch kept, fade in, fade out, kbit
CUT={
 'blow1':(WH,42.46,2.29,(41.80,.62),110,.05,.35,80),   # out, then in again: a whole breath. Between the two somebody aboard says a word: DIP
 'blow2':(WH,33.98,1.10,(35.70,.60),130,.06,.40,64),   # one further off
 'blow3':(WH,27.52,.53,(31.00,.60),130,.04,.14,64),    # short and hard. Behind it somebody's camera clicks
 'puff1':(DO,14.74,.52,(14.05,.60),260,.012,.22,80),
 'puff2':(DO,31.84,.52,(32.50,1.2),260,.012,.22,80),
 'puff3':(DO,13.60,.40,(14.05,.60),260,.012,.20,80),
 'whis1':(N+'1_05_odontocetewhistlesandclicks_20200708T231255Z.wav',.5,4.2,None,3500,.15,.5,96),
 'whis2':(N+'1_03_dolphins_20190904T064203Z.wav',0,5.0,None,3500,.4,.6,96),
 'whis3':(N+'2_05_odontocetewhistles_20200608T144719Z.wav',.5,4.8,None,3000,.4,.6,96),
 'song1':(N+'2_05_humpbackwhale_20201014T134715Z.wav',0,13.7,None,70,.3,1.0,48),
 'song2':(N+'2_05_humpbackwhalesong_20201014T134727Z.wav',30.5,15.5,None,70,.5,1.0,48)}
DIP={'blow1':(.98,1.22)}
def load(f,a,d):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(d),'-i',os.path.join(IN,f),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,'<f4').astype('f8')
def clean(x,q,over=1.6,floor=.06):
    # takes away what is there all the time, pitch by pitch, and leaves a trace of it so it does not bubble
    k=dict(fs=SR,nperseg=1024,noverlap=768);X=stft(x,**k)[2];P=np.abs(X)**2
    n=(np.abs(stft(q,**k)[2])**2).mean(1,keepdims=True) if q is not None else np.percentile(P,25,axis=1,keepdims=True)*1.4
    g=np.sqrt(np.clip(1-over*n/np.maximum(P,1e-20),floor**2,1));s=np.ones(5)/5
    g=np.apply_along_axis(lambda v:np.convolve(v,s,'same'),0,g);g=np.apply_along_axis(lambda v:np.convolve(v,s,'same'),1,g)
    return istft(X*g,**k)[1][:len(x)]
if __name__=='__main__':
    D={}
    for name,(f,a,d,q,lo,fi,fo,kb) in CUT.items():
        h=butter(4,lo,'high',fs=SR,output='sos');x=sosfiltfilt(h,load(f,a,d));n=sosfiltfilt(h,load(f,*q)) if q else None
        x=clean(x,n);i,o=int(fi*SR),int(fo*SR);x[:i]*=np.linspace(0,1,i)**2;x[-o:]*=np.linspace(1,0,o)**2
        if name in DIP:t=np.arange(len(x))/SR;a,b=DIP[name];x*=1-.85*np.clip(np.minimum(t-a,b-t)/.05,0,1)
        x*=.85/np.abs(x).max();rate=24000 if name[:4]=='song' else SR
        e=lameenc.Encoder();e.set_bit_rate(kb);e.set_in_sample_rate(SR);e.set_out_sample_rate(rate);e.set_channels(1);e.set_quality(2);e.silence()
        m=bytes(e.encode(np.round(x*32767).astype('<i2').tobytes())+e.flush());D[name]=base64.b64encode(m).decode();print(name,round(len(x)/SR,2),'s',len(m)//1024,'kb')
    with open(OUT,'w') as f:json.dump(D,f,separators=(',',':'))
