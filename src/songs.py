# The three songs Rick made for this game with MiniMax (src/game/86p-songs.js): for the photo with the catch, for the page after the trip, for fishing at night.
# Packed like the skipper's songs (radio.py): AAC, two channels, into voice/radio/bN.bin, which only the game reads. On a Mac: python3 src/songs.py photo.mp3 trip.mp3 night.mp3
import sys,os,subprocess,tempfile
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','voice','radio')
for i,f in enumerate(sys.argv[1:]):
    t=tempfile.mktemp('.m4a');subprocess.run(['afconvert','-f','m4af','-d','aac@44100','-b','112000','-q','127',f,t],check=True);m=open(t,'rb').read();os.remove(t)
    open(os.path.join(OUT,f'b{i+1}.bin'),'wb').write(b'BBR1'+bytes(c^((j*73+(j>>8)*151+91)&255) for j,c in enumerate(m)));print(f'b{i+1}',len(m)//1024,'kb')
