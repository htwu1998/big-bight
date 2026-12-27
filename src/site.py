# the production copy for GitHub Pages: same game, plus home-screen icons, edge-to-edge layout and an offline-friendly head
import re,shutil,os
O='/root/game/out/';R='/home/claude/big-bight-repo/'
s=open(O+'index.html').read()
# the picture and words that messages and social apps show for the link
U='https://htwu1998.github.io/big-bight/';CARD=''.join(f'<meta {k} content="{v}">\n' for k,v in [('property="og:type"','website'),('property="og:site_name"','Big Bight'),('property="og:url"',U),('property="og:title"','Big Bight: California Fishing'),('property="og:description"','A first-person fishing game set around the California islands and lakes. Free, no sign-in.'),('property="og:image"',U+'preview.jpg'),('property="og:image:type"','image/jpeg'),('property="og:image:width"','1200'),('property="og:image:height"','630'),('property="og:image:alt"','An angler on the bow at sunset off a California island, with the title Big Bight'),('name="twitter:card"','summary_large_image')])
s,n=re.subn(r'<meta name="claude:search"[^>]*>\n','<meta name="description" content="A first-person fishing game set around the California islands and lakes. Free, no sign-in.">\n'+CARD,s);assert n==1
a='<meta name="viewport" content="width=device-width,initial-scale=1">';assert s.count(a)==1
s=s.replace(a,'''<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Big Bight"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="theme-color" content="#0b2f42">''')
a='<script src="three.min.js"></script>';assert s.count(a)==1
s=s.replace(a,'''<style>
/* edge to edge on phones: the scene fills the screen and the controls stay clear of the notch and home bar */
:root{--st:env(safe-area-inset-top,0px);--sb:env(safe-area-inset-bottom,0px);--sl:env(safe-area-inset-left,0px);--sr:env(safe-area-inset-right,0px)}
#fishv>*:not(#cv):not(#hud):not(#run),#mtop,#bar2,#openb,#mtp,#mc{translate:0 var(--st)}#tname{padding-top:var(--st)}#topt{margin-bottom:var(--sb)}
#hud{padding-bottom:calc(12px + var(--sb))}#card{margin-bottom:var(--sb)}#phead{padding-top:calc(10px + var(--st))}#pfoot{padding-bottom:calc(12px + var(--sb))}#photo{padding-top:calc(14px + var(--st));padding-bottom:calc(16px + var(--sb))}#catch,#coach{padding-bottom:calc(12px + var(--sb))}#ftop,#phead{padding-left:calc(12px + var(--sl));padding-right:calc(12px + var(--sr))}
</style>
'''+a)
open(R+'index.html','w').write(s);open(R+'version.json','w').write('{"v":"'+re.search(r"const BUILD='([^']*)'",s).group(1)+'"}')
shutil.copy(O+'three.min.js',R+'three.min.js');shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)),'preview.jpg'),R+'preview.jpg')
for d in ('people','fish','pov','voice','maps','casino'):
    shutil.copytree(O+d,R+d,dirs_exist_ok=True)
# what the offline copy needs to know: every file and a fingerprint of it
import hashlib,json
shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sw.js'),R+'sw.js');fp={}
for d,ds,fs in os.walk(R):
    ds[:]=[x for x in ds if x not in('.git','src','test','server')]
    for f in fs:
        p=os.path.relpath(os.path.join(d,f),R)
        if p in('index.html','version.json','files.json','sw.js') or p.endswith('.md') or p.startswith('.'):continue
        # the plain 3D file is only for old browsers, so it is not kept
        if p.endswith('.json') and os.path.exists(R+p[:-5]+'.pk'):continue
        fp[p]=hashlib.sha1(open(R+p,'rb').read()).hexdigest()[:8]
open(R+'files.json','w').write(json.dumps(fp,separators=(',',':'),sort_keys=True))
print(len(s),sum(len(f) for _,_,f in os.walk(R) if '.git' not in _))
