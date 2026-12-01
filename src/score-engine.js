/* ---------- the clocks' score: a dark hall, a slow bed of strings and voices, one instrument of each era, mechanisms heard sparingly ---------- */
const CX={
 t:at=>at??(SND.ac.currentTime+.03),
 mf:m=>440*Math.pow(2,(m-69)/12),
 r:(a,b)=>a+Math.random()*(b-a),
 pick:a=>a[Math.floor(Math.random()*a.length)],
 f(type,f,q,gain){const b=SND.ac.createBiquadFilter();b.type=type;b.frequency.value=f;if(q!=null)b.Q.value=q;if(gain!=null)b.gain.value=gain;return b;},
 noise(buf,at,dur){const s=SND.ac.createBufferSource();s.buffer=buf;s.loop=true;s.start(at,Math.random()*Math.max(.01,buf.duration-.2));s.stop(at+dur+.05);return s;},
 adsr(g,at,a,peak,hold,rel){g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(peak,at+a);g.gain.setValueAtTime(peak,at+a+hold);g.gain.linearRampToValueAtTime(0,at+a+hold+rel);},
 hit(g,at,peak,dec,att=.002){g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(peak,at+att);g.gain.exponentialRampToValueAtTime(.0001,at+att+dec);},
 out(bus,pan){return CX.sur?CX.p3((pan||0)*95,0,null,0).n(bus):voice(bus,pan||0);},
 sur:false,
 /* a point in 3D around the listener (az: degrees, 0 ahead, 90 right, 180 behind), optionally orbiting by 'sweep' degrees over the note */
 p3(az,el,at,sweep,dur,dist=2.2){const ac=SND.ac,p=ac.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=dist;
  const put=a=>[Math.sin(a*Math.PI/180)*dist,Math.cos(a*Math.PI/180)*-dist];
  if(sweep&&at!=null){const n=48,X=new Float32Array(n),Z=new Float32Array(n);for(let k=0;k<n;k++){const q=put(az+sweep*Math.sin(k/(n-1)*Math.PI*.999-Math.PI/2+.0001));X[k]=q[0];Z[k]=q[1];}p.positionX.setValueCurveAtTime(X,at,dur);p.positionZ.setValueCurveAtTime(Z,at,dur);}
  else{const q=put(az);p.positionX.value=q[0];p.positionZ.value=q[1];}p.positionY.value=el||0;
  return {node:p,n(bus){p.connect(SND.bus[bus]);return p;},to(d){p.connect(d);return p;}};},
 drift(param,at,dur,depth){const o=SND.ac.createOscillator(),g=SND.ac.createGain();o.frequency.value=CX.r(.03,.09);g.gain.value=depth;o.connect(g);g.connect(param);o.start(at);o.stop(at+dur+.1);},
 walk(sc,n,start){let i=start??Math.floor(sc.length/2);const o=[];for(let k=0;k<n;k++){o.push(sc[i]);const r=Math.random();const st=r<.42?-1:r<.78?1:r<.89?-2:2;i=Math.max(0,Math.min(sc.length-1,i+st));}return o;},
 /* a filtered noise burst */
 burst(dest,buf,type,f,q,vol,at,dec,att=.001){const s=CX.noise(buf,at,att+dec+.05),b=CX.f(type,f,q),g=SND.ac.createGain();CX.hit(g,at,vol,dec,att);s.connect(b);b.connect(g);g.connect(dest);},
 /* struck metal, wood or skin: a set of modes, each with its own loudness and decay; b>0 adds a slightly detuned twin so the mode beats as it fades */
 modal(dest,f,vol,at,modes,o={}){const ac=SND.ac,g=ac.createGain();g.gain.value=vol;const lp=CX.f('lowpass',o.lp||7000,.5);g.connect(lp);lp.connect(dest);
  modes.forEach(([r,a,d,b])=>{(b?[-b/2,b/2]:[0]).forEach(det=>{const x=ac.createOscillator(),xg=ac.createGain(),fr=f*r+det;
    if(o.bend){x.frequency.setValueAtTime(fr*o.bend,at);x.frequency.exponentialRampToValueAtTime(fr,at+(o.bendT||1));}else x.frequency.value=fr;
    CX.hit(xg,at,a*(b?.6:1),d,o.att||.002);x.connect(xg);xg.connect(g);x.start(at);x.stop(at+(o.att||.002)+d+.1);});});
  if(o.click)CX.burst(g,SND.white,'bandpass',o.clickF||f*3,o.clickQ||1.4,o.click,at,o.clickD||.03);
  return g;},

 /* ---- the bed ---- */
 /* a string section: five slightly different players on every note, bows swelling, vibrato blooming late */
 strings(notes,vol,at,dur,o={}){const ac=SND.ac,att=o.att??3,rel=o.rel??4,hold=Math.max(0,dur-att-rel),cut=o.cut||1500,sum=ac.createGain(),lp=CX.f('lowpass',cut*.4,.5),body=CX.f('peaking',300,1,3),air=CX.f('highshelf',3000,.7,-6),g=ac.createGain();
  lp.frequency.setValueAtTime(cut*.4,at);lp.frequency.linearRampToValueAtTime(cut,at+att);lp.frequency.setValueAtTime(cut,at+att+hold);lp.frequency.linearRampToValueAtTime(cut*.45,at+att+hold+rel);
  sum.connect(lp);lp.connect(body);body.connect(air);air.connect(g);CX.adsr(g,at,att,vol,hold,rel);g.connect(CX.sur?SND.bus[o.bus||'era']:CX.out(o.bus||'era',0));
  const n=notes.length;notes.forEach((m,i)=>{const fr=CX.mf(m);[-13,-5,2,9,16].forEach((dt,j)=>{const x=ac.createOscillator();x.type='sawtooth';x.frequency.value=fr;x.detune.value=dt+CX.r(-3,3);
    const v=ac.createOscillator(),vg=ac.createGain();v.frequency.value=CX.r(4.5,5.6);vg.gain.setValueAtTime(0,at);vg.gain.linearRampToValueAtTime(CX.r(4,8),at+att+.8);v.connect(vg);vg.connect(x.detune);
    let pn;if(CX.sur){if(j===0){CX._sec=CX.p3(((i-(n-1)/2)/Math.max(1,(n-1)/2))*70*(o.width??1)+CX.r(-10,10),CX.r(-.2,.4),at,CX.r(12,24),dur+.1).to(sum);}pn=CX._sec;}else{pn=ac.createStereoPanner();pn.pan.value=Math.max(-.75,Math.min(.75,((j-2)*.24+(i-(n-1)/2)*.12)*(o.width??1.2)));CX.drift(pn.pan,at,dur,.22);pn.connect(sum);}const xg=ac.createGain();xg.gain.value=.5/Math.sqrt(5*n);
    x.connect(xg);xg.connect(pn);x.start(at);v.start(at);x.stop(at+dur+.1);v.stop(at+dur+.1);});});
  if(o.rosin!==0){const s=CX.noise(SND.pink,at,dur),bp=CX.f('bandpass',2400,.7),ng=ac.createGain();ng.gain.value=o.rosin??.05;s.connect(bp);bp.connect(ng);ng.connect(sum);}},
 VOW:{a:[[800,1,8],[1150,.55,9],[2900,.14,11]],o:[[450,1,7],[800,.5,8],[2830,.08,11]],u:[[325,1,7],[700,.3,8],[2530,.05,11]],e:[[400,1,7],[1700,.35,10],[2600,.15,11]]},
 formants(src,dest,vowel,shift=1){CX.VOW[vowel].forEach(([fr,a,q])=>{const b=CX.f('bandpass',fr*shift,q),bg=SND.ac.createGain();bg.gain.value=a*2.6;src.connect(b);b.connect(bg);bg.connect(dest);});},
 /* a choir: four singers on every note, shaped into a vowel, breath around them */
 choir(notes,vol,at,dur,o={}){const ac=SND.ac,att=o.att??3,rel=o.rel??4,hold=Math.max(0,dur-att-rel),src=ac.createGain(),mix=ac.createGain(),lp=CX.f('lowpass',3400,.5),g=ac.createGain();
  CX.formants(src,mix,o.vowel||'a',o.shift||1);mix.connect(lp);lp.connect(g);CX.adsr(g,at,att,vol,hold,rel);g.connect(CX.sur?SND.bus[o.bus||'era']:CX.out(o.bus||'era',o.pan||0));
  const n=notes.length;notes.forEach(m=>{const fr=CX.mf(m);for(let j=0;j<4;j++){const x=ac.createOscillator();x.type='sawtooth';x.frequency.value=fr;x.detune.value=CX.r(-12,12);
    const v=ac.createOscillator(),vg=ac.createGain();v.frequency.value=CX.r(4.8,5.8);vg.gain.setValueAtTime(0,at);vg.gain.linearRampToValueAtTime(CX.r(10,17),at+att);v.connect(vg);vg.connect(x.detune);
    const xg=ac.createGain();xg.gain.value=.4/Math.sqrt(4*n);let pn;if(CX.sur){pn=CX.p3((j%2?1:-1)*CX.r(95,165),CX.r(.1,.8),at,CX.r(-30,30),dur+.1).to(src);}else{pn=ac.createStereoPanner();pn.pan.value=CX.r(-.7,.7);CX.drift(pn.pan,at,dur,.28);pn.connect(src);}x.connect(xg);xg.connect(pn);x.start(at);v.start(at);x.stop(at+dur+.1);v.stop(at+dur+.1);}});
  const s=CX.noise(SND.pink,at,dur),ng=ac.createGain();ng.gain.value=o.breath??.12;s.connect(ng);ng.connect(src);},
 /* one voice singing a slow line, gliding from note to note */
 vox(notes,durs,vol,pan,at,o={}){const ac=SND.ac,total=durs.reduce((a,b)=>a+b,0),src=ac.createGain(),mix=ac.createGain(),lp=CX.f('lowpass',3600,.5),g=ac.createGain();
  CX.formants(src,mix,o.vowel||'a',o.shift||1.12);mix.connect(lp);lp.connect(g);g.connect(CX.out(o.bus||'era',pan));
  const x=ac.createOscillator(),x2=ac.createOscillator();x.type='sawtooth';x2.type='triangle';const v=ac.createOscillator(),vg=ac.createGain();v.frequency.value=5.1;v.connect(vg);vg.connect(x.detune);vg.connect(x2.detune);
  const xg=ac.createGain();xg.gain.value=.3;x.connect(xg);xg.connect(src);const x2g=ac.createGain();x2g.gain.value=.7;x2.connect(x2g);x2g.connect(src);
  let t=at;g.gain.setValueAtTime(0,at);vg.gain.setValueAtTime(0,at);
  notes.forEach((m,i)=>{const fr=CX.mf(m);if(i===0){x.frequency.setValueAtTime(fr,t);x2.frequency.setValueAtTime(fr,t);}else{x.frequency.setTargetAtTime(fr,t,.08);x2.frequency.setTargetAtTime(fr,t,.08);}
   vg.gain.setTargetAtTime(2,t,.05);vg.gain.setTargetAtTime(18,t+durs[i]*.4,.4);g.gain.setTargetAtTime(vol*(i===0?1:CX.r(.82,1)),t,i===0?.4:.2);t+=durs[i];});
  g.gain.setTargetAtTime(0,t-1.4,.45);[x,x2,v].forEach(n=>{n.start(at);n.stop(at+total+2);});
  const s=CX.noise(SND.pink,at,total+1.5),bp=CX.f('bandpass',1700,.9),ng=ac.createGain();ng.gain.value=.1;s.connect(bp);bp.connect(ng);ng.connect(mix);},

 /* ---- the instruments of each era ---- */
 /* a plucked string, modelled (Karplus-Strong) and given a wooden body */
 PL:{harp:{br:.32,damp:.9993,dur:6,lp:2600,body:[220,4],body2:[900,2]},lyre:{br:.36,damp:.9975,dur:3.2,lp:2300,body:[260,5],body2:[1200,3]},
  oud:{br:.62,damp:.9955,dur:2.4,lp:2800,body:[180,6],body2:[700,3],slide:-.6},guqin:{br:.24,damp:.9988,dur:5,lp:1700,body:[150,5],body2:[600,2],slide:-2.5,slideT:.5},
  gayageum:{br:.4,damp:.9978,dur:4,lp:2200,body:[200,5],body2:[800,2]}},
 pluck(m,vol,pan,at,o={}){const P=Object.assign({},CX.PL[o.inst||'harp'],o),ac=SND.ac,sr=ac.sampleRate,fr=CX.mf(m),key=(o.inst||'harp')+m+':'+sr+':'+(Math.random()<.5?0:1);CX.ks=CX.ks||{};let buf=CX.ks[key];
  if(!buf){const len=Math.floor(sr*P.dur);buf=ac.createBuffer(1,len,sr);const d=buf.getChannelData(0);
  const N=Math.max(2,Math.round(sr/fr)),line=new Float32Array(N);let lp=0;for(let i=0;i<N;i++){const w=Math.random()*2-1;lp+=(w-lp)*(.2+P.br*.75);line[i]=lp;}
  let p=0;for(let i=0;i<len;i++){const c=line[p],nx=line[(p+1)%N];line[p]=(c+nx)*.5*P.damp;d[i]=c*Math.min(1,(len-i)/(sr*.3));p=(p+1)%N;}CX.ks[key]=buf;}
  const s=ac.createBufferSource();s.buffer=buf;const hp=CX.f('highpass',70,.7),b1=CX.f('peaking',P.body[0],1.2,P.body[1]),b2=CX.f('peaking',P.body2[0],1.4,P.body2[1]),fl=CX.f('lowpass',P.lp,.6),g=ac.createGain();g.gain.value=vol;
  if(P.slide){s.playbackRate.setValueAtTime(Math.pow(2,P.slide/12),at);s.playbackRate.exponentialRampToValueAtTime(1,at+(P.slideT||.15));}
  if(P.bendEnd){s.playbackRate.setValueAtTime(1,at+P.dur*.3);s.playbackRate.exponentialRampToValueAtTime(Math.pow(2,P.bendEnd/12),at+P.dur*.7);}
  s.connect(hp);hp.connect(b1);b1.connect(b2);b2.connect(fl);fl.connect(g);g.connect(CX.out('era',pan));s.start(at);
  CX.burst(fl,SND.white,'bandpass',Math.min(4000,fr*3),1,vol*.22,at,.01);},
 /* a double reed (the aulos): buzzy at the lips, nasal in the bore, breath in the air */
 reed(m,vol,pan,at,dur,o={}){const ac=SND.ac,fr=CX.mf(m),src=ac.createGain(),hp=CX.f('highpass',fr*.7,.7),n1=CX.f('peaking',1300,1.4,7),n2=CX.f('peaking',2800,2,4),lp=CX.f('lowpass',3400,.6),g=ac.createGain();
  src.connect(hp);hp.connect(n1);n1.connect(n2);n2.connect(lp);lp.connect(g);g.connect(CX.out('era',pan));CX.adsr(g,at,.09,vol,Math.max(0,dur-.45),.36);
  const v=ac.createOscillator(),vg=ac.createGain();v.frequency.value=CX.r(5.2,5.9);vg.gain.setValueAtTime(0,at);vg.gain.linearRampToValueAtTime(7,at+Math.min(1,dur*.6));v.connect(vg);
  [['sawtooth',.55],['square',.3]].forEach(([ty,a])=>{const x=ac.createOscillator(),xg=ac.createGain();x.type=ty;x.frequency.setValueAtTime(fr*Math.pow(2,-.45/12),at);x.frequency.exponentialRampToValueAtTime(fr,at+.1);vg.connect(x.detune);xg.gain.value=a;x.connect(xg);xg.connect(src);x.start(at);x.stop(at+dur+.05);});
  v.start(at);v.stop(at+dur+.05);const s=CX.noise(SND.white,at,dur),bp=CX.f('bandpass',2500,.8),ng=ac.createGain();CX.adsr(ng,at,.04,.08,Math.max(0,dur-.3),.25);s.connect(bp);bp.connect(ng);ng.connect(lp);},
 /* an end-blown or transverse flute (ney, daegeum): a soft tone, breath that is half the sound, vibrato that wavers and grows */
 flute(m,vol,pan,at,dur,o={}){const ac=SND.ac,fr=CX.mf(m),mix=ac.createGain(),lp=CX.f('lowpass',o.lp||2300,.5),g=ac.createGain();mix.connect(lp);lp.connect(g);g.connect(CX.out('era',pan));
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+(o.att||.3));g.gain.setValueAtTime(vol,at+Math.max(.3,dur-.5));g.gain.linearRampToValueAtTime(0,at+dur);
  const v=ac.createOscillator(),vg=ac.createGain();v.frequency.value=o.vibF||5;vg.gain.setValueAtTime(0,at);vg.gain.linearRampToValueAtTime(o.vib||12,at+Math.min(dur*.7,1.6));v.connect(vg);
  const sc=Math.pow(2,(o.scoop??-.8)/12);
  [[1,1],[2,.16],[3,.05]].forEach(([k,a])=>{const x=ac.createOscillator(),xg=ac.createGain();x.frequency.setValueAtTime(fr*k*sc,at);x.frequency.exponentialRampToValueAtTime(fr*k,at+(o.scoopT||.3));
   if(o.slideTo!=null){x.frequency.setValueAtTime(fr*k,at+dur*.6);x.frequency.exponentialRampToValueAtTime(CX.mf(o.slideTo)*k,at+dur*.95);}
   vg.connect(x.detune);xg.gain.value=a*.5;x.connect(xg);xg.connect(mix);x.start(at);x.stop(at+dur+.05);});
  v.start(at);v.stop(at+dur+.05);
  {const s=CX.noise(SND.white,at,dur),bp=CX.f('bandpass',fr,14),ng=ac.createGain();ng.gain.value=.55;s.connect(bp);bp.connect(ng);ng.connect(mix);}
  {const s=CX.noise(SND.pink,at,dur),bp=CX.f('bandpass',Math.min(3000,fr*2),.9),ng=ac.createGain();ng.gain.setValueAtTime(0,at);ng.gain.linearRampToValueAtTime((o.breath??.3)*.5,at+.08);ng.gain.linearRampToValueAtTime((o.breath??.3)*.18,at+.6);ng.gain.linearRampToValueAtTime(0,at+dur);s.connect(bp);bp.connect(ng);ng.connect(mix);}
  if(o.buzz){const x=ac.createOscillator(),bp=CX.f('bandpass',3200,3),bg=ac.createGain();x.type='sawtooth';x.frequency.value=fr;vg.connect(x.detune);bg.gain.value=.05;x.connect(bp);bp.connect(bg);bg.connect(mix);x.start(at);x.stop(at+dur+.05);}},
 /* the hydraulis: Ctesibius's water organ, pipes with a chiff, the water pressure breathing under them */
 organ(notes,vol,at,dur,o={}){const ac=SND.ac,att=o.att??.4,rel=o.rel??2,hold=Math.max(0,dur-att-rel),mix=ac.createGain(),trem=ac.createGain(),lp=CX.f('lowpass',3200,.5),g=ac.createGain();
  mix.connect(trem);trem.connect(lp);lp.connect(g);CX.adsr(g,at,att,vol,hold,rel);g.connect(CX.sur?SND.bus.era:CX.out('era',0));
  const tl=ac.createOscillator(),tg=ac.createGain();tl.frequency.value=CX.r(.35,.55);tg.gain.value=.12;trem.gain.value=.88;tl.connect(tg);tg.connect(trem.gain);tl.start(at);tl.stop(at+dur+.1);
  notes.forEach((m,i)=>{const fr=CX.mf(m);let pn;if(CX.sur)pn=CX.p3((i-(notes.length-1)/2)*28,.3,null,0).to(mix);else{pn=ac.createStereoPanner();pn.pan.value=(i-(notes.length-1)/2)*.25;pn.connect(mix);}
   [[1,1],[2,.5],[3,.3],[4,.16],[5,.1],[6,.06]].forEach(([k,a])=>{const x=ac.createOscillator(),xg=ac.createGain();x.frequency.value=fr*k*(1+CX.r(-.0006,.0006));xg.gain.value=a*.35/Math.sqrt(notes.length);x.connect(xg);xg.connect(pn);x.start(at);x.stop(at+dur+.1);});
   CX.burst(pn,SND.white,'bandpass',fr*3,3,.12/Math.sqrt(notes.length),at+CX.r(0,.06),.1,.01);});},
 /* glass: a wet finger on a rim, two tones beating slowly */
 glass(m,vol,pan,at,dur){CX.modal(CX.out('era',pan),CX.mf(m),vol,at,[[1,1,dur,.7],[2.01,.12,dur*.6],[3.02,.03,dur*.4]],{att:.25});},
 /* a bianzhong-style bronze bell, struck with a wooden mallet */
 bronze(f,vol,pan,at,bus){CX.modal(CX.out(bus||'era',pan),f,vol,at,[[.5,.22,6],[1,1,5,.5],[1.19,.4,3.5,.4],[1.5,.25,3],[2,.32,2.6,.6],[2.62,.14,1.6],[3.21,.08,1.2],[4.12,.04,.8]],{click:.25,clickF:f*5,lp:5200});},
 /* a great temple bell, struck once, its hum beating for a long time */
 templeBell(vol,pan,at){const f=CX.mf(41);CX.modal(CX.out('era',pan),f,vol,at,[[.5,.5,16,.4],[1,1,13,.6],[1.2,.35,9],[1.5,.3,8,.5],[2,.45,7,.8],[2.66,.18,4.5],[3.37,.1,3],[4.28,.05,2]],{click:.15,clickF:900,lp:3600});CX.boom(vol*.7,pan,at,40);},
 /* the frame drum (daf): a low dum, a dry tek, the jingles inside the frame */
 daf(vol,pan,at,low){const d=CX.out('era',pan);if(low){CX.modal(d,82,vol,at,[[1,1,.45],[1.59,.3,.22],[2.14,.15,.14]],{bend:1.3,bendT:.05,lp:1200});CX.burst(d,SND.white,'lowpass',900,.7,vol*.3,at,.04);}
  else CX.burst(d,SND.white,'bandpass',1800,1.4,vol*.7,at,.06);CX.burst(d,SND.white,'bandpass',6200,2.5,vol*.08,at+.004,.14);},
 /* a sistrum: small metal discs rattling on their rods */
 sistrum(vol,pan,at){const d=CX.out('era',pan);for(let k=0;k<5;k++){const t=at+k*.05+CX.r(0,.012);CX.modal(d,CX.r(4100,5200),vol*(1-k*.14),t,[[1,1,.22],[1.73,.5,.16],[2.61,.3,.1]]);}},
 /* deep weight under a big strike */
 boom(vol,pan,at,f=42){CX.modal(CX.out('mechDry',pan),f,vol,at,[[1,1,2.6]],{bend:1.5,bendT:.3,lp:260,att:.006});}
};
/* a bowed solo (cello or violin): the bow leans into every note, the vibrato arrives late and warm */
CX.bow=function(notes,durs,vol,pan,at,o={}){const ac=SND.ac,ce=!!o.cello,total=durs.reduce((a,b)=>a+b,0),src=ac.createGain(),b1=CX.f('peaking',ce?240:480,1.2,6),b2=CX.f('peaking',ce?1000:2300,1.5,5),b3=CX.f('peaking',ce?2600:3900,2,2.5),lp=CX.f('lowpass',ce?2600:4600,.6),g=ac.createGain();
 src.connect(b1);b1.connect(b2);b2.connect(b3);b3.connect(lp);lp.connect(g);g.connect(CX.out('era',pan));
 const x=ac.createOscillator(),x2=ac.createOscillator();x.type=x2.type='sawtooth';x2.detune.value=5;const v=ac.createOscillator(),vg=ac.createGain();v.frequency.value=5.5;v.connect(vg);vg.connect(x.detune);vg.connect(x2.detune);
 const xg=ac.createGain();xg.gain.value=.45;x.connect(xg);x2.connect(xg);xg.connect(src);
 let t=at;g.gain.setValueAtTime(0,at);vg.gain.setValueAtTime(0,at);
 notes.forEach((m,i)=>{const fr=CX.mf(m),d=durs[i];if(i===0){x.frequency.setValueAtTime(fr,t);x2.frequency.setValueAtTime(fr,t);}else{x.frequency.setTargetAtTime(fr,t,.045);x2.frequency.setTargetAtTime(fr,t,.045);}
  vg.gain.setTargetAtTime(0,t,.03);vg.gain.setTargetAtTime(o.vib||12,t+Math.min(.4,d*.3),.3);
  g.gain.setTargetAtTime(vol*.5,t,.05);g.gain.setTargetAtTime(vol,t+Math.min(.25,d*.12),d*.28);g.gain.setTargetAtTime(vol*.72,t+d*.68,d*.22);t+=d;});
 g.gain.setTargetAtTime(0,t-.3,.4);[x,x2,v].forEach(n=>{n.start(at);n.stop(at+total+2.5);});
 const s=CX.noise(SND.pink,at,total+1),bp=CX.f('bandpass',3200,.8),ng=ac.createGain();ng.gain.value=.035;s.connect(bp);bp.connect(ng);ng.connect(src);};
/* a soft low drum like a slow heartbeat, felt more than heard */
CX.heart=function(vol,at){const d=CX.out('era',0);CX.modal(d,52,vol,at,[[1,1,1.2],[1.5,.25,.6],[2.02,.12,.4]],{bend:1.3,bendT:.08,lp:420,att:.004});CX.burst(d,SND.brown,'lowpass',260,.7,vol*.5,at,.25);};
/* a line of separate notes for a breathed instrument */
CX.seq=function(fn,line,at,...rest){let x=at;line.forEach(([m,d])=>{if(m!=null)fn(m,x,d+.06,...rest);x+=d;});};
/* one piece: eight chords that travel somewhere, a melody over them, a swell to a peak and a falling away */
CX.piece=function(P,t,k){const D=P.D;
 P.ch.forEach((c,i)=>{const d=P.dyn[i],at=t+i*D;
  if(P.organ)CX.organ(c,P.organ*d,at-.2,D+1.6,{att:.6,rel:1.6});
  CX.strings(c,P.sv*d,at-.7,D+2.8,{att:1.9,rel:2.8,cut:650+1000*d,width:1.1});
  if(d>=.95)CX.strings(c.slice(-2).map(m=>m+12),P.sv*.5*(d-.75),at-.5,D+2.6,{att:2.2,rel:2.6,cut:3000,width:1.4,rosin:.02});
  if(P.cv&&d>=.88)CX.choir(c.slice(1,4).map(m=>m+12),P.cv*(d-.55),at-.6,D+3,{vowel:P.vowel||'a',att:2.2,rel:3});
  if(P.pulse&&d>=.8)for(let b=0;b<4;b++)CX.heart(P.pulse*(d-.55)*(b%2?.5:1),at+b*D/4);
  if(P.arp&&d<.95)P.arp(c,at,D,i,d);});
 P.mel(t,k);return P.ch.length*D;};

/* a large, dark hall for the clocks: early reflections off stone, lows that linger, highs that die early */
CX.irs={};CX.makeHall=ac=>{const sr=ac.sampleRate;if(CX.irs[sr]){const cv=ac.createConvolver();cv.buffer=CX.irs[sr];return cv;}const len=Math.floor(sr*6.5),ir=ac.createBuffer(2,len,sr),pre=Math.floor(sr*.028);
 const com=new Float32Array(len);for(let i=0;i<len;i++)com[i]=Math.random()*2-1;
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lo=0,hl=0;for(let i=pre;i<len;i++){const t=(i-pre)/sr,w=Math.random()*2-1,wl=com[i]*.6+w*.4;lo+=(wl-lo)*.1;hl+=(w-hl)*.1;const hi=w-hl;d[i]=(lo*2.2*Math.exp(-t*6.9/5.8)+hi*.45*Math.exp(-t*6.9/2))*Math.min(1,t/.02);}
  [[.009,.55],[.017,.4],[.026,.42],[.035,.3],[.046,.28],[.059,.22],[.074,.18]].forEach(([s2,a])=>{d[pre+Math.floor(sr*(s2+c*.0021))]+=a*(c?-1:1)*(Math.random()<.5?-1:1);});}
 CX.irs[sr]=ir;const cv=ac.createConvolver();cv.buffer=ir;return cv;};

/* each clock's score: eight chords that travel and come home, a melody you could sing, a swell to a peak, then quiet again */
const half=(D)=>4*D;
const ERAS={
 /* Karnak: a woman's voice alone in a temple at night, a harp, and a cello that answers when the hall fills. D minor, the Phrygian E-flat */
 egypt:{cycle(t,k=0){const D=5;return CX.piece({D,sv:.05,cv:.05,vowel:'a',pulse:.05,
   ch:[[38,45,50,53,57],[34,46,50,53,58],[31,43,50,55,58],[33,45,49,52,57],[38,45,50,53,62],[39,46,51,55,58],[34,46,50,53,58],[33,45,49,52,57]],
   dyn:[.5,.6,.72,.85,1,1.15,1,.7],
   arp:(c,at,D2)=>c.slice(1).forEach((m,j)=>CX.pluck(m+12,.12,.55-j*.12,at+j*D2/7,{inst:'harp'})),
   mel:(t)=>{const A=[[69,2.5],[70,1.25],[69,1.25],[65,5],[67,2.5],[70,2.5],[69,3.75],[64,1.25]],B=[[74,5],[75,2.5],[74,1.25],[70,1.25],[74,2.5],[72,2.5],[69,3.75],[73,1.25]];
    if(k%2)CX.bow(A.map(x=>x[0]-12),A.map(x=>x[1]),.05,.3,t,{cello:true});else CX.vox(A.map(x=>x[0]),A.map(x=>x[1]),.05,-.15,t);
    CX.vox(B.map(x=>x[0]),B.map(x=>x[1]),.055,-.15,t+half(D));CX.bow([50,51,46,48,45],[5,5,2.5,2.5,5],.045,.35,t+half(D),{cello:true});}},t,k);}},
 /* Athens: daylight in the court. The lyre counting the speaker's time, the aulos singing, a violin rising over the strings. A minor, with a bright E major turn */
 athens:{cycle(t,k=0){const D=4.5;return CX.piece({D,sv:.045,cv:.035,vowel:'e',pulse:.04,
   ch:[[45,52,57,60,64],[41,53,57,60,65],[36,52,55,60,64],[43,50,55,59,62],[45,52,57,60,64],[38,50,57,62,65],[41,53,57,60,65],[40,52,56,59,64]],
   dyn:[.5,.6,.7,.8,.95,1.1,1.05,.8],
   arp:(c,at,D2)=>{for(let j=0;j<4;j++)CX.pluck(c[2+(j%3)]+12,.09,j%2?.4:-.2,at+j*D2/4,{inst:'lyre'});},
   mel:(t)=>{const A=[[76,2.25],[77,1.125],[76,1.125],[72,4.5],[72,2.25],[74,1.125],[76,1.125],[74,4.5]],B=[[81,3],[79,1.5],[77,2.25],[76,2.25],[77,1.5],[76,1.5],[74,1.5],[76,3],[80,1.5]];
    if(k%2)CX.bow(A.map(x=>x[0]),A.map(x=>x[1]),.035,-.2,t);else CX.seq((m,x,d)=>CX.reed(m,.03,-.2,x,d),A,t);
    CX.bow(B.map(x=>x[0]),B.map(x=>x[1]),.04,.15,t+half(D));if(!(k%2))CX.seq((m,x,d)=>CX.reed(m-12,.018,-.35,x,d),B,t+half(D));}},t,k);}},
 /* Alexandria: the water organ in a hall by the sea, glass ringing a melody, a violin carrying it to the top. E minor, ending on B major */
 alex:{cycle(t,k=0){const D=5;return CX.piece({D,sv:.03,cv:.04,vowel:'o',organ:.06,pulse:.035,
   ch:[[40,52,55,59,64],[36,52,55,60,64],[43,50,55,59,62],[38,50,54,57,62],[40,52,55,59,64],[45,52,57,60,64],[36,52,55,60,64],[35,51,54,59,63]],
   dyn:[.55,.62,.72,.85,1,1.1,1.05,.8],
   mel:(t)=>{const A=[[71,5],[72,2.5],[71,2.5],[74,5],[69,2.5],[66,2.5]],B=[[79,3.75],[78,1.25],[76,2.5],[72,2.5],[76,2.5],[79,2.5],[78,3.75],[75,1.25]];
    if(k%2)CX.bow(A.map(x=>x[0]),A.map(x=>x[1]),.035,.2,t);else CX.seq((m,x,d)=>CX.glass(m+12,.03,.3,x,d+2),A,t);
    CX.bow(B.map(x=>x[0]),B.map(x=>x[1]),.042,.15,t+half(D));}},t,k);}},
 /* Kaifeng: monks chanting low, bronze bells ringing the tune, a cello taking it up as the hall swells. C minor */
 kaifeng:{cycle(t,k=0){const D=5.5;CX.choir([36,43],.045,t,8*D+2,{vowel:'o',att:5,rel:5,breath:.08,shift:.92});return CX.piece({D,sv:.04,cv:.05,vowel:'o',pulse:.045,
   ch:[[36,48,55,60,63],[32,48,56,60,63],[39,51,55,58,63],[34,46,53,58,62],[36,48,55,60,63],[41,48,56,60,65],[32,48,56,60,63],[34,46,53,58,65]],
   dyn:[.5,.6,.7,.82,1,1.12,1.02,.75],
   mel:(t)=>{const A=[[72,2.75],[75,2.75],[72,5.5],[70,2.75],[67,2.75],[70,5.5]],B=[[60,5.5],[63,2.75],[65,2.75],[63,2.75],[60,2.75],[58,5.5]];
    CX.seq((m,x)=>CX.bronze(CX.mf(m),.04,-.2,x),A,t);if(k%2)CX.bow(A.map(x=>x[0]-12),A.map(x=>x[1]),.035,.3,t,{cello:true});
    CX.bow(B.map(x=>x[0]),B.map(x=>x[1]),.05,.3,t+half(D),{cello:true});CX.seq((m,x)=>CX.bronze(CX.mf(m+24),.022,-.4,x),B,t+half(D));
    CX.pluck(55,.2,-.4,t+7.6*D,{inst:'guqin'});CX.pluck(51,.18,-.4,t+7.6*D+2.2,{inst:'guqin'});}},t,k);}},
 /* the elephant clock: dusk on the road east. The oud, a heartbeat on the frame drum, the ney climbing over the falling Andalusian chords. D minor */
 elephant:{cycle(t,k=0){const D=5;const n=CX.piece({D,sv:.045,cv:.035,vowel:'a',
   ch:[[38,50,57,62,65],[36,48,55,60,64],[34,46,53,58,62],[33,45,52,57,61],[38,50,57,62,65],[36,48,55,60,64],[34,46,53,58,62],[33,45,52,57,61]],
   dyn:[.5,.6,.7,.82,1,1.1,1.05,.85],
   arp:(c,at,D2)=>[c[1],c[2],c[1]+12,c[2]].forEach((m,j)=>CX.pluck(m,.14,-.3,at+j*D2/4,{inst:'oud'})),
   mel:(t)=>{const A=[[69,2.5],[70,1.25],[69,1.25],[67,2.5],[64,2.5],[65,1.25],[67,1.25],[65,1.25],[62,1.25],[64,2.5],[61,2.5]],B=[[74,3.75],[72,1.25],[72,2.5],[70,2.5],[70,1.25],[69,1.25],[67,2.5],[69,3.75],[73,1.25]];
    if(k%2)CX.bow(A.map(x=>x[0]-12),A.map(x=>x[1]),.04,.3,t,{cello:true});else CX.seq((m,x,d)=>CX.flute(m,.05,.1,x,d,{vib:14,breath:.3}),A,t);
    CX.seq((m,x,d)=>CX.flute(m,.055,.1,x,d,{vib:16,breath:.3}),B,t+half(D));CX.bow([62,64,58,57],[5,5,5,5],.03,-.35,t+half(D));}},t,k);
   for(let b=0;b<32;b++){const i=Math.floor(b/4),d=[.5,.6,.7,.82,1,1.1,1.05,.85][i],bt=t+b*D/4;if(b%4===0)CX.daf(.03+.05*d,-.1,bt,true);else if(b%4===2)CX.daf(.02+.03*d,.15,bt,true);else if(d>.9)CX.daf(.018,.2,bt,false);}
   return n;}},
 /* Korea: a royal night. The daegeum alone, the gayageum, then voices filling the hall as the temple bell sounds. F minor */
 korea:{cycle(t,k=0){const D=5.5;CX.templeBell(.05,0,t+4*D);return CX.piece({D,sv:.04,cv:.05,vowel:'a',pulse:.04,
   ch:[[41,53,60,65,68],[37,49,56,61,65],[44,51,56,60,63],[39,51,58,63,67],[41,53,60,65,68],[46,53,58,61,65],[37,49,56,61,68],[39,51,58,63,70]],
   dyn:[.5,.6,.72,.85,1,1.12,1.02,.75],
   arp:(c,at,D2)=>[c[2],c[3],c[4]].forEach((m,j)=>CX.pluck(m,.13,.4,at+.4+j*D2/3.2,{inst:'gayageum'})),
   mel:(t)=>{const A=[[77,2.75],[75,2.75],[73,5.5],[72,2.75],[75,2.75],[75,5.5]],B=[[80,4],[77,1.5],[77,2.75],[73,2.75],[73,2.75],[72,2.75],[70,5.5]];
    const fl=(m,x,d)=>CX.flute(m,.05,-.1,x,d,{vib:24,vibF:4,breath:.38,buzz:true,scoop:-1.2,scoopT:.4});
    if(k%2)CX.bow(A.map(x=>x[0]-12),A.map(x=>x[1]),.035,.3,t);else CX.seq(fl,A,t);CX.seq(fl,B,t+half(D));CX.bow(B.map(x=>x[0]-24),B.map(x=>x[1]),.035,.35,t+half(D),{cello:true});}},t,k);}}};
const ERA_OVERLAP={egypt:3,athens:3,alex:3,kaifeng:3,elephant:3,korea:3};

/* the clocks' music is recorded ahead of time, in the background, then played back: nothing heavy runs while you watch, so nothing stutters */
const PRE={buf:{},job:{},q:Promise.resolve(),lru:[],sr:32000};
const ERA_LEN={egypt:40,athens:36,alex:40,kaifeng:44,elephant:40,korea:44};
function preRender(kind){if(PRE.buf[kind])return Promise.resolve(PRE.buf[kind]);if(PRE.job[kind])return PRE.job[kind];
 const job=PRE.q.then(async()=>{const Lc=ERA_LEN[kind],ov=ERA_OVERLAP[kind]||0,step=Lc-ov,S=[0,1,2,3].map(k=>1+k*step),len=S[3]+3.2,sr=PRE.sr;
  const ac=new OfflineAudioContext(2,Math.ceil(len*sr),sr),bus=ac.createGain();bus.gain.value=CX.sur?.74:1;const dry=ac.createGain(),hall=CX.makeHall(ac),hg=ac.createGain();dry.gain.value=.42;hg.gain.value=.9;
  bus.connect(dry);bus.connect(hall);hall.connect(hg);
  /* widen everything: mid and side pulled apart, so the room opens around you */
  const sum=ac.createGain();dry.connect(sum);hg.connect(sum);const sp=ac.createChannelSplitter(2),mg=ac.createChannelMerger(2);sum.connect(sp);
  const mid=ac.createGain(),side=ac.createGain(),inv=ac.createGain();mid.gain.value=.5;side.gain.value=.5*(CX.sur?1.05:1.3);inv.gain.value=-1;
  sp.connect(mid,0);sp.connect(mid,1);sp.connect(side,0);const sR=ac.createGain();sR.gain.value=-1;sp.connect(sR,1);sR.connect(side);
  mid.connect(mg,0,0);mid.connect(mg,0,1);side.connect(mg,0,0);side.connect(inv);inv.connect(mg,0,1);mg.connect(ac.destination);
  for(let k=0;k<4;k++){const keep=[SND.ac,SND.bus];SND.ac=ac;SND.bus={era:bus,mech:bus,mechDry:bus};try{ERAS[kind].cycle(S[k],k);}finally{SND.ac=keep[0];SND.bus=keep[1];}await new Promise(r=>setTimeout(r,0));}
  const buf=await ac.startRendering();PRE.buf[kind]={buf,S2:S[1],S4:S[3]};PRE.lru=PRE.lru.filter(x=>x!==kind).concat(kind);while(PRE.lru.length>2){const old=PRE.lru.shift();if(old!==ERA.kind)delete PRE.buf[old];}delete PRE.job[kind];return PRE.buf[kind];});
 PRE.job[kind]=job;PRE.q=job.catch(()=>{});return job;}

/* the mechanisms: fewer sounds, each one modelled on the real material */
/* a water drop: a tiny bubble that rings and rises */
function drip(vol,pan,f,at){at=CX.t(at);f=f||1100+R()*900;CX.modal(mOut(pan),f,vol,at,[[1,1,.07]],{bend:.55,bendT:.035});CX.burst(mOut(pan),SND.white,'bandpass',f*.7,1.5,vol*.2,at,.01);}
/* a heavy wooden bucket tipping, with the splash after it */
function knock(vol,pan,f,at){at=CX.t(at);vol*=.7;f=f||160;CX.modal(mOut(pan),f,vol,at,[[1,1,.18],[2.3,.4,.09],[3.9,.18,.05]],{click:.5,clickF:2000,clickQ:.8,lp:3000});CX.burst(mOut(pan),SND.white,'bandpass',1300,.9,vol*.35,at+.03,.35,.02);CX.boom(vol*.5,pan,at,52);}
/* chain links over a sprocket: a few small metal ticks */
function chain(vol,pan,n,at){at=CX.t(at);for(let k=0;k<(n||4);k++)CX.modal(mOut(pan),CX.r(2600,3600),vol*(1-k*.15),at+k*CX.r(.03,.045),[[1,1,.05],[1.7,.4,.03]]);}
/* a gear tooth passing its catch: a soft wooden tick */
function ratchet(vol,pan,at){at=CX.t(at);CX.modal(mOut(pan),900,vol,at,[[1,1,.04],[2.4,.4,.025]],{click:.3,clickF:3000});}
/* a bronze bell */
function bell(f,vol,pan,at){at=CX.t(at);vol*=.6;CX.bronze(f,vol,pan,at,'mech');CX.boom(vol*.6,pan,at,f*.5);}
/* a gong (the Korean jing): the pitch rises into place and the shimmer blooms after the strike */
function gong(f,vol,pan,at){at=CX.t(at);vol*=.7;CX.modal(mOut(pan),f,vol,at,[[1,1,7,.3],[1.5,.4,5],[2.09,.3,4,.4],[2.7,.15,3],[3.3,.08,2]],{bend:.95,bendT:1.2,click:.2,clickF:600,lp:3200});
 const s=CX.noise(SND.pink,at,4),bp=CX.f('bandpass',1150,.8),g=SND.ac.createGain();g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol*.18,at+.7);g.gain.exponentialRampToValueAtTime(.0001,at+4);s.connect(bp);bp.connect(g);g.connect(mOut(pan));CX.boom(vol*.6,pan,at,f*.4);}
/* a big barrel drum (buk): skin, shell and the low weight you feel */
function drum(vol,pan,at){at=CX.t(at);vol*=.5;CX.modal(mOut(pan),66,vol,at,[[1,1,.8],[1.59,.35,.38],[2.14,.2,.22],[2.65,.1,.14]],{bend:1.35,bendT:.06,lp:1400});CX.burst(mOut(pan),SND.white,'lowpass',1300,.7,vol*.3,at,.05);CX.boom(vol*.7,pan,at,40);}
/* a cymbal: a bright splash with a long, quiet shimmer */
function cymbal(vol,pan,at){at=CX.t(at);vol*=.5;const d=mOut(pan);CX.burst(d,SND.white,'bandpass',4800,.9,vol*.6,at,1.1);CX.burst(d,SND.white,'bandpass',7400,1.4,vol*.25,at,.6);
 CX.modal(d,1150,vol*.12,at,[[1,1,1.6],[1.48,.8,1.4],[2.14,.6,1.2],[2.83,.5,1],[3.61,.35,.8],[4.43,.2,.6]]);}
/* the singing bird: air pushed through a whistle, warbling as the water drives it */
function bird(vol,pan,at){at=CX.t(at);const ac=SND.ac,d=mOut(pan);[[2600,3300,.18],[3300,2900,.14],[2900,3600,.24],[2500,3100,.34]].forEach(([a,b,du],k)=>{const t=at+k*.24;
  const x=ac.createOscillator(),g=ac.createGain(),w=ac.createOscillator(),wg=ac.createGain();x.frequency.setValueAtTime(a,t);x.frequency.exponentialRampToValueAtTime(b,t+du);w.frequency.value=CX.r(17,23);wg.gain.value=45;w.connect(wg);wg.connect(x.detune);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.03);g.gain.setValueAtTime(vol*.8,t+du*.7);g.gain.exponentialRampToValueAtTime(.0001,t+du+.07);x.connect(g);g.connect(d);x.start(t);w.start(t);x.stop(t+du+.1);w.stop(t+du+.1);
  const s=CX.noise(SND.white,t,du+.1),bp=CX.f('bandpass',a,14),ng=ac.createGain();bp.frequency.setValueAtTime(a,t);bp.frequency.exponentialRampToValueAtTime(b,t+du);ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(vol*1.4,t+.03);ng.gain.exponentialRampToValueAtTime(.0001,t+du+.07);s.connect(bp);bp.connect(ng);ng.connect(d);});}
/* a bronze ball rolling down a channel */
function roll(vol,pan,dur,at){at=CX.t(at);const ac=SND.ac,s=CX.noise(SND.brown,at,dur+.1),fl=CX.f('bandpass',380,4),g=ac.createGain();fl.frequency.setValueAtTime(380,at);fl.frequency.linearRampToValueAtTime(620,at+dur);
 g.gain.setValueAtTime(0,at);for(let k=0;k<dur*30;k++)g.gain.setValueAtTime(vol*(.55+R()*.45)*Math.min(1,k/6),at+k/30);g.gain.setValueAtTime(vol,at+dur);g.gain.exponentialRampToValueAtTime(.0001,at+dur+.08);s.connect(fl);fl.connect(g);g.connect(mOut(pan));}
/* the ball landing in a bronze bowl */
function clink(vol,pan,at){at=CX.t(at);CX.modal(mOut(pan),1700,vol,at,[[1,1,.9,.6],[2.76,.45,.6],[5.4,.2,.35]],{click:.4,clickF:5000});}
