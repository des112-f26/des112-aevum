import math
HEAD='''<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#231a52"/><stop offset=".55" stop-color="#0d0a24"/><stop offset="1" stop-color="#05040c"/></linearGradient>
<radialGradient id="halo" cx="50%" cy="45%" r="50%"><stop offset="0" stop-color="#8f7cff" stop-opacity=".45"/><stop offset="1" stop-color="#8f7cff" stop-opacity="0"/></radialGradient>
<linearGradient id="dropg" x1=".3" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#e3ddff"/><stop offset="1" stop-color="#9c8cff"/></linearGradient>
<linearGradient id="waterg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B3D9FF"/><stop offset="1" stop-color="#3b5bd6"/></linearGradient>
<linearGradient id="skyg" gradientUnits="userSpaceOnUse" x1="0" y1="190" x2="0" y2="640"><stop offset="0" stop-color="#0b0826"/><stop offset=".7" stop-color="#3a2a86"/><stop offset="1" stop-color="#8a7cf0"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9B8"/><stop offset="1" stop-color="#E9A93F"/></linearGradient>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
<filter id="shadow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="26" stdDeviation="30" flood-color="#000" flood-opacity=".55"/></filter>
</defs><rect width="1024" height="1024" fill="url(#bg)"/><rect width="1024" height="1024" fill="url(#halo)"/>'''
def dp(cx,cy,s):
  return f'M{cx},{cy-1.55*s} C{cx+.25*s},{cy-1.0*s} {cx+s},{cy-.35*s} {cx+s},{cy+.15*s} A{s},{s} 0 1 1 {cx-s},{cy+.15*s} C{cx-s},{cy-.35*s} {cx-.25*s},{cy-1.0*s} {cx},{cy-1.55*s}Z'
def end(b):return HEAD+b+'</svg>'
def ell(cx,cy,rx,ry,w,op,col='#B3D9FF'):return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="none" stroke="{col}" stroke-width="{w}" opacity="{op}"/>'
# 1 Ripple (the one she liked), App Store finish
b=ell(512,700,330,52,6,.28)+ell(512,700,230,36,7,.45)+ell(512,700,140,22,8,.7)+ell(512,700,62,10,9,.95)
b+=f'<path d="{dp(512,470,118)}" fill="#a796ff" opacity=".7" filter="url(#soft)"/>'
b+=f'<path d="{dp(512,470,118)}" fill="url(#dropg)" filter="url(#shadow)"/>'
b+=f'<ellipse cx="470" cy="470" rx="26" ry="48" fill="#fff" opacity=".55" transform="rotate(20 470 470)"/>'
open('icon-1.svg','w').write(end(b))
# 2 The drop clock: a clock face inside a drop
cx,cy,s=512,560,230
b=f'<path d="{dp(cx,cy,s)}" fill="#8f7cff" opacity=".55" filter="url(#soft)"/>'
b+=f'<path d="{dp(cx,cy,s)}" fill="url(#dropg)" filter="url(#shadow)"/>'
b+=f'<clipPath id="dc"><path d="{dp(cx,cy,s)}"/></clipPath><g clip-path="url(#dc)"><rect x="0" y="{cy+40}" width="1024" height="400" fill="url(#waterg)" opacity=".9"/><path d="M200,{cy+40} Q300,{cy+22} 400,{cy+40} T600,{cy+40} T800,{cy+40}" fill="none" stroke="#fff" stroke-width="6" opacity=".8"/></g>'
for h in range(12):
  a=h/12*2*math.pi;r=170 if h%3 else 160
  x=cx+r*math.sin(a);y=cy+40-r*math.cos(a)
  if math.hypot(x-cx,(y-cy-.15*s))<s-20 or y>cy-120:
    b+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{11 if h%3==0 else 6}" fill="#2a2066" opacity=".75"/>'
b+=f'<line x1="{cx}" y1="{cy+40}" x2="{cx}" y2="{cy-110}" stroke="#F2C46B" stroke-width="16" stroke-linecap="round"/>'
b+=f'<line x1="{cx}" y1="{cy+40}" x2="{cx+92}" y2="{cy+92}" stroke="#F2C46B" stroke-width="16" stroke-linecap="round"/>'
b+=f'<circle cx="{cx}" cy="{cy+40}" r="20" fill="#FFE9B8"/>'
open('icon-2.svg','w').write(end(b))
# 3 Night hours inside the drop: moon over water, framed by the drop
cx,cy,s=512,560,235
b=f'<path d="{dp(cx,cy,s)}" fill="#7fa8ff" opacity=".4" filter="url(#soft)"/>'
b+=f'<clipPath id="nc"><path d="{dp(cx,cy,s)}"/></clipPath><g clip-path="url(#nc)" filter="url(#shadow)">'
hz=cy+80
b+=f'<rect x="0" y="0" width="1024" height="{hz}" fill="url(#skyg)"/>'
b+=f'<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d7fe0"/><stop offset="1" stop-color="#140f3a"/></linearGradient><rect x="0" y="{hz}" width="1024" height="600" fill="url(#sea)"/>'
b+=f'<circle cx="{cx}" cy="{cy-60}" r="92" fill="#FFE9B8" opacity=".35" filter="url(#soft)"/><circle cx="{cx}" cy="{cy-60}" r="76" fill="url(#gold)"/>'
for k,(w,o) in enumerate([(120,.9),(90,.7),(64,.55),(40,.4)]):
  b+=f'<rect x="{cx-w/2}" y="{hz+18+k*26}" width="{w}" height="8" rx="4" fill="#FFE9B8" opacity="{o}"/>'
import random;R=random.Random(3)
for _ in range(26):
  x=R.uniform(cx-200,cx+200);y=R.uniform(cy-330,hz-30)
  if math.hypot(x-cx,y-(cy-60))>120: b+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{R.uniform(1.5,4):.1f}" fill="#fff" opacity="{R.uniform(.4,1):.2f}"/>'
b+=f'<rect x="0" y="{hz-2}" width="1024" height="4" fill="#e9f2ff" opacity=".8"/></g>'
b+=f'<path d="{dp(cx,cy,s)}" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="5"/>'
open('icon-3.svg','w').write(end(b))
# 4 The A of Aevum: a serif A whose crossbar is a waterline, a drop falling from the apex
b=''
# A legs as a filled polygon (high-contrast, Bodoni-ish: thin left, thick right)
ax,ay=512,230;bl=300;br=724;by=790
b+=f'<g filter="url(#shadow)">'
b+=f'<polygon points="{ax-8},{ay} {ax+30},{ay} {br+18},{by} {br-70},{by}" fill="#EEF0F6"/>'
b+=f'<polygon points="{ax-8},{ay} {ax+6},{ay+18} {bl+16},{by} {bl-2},{by}" fill="#EEF0F6"/>'
b+=f'<rect x="{bl-60}" y="{by-6}" width="120" height="12" fill="#EEF0F6"/><rect x="{br-110}" y="{by-6}" width="170" height="12" fill="#EEF0F6"/>'
# water filling the lower part of the A
b+=f'<clipPath id="ac"><polygon points="{ax-1},{ay+10} {br-26},{by-6} {bl+8},{by-6}"/></clipPath>'
b+=f'<g clip-path="url(#ac)"><rect x="0" y="560" width="1024" height="300" fill="url(#waterg)"/><path d="M250,560 Q330,540 410,560 T570,560 T730,560" fill="none" stroke="#fff" stroke-width="7"/></g></g>'
b+=f'<path d="{dp(512,450,40)}" fill="url(#dropg)"/>'
open('icon-4.svg','w').write(end(b))
