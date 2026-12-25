import urllib.request,urllib.parse,json,os,math,time
from concurrent.futures import ThreadPoolExecutor
from boxes import *
def my(l):return math.degrees(math.log(math.tan(math.pi/4+math.radians(l)/2)))
def get(url,q,out):
    if os.path.exists('raw/'+out) and os.path.getsize('raw/'+out)>200:return
    for t in range(4):
        try:
            d=urllib.request.urlopen(urllib.request.Request(url+'?'+urllib.parse.urlencode(q),headers={'User-Agent':'python-map-script'}),timeout=110).read()
            if d[:1]==b'{' and b'"error"' in d[:300]:raise Exception(d[:200])
            open('raw/'+out,'wb').write(d);print(out,len(d),flush=True);return
        except Exception as e:er=e;time.sleep(2+3*t)
    print('FAIL',out,str(er)[:200],flush=True)
def feats(url,q,out):
    if os.path.exists('raw/'+out):return
    F=[];o=0
    while 1:
        for t in range(4):
            try:
                d=json.loads(urllib.request.urlopen(urllib.request.Request(url+'/query?'+urllib.parse.urlencode({**q,'resultOffset':o}),headers={'User-Agent':'python-map-script'}),timeout=110).read())
                if 'error' in d:raise Exception(str(d['error'])[:200])
                break
            except Exception as e:er=e;d=None;time.sleep(2+3*t)
        if d is None:print('FAIL',out,o,er,flush=True);return
        F+=d['features'];o+=len(d['features'])
        if not d.get('exceededTransferLimit') or not d['features']:break
    json.dump(F,open('raw/'+out,'w'));print(out,len(F),flush=True)
J=[]
for k,(a,b,c,d) in BOX.items():
    B=f'{a},{b},{c},{d}';asp=(my(d)-my(b))/(c-a);env=dict(geometry=B,geometryType='esriGeometryEnvelope',inSR=4326,outSR=4326,f='json',where='1=1')
    W=1600 if k not in('ca','socal') else 2400
    lake=k in LAKE;big=k in('ca','socal')
    J.append((get,('https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage' if lake else 'https://gis.ngdc.noaa.gov/arcgis/rest/services/DEM_mosaics/DEM_all/ImageServer/exportImage'),dict(bbox=B,bboxSR=4326,imageSR=3857,size=f'{W},{round(W*asp)}',format='tiff',pixelType='F32',f='image',interpolation='RSP_BilinearInterpolation'),k+'_dem.tif'))
    J.append((get,'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export',dict(bbox=B,bboxSR=4326,imageSR=3857,size=f'{2000 if not big else 2400},{round((2000 if not big else 2400)*asp)}',format='jpg',f='image'),k+'_sat.jpg'))
    T='https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer/'
    N='https://hydro.nationalmap.gov/arcgis/rest/services/nhd/MapServer/';G='https://carto.nationalmap.gov/arcgis/rest/services/geonames/MapServer/'
    rd=dict(outFields='NAME,MTFCC',maxAllowableOffset={'ca':.004,'socal':.0015}.get(k,.00006))
    if k not in('cortes','coronados'):
        for l in ([1] if k=='ca' else [2] if k=='socal' else [2,6,8]):J.append((feats,T+str(l),{**env,**rd},f'{k}_rd{l}.json'))
    if not big and k not in('cortes','coronados'):
        J.append((feats,N+'12',{**env,'where':'areasqkm>0.03','outFields':'gnis_name,areasqkm,ftype','maxAllowableOffset':.00004},k+'_wb.json'))
        J.append((feats,N+'6',{**env,'where':'gnis_name is not null','outFields':'gnis_name,ftype','maxAllowableOffset':.0001},k+'_fl.json'))
    if not big:
        for l in(3,5,7):J.append((feats,G+str(l),{**env,'outFields':'*'},f'{k}_gn{l}.json'))
with ThreadPoolExecutor(7) as e:list(e.map(lambda j:j[0](*j[1:]),J))
print('DONE')
