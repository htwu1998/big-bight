# the picture in the big store's fish tank
from PIL import Image as I
import random
T='/root/bl/tex/';q=random.Random(2);im=I.new('RGB',(1600,560))
for y in range(560):
    k=1-y/560;im.paste((int(12+70*k*k),int(70+120*k),int(92+120*k)),(0,y,1600,y+1))
for n,k in(('largemouth',5),('rainbow',4),('brown',3)):
    f=I.open(T+n+'.png').convert('RGBA')
    for _ in range(k):
        w=q.randint(280,520);g=f.resize((w,int(f.height*w/f.width)))
        if q.random()<.5:g=g.transpose(I.FLIP_LEFT_RIGHT)
        im.paste(g,(q.randint(0,1150),q.randint(30,380)),g)
im.save(T+'tank.png')
