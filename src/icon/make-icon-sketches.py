import math
exec(open('/home/claude/icon/r3/mk3.py').read().split('# 1 Ripple')[0])
EXTRA='''<defs>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".5" stop-color="#cfc6ff" stop-opacity=".16"/><stop offset="1" stop-color="#8f7cff" stop-opacity=".3"/></linearGradient>
<linearGradient id="water2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6ff"/><stop offset=".5" stop-color="#7fb0ff"/><stop offset="1" stop-color="#4b62e0"/></linearGradient>
<linearGradient id="gold2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF1C9"/><stop offset=".5" stop-color="#F2C46B"/><stop offset="1" stop-color="#B9822E"/></linearGradient>
<radialGradient id="moonr" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#FFF4D6"/><stop offset=".6" stop-color="#F2C46B"/><stop offset="1" stop-color="#C98E35"/></radialGradient>
</defs>'''
def E(b):return HEAD+EXTRA+b+'</svg>'
# ---------- 2 · The water hourglass: two drops meeting tip to tip
def inv(cx,cy,s):  # drop pointing down
  return f'M{cx},{cy+1.55*s} C{cx+.25*s},{cy+1.0*s} {cx+s},{cy+.35*s} {cx+s},{cy-.15*s} A{s},{s} 0 1 0 {cx-s},{cy-.15*s} C{cx-s},{cy+.35*s} {cx-.25*s},{cy+1.0*s} {cx},{cy+1.55*s}Z'
s=122;cx=512;mid=512;tc=mid-1.55*s;bc=mid+1.55*s
top=inv(cx,tc,s);bot=dp(cx,bc,s)
b=f'<path d="{top}" fill="#8f7cff" opacity=".35" filter="url(#soft)"/><path d="{bot}" fill="#7fa8ff" opacity=".35" filter="url(#soft)"/>'
b+=f'<clipPath id="ct"><path d="{top}"/></clipPath><clipPath id="cb"><path d="{bot}"/></clipPath>'
b+=f'<g filter="url(#shadow)"><path d="{top}" fill="#1a1540"/><path d="{bot}" fill="#1a1540"/>'
# water: top lower part (draining), bottom pool
b+=f'<g clip-path="url(#ct)"><rect x="0" y="{tc+20}" width="1024" height="400" fill="url(#water2)"/><path d="M330,{tc+20} q45,-12 90,0 t90,0 t90,0 t90,0" fill="none" stroke="#fff" stroke-width="5" opacity=".9"/></g>'
b+=f'<g clip-path="url(#cb)"><rect x="0" y="{bc-10}" width="1024" height="400" fill="url(#water2)"/><path d="M330,{bc-10} q45,-12 90,0 t90,0 t90,0 t90,0" fill="none" stroke="#fff" stroke-width="5" opacity=".9"/></g>'
b+=f'<rect x="{cx-3}" y="{mid-4}" width="6" height="{bc-10-mid+4}" rx="3" fill="#e6f1ff"/>'
b+=f'<path d="{top}" fill="url(#glass)"/><path d="{bot}" fill="url(#glass)"/>'
b+=f'<path d="{top}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5"/><path d="{bot}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5"/></g>'
b+=f'<ellipse cx="{cx-58}" cy="{tc-40}" rx="16" ry="40" fill="#fff" opacity=".45" transform="rotate(25 {cx-58} {tc-40})"/>'
b+=f'<ellipse cx="{cx-58}" cy="{bc+34}" rx="14" ry="34" fill="#fff" opacity=".35" transform="rotate(25 {cx-58} {bc+34})"/>'
open('icon-2.svg','w').write(E(b))
# ---------- 3 · The armillary drop: Su Song's sphere orbiting a drop
cx,cy,s=512,540,108
C=(cx,cy-30)
rings=[(268,74,0,'url(#gold2)',13),(268,74,-26,'url(#gold2)',10)]
def ring(rx,ry,rot,col,w,half):
  y0,y1=(-ry-20,0) if half=='back' else (0,ry+20)
  cid=f'h{abs(rot)}{half}'
  return f'<g transform="rotate({rot} {C[0]} {C[1]})"><clipPath id="{cid}"><rect x="{C[0]-rx-30}" y="{C[1]+y0}" width="{2*rx+60}" height="{y1-y0}"/></clipPath><ellipse cx="{C[0]}" cy="{C[1]}" rx="{rx}" ry="{ry}" fill="none" stroke="{col}" stroke-width="{w}" clip-path="url(#{cid})" {"opacity=\".5\"" if half=="back" else ""}/></g>'
b=f'<rect x="{cx-7}" y="{C[1]+268}" width="14" height="70" fill="url(#gold2)"/><rect x="{cx-90}" y="{C[1]+334}" width="180" height="16" rx="8" fill="url(#gold2)"/>'
b+=f'<circle cx="{C[0]}" cy="{C[1]}" r="268" fill="none" stroke="url(#gold2)" stroke-width="13"/>'
b+=''.join(ring(*r,'back') for r in rings)
b+=f'<circle cx="{C[0]}" cy="{C[1]}" r="190" fill="#8f7cff" opacity=".16" filter="url(#soft)"/>'
b+=f'<path d="{dp(cx,cy,s)}" fill="#a796ff" opacity=".6" filter="url(#soft)"/><path d="{dp(cx,cy,s)}" fill="url(#dropg)" filter="url(#shadow)"/>'
b+=f'<ellipse cx="{cx-40}" cy="{cy-8}" rx="18" ry="40" fill="#fff" opacity=".55" transform="rotate(20 {cx-40} {cy-8})"/>'
b+=''.join(ring(*r,'front') for r in rings)
b+=f'<circle cx="{C[0]}" cy="{C[1]-268}" r="15" fill="url(#gold2)"/>'
open('icon-3.svg','w').write(E(b))
# ---------- 4 · Moon cradle: a crescent moon holding a single drop
cx,cy=512,540
b=''
b+=f'<mask id="cres"><rect width="1024" height="1024" fill="#fff"/><circle cx="{cx}" cy="{cy-95}" r="262" fill="#000"/></mask>'
b+=f'<circle cx="{cx}" cy="{cy}" r="280" fill="url(#moonr)" mask="url(#cres)" filter="url(#shadow)"/>'
b+=f'<path d="{dp(cx,cy+28,100)}" fill="#a796ff" opacity=".45" filter="url(#soft)"/><path d="{dp(cx,cy+28,100)}" fill="url(#dropg)"/>'
b+=f'<ellipse cx="{cx-36}" cy="{cy+40}" rx="17" ry="36" fill="#fff" opacity=".55" transform="rotate(20 {cx-36} {cy+40})"/>'
import random;R=random.Random(5)
for _ in range(18):
  x=R.uniform(200,824);y=R.uniform(170,420)
  if abs(x-cx)>60: b+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{R.uniform(2,4.5):.1f}" fill="#fff" opacity="{R.uniform(.35,.9):.2f}"/>'
open('icon-4.svg','w').write(E(b))
