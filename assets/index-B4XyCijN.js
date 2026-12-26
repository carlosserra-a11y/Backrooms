(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=class{motor;constructor(e){this.motor=e}envelope(e,t,n,r){let i=this.motor.ctx,a=i.createGain(),o=i.currentTime+n;return a.gain.setValueAtTime(1e-4,o),a.gain.exponentialRampToValueAtTime(t,o+.01),a.gain.exponentialRampToValueAtTime(1e-4,o+e),a.connect(r),a}nota(e,t){let n=this.motor.ctx,r=n.currentTime+(e.atraso??0),i=n.createOscillator();i.type=e.forma??`sine`,i.frequency.setValueAtTime(e.freq,r),e.ate&&i.frequency.exponentialRampToValueAtTime(e.ate,r+e.dur),i.connect(this.envelope(e.dur,e.vol,e.atraso??0,t)),i.start(r),i.stop(r+e.dur+.05)}chiado(e,t){let n=this.motor.ctx,r=n.currentTime+(e.atraso??0),i=n.createBufferSource();i.buffer=this.motor.ruido(),i.loop=!0;let a=n.createBiquadFilter();a.type=`bandpass`,a.frequency.setValueAtTime(e.filtro,r),e.ate&&a.frequency.exponentialRampToValueAtTime(e.ate,r+e.dur),i.connect(a).connect(this.envelope(e.dur,e.vol,e.atraso??0,t)),i.start(r),i.stop(r+e.dur+.05)}tocarEm(e,t,n,r=[]){let i=this.motor.destino(e,t);if(i){for(let e of n)this.nota(e,i);for(let e of r)this.chiado(e,i)}}tocar(e,t){({porta:()=>this.tocarEm(`efeitos`,t,[{freq:90,ate:55,dur:.3,vol:.5,atraso:.25}],[{filtro:500,ate:900,dur:.35,vol:.25}]),estrondo:()=>this.tocarEm(`efeitos`,t,[{freq:70,ate:30,dur:.6,vol:1}],[{filtro:300,dur:.4,vol:.9}]),interruptor:()=>this.tocarEm(`efeitos`,t,[{freq:1800,dur:.04,vol:.3,forma:`square`}],[{filtro:2500,dur:.05,vol:.4}]),pegar:()=>this.tocarEm(`efeitos`,t,[{freq:660,dur:.25,vol:.3},{freq:990,dur:.4,vol:.25,atraso:.12}]),telefone:()=>this.tocarEm(`voz`,t,[0,.5].flatMap(e=>[440,480].map(t=>({freq:t,dur:.35,vol:.18,atraso:e})))),janela:()=>this.tocarEm(`efeitos`,t,[],[{filtro:1200,ate:300,dur:.5,vol:.35}]),vitoria:()=>this.tocarEm(`efeitos`,t,[523,659,784,1047,1319].map((e,t)=>({freq:e,dur:1.4,vol:.22,atraso:t*.22}))),batidas:()=>this.batidas(t,.9),batidasLonge:()=>this.batidas(t,.5),rangido:()=>this.rangido(t),zumbido:()=>this.tocarEm(`efeitos`,t,[{freq:120,dur:.7,vol:.13,forma:`sawtooth`},{freq:121.3,dur:.7,vol:.1,forma:`sawtooth`},{freq:60,dur:.9,vol:.22},{freq:240,ate:233,dur:.22,vol:.09,forma:`square`,atraso:.62},{freq:120,ate:116,dur:.6,vol:.12,forma:`sawtooth`,atraso:.92}],[{filtro:3600,dur:.05,vol:.16,atraso:.6},{filtro:2600,dur:.14,vol:.09,atraso:.88}]),disjuntor:()=>this.tocarEm(`efeitos`,t,[{freq:95,ate:38,dur:.32,vol:.6},{freq:740,ate:510,dur:.09,vol:.09,forma:`triangle`},{freq:120,ate:41,dur:.95,vol:.12,forma:`sawtooth`,atraso:.06}],[{filtro:2100,dur:.05,vol:.5},{filtro:850,dur:.11,vol:.32,atraso:.04}]),erro:()=>this.tocarEm(`efeitos`,t,[{freq:155,dur:.24,vol:.13,forma:`square`},{freq:116,dur:.45,vol:.14,forma:`square`,atraso:.27},{freq:58,dur:.55,vol:.28,atraso:.27}],[{filtro:2900,dur:.05,vol:.2,atraso:.25}]),apagao:()=>this.tocarEm(`efeitos`,t,[{freq:120,ate:27,dur:2.4,vol:.34},{freq:240,ate:48,dur:1.9,vol:.07,forma:`sawtooth`},...[0,.36,.76,1.22].map((e,t)=>({freq:84-t*7,ate:36,dur:.3,vol:.42-t*.09,atraso:e}))],[0,.36,.76,1.22].map((e,t)=>({filtro:1500-t*260,dur:.07,vol:.3-t*.06,atraso:e}))),vulto:()=>this.tocarEm(`efeitos`,t,[{freq:620,ate:540,dur:.7,vol:.2,forma:`sawtooth`},{freq:657,ate:590,dur:.7,vol:.18,forma:`sawtooth`},{freq:55,ate:38,dur:.5,vol:.55}],[{filtro:500,ate:3200,dur:.45,vol:.45}]),grito:()=>this.tocarEm(`efeitos`,t,[{freq:196,ate:82,dur:1.5,vol:.34,forma:`sawtooth`},{freq:207,ate:77,dur:1.5,vol:.3,forma:`sawtooth`},{freq:740,ate:390,dur:1,vol:.1,forma:`square`,atraso:.08},{freq:46,ate:31,dur:1.7,vol:.7}],[{filtro:900,ate:340,dur:1.4,vol:.55},{filtro:2600,ate:1300,dur:.8,vol:.2,atraso:.1}]),guincho:()=>this.tocarEm(`efeitos`,t,[{freq:120,ate:940,dur:.75,vol:.2,forma:`sawtooth`},{freq:127,ate:1010,dur:.75,vol:.18,forma:`sawtooth`},{freq:980,ate:410,dur:.9,vol:.17,forma:`sawtooth`,atraso:.7},{freq:1046,ate:372,dur:.9,vol:.15,forma:`square`,atraso:.7},{freq:60,ate:34,dur:1.6,vol:.65}],[{filtro:3400,ate:1100,dur:1.3,vol:.4,atraso:.25}]),borbulha:()=>this.tocarEm(`efeitos`,t,[0,.13,.22,.4,.49,.71].map((e,t)=>({freq:150+t*53%110,ate:390+t*97%210,dur:.12,vol:.2,atraso:e})),[{filtro:240,ate:520,dur:.9,vol:.12}]),urro:()=>this.tocarEm(`efeitos`,t,[{freq:58,ate:132,dur:.8,vol:.6,forma:`sawtooth`},{freq:174,ate:71,dur:1.2,vol:.3,forma:`sawtooth`,atraso:.45},{freq:185,ate:66,dur:1.2,vol:.28,forma:`sawtooth`,atraso:.45},{freq:612,ate:244,dur:.9,vol:.1,forma:`square`,atraso:.5}],[{filtro:260,ate:1500,dur:.7,vol:.5},{filtro:1500,ate:420,dur:1.1,vol:.5,atraso:.5}]),mergulho:()=>this.tocarEm(`efeitos`,t,[{freq:210,ate:62,dur:.22,vol:.5},{freq:190,ate:470,dur:.14,vol:.2,atraso:.2}],[{filtro:1400,ate:520,dur:.5,vol:.6}]),dreno:()=>this.tocarEm(`efeitos`,t,[{freq:320,ate:250,dur:.35,vol:.09,forma:`sawtooth`},{freq:78,ate:40,dur:.5,vol:.7,atraso:.4},...[.9,1.25,1.55,2,2.35].map((e,t)=>({freq:260-t*28,ate:92,dur:.3,vol:.22,atraso:e}))],[{filtro:620,ate:210,dur:2.6,vol:.5,atraso:.5}]),obturador:()=>this.tocarEm(`efeitos`,t,[],[{filtro:3e3,dur:.06,vol:.6},{filtro:1800,dur:.09,vol:.5,atraso:.1}])})[e]()}rangido(e){let t=this.motor.destino(`efeitos`,e);if(!t)return;let n=this.motor.ctx,r=n.currentTime,i=n.createOscillator();i.type=`sawtooth`;let a=n.createGain();a.gain.setValueAtTime(0,r),i.frequency.setValueAtTime(74,r);for(let e=.12;e<2.6;){let t=.1+Math.random()*.24,n=e/3,o=Math.sin(Math.PI*Math.min(1,n+.12))*(.55+Math.random()*.45);i.frequency.linearRampToValueAtTime(74+58*Math.sin(Math.PI*n)+Math.random()*16,r+e+t),a.gain.linearRampToValueAtTime(.3*o,r+e+t*.35),a.gain.linearRampToValueAtTime(.05*o,r+e+t),e+=t}a.gain.linearRampToValueAtTime(0,r+3);for(let[e,t]of[[310,5],[820,8]]){let r=n.createBiquadFilter();r.type=`bandpass`,r.frequency.value=e,r.Q.value=t,i.connect(r).connect(a)}a.connect(t),i.start(r),i.stop(r+3+.05),this.chiado({filtro:260,ate:420,dur:3,vol:.035},t)}passo(e,t,n=!1){let r=e?.3:t?.05:.14;if(n){let e=230+Math.random()*90;return this.tocarEm(`efeitos`,void 0,[{freq:e,ate:e*1.7,dur:.1,vol:r*.5,atraso:.06}],[{filtro:1100+Math.random()*400,ate:480,dur:.24,vol:r*1.3}])}this.tocarEm(`efeitos`,void 0,[],[{filtro:380+Math.random()*120,dur:.09,vol:r}])}batidas(e,t=.8){this.tocarEm(`efeitos`,e,[0,.42,.84].map(e=>({freq:140,ate:80,dur:.16,vol:t,atraso:e})))}coracao(e){let t=.15+.45*e;this.tocarEm(`efeitos`,void 0,[0,.18].map(e=>({freq:62,ate:40,dur:.14,vol:t,atraso:e})))}respiracao(e){this.tocarEm(`voz`,void 0,[],[{filtro:700,ate:1100,dur:.5,vol:.05+.1*e}])}captura(){this.tocarEm(`efeitos`,void 0,[{freq:88,ate:30,dur:1.1,vol:.85},{freq:880,ate:210,dur:1,vol:.26,forma:`sawtooth`},{freq:932,ate:198,dur:1,vol:.24,forma:`sawtooth`},{freq:1318,ate:330,dur:.8,vol:.12,forma:`square`}],[{filtro:1800,ate:400,dur:1,vol:.6}])}},t=(e,t)=>({x:e,z:t}),n=(e,t)=>Math.hypot(e.x-t.x,e.z-t.z),r=(e,t,n)=>Math.min(n,Math.max(t,e));function i(e,t,n){let i=r((n-e)/(t-e),0,1);return i*i*(3-2*i)}var a=(e,t,n,r)=>t+(e-t)*Math.exp(-n/r),o=(e,t)=>Math.atan2(e.x-t.x,e.z-t.z),s=e=>t(-Math.sin(e),-Math.cos(e)),c=e=>t(Math.cos(e),-Math.sin(e)),l=(e,t)=>Math.atan2(Math.sin(e-t),Math.cos(e-t)),u=class{ctx=null;mestre=null;canais={};bufferDeRuido=null;iniciar(e){if(this.ctx)return void this.ctx.resume();try{this.ctx=new AudioContext}catch{return}let t=this.ctx.createDynamicsCompressor();t.threshold.value=-14,t.ratio.value=12,this.mestre=this.ctx.createGain(),this.mestre.connect(t).connect(this.ctx.destination);for(let e of[`musica`,`efeitos`,`voz`]){let t=this.ctx.createGain();t.connect(this.mestre),this.canais[e]=t}this.volumes(e)}volumes(e){this.mestre&&(this.mestre.gain.value=e.volumeGeral,this.canais.musica.gain.value=e.volumeMusica,this.canais.efeitos.gain.value=e.volumeEfeitos,this.canais.voz.gain.value=e.volumeVoz)}saida(e){return this.canais[e]??null}suspender(){this.ctx?.suspend()}retomar(){this.ctx?.resume()}ouvinte(e,t){let n=this.ctx?.listener;if(!n?.positionX)return;let r=s(t);n.positionX.value=e.x,n.positionY.value=1.6,n.positionZ.value=e.z,n.forwardX.value=r.x,n.forwardZ.value=r.z}ruido(){if(!this.ctx)return null;if(this.bufferDeRuido)return this.bufferDeRuido;let e=this.ctx.createBuffer(1,this.ctx.sampleRate,this.ctx.sampleRate),t=e.getChannelData(0);for(let e=0;e<t.length;e++)t[e]=Math.random()*2-1;return this.bufferDeRuido=e,e}destino(e,t){let n=this.saida(e);if(!this.ctx||!n||!t)return n;let r=this.ctx.createPanner();return r.panningModel=`HRTF`,r.refDistance=4,r.rolloffFactor=.8,r.positionX.value=t.x,r.positionY.value=1.5,r.positionZ.value=t.z,r.connect(n),r}},d=30,f=.26,p=1.09;function m(e){return Number.isFinite(e)?r((d-e)/26,0,1):0}var h=(e,t,n)=>a(e,t,n,t>e?f:p),g=e=>({base:.8-.25*e,pulso:i(.15,.6,e),distorcao:i(.5,.95,e),volume:.7+.3*e}),_=[0,null,6,5,null,1,0,null,8,null,7,6,null,null,1,null,12,null,11,6,null,5,3,null,1,null,0,null,-6,null,null,null],v=.46,y=293.66,b=60/70,x=[0,7,3,null,10,7,12,null,3,5,7,3,0,null,-2,null],S=440,C=.5,w=120,T=[12,null,null,15,null,null,14,null,10,null,null,null,7,null,null,null,12,null,null,15,null,19,18,null,14,null,null,null,11,null,null,null],E=60/66/2,D=98,O=[[0,7,14,21],[-4,8,15,19],[-7,5,12,21],[-2,5,10,17]],k=[31,null,null,38,null,null,null,33,null,26,null,null,36,null,null,null,29,null,null,40,null,38,null,null,null,null,32,null,null,25,null,null],A=80,j=class{motor;tema=`silencio`;nos=[];ganhos={};eco=null;proxima=0;passo=0;constructor(e){this.motor=e}usarTema(e){if(e===this.tema)return;(this.tema===`backroom`||this.tema===`poolroom`)&&this.emudecer(),this.parar();let t=this.motor.ctx,n=this.motor.saida(`musica`);if(!t||!n||(this.tema=e,e===`silencio`))return;let r=this.ganho(n,.7);this.ganhos={volume:r,base:this.ganho(r,.8),pulso:this.ganho(r,0),distorcao:this.ganho(r,0)},this.proxima=t.currentTime+.1,this.passo=0,e===`terror`?this.abrirTerror(r):e===`backroom`?this.abrirBackroom():e===`poolroom`?this.abrirPiscina():e===`zumbido`?this.zumbido([60,120,182],this.ganhos.base,.05):this.zumbido([55,58.3,82.4],this.ganhos.distorcao,.09,`sawtooth`)}ganho(e,t){let n=this.motor.ctx.createGain();return n.gain.value=t,n.connect(e),this.nos.push(n),n}zumbido(e,t,n,r=`sine`){let i=this.motor.ctx,a=i.createBiquadFilter();a.type=`lowpass`,a.frequency.value=520,a.connect(this.ganho(t,n));for(let t of e){let e=i.createOscillator();e.type=r,e.frequency.value=t,e.connect(a),e.start(),this.nos.push(e)}this.nos.push(a)}abrirTerror(e){let t=this.motor.ctx;e.gain.setValueAtTime(1e-4,t.currentTime),e.gain.exponentialRampToValueAtTime(.8,t.currentTime+2.5);let n=t.createDelay(2);n.delayTime.value=v*1.5;let r=t.createGain();r.gain.value=.55;let i=t.createBiquadFilter();i.type=`lowpass`,i.frequency.value=1700,n.connect(i).connect(r).connect(n),i.connect(e),this.nos.push(n,r,i),this.eco=n;let a=t.createBiquadFilter();a.type=`lowpass`,a.frequency.value=320,a.Q.value=9;let o=t.createOscillator();o.frequency.value=.07;let s=t.createGain();s.gain.value=210,o.connect(s).connect(a.frequency),a.connect(this.ganho(e,.11));for(let e of[36.7,37.1,51.9,73.9]){let n=t.createOscillator();n.type=`sawtooth`,n.frequency.value=e,n.connect(a),n.start(),this.nos.push(n)}o.start(),this.nos.push(o,s,a)}passoDoTerror(e){let t=this.ganhos.volume,n=this.passo%_.length,r=_[n],i=Math.sin(this.passo*.61)*30;if(r!=null){let n=y*2**(r/12);for(let r of[t,this.eco])this.tom(r,n,e,1.6,.1,i),this.tom(r,n*3.02,e,.5,.025,-i)}if(n%4==0&&(this.tom(t,52,e,.3,.5),this.tom(t,46,e+.21,.3,.35)),n===14||n===30)for(let t of[1174.7,1244.5])this.lamento(this.eco,t,e)}lamento(e,t,n){let r=this.motor.ctx,i=r.createOscillator(),a=r.createGain();i.frequency.setValueAtTime(t,n),i.frequency.linearRampToValueAtTime(t*.94,n+3),a.gain.setValueAtTime(1e-4,n),a.gain.exponentialRampToValueAtTime(.03,n+2),a.gain.exponentialRampToValueAtTime(1e-4,n+3.2),i.connect(a).connect(e),i.start(n),i.stop(n+3.3)}tom(e,t,n,r,i,a=0){let o=this.motor.ctx,s=o.createOscillator(),c=o.createGain();s.type=`sine`,s.frequency.value=t,s.detune.value=a,c.gain.setValueAtTime(1e-4,n),c.gain.exponentialRampToValueAtTime(i,n+.012),c.gain.exponentialRampToValueAtTime(1e-4,n+r),s.connect(c).connect(e),s.start(n),s.stop(n+r+.05)}tocarPasso(e){let{base:t,pulso:n}=this.ganhos,r=x[this.passo%x.length],i=Math.sin(this.passo*.37)*14;if(r!=null){let n=S*2**(r/12);this.tom(t,n,e,1.4,.14,i),this.tom(t,n*2.01,e,.6,.04,i)}if(this.passo%8==0)for(let n of[110,164.8])this.tom(t,n,e,b*4,.07,i);this.passo%2==0&&this.tom(n,64,e,.28,.55)}abrirBackroom(){let e=this.motor.ctx,{volume:t,base:n,distorcao:r}=this.ganhos;t.gain.setValueAtTime(1e-4,e.currentTime);let i=this.ganho(n,1);this.ganhos.rede=i,this.zumbido([60,120,120.4,180,240.7],i,.05),this.zumbido([120,240.3],i,.012,`sawtooth`);let a=this.ganho(r,.7);this.zumbido([60,63.6,127.1,169.7],a,.075,`sawtooth`);let o=e.createOscillator();o.frequency.value=1.3;let s=e.createGain();s.gain.value=.3,o.connect(s).connect(a.gain),o.start(),this.nos.push(o,s)}abrirPiscina(){let e=this.motor.ctx,{volume:t,base:n,distorcao:r}=this.ganhos;t.gain.setValueAtTime(1e-4,e.currentTime);let i=e.createDelay(2);i.delayTime.value=E*1.5;let a=e.createGain();a.gain.value=.62;let o=e.createBiquadFilter();o.type=`lowpass`,o.frequency.value=2300,i.connect(o).connect(a).connect(i),o.connect(n),this.nos.push(i,a,o),this.eco=i,this.zumbido([49,49.6,69.3,73.4],r,.12,`sawtooth`)}onda(e,t,n){let r=this.motor.ctx,i=r.createGain();i.gain.setValueAtTime(1e-4,t),i.gain.linearRampToValueAtTime(.045,t+2.4),i.gain.linearRampToValueAtTime(1e-4,t+8.4),i.connect(this.ganhos.base);for(let a of[n,n-9]){let n=r.createOscillator();n.type=`triangle`,n.frequency.value=e,n.detune.value=a,n.connect(i),n.start(t),n.stop(t+8.5)}}passoDaPiscina(e){let{base:t,pulso:n}=this.ganhos,r=Math.sin(this.passo*.21)*9;if(this.passo%16==0)for(let t of O[this.passo/16%O.length])this.onda(D*2**(t/12),e,r);let i=k[this.passo%k.length];if(i!=null){let n=D*2**(i/12);for(let[i,a]of[[t,.05],[this.eco,.09]])this.tom(i,n,e,.5,a,r)}this.passo%2==0&&this.tom(n,49,e,.4,.5),this.passo%4==3&&this.tom(n,73,e,.18,.16)}corrente(e,t,n,r,i){let a=this.motor.ctx,o=a.createBiquadFilter();o.type=`lowpass`,o.frequency.value=t*3;let s=a.createGain();s.gain.setValueAtTime(1e-4,n),s.gain.linearRampToValueAtTime(r,n+.22),s.gain.setTargetAtTime(0,n+.5,.55),o.connect(s).connect(e);for(let[e,r]of[[`triangle`,i],[`sawtooth`,i+7]]){let i=a.createOscillator();i.type=e,i.frequency.value=t,i.detune.value=r,i.connect(o),i.start(n),i.stop(n+3.4)}}passoDoBackroom(e){let{base:t,pulso:n,rede:r}=this.ganhos,i=Math.min(1,this.passo/A),a=this.passo%T.length,o=T[a],s=Math.sin(this.passo*.29)*12;r.gain.setTargetAtTime(1-.55*i,e,1),o!=null&&this.corrente(t,w*2**(o/12),e,.012+.075*i,s),a%16==0&&this.corrente(t,w*(a?2**(-2/12):1),e,.05*i,-s),this.passo%2==0&&this.tom(n,60,e,.34,.42),this.passo%4==3&&this.tom(n,90,e,.16,.14)}atualizar(e,t){let n=this.motor.ctx;if(!n)return;let r=n.currentTime;if(this.tema===`terror`){this.agendar(r,v,e=>this.passoDoTerror(e));return}if(this.tema!==`dreamcore`&&this.tema!==`backroom`&&this.tema!==`poolroom`)return;let i=g(e);this.ganhos.volume.gain.setTargetAtTime(i.volume,r,.1),this.ganhos.base.gain.setTargetAtTime(i.base,r,.1),this.ganhos.pulso.gain.setTargetAtTime(i.pulso,r,.1),this.ganhos.distorcao.gain.setTargetAtTime(i.distorcao*(.4+.6*t),r,.1),this.tema===`backroom`?this.agendar(r,C,e=>this.passoDoBackroom(e)):this.tema===`poolroom`?this.agendar(r,E,e=>this.passoDaPiscina(e)):this.agendar(r,b/2,e=>this.tocarPasso(e))}agendar(e,t,n){for(this.proxima<e&&(this.proxima=e+.05);this.proxima<e+.3;)n(this.proxima),this.proxima+=t,this.passo++}emudecer(){let e=this.motor.ctx.currentTime,{nos:t}=this,n=this.ganhos.volume;n.gain.cancelScheduledValues(e),n.gain.setTargetAtTime(0,e,.9);let r=t.filter(e=>e instanceof OscillatorNode);r.forEach(t=>t.stop(e+5)),r[0].onended=()=>t.forEach(e=>e.disconnect()),this.nos=[]}parar(){for(let e of this.nos)e instanceof OscillatorNode&&e.stop(),e.disconnect();this.nos=[],this.ganhos={},this.eco=null,this.tema=`silencio`}},ee={raio:.35,andar:2.5,correr:4.5,agachado:1.4,folego:6,recuperaPorSegundo:1.5,folegoMinimo:2,bonusMedo:1.08,medoDoBonus:.75,olhos:1.65,olhosAgachado:1.05,pitchMaximo:85*Math.PI/180},M={raio:.35,rondar:1.5,isca:2,perseguir:3.2,visao:18,visaoAgachado:9,meioAngulo:1.75,sempreNota:3,ouveCorrendo:14,ouveAndando:5,desisteApos:5,alcanceCaptura:1.2,alcanceEsticado:1.8,alcanceNaCasa:.9,largaIsca:3,ficaNaCasa:15,pausaDaIsca:10,presaApos:2,ouvePorta:10,ficaBatendo:9,pausaDaBatida:30},N={surgeAposSegundos:90,graca:8,capturasParaDica:3,fatorAposDica:.85},te={KeyE:`interagir`,KeyV:`vista`,Tab:`diario`,Escape:`pausa`,KeyF:`lanterna`},ne=new Set([`Tab`,`Space`,`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`]);function re(e,t,n){let r=new Set,i=[],a=0,o=0,s=!1,c=!1,l={frente:0,lado:0,correr:!1},u=!1,d=()=>{r.clear(),s=!1,c=!1,l={frente:0,lado:0,correr:!1},u=!1};window.addEventListener(`keydown`,e=>{(ne.has(e.code)&&t()||e.code===`Tab`&&n())&&e.preventDefault();let a=te[e.code];a&&!e.repeat&&i.push(a),r.add(e.code)}),window.addEventListener(`keyup`,e=>r.delete(e.code)),window.addEventListener(`blur`,d),window.addEventListener(`contextmenu`,e=>e.preventDefault()),e.addEventListener(`mousedown`,e=>{e.button===2&&(c=!0),e.button===0&&(s=!0,c?i.push(`foto`):t()&&!document.pointerLockElement&&f())}),window.addEventListener(`mouseup`,e=>{e.button===2&&(c=!1),e.button===0&&(s=!1)}),window.addEventListener(`mousemove`,e=>{(document.pointerLockElement||s||c)&&(a+=e.movementX,o+=e.movementY)});function f(){try{Promise.resolve(e.requestPointerLock()).catch(()=>{})}catch{}}let p=(e,t)=>+!!e.some(e=>r.has(e))-!!t.some(e=>r.has(e)),m=(e,t)=>Math.max(-1,Math.min(1,e+t));return{travar:f,soltarTudo:d,comandar:e=>void i.push(e),girar(e,t){a+=e,o+=t},definirMovimento:e=>void(l=e),definirAgachar:e=>void(u=e),soltarMouse:()=>document.pointerLockElement&&document.exitPointerLock(),get mirando(){return c},intencao:()=>({frente:m(p([`KeyW`,`ArrowUp`],[`KeyS`,`ArrowDown`]),l.frente),lado:m(p([`KeyD`],[`KeyA`]),l.lado),correr:r.has(`ShiftLeft`)||r.has(`ShiftRight`)||l.correr,agachar:r.has(`KeyC`)||u}),giroPorSetas:()=>p([`ArrowLeft`],[`ArrowRight`]),consumirOlhar(){let e={x:a,y:o};return a=o=0,e},consumirComandos(){let e=i;return i=[],e}}}function P(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}var ie=[{id:`amarelo`,nome:`Amarelo`,cor:`#d9b32a`},{id:`preto`,nome:`Preto`,cor:`#26262a`},{id:`verde`,nome:`Verde`,cor:`#4f7a45`},{id:`azul`,nome:`Azul`,cor:`#2f5f9e`},{id:`laranja`,nome:`Laranja`,cor:`#d8692a`},{id:`branco`,nome:`Branco`,cor:`#e4e2da`},{id:`vermelho`,nome:`Vermelho`,cor:`#a92c2c`},{id:`roxo`,nome:`Roxo`,cor:`#67478f`},{id:`rosa`,nome:`Rosa`,cor:`#cf7f9c`},{id:`cinza`,nome:`Cinza`,cor:`#7f8488`}],ae=`amarelo`,oe=e=>ie.some(t=>t.id===e),se=e=>ie.find(t=>t.id===e).cor,F=[1,2,3],ce=[`auto`,`baixo`,`medio`,`alto`,`ultra`],le=()=>({versao:1,concluidos:[],lembrancas:[],olhos:[],andar:null}),ue=()=>({qualidade:`auto`,fov:75,sensibilidade:1,inverterY:!1,volumeGeral:.8,volumeMusica:.8,volumeEfeitos:.9,volumeVoz:.9,balanco:!0,tremor:!0,psicodelia:1,reduzirFlashes:!1,vista:`primeira`,traje:ae,sustos:!0,toque:`auto`,tamanhoToque:1}),de=`portazero.save`,fe=`portazero.arquivo`,pe=e=>e===1?de:`${de}.${e}`,me=`portazero.opcoes`,he=`portazero.teste`,ge=2e5,_e=100,ve=8,ye=36e7,be=e=>typeof e==`object`&&!!e&&!Array.isArray(e);function xe(e){if(!e||e.length>ge)return null;try{let t=JSON.parse(e);return be(t)?t:null}catch{return null}}var Se=e=>typeof e==`string`&&/^[a-z0-9_-]{1,40}$/i.test(e)&&!(e in{}),I=e=>Array.isArray(e)?[...new Set(e.filter(Se))].slice(0,_e):[];function Ce(e,t=0){if(e===null||typeof e==`boolean`)return e;if(typeof e==`string`)return e.slice(0,1e3);if(typeof e==`number`)return Number.isFinite(e)?e:void 0;if(typeof e!=`object`||t>=ve)return;if(Array.isArray(e))return e.slice(0,1e3).map(e=>Ce(e,t+1)??null);let n=Object.entries(e).filter(([e])=>!(e in{})).slice(0,_e).map(([e,n])=>[e,Ce(n,t+1)]);return Object.fromEntries(n.filter(([,e])=>e!==void 0))}var we=1,Te={};function L(e,t=Te,n=we){let{versao:r}=e;if(typeof r!=`number`||!Number.isInteger(r)||r<1||r>n)return null;let i=e;for(let e=r;e<n;e++){let n=t[e];if(!n)return null;i={...n(i),versao:e+1}}return i}function Ee(e){let t=be(e.andar)&&Se(e.andar.id)?{id:e.andar.id,estado:Ce(e.andar.estado)}:null,n=typeof e.tempo==`number`&&Number.isFinite(e.tempo)&&e.tempo>0?Math.min(e.tempo,ye):0;return{versao:1,concluidos:I(e.concluidos),lembrancas:I(e.lembrancas),olhos:I(e.olhos),andar:t,...n?{tempo:n}:{}}}var et=e=>[e.concluidos,e.lembrancas,e.olhos].every(e=>e===void 0||Array.isArray(e))&&(e.andar===void 0||e.andar===null||be(e.andar)&&Se(e.andar.id));function tt(e,t=!1){let n=xe(e),r=n&&L(n);return r&&(t||et(r))?Ee(r):null}function nt(e,t){let n=(e,t)=>[...new Set([...e,...t])],r=Math.max(e.tempo??0,t.tempo??0);return{...e,concluidos:n(e.concluidos,t.concluidos),lembrancas:n(e.lembrancas,t.lembrancas),olhos:n(e.olhos,t.olhos),...r?{tempo:r}:{}}}function rt(e){let t=xe(e)??{},n=ue(),i=(e,i,a)=>{let o=t[e];return typeof o==`number`&&Number.isFinite(o)?r(o,i,a):n[e]},a=e=>typeof t[e]==`boolean`?t[e]:n[e];return{qualidade:ce.includes(t.qualidade)?t.qualidade:n.qualidade,fov:i(`fov`,60,100),sensibilidade:i(`sensibilidade`,.2,3),inverterY:a(`inverterY`),volumeGeral:i(`volumeGeral`,0,1),volumeMusica:i(`volumeMusica`,0,1),volumeEfeitos:i(`volumeEfeitos`,0,1),volumeVoz:i(`volumeVoz`,0,1),balanco:a(`balanco`),tremor:a(`tremor`),psicodelia:i(`psicodelia`,0,1),reduzirFlashes:a(`reduzirFlashes`),vista:t.vista===`terceira`?`terceira`:`primeira`,traje:oe(t.traje)?t.traje:n.traje,sustos:a(`sustos`),toque:t.toque===`sim`||t.toque===`nao`?t.toque:`auto`,tamanhoToque:i(`tamanhoToque`,.7,1.5)}}var it=`portazero.nivel`,at=6048e5,ot=[`baixo`,`medio`,`alto`];function st(e){let t=e!==null,n=new Set,r=new Map,i=null,a=new Map,o=new Map,s=n=>{try{return e?.getItem(n)??null}catch{return t=!1,null}},c=(t,n)=>{try{return e?.setItem(t,n),e!==null}catch{return!1}},l=t=>{try{return e?.removeItem(t),!0}catch{return!1}},u=(e,r)=>{let i=F.flatMap(e=>[`${pe(e)}.ruim`,`${pe(e)}.bak.ruim`]);c(e,r)||i.some(e=>s(e)!==null)&&i.every(l)&&c(e,r)?(t=!0,n.delete(e)):n.add(e)};c(he,`1`)?l(he):t=!1;let d=Number(s(fe)),f=F.find(e=>e===d)??1,p=()=>t&&n.size===0,m=e=>{let i=r.get(e);if(i&&(!t||n.has(pe(e))))return structuredClone(i);let a=s(pe(e)),o=s(`${pe(e)}.bak`);return tt(a)??tt(o)??tt(a,!0)??tt(o,!0)??le()};function h(e,t,n){if(!t||t===n)return;let r=(e,t)=>{t&&t.length<=ge&&!tt(t)&&c(`${e}.ruim`,t)};if(!tt(t))return r(e,t);r(`${e}.bak`,s(`${e}.bak`)),c(`${e}.bak`,t)}return{nivelAprendido(e=Date.now()){let[t,n]=(s(it)??``).split(`|`),r=e-Number(n);return r>=0&&r<at?ot.find(e=>e===t)??null:null},lembrarNivel:(e,t=Date.now())=>void c(it,`${e}|${t}`),get persistente(){return p()},get arquivo(){return f},usarArquivo(e){f=e,u(fe,String(e))},ler:m,carregar(){return a.set(f,s(pe(f))),m(f)},gravar(e){let t=pe(f),i=s(t),c=a.has(f)&&i!==a.get(f)?tt(i):null,l=o.get(f);c&&o.set(f,l?nt(c,l):c);let d=o.get(f),p=Ee({...d?nt(e,d):e}),m=JSON.stringify(p);r.set(f,p),h(t,i,m),(m!==i||n.has(t))&&u(t,m),a.set(f,s(t))},apagar(e=f){let t=pe(e);r.set(e,le()),o.delete(e),[t,`${t}.bak`,`${t}.ruim`,`${t}.bak.ruim`].map(l).every(Boolean)?n.delete(t):n.add(t),a.set(e,s(t))},carregarOpcoes(){return i??rt(s(me))},gravarOpcoes(e){i={...e},u(me,JSON.stringify(e))}}}var ct=1.6,R=(e,t,n,r,i=3)=>({minX:Math.min(e,n),maxX:Math.max(e,n),minZ:Math.min(t,r),maxZ:Math.max(t,r),altura:i});function lt(e,n,i){let a=r(e.x,i.minX,i.maxX),o=r(e.z,i.minZ,i.maxZ),s=Math.hypot(e.x-a,e.z-o);return s>=n?e:s>1e-9?t(a+(e.x-a)/s*n,o+(e.z-o)/s*n):[[e.x-i.minX,t(i.minX-n,e.z)],[i.maxX-e.x,t(i.maxX+n,e.z)],[e.z-i.minZ,t(e.x,i.minZ-n)],[i.maxZ-e.z,t(e.x,i.maxZ+n)]].reduce((e,t)=>t[0]<e[0]?t:e)[1]}function ut(e,n,r,i){let a=Math.max(1,Math.ceil(Math.hypot(n.x,n.z)/(r*.5))),o=e;for(let e=0;e<a;e++){o=t(o.x+n.x/a,o.z+n.z/a);for(let e=0;e<2;e++)for(let e of i)o=lt(o,r,e)}return o}function dt(e,t,n){let r=0,i=1,a=[[e.x,t.x-e.x,n.minX,n.maxX],[e.z,t.z-e.z,n.minZ,n.maxZ]];for(let[e,t,n,o]of a){if(Math.abs(t)<1e-9){if(e<n||e>o)return 1;continue}let a=(n-e)/t,s=(o-e)/t;if(r=Math.max(r,Math.min(a,s)),i=Math.min(i,Math.max(a,s)),r>i)return 1}return r}function ft(e,t,n,r){let i=1;for(let a of n)a.altura>=r&&(i=Math.min(i,dt(e,t,a)));return i}var pt=(e,t,n,r=ct)=>ft(e,t,n,r)>=1,mt=3.5,ht=.25,gt=1.6,_t=(e,t,n,r,i,a=1)=>({tipo:e,x:t,z:n,l:r,p:i,altura:a}),vt={sala:[_t(`sofa`,-3.2,-.6,.9,2.4),_t(`mesinha`,-1.9,-.6,.7,1.1,.5),_t(`tv`,3.25,-.6,.7,1.4,1.3),_t(`estante`,-2.6,-2.95,1.8,.45,2.2),_t(`planta`,3.3,2.7,.5,.5),_t(`abajur`,2.9,-2.8,.4,.4)],quarto:[_t(`cama`,-2.7,-1.9,1.8,2.5,.8),_t(`criado`,-1.4,-2.9,.5,.5,.7),_t(`guardaroupa`,3.25,-1.8,.8,1.8,2.3),_t(`bau`,-3.1,1.9,.9,.6,.6),_t(`escrivaninha`,2.9,2.4,1.4,.6,.8)],cozinha:[_t(`bancada`,-3.3,-1.2,.8,3.2),_t(`geladeira`,-3.3,1.4,.8,.8,2),_t(`mesa`,2.4,-.8,1.2,1.6,.8),_t(`cadeira`,1.45,-.8,.45,.45),_t(`cadeira`,3.4,-.8,.45,.45),_t(`armario`,2.6,-2.95,1.8,.45,2.2)],brinquedos:[_t(`cavalinho`,-2.6,-1.2,.6,1.2),_t(`blocos`,2.6,.8,1,1,.6),_t(`mesinha`,2.7,-2.2,1,1,.5),_t(`estante`,-2.7,-2.95,1.8,.45,1.4),_t(`barraca`,-2.8,1.8,1.4,1.4,1.6)],musica:[_t(`piano`,-3.15,-1.4,.9,2.2,1.3),_t(`banco`,-2.2,-1.4,.45,.9,.5),_t(`vitrola`,3.3,-.5,.7,1,.9),_t(`poltrona`,2.8,1.9,1,1),_t(`planta`,-3.3,2.7,.5,.5)],estudo:[_t(`escrivaninha`,2.9,-2.6,1.4,.8,.8),_t(`cadeira`,2.9,-1.7,.45,.45),_t(`estante`,-3.4,-1,.45,2.6,2.2),_t(`globo`,-2.7,2.4,.6,.6),_t(`poltrona`,2.8,1.7,1,1)]},yt=(e,n,r,i,a)=>({centro:t(e,n),tema:r,cor:i,telhado:a}),bt=[yt(-18,-24,`sala`,`#e6bcc8`,`#7d5264`),yt(-28,12,`quarto`,`#b3cbdd`,`#56627f`),yt(-13,9,`cozinha`,`#e9d9a2`,`#96604a`),yt(-7,-22,`brinquedos`,`#bfd6b0`,`#50705f`),yt(22,-28,`musica`,`#cdbfdd`,`#62547c`),yt(28,4,`estudo`,`#ebcaae`,`#8c5343`),yt(18,18,`quarto`,`#b5d3ce`,`#476d72`),yt(-22,28,`sala`,`#e8c3b7`,`#85505a`),yt(26,28,`cozinha`,`#c9d3e6`,`#525c7d`)];function xt({centro:e}){let[t,n]=[e.x-4,e.x+4],[r,i]=[e.z-mt,e.z+mt];return[R(t,r,n,r+ht),R(t,r+ht,t+ht,i-ht),R(n-ht,r+ht,n,i-ht),R(t,i-ht,e.x-gt/2,i),R(e.x+gt/2,i-ht,n,i)]}var St=({centro:e})=>R(e.x-gt/2,e.z+mt-.23,e.x+gt/2,e.z+mt-.02),Ct=({centro:e,tema:t})=>vt[t].map(t=>R(e.x+t.x-t.l/2,e.z+t.z-t.p/2,e.x+t.x+t.l/2,e.z+t.z+t.p/2,t.altura)),wt=({centro:e},t)=>Math.abs(t.x-e.x)<3.75&&Math.abs(t.z-e.z)<3.25,Tt=({centro:e},t)=>Math.abs(t.x-e.x)<1.15&&Math.abs(t.z-(e.z+3.5-.125))<.5,Et=({centro:e})=>({porta:t(e.x,e.z+mt-ht/2),frente:t(e.x,e.z+mt+.9),dentroDaPorta:t(e.x,e.z+mt-1.2),desenho:t(e.x,e.z-mt+.95)}),en={minX:-40,maxX:40,minZ:-40,maxZ:40},tn=R(7.5,-14,16.5,-6),nn=e=>e.x>7.65&&e.x<16.35&&e.z>-13.85&&e.z<-6.15,z={nascimento:t(0,36),entrada:t(0,34),cadeira:t(0,31),portao:t(0,28),portaCasa:t(12,-5.2),portaCasaCentro:t(12,-6),centroCasa:t(12,-10),janelaDentro:t(12,-13),janelaFora:t(12,-15.2),escrita:t(16.5,-10),interruptores:[t(8.5,-12.8),t(15.5,-12.8),t(8.5,-7.2)],portaAmarela:t(-24,-7),portaAmarelaCentro:t(-24,-8),chegadaFundos:t(200,2.5),saidaFundos:t(200,3.2),portaFundos:t(200,4),telefone:t(196,-2.6),tv:t(204,-2.6),pistas:[t(198,-3.2),t(200,-3.2),t(202,-3.2)],placa:t(-8,16),escada:t(30,-18),lembranca:t(-18,-29),saidaAndar:t(0,-30),olho:t(-30,-120),olhoElevacao:.33,surgimentos:[t(-34,-34),t(34,-34),t(-34,34),t(34,34),t(0,-36)]},rn=[R(7.35,-14.15,16.65,-13.85),R(7.35,-6.15,11,-5.85),R(13,-6.15,16.65,-5.85),R(7.35,-14,7.65,-6),R(16.35,-14,16.65,-6)],an=(e,t,n,r)=>[R(e-.3,t-.3,n+.3,t),R(e-.3,r,n+.3,r+.3),R(e-.3,t,e,r),R(n,t,n+.3,r)],on=[{largura:2.2,pontos:[[0,39],[0,28],[2.5,18],[-3,8],[1,0],[6,-3],[12,-4.6]]},{largura:1.4,pontos:[[-3,8],[-8,1],[-20,-3],[-24,-7]]},{largura:1.4,pontos:[[1,0],[-1,-12],[1,-22],[0,-31]]}];function sn(e,[t,n],[r,i]){let[a,o]=[r-t,i-n],s=Math.min(1,Math.max(0,((e.x-t)*a+(e.z-n)*o)/(a*a+o*o)));return Math.hypot(e.x-t-a*s,e.z-n-o*s)}var cn=e=>on.some(({pontos:t})=>t.slice(1).some((n,r)=>sn(e,t[r],n)<3)),ln=[...bt.map(e=>({...e.centro,mx:4.7,mz:4.2})),{...z.centroCasa,mx:5.4,mz:4.9}];function un(e){let t=ln.some(t=>Math.abs(e.x-t.x)<t.mx&&e.z-t.z>-t.mz&&e.z-t.z<t.mz+1.2),n=on.some(({largura:t,pontos:n})=>n.slice(1).some((r,i)=>sn(e,n[i],r)<t/2+.45));return!t&&!n}var dn=e=>[...bt.map(e=>e.centro),z.centroCasa].some(t=>Math.abs(e.x-t.x)<7&&e.z-t.z>-6.5&&e.z-t.z<8),fn=e=>[z.portaAmarela,z.placa,z.escada,z.lembranca,z.saidaAndar,...z.surgimentos].some(t=>n(e,t)<4),pn=function(){let e=P(17),r=[];for(let i=0;i<900&&r.length<34;i++){let i=t(e()*74-37,e()*74-37),a=Math.abs(i.x)<6&&i.z>22,o=r.some(e=>n(i,e)<5);a||o||cn(i)||dn(i)||fn(i)||r.push({x:i.x,z:i.z,tamanho:.8+e()*.6})}return r}(),mn=[...an(-40,-40,40,40).map(e=>({...e,altura:1.2})),...an(195,-4,205,4),...bt.flatMap(e=>[...xt(e),...Ct(e)]),...pn.map(({x:e,z:t})=>R(e-.25,t-.25,e+.25,t+.25,3)),...rn,R(-3.15,28,-2.85,40,1.1),R(2.85,28,3.15,40,1.1),R(-.3,30.7,.3,31.3,1),R(-24.7,-8.15,-23.3,-7.85,2.4)],hn=R(-3,27.85,3,28.15,1.1),gn=R(11,-6.12,13,-5.88);function _n(){let e=P(5);return Array.from({length:16},(t,n)=>{let r=n/16*Math.PI*2,i=16+e()*14,a=82+e()*11;return{x:Math.cos(r)*a,z:Math.sin(r)*a,raio:i,altura:i*.55}})}var vn=[{id:`dreamcore`,nome:`Dream Core`,disponivel:!0},{id:`backroom`,nome:`Backroom`,disponivel:!0},{id:`poolroom`,nome:`Pool Room`,disponivel:!0},{id:`liminal`,nome:`Liminal Space`,disponivel:!1},{id:`kidcore`,nome:`Kid Core`,disponivel:!1},{id:`nostalgia`,nome:`Nostalgia Core`,disponivel:!1},{id:`surreal`,nome:`Surreal Core`,disponivel:!1},{id:`softdream`,nome:`Soft Dream Core`,disponivel:!1},{id:`analog`,nome:`Analog Horror`,disponivel:!1},{id:`weedcore`,nome:`Weed Core`,disponivel:!1},{id:`darkfantasy`,nome:`Dark Fantasy`,disponivel:!1}],yn=e=>vn.find(t=>t.id===e),bn=e=>vn.findIndex(t=>t.id===e)+1;function xn(e){let t=bn(e);if(!t)return null;let n=vn[t];return n?.disponivel?n:null}function Sn(e){return e.length?vn.find(t=>t.disponivel&&!e.includes(t.id))??null:null}var Cn=e=>`salvar`in e,wn=[14,30],Tn=2,En=.15,er=[.28,.6],tr=[3,11],nr=.75,rr=16,ir=[5,8],ar=[6.5,9],or=[7,24],sr=24,cr=.7,lr=.4,ur=.75,dr=20,fr=1,pr=2,mr=15,hr=5,gr=4,_r=6,vr=.34,yr=.3,br=.12,xr=.08,Sr=.76,Cr=1.52,wr=1.65,Tr=[.36,.45],Er=.8,ei=.125,ti=[-.95,1.2],ni=.12,ri=(e,[t,n])=>t+e()*(n-t),ii=e=>({espera:e,vulto:null}),ai=(e,t,n)=>t.x>e.minX-n&&t.x<e.maxX+n&&t.z>e.minZ-n&&t.z<e.maxZ+n,oi=(e,t,n=.3)=>t.some(t=>ai(t,e,n));function si({borda:e,exposto:t,espia:n}){let r=n?yr:vr;return-r+t*(e+(n?xr:br)+r)}function ci(e,n){let r=o(n,e.centro),i=s(r),a=c(r),l=si(e)*e.lado;return t(e.centro.x+i.x*e.recuo+a.x*l,e.centro.z+i.z*e.recuo+a.z*l)}var li=e=>1-i(.3,.97,e),ui=e=>Math.min(e,1-e),di=e=>i(.02,.32,ui(e)),fi=e=>i(.16,.38,ui(e)),pi=e=>i(0,.28,ui(e)),mi=(e,t)=>e?Math.max(t,1-t):Math.max(t,.3);function hi({pos:e,fora:n},r){let i=Cr*Math.cos(r*wr)-Sr,a=Cr*Math.sin(r*wr);return t(e.x+n.z*i-n.x*a,e.z-n.x*i-n.z*a)}function gi({pos:e,raio:n},{jogador:r,caixas:i,rng:a}){let s=n*(n>=.4?1.2:.67),l=a()<lr,u=ri(a,ir),d=a()<.5?1:-1,f=i.filter(t=>!ai(t,e,0)),p=o(r.pos,e);for(let i of[d,-d]){let a={centro:e,lado:i,borda:s,recuo:n*1.42+.15,exposto:1,espia:l},d=ci(a,r.pos),m=c(p),h=t(d.x+m.x*i*.2,d.z+m.z*i*.2);if(oi(d,f)||!pt(r.pos,h,f)||!pt(r.pos,d,f))continue;let g={...a,exposto:+!l},_=ci(g,r.pos);return{jeito:`atras`,pos:_,yaw:o(_,r.pos),resta:u,duracao:u,vel:t(0,0),abrigo:g}}return null}function _i(e,{jogador:n,caixas:r,rng:i}){let{pos:a,fora:s,indice:c}=e,[l,u]=[n.pos.x-a.x,n.pos.z-a.z],d=l*s.x+u*s.z,f=(l*s.z-u*s.x)/d;if(d<=0||f<ti[0]||f>ti[1])return null;let p=t(a.x+s.x*.4,a.z+s.z*.4);if(!pt(n.pos,p,r))return null;let m={borda:.02,exposto:0,espia:!0},h=f>ni?{...m,centro:t(a.x+s.z*Er+s.x*ei,a.z-s.x*Er+s.z*ei),lado:-1,recuo:.42}:{...m,centro:hi(e,0),lado:1,recuo:.14},g=ci(h,n.pos),_=ri(i,ar);return{jeito:`porta`,pos:g,yaw:o(g,n.pos),resta:_,duracao:_,vel:t(0,0),abrigo:h,fresta:{indice:c,abertura:0}}}function vi(e,t,r){let{jogador:i,esconderijos:a=[],rng:s}=e,c=a.map(e=>({e,longe:n(i.pos,e.pos),desvio:Math.abs(l(o(i.pos,e.pos),i.yaw))})).filter(({e,longe:r,desvio:i})=>r>=or[0]&&r<=(e.tipo===`porta`?sr:or[1])&&i<=cr&&!(t&&n(t,e.pos)<.5)).map(e=>({...e,nota:e.desvio+e.longe*.015+s()*.2})).sort((e,t)=>e.nota-t.nota),u=t=>{for(let{e:n}of c){if(n.tipo!==t)continue;let r=n.tipo===`porta`?_i(n,e):gi(n,e);if(r)return{vulto:r,lugar:n.pos}}return null};return r?u(`porta`):s()<ur?u(`porta`)??u(`quina`):u(`quina`)??u(`porta`)}function yi({jogador:e,caixas:n,rng:r}){for(let i=0;i<rr;i++){let i=e.yaw+(r()*2-1)*nr,a=ri(r,tr),l=s(i),u=t(e.pos.x+l.x*a,e.pos.z+l.z*a);if(oi(u,n)||!pt(e.pos,u,n))continue;let d=c(i),f=(r()<.5?-1:1)*(2+r()*4),p=ri(r,er);return{jeito:`passa`,pos:u,yaw:o(u,e.pos),resta:p,duracao:p,vel:t(d.x*f,d.z*f)}}return null}function bi(e,r,i){let{abrigo:a,duracao:s,fresta:c}=e;if(!a){let n=e.resta-i,r=t(e.pos.x+e.vel.x*i,e.pos.z+e.vel.z*i);return n>0?{...e,pos:r,resta:n}:null}let l=c&&r.esconderijos?.find(e=>e.tipo===`porta`&&e.indice===c.indice);if(c&&!l)return null;let u=r.calmo?n(r.jogador.pos,a.centro)<hr?gr:1:_r,d=1-e.resta/s;if(u>1&&(d=mi(a.espia,d)),(d+=i*u/s)>=1)return null;let f=(s-ar[0])/(ar[1]-ar[0]),p=pi(d)*(Tr[0]+f*(Tr[1]-Tr[0])),m={...a,centro:l&&a.lado===1?hi(l,p):a.centro,exposto:function(e,t,n){return e.jeito===`porta`?fi(n):t?di(n):li(n)}(e,a.espia,d)},h=ci(m,r.jogador.pos);return{...e,pos:h,yaw:o(h,r.jogador.pos),resta:s*(1-d),abrigo:m,...c&&{fresta:{indice:c.indice,abertura:p}}}}var xi=(e,t,n)=>({estado:{espera:0,vulto:e,ultimo:n,semPorta:e.jeito===`porta`?0:t+1},surgiu:!0});function Si(e,t,n){if(e.vulto){let r=bi(e.vulto,t,n);return{estado:{...e,vulto:r,espera:r?0:ri(t.rng,wn),desde:0},surgiu:!1}}if(!t.calmo)return{estado:e,surgiu:!1};let r=e.espera-n,i=(e.desde??0)+n,a=e.semPorta??0;if(r>0){let o=a>=pr&&i>=wn[0]&&Math.floor(i)!==Math.floor(i-n)?vi(t,e.ultimo,!0):null;return o?xi(o.vulto,a,o.lugar):{estado:{...e,espera:r,desde:i},surgiu:!1}}let o=e.procura??0;if(!(o===0&&t.rng()<En)&&t.esconderijos?.length){let n=a>=pr&&o<mr&&t.esconderijos.some(e=>e.tipo===`porta`),r=vi(t,e.ultimo,n);if(r)return xi(r.vulto,a,r.lugar);if(o<dr)return{estado:{...e,espera:fr,desde:i,procura:o+fr},surgiu:!1}}let s=yi(t);return s?xi(s,a):{estado:{...e,espera:Tn,desde:i},surgiu:!1}}var Ci=`attached`,wi=1e3,Ti=1001,Ei=1002,ea=1003,ta=1004,na=1005,ra=1006,ia=1007,aa=1008,oa=1009,sa=1010,ca=1011,la=1012,ua=1013,da=1014,fa=1015,pa=1016,ma=1017,ha=1018,ga=1020,_a=35902,va=35899,ya=1021,ba=1022,xa=1023,Sa=1026,Ca=1027,wa=1028,Ta=1029,Ea=1030,eo=1031,to=1033,no=33776,ro=33777,io=33778,ao=33779,oo=35840,so=35841,co=35842,lo=35843,uo=36196,fo=37492,po=37496,mo=37488,ho=37489,go=37490,_o=37491,vo=37808,yo=37809,bo=37810,xo=37811,So=37812,Co=37813,wo=37814,To=37815,Eo=37816,es=37817,ts=37818,ns=37819,rs=37820,is=37821,as=36492,os=36494,ss=36495,cs=36283,ls=36284,us=36285,ds=36286,fs=2300,ps=2301,ms=2302,hs=2303,gs=2400,_s=2401,vs=2402,ys=3200,bs=`srgb`,xs=`srgb-linear`,Ss=`linear`,Cs=`srgb`,ws=7680,Ts=35044,Es=2e3;function ec(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function tc(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function nc(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function rc(){let e=nc(`canvas`);return e.style.display=`block`,e}var ic={};function ac(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function oc(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function B(...e){e=oc(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function sc(...e){e=oc(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function cc(...e){let t=e.join(` `);t in ic||(ic[t]=!0,B(...e))}function lc(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var uc={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},dc=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},fc=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),pc=1234567,mc=Math.PI/180,hc=180/Math.PI;function gc(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(fc[e&255]+fc[e>>8&255]+fc[e>>16&255]+fc[e>>24&255]+`-`+fc[t&255]+fc[t>>8&255]+`-`+fc[t>>16&15|64]+fc[t>>24&255]+`-`+fc[n&63|128]+fc[n>>8&255]+`-`+fc[n>>16&255]+fc[n>>24&255]+fc[r&255]+fc[r>>8&255]+fc[r>>16&255]+fc[r>>24&255]).toLowerCase()}function _c(e,t,n){return Math.max(t,Math.min(n,e))}function vc(e,t){return(e%t+t)%t}function yc(e,t,n){return(1-n)*e+n*t}function bc(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function xc(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function Sc(e,t){if(t.constructor===Float32Array)return e;let n=xc(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function Cc(e,t){if(t.constructor===Float32Array)return e;let n=xc(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var wc={DEG2RAD:mc,RAD2DEG:hc,generateUUID:gc,clamp:_c,euclideanModulo:vc,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:yc,damp:function(e,t,n,r){return yc(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(vc(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(pc=e);let t=pc+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*mc},radToDeg:function(e){return e*hc},isPowerOfTwo:function(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log(e)/Math.LN2)},floorPowerOfTwo:bc,setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:B(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:Cc,denormalize:Sc},V=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=_c(this.x,e.x,t.x),this.y=_c(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=_c(this.x,e,t),this.y=_c(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(_c(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(_c(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Tc=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:B(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(_c(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},H=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(el.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(el.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=_c(this.x,e.x,t.x),this.y=_c(this.y,e.y,t.y),this.z=_c(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=_c(this.x,e,t),this.y=_c(this.y,e,t),this.z=_c(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(_c(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Ec.copy(this).projectOnVector(e),this.sub(Ec)}reflect(e){return this.sub(Ec.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(_c(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ec=new H,el=new Tc,tl=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return cc(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(nl.makeScale(e,t)),this}rotate(e){return cc(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(nl.makeRotation(-e)),this}translate(e,t){return cc(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(nl.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},nl=new tl,rl=new tl().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),il=new tl().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),al=function(){let e={enabled:!0,workingColorSpace:xs,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=ol(e.r),e.g=ol(e.g),e.b=ol(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=sl(e.r),e.g=sl(e.g),e.b=sl(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?Ss:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[xs]:{primaries:t,whitePoint:r,transfer:Ss,toXYZ:rl,fromXYZ:il,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:bs},outputColorSpaceConfig:{drawingBufferColorSpace:bs}},[bs]:{primaries:t,whitePoint:r,transfer:Cs,toXYZ:rl,fromXYZ:il,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:bs}}}),e}();function ol(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function sl(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var cl,ll=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{cl===void 0&&(cl=nc(`canvas`)),cl.width=e.width,cl.height=e.height;let t=cl.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=cl}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=nc(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=ol(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(ol(t[e]/255)*255):t[e]=ol(t[e]);return{data:t,width:e.width,height:e.height}}return B(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},ul=0,dl=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ul++}),this.uuid=gc(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(fl(r[t].image)):e.push(fl(r[t]))}else e=fl(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function fl(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?ll.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(B(`Texture: Unable to serialize Texture.`),{})}var pl=0,ml=new H,hl=class e extends dc{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=Ti,i=Ti,a=ra,o=aa,s=xa,c=oa,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:pl++}),this.uuid=gc(),this.name=``,this.source=new dl(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new V(0,0),this.repeat=new V(1,1),this.center=new V(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new tl,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ml).x}get height(){return this.source.getSize(ml).y}get depth(){return this.source.getSize(ml).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){B(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case wi:e.x-=Math.floor(e.x);break;case Ti:e.x=e.x<0?0:1;break;case Ei:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case wi:e.y-=Math.floor(e.y);break;case Ti:e.y=e.y<0?0:1;break;case Ei:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};hl.DEFAULT_IMAGE=null,hl.DEFAULT_MAPPING=300,hl.DEFAULT_ANISOTROPY=1;var gl=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=_c(this.x,e.x,t.x),this.y=_c(this.y,e.y,t.y),this.z=_c(this.z,e.z,t.z),this.w=_c(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=_c(this.x,e,t),this.y=_c(this.y,e,t),this.z=_c(this.z,e,t),this.w=_c(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(_c(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},_l=class extends dc{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ra,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new gl(0,0,e,t),this.scissorTest=!1,this.viewport=new gl(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new hl({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:ra,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new dl(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},vl=class extends _l{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},yl=class extends hl{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=ea,this.minFilter=ea,this.wrapR=Ti,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},bl=class extends hl{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=ea,this.minFilter=ea,this.wrapR=Ti,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},xl=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/Sl.setFromMatrixColumn(e,0).length(),i=1/Sl.setFromMatrixColumn(e,1).length(),a=1/Sl.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(wl,e,Tl)}lookAt(e,t,n){let r=this.elements;return tu.subVectors(e,t),tu.lengthSq()===0&&(tu.z=1),tu.normalize(),El.crossVectors(n,tu),El.lengthSq()===0&&(Math.abs(n.z)===1?tu.x+=1e-4:tu.z+=1e-4,tu.normalize(),El.crossVectors(n,tu)),El.normalize(),eu.crossVectors(tu,El),r[0]=El.x,r[4]=eu.x,r[8]=tu.x,r[1]=El.y,r[5]=eu.y,r[9]=tu.y,r[2]=El.z,r[6]=eu.z,r[10]=tu.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],ee=r[14],M=r[3],N=r[7],te=r[11],ne=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*N,i[8]=a*C+o*D+s*j+c*te,i[12]=a*w+o*O+s*ee+c*ne,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*N,i[9]=l*C+u*D+d*j+f*te,i[13]=l*w+u*O+d*ee+f*ne,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*N,i[10]=p*C+m*D+h*j+g*te,i[14]=p*w+m*O+h*ee+g*ne,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*N,i[11]=_*C+v*D+y*j+b*te,i[15]=_*w+v*O+y*ee+b*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=Sl.set(r[0],r[1],r[2]).length(),o=Sl.set(r[4],r[5],r[6]).length(),s=Sl.set(r[8],r[9],r[10]).length();i<0&&(a=-a),Cl.copy(this);let c=1/a,l=1/o,u=1/s;return Cl.elements[0]*=c,Cl.elements[1]*=c,Cl.elements[2]*=c,Cl.elements[4]*=l,Cl.elements[5]*=l,Cl.elements[6]*=l,Cl.elements[8]*=u,Cl.elements[9]*=u,Cl.elements[10]*=u,t.setFromRotationMatrix(Cl),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=Es,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=Es,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Sl=new H,Cl=new xl,wl=new H(0,0,0),Tl=new H(1,1,1),El=new H,eu=new H,tu=new H,nu=new xl,ru=new Tc,iu=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(_c(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-_c(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(_c(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-_c(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(_c(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-_c(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:B(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return nu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(nu,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ru.setFromEuler(this),this.setFromQuaternion(ru,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};iu.DEFAULT_ORDER=`XYZ`;var au=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},ou=0,su=new H,cu=new Tc,lu=new xl,uu=new H,du=new H,fu=new H,pu=new Tc,mu=new H(1,0,0),hu=new H(0,1,0),gu=new H(0,0,1),_u={type:`added`},vu={type:`removed`},yu={type:`childadded`,child:null},bu={type:`childremoved`,child:null},xu=class e extends dc{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ou++}),this.uuid=gc(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new H,n=new iu,r=new Tc,i=new H(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new xl},normalMatrix:{value:new tl}}),this.matrix=new xl,this.matrixWorld=new xl,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new au,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return cu.setFromAxisAngle(e,t),this.quaternion.multiply(cu),this}rotateOnWorldAxis(e,t){return cu.setFromAxisAngle(e,t),this.quaternion.premultiply(cu),this}rotateX(e){return this.rotateOnAxis(mu,e)}rotateY(e){return this.rotateOnAxis(hu,e)}rotateZ(e){return this.rotateOnAxis(gu,e)}translateOnAxis(e,t){return su.copy(e).applyQuaternion(this.quaternion),this.position.add(su.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(mu,e)}translateY(e){return this.translateOnAxis(hu,e)}translateZ(e){return this.translateOnAxis(gu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(lu.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?uu.copy(e):uu.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),du.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?lu.lookAt(du,uu,this.up):lu.lookAt(uu,du,this.up),this.quaternion.setFromRotationMatrix(lu),r&&(lu.extractRotation(r.matrixWorld),cu.setFromRotationMatrix(lu),this.quaternion.premultiply(cu.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(sc(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(_u),yu.child=e,this.dispatchEvent(yu),yu.child=null):sc(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(vu),bu.child=e,this.dispatchEvent(bu),bu.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),lu.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),lu.multiply(e.parent.matrixWorld)),e.applyMatrix4(lu),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(_u),yu.child=e,this.dispatchEvent(yu),yu.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(du,e,fu),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(du,pu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};xu.DEFAULT_UP=new H(0,1,0),xu.DEFAULT_MATRIX_AUTO_UPDATE=!0,xu.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var U=class extends xu{constructor(){super(),this.isGroup=!0,this.type=`Group`}},Su={type:`move`},Cu=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new U,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new U,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new H,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new H),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new U,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new H,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new H,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Su)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new U;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},wu={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},Tu={h:0,s:0,l:0},Eu={h:0,s:0,l:0};function ed(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var W=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=bs){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,al.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=al.workingColorSpace){return this.r=e,this.g=t,this.b=n,al.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=al.workingColorSpace){if(e=vc(e,1),t=_c(t,0,1),n=_c(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=ed(i,r,e+1/3),this.g=ed(i,r,e),this.b=ed(i,r,e-1/3)}return al.colorSpaceToWorking(this,r),this}setStyle(e,t=bs){function n(t){t!==void 0&&parseFloat(t)<1&&B(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:B(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);B(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=bs){let n=wu[e.toLowerCase()];return n===void 0?B(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ol(e.r),this.g=ol(e.g),this.b=ol(e.b),this}copyLinearToSRGB(e){return this.r=sl(e.r),this.g=sl(e.g),this.b=sl(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=bs){return al.workingToColorSpace(td.copy(this),e),Math.round(_c(td.r*255,0,255))*65536+Math.round(_c(td.g*255,0,255))*256+Math.round(_c(td.b*255,0,255))}getHexString(e=bs){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=al.workingColorSpace){al.workingToColorSpace(td.copy(this),t);let n=td.r,r=td.g,i=td.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=al.workingColorSpace){return al.workingToColorSpace(td.copy(this),t),e.r=td.r,e.g=td.g,e.b=td.b,e}getStyle(e=bs){al.workingToColorSpace(td.copy(this),e);let t=td.r,n=td.g,r=td.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Tu),this.setHSL(Tu.h+e,Tu.s+t,Tu.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Tu),e.getHSL(Eu);let n=yc(Tu.h,Eu.h,t),r=yc(Tu.s,Eu.s,t),i=yc(Tu.l,Eu.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},td=new W;W.NAMES=wu;var nd=class e{constructor(e,t=1,n=1e3){this.isFog=!0,this.name=``,this.color=new W(e),this.near=t,this.far=n}clone(){return new e(this.color,this.near,this.far)}toJSON(){return{type:`Fog`,name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},rd=class extends xu{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new iu,this.environmentIntensity=1,this.environmentRotation=new iu,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},id=new H,ad=new H,od=new H,sd=new H,cd=new H,ld=new H,ud=new H,dd=new H,fd=new H,pd=new H,md=new gl,hd=new gl,gd=new gl,_d=class e{constructor(e=new H,t=new H,n=new H){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),id.subVectors(e,t),r.cross(id);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){id.subVectors(r,t),ad.subVectors(n,t),od.subVectors(e,t);let a=id.dot(id),o=id.dot(ad),s=id.dot(od),c=ad.dot(ad),l=ad.dot(od),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,sd)!==null&&sd.x>=0&&sd.y>=0&&sd.x+sd.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,sd)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,sd.x),s.addScaledVector(a,sd.y),s.addScaledVector(o,sd.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return md.setScalar(0),hd.setScalar(0),gd.setScalar(0),md.fromBufferAttribute(e,t),hd.fromBufferAttribute(e,n),gd.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(md,i.x),a.addScaledVector(hd,i.y),a.addScaledVector(gd,i.z),a}static isFrontFacing(e,t,n,r){return id.subVectors(n,t),ad.subVectors(e,t),id.cross(ad).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return id.subVectors(this.c,this.b),ad.subVectors(this.a,this.b),id.cross(ad).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;cd.subVectors(r,n),ld.subVectors(i,n),dd.subVectors(e,n);let s=cd.dot(dd),c=ld.dot(dd);if(s<=0&&c<=0)return t.copy(n);fd.subVectors(e,r);let l=cd.dot(fd),u=ld.dot(fd);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(cd,a);pd.subVectors(e,i);let f=cd.dot(pd),p=ld.dot(pd);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(ld,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return ud.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(ud,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(cd,a).addScaledVector(ld,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},vd=class{constructor(e=new H(1/0,1/0,1/0),t=new H(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(bd.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(bd.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=bd.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,bd):bd.fromBufferAttribute(r,t),bd.applyMatrix4(e.matrixWorld),this.expandByPoint(bd);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),xd.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),xd.copy(e.boundingBox)),xd.applyMatrix4(e.matrixWorld),this.union(xd)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,bd),bd.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(tf),nf.subVectors(this.max,tf),Sd.subVectors(e.a,tf),Cd.subVectors(e.b,tf),wd.subVectors(e.c,tf),Td.subVectors(Cd,Sd),Ed.subVectors(wd,Cd),ef.subVectors(Sd,wd);let t=[0,-Td.z,Td.y,0,-Ed.z,Ed.y,0,-ef.z,ef.y,Td.z,0,-Td.x,Ed.z,0,-Ed.x,ef.z,0,-ef.x,-Td.y,Td.x,0,-Ed.y,Ed.x,0,-ef.y,ef.x,0];return!of(t,Sd,Cd,wd,nf)||(t=[1,0,0,0,1,0,0,0,1],!of(t,Sd,Cd,wd,nf))?!1:(rf.crossVectors(Td,Ed),t=[rf.x,rf.y,rf.z],of(t,Sd,Cd,wd,nf))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,bd).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(bd).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(yd[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),yd[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),yd[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),yd[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),yd[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),yd[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),yd[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),yd[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(yd)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},yd=[new H,new H,new H,new H,new H,new H,new H,new H],bd=new H,xd=new vd,Sd=new H,Cd=new H,wd=new H,Td=new H,Ed=new H,ef=new H,tf=new H,nf=new H,rf=new H,af=new H;function of(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){af.fromArray(e,a);let o=i.x*Math.abs(af.x)+i.y*Math.abs(af.y)+i.z*Math.abs(af.z),s=t.dot(af),c=n.dot(af),l=r.dot(af);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var sf=new H,cf=new V,lf=0,uf=class extends dc{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:lf++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=Ts,this.updateRanges=[],this.gpuType=fa,this.version=0,this._normalizationScale=e===void 0?void 0:xc(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)cf.fromBufferAttribute(this,t),cf.applyMatrix3(e),this.setXY(t,cf.x,cf.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)sf.fromBufferAttribute(this,t),sf.applyMatrix3(e),this.setXYZ(t,sf.x,sf.y,sf.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)sf.fromBufferAttribute(this,t),sf.applyMatrix4(e),this.setXYZ(t,sf.x,sf.y,sf.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)sf.fromBufferAttribute(this,t),sf.applyNormalMatrix(e),this.setXYZ(t,sf.x,sf.y,sf.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)sf.fromBufferAttribute(this,t),sf.transformDirection(e),this.setXYZ(t,sf.x,sf.y,sf.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?Sc(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Cc(e,this.array):Math.round(e*t)}},df=class extends uf{constructor(e,t,n){super(new Uint16Array(e),t,n)}},ff=class extends uf{constructor(e,t,n){super(new Uint32Array(e),t,n)}},G=class extends uf{constructor(e,t,n){super(new Float32Array(e),t,n)}},pf=new vd,mf=new H,hf=new H,gf=class{constructor(e=new H,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?pf.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;mf.subVectors(e,this.center);let t=mf.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(mf,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(hf.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(mf.copy(e.center).add(hf)),this.expandByPoint(mf.copy(e.center).sub(hf))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},_f=0,vf=new xl,yf=new xu,bf=new H,xf=new vd,Sf=new vd,Cf=new H,wf=class e extends dc{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:_f++}),this.uuid=gc(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(ec(e)?ff:df)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new tl().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return vf.makeRotationFromQuaternion(e),this.applyMatrix4(vf),this}rotateX(e){return vf.makeRotationX(e),this.applyMatrix4(vf),this}rotateY(e){return vf.makeRotationY(e),this.applyMatrix4(vf),this}rotateZ(e){return vf.makeRotationZ(e),this.applyMatrix4(vf),this}translate(e,t,n){return vf.makeTranslation(e,t,n),this.applyMatrix4(vf),this}scale(e,t,n){return vf.makeScale(e,t,n),this.applyMatrix4(vf),this}lookAt(e){return yf.lookAt(e),yf.updateMatrix(),this.applyMatrix4(yf.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(bf).negate(),this.translate(bf.x,bf.y,bf.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new G(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&B(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new vd);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)sc(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new H(-1/0,-1/0,-1/0),new H(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];xf.setFromBufferAttribute(n),this.morphTargetsRelative?(Cf.addVectors(this.boundingBox.min,xf.min),this.boundingBox.expandByPoint(Cf),Cf.addVectors(this.boundingBox.max,xf.max),this.boundingBox.expandByPoint(Cf)):(this.boundingBox.expandByPoint(xf.min),this.boundingBox.expandByPoint(xf.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&sc(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new gf);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)sc(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new H,1/0);else if(e){let n=this.boundingSphere.center;if(xf.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Sf.setFromBufferAttribute(n),this.morphTargetsRelative?(Cf.addVectors(xf.min,Sf.min),xf.expandByPoint(Cf),Cf.addVectors(xf.max,Sf.max),xf.expandByPoint(Cf)):(xf.expandByPoint(Sf.min),xf.expandByPoint(Sf.max))}xf.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Cf.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Cf));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Cf.fromBufferAttribute(a,t),o&&(bf.fromBufferAttribute(e,t),Cf.add(bf)),r=Math.max(r,n.distanceToSquared(Cf))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&sc(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){sc(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new uf(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new H,s[e]=new H;let l=new H,u=new H,d=new H,f=new V,p=new V,m=new V,h=new H,g=new H;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new H,b=new H,x=new H,S=new H;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new uf(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new H,i=new H,a=new H,o=new H,s=new H,c=new H,l=new H,u=new H;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Cf.fromBufferAttribute(e,t),Cf.normalize(),e.setXYZ(t,Cf.x,Cf.y,Cf.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new uf(a,r,i)}if(this.index===null)return B(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Tf=new H,Ef=new H,ep=new tl,tp=class{constructor(e=new H(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Tf.subVectors(n,t).cross(Ef.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Tf),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||ep.getNormalMatrix(e),r=this.coplanarPoint(Tf).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},np=0,rp=class extends dc{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:np++}),this.uuid=gc(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new W(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ws,this.stencilZFail=ws,this.stencilZPass=ws,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){B(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new W().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new tp().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new V().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new V().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},ip=new H,ap=new H,op=new H,sp=new H,cp=class{constructor(e=new H,t=new H(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ip)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ip.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ip.copy(this.origin).addScaledVector(this.direction,t),ip.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){ap.copy(e).add(t).multiplyScalar(.5),op.copy(t).sub(e).normalize(),sp.copy(this.origin).sub(ap);let i=e.distanceTo(t)*.5,a=-this.direction.dot(op),o=sp.dot(this.direction),s=-sp.dot(op),c=sp.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(ap).addScaledVector(op,d),f}intersectSphere(e,t){if(e.radius<0)return null;ip.subVectors(e.center,this.origin);let n=ip.dot(this.direction),r=ip.dot(ip)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,ip)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,ee,M;if(y>=b&&y>=x?(w=s,D=u,A=p,M=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,ee=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,ee=_)):b>=x?(w=c,D=d,A=m,M=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,ee=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,ee=v)):(w=l,D=f,A=h,M=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,ee=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,ee=g)),w===0)return null;let N=S/w,te=C/w,ne=1/w,re=T-N*D,P=E-te*D,ie=O-N*A,ae=k-te*A,oe=j-N*M,se=ee-te*M,F=oe*ae-se*ie,ce=re*se-P*oe,le=ie*P-ae*re;if(r){if(F<0||ce<0||le<0)return null}else if((F<0||ce<0||le<0)&&(F>0||ce>0||le>0))return null;let ue=F+ce+le;if(ue===0)return null;let de=ne*(F*D+ce*A+le*M);return(ue>0?de<0:de>0)?null:this.at(de/ue,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},lp=class extends rp{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new W(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new iu,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},up=new xl,dp=new cp,fp=new gf,pp=new H,mp=new H,hp=new H,gp=new H,_p=new H,vp=new H,yp=new H,bp=new H,K=class extends xu{constructor(e=new wf,t=new lp){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){vp.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(_p.fromBufferAttribute(s,e),a?vp.addScaledVector(_p,r):vp.addScaledVector(_p.sub(t),r))}t.add(vp)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),fp.copy(n.boundingSphere),fp.applyMatrix4(i),dp.copy(e.ray).recast(e.near),fp.containsPoint(dp.origin)===!1&&(dp.intersectSphere(fp,pp)===null||dp.origin.distanceToSquared(pp)>(e.far-e.near)**2)||(up.copy(i).invert(),dp.copy(e.ray).applyMatrix4(up),(n.boundingBox===null||dp.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,dp)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=Sp(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=Sp(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=Sp(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=Sp(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function xp(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;bp.copy(s),bp.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(bp);return c<n.near||c>n.far?null:{distance:c,point:bp.clone(),object:e}}function Sp(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,mp),e.getVertexPosition(c,hp),e.getVertexPosition(l,gp);let u=xp(e,t,n,r,mp,hp,gp,yp);if(u){let e=new H;_d.getBarycoord(yp,mp,hp,gp,e),i&&(u.uv=_d.getInterpolatedAttribute(i,s,c,l,e,new V)),a&&(u.uv1=_d.getInterpolatedAttribute(a,s,c,l,e,new V)),o&&(u.normal=_d.getInterpolatedAttribute(o,s,c,l,e,new H),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new H,materialIndex:0};_d.getNormal(mp,hp,gp,t.normal),u.face=t,u.barycoord=e}return u}var Cp=new gl,wp=new gl,Tp=new gl,Ep=new gl,em=new xl,tm=new H,nm=new gf,rm=new xl,im=new cp,am=class extends K{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type=`SkinnedMesh`,this.bindMode=Ci,this.bindMatrix=new xl,this.bindMatrixInverse=new xl,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new vd),this.boundingBox.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,tm),this.boundingBox.expandByPoint(tm)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new gf),this.boundingSphere.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,tm),this.boundingSphere.expandByPoint(tm)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}raycast(e,t){let n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),nm.copy(this.boundingSphere),nm.applyMatrix4(r),e.ray.intersectsSphere(nm)!==!1&&(rm.copy(r).invert(),im.copy(e.ray).applyMatrix4(rm),this.boundingBox===null||im.intersectsBox(this.boundingBox)!==!1)&&this._computeIntersections(e,t,im))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new gl,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r===1/0?e.set(1,0,0,0):e.multiplyScalar(r),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===`attached`?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===`detached`?this.bindMatrixInverse.copy(this.bindMatrix).invert():B(`SkinnedMesh: Unrecognized bindMode: `+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,r=this.geometry;wp.fromBufferAttribute(r.attributes.skinIndex,e),Tp.fromBufferAttribute(r.attributes.skinWeight,e),t.isVector4?(Cp.copy(t),t.set(0,0,0,0)):(Cp.set(t.x,t.y,t.z,1),t.set(0,0,0)),Cp.applyMatrix4(this.bindMatrix);for(let e=0;e<4;e++){let r=Tp.getComponent(e);if(r!==0){let i=wp.getComponent(e);em.multiplyMatrices(n.bones[i].matrixWorld,n.boneInverses[i]),t.addScaledVector(Ep.copy(Cp).applyMatrix4(em),r)}}return t.isVector4&&(t.w=Cp.w),t.applyMatrix4(this.bindMatrixInverse)}},om=class extends xu{constructor(){super(),this.isBone=!0,this.type=`Bone`}},sm=class extends hl{constructor(e=null,t=1,n=1,r,i,a,o,s,c=ea,l=ea,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},cm=new xl,lm=new xl,um=class e{constructor(e=[],t=[]){this.uuid=gc(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){B(`Skeleton: Number of inverse bone matrices does not match amount of bones.`),this.boneInverses=[];for(let e=0,t=this.bones.length;e<t;e++)this.boneInverses.push(new xl)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let t=new xl;this.bones[e]&&t.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(t)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&t.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&(t.parent&&t.parent.isBone?(t.matrix.copy(t.parent.matrixWorld).invert(),t.matrix.multiply(t.matrixWorld)):t.matrix.copy(t.matrixWorld),t.matrix.decompose(t.position,t.quaternion,t.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let r=0,i=e.length;r<i;r++){let i=e[r]?e[r].matrixWorld:lm;cm.multiplyMatrices(i,t[r]),cm.toArray(n,r*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new e(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new sm(t,e,e,xa,fa);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){let r=e.bones[n],i=t[r];i===void 0&&(B(`Skeleton: No bone found with UUID:`,r),i=new om),this.bones.push(i),this.boneInverses.push(new xl().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:`Skeleton`,generator:`Skeleton.toJSON`},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let r=0,i=t.length;r<i;r++){let i=t[r];e.bones.push(i.uuid);let a=n[r];e.boneInverses.push(a.toArray())}return e}},dm=class extends uf{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},fm=new xl,pm=new xl,mm=[],hm=new vd,gm=new xl,_m=new K,vm=new gf,ym=class extends K{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new dm(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,gm)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new vd),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,fm),hm.copy(e.boundingBox).applyMatrix4(fm),this.boundingBox.union(hm)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new gf),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,fm),vm.copy(e.boundingSphere).applyMatrix4(fm),this.boundingSphere.union(vm)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(_m.geometry=this.geometry,_m.material=this.material,_m.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),vm.copy(this.boundingSphere),vm.applyMatrix4(n),e.ray.intersectsSphere(vm)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,fm),pm.multiplyMatrices(n,fm),_m.matrixWorld=pm,_m.raycast(e,mm);for(let e=0,n=mm.length;e<n;e++){let n=mm[e];n.instanceId=i,n.object=this,t.push(n)}mm.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new dm(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new sm(new Float32Array(r*this.count),r,this.count,wa,fa));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},bm=new gf,xm=new V(.5,.5),Sm=new H,Cm=class{constructor(e=new tp,t=new tp,n=new tp,r=new tp,i=new tp,a=new tp){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Es,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),bm.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),bm.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(bm)}intersectsSprite(e){return bm.center.set(0,0,0),bm.radius=.7071067811865476+xm.distanceTo(e.center),bm.applyMatrix4(e.matrixWorld),this.intersectsSphere(bm)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Sm.x=r.normal.x>0?e.max.x:e.min.x,Sm.y=r.normal.y>0?e.max.y:e.min.y,Sm.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Sm)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},wm=new xl,Tm=class e{constructor(){this.coordinateSystem=Es,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];wm.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new Cm),n[e].setFromProjectionMatrix(wm,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Cm),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},Em=class extends rp{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new W(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},eh=new xl,th=new cp,nh=new gf,rh=new H,ih=class extends xu{constructor(e=new wf,t=new Em){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),nh.copy(n.boundingSphere),nh.applyMatrix4(r),nh.radius+=i,e.ray.intersectsSphere(nh)===!1)return;eh.copy(r).invert(),th.copy(e.ray).applyMatrix4(eh);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);rh.fromBufferAttribute(l,n),ah(rh,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)rh.fromBufferAttribute(l,a),ah(rh,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function ah(e,t,n,r,i,a,o){let s=th.distanceSqToPoint(e);if(s<n){let n=new H;th.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var oh=class extends hl{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},sh=class extends hl{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},ch=class extends hl{constructor(e,t,n=da,r,i,a,o=ea,s=ea,c,l=Sa,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new dl(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},lh=class extends ch{constructor(e,t=da,n=301,r,i,a=ea,o=ea,s,c=Sa){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},uh=class extends hl{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},dh=class e extends wf{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new G(c,3)),this.setAttribute(`normal`,new G(l,3)),this.setAttribute(`uv`,new G(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new H;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},fh=class e extends wf{constructor(e=1,t=1,n=4,r=8,i=1){super(),this.type=`CapsuleGeometry`,this.parameters={radius:e,height:t,capSegments:n,radialSegments:r,heightSegments:i},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),r=Math.max(3,Math.floor(r)),i=Math.max(1,Math.floor(i));let a=[],o=[],s=[],c=[],l=t/2,u=Math.PI/2*e,d=t,f=2*u+d,p=n*2+i,m=r+1,h=new H,g=new H;for(let _=0;_<=p;_++){let v=0,y=0,b=0,x=0;if(_<=n){let t=_/n,r=t*Math.PI/2;y=-l-e*Math.cos(r),b=e*Math.sin(r),x=-e*Math.cos(r),v=t*u}else if(_<=n+i){let r=(_-n)/i;y=-l+r*t,b=e,x=0,v=u+r*d}else{let t=(_-n-i)/n,r=t*Math.PI/2;y=l+e*Math.sin(r),b=e*Math.cos(r),x=e*Math.sin(r),v=u+d+t*u}let S=Math.max(0,Math.min(1,v/f)),C=0;_===0?C=.5/r:_===p&&(C=-.5/r);for(let e=0;e<=r;e++){let t=e/r,n=t*Math.PI*2,i=Math.sin(n),a=Math.cos(n);g.x=-b*a,g.y=y,g.z=b*i,o.push(g.x,g.y,g.z),h.set(-b*a,x,b*i),h.normalize(),s.push(h.x,h.y,h.z),c.push(t+C,S)}if(_>0){let e=(_-1)*m;for(let t=0;t<r;t++){let n=e+t,r=e+t+1,i=_*m+t,o=_*m+t+1;a.push(n,r,i),a.push(r,o,i)}}}this.setIndex(a),this.setAttribute(`position`,new G(o,3)),this.setAttribute(`normal`,new G(s,3)),this.setAttribute(`uv`,new G(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},ph=class e extends wf{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new H,l=new V;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new G(a,3)),this.setAttribute(`normal`,new G(o,3)),this.setAttribute(`uv`,new G(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},mh=class e extends wf{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new H,_=new H,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new G(u,3)),this.setAttribute(`normal`,new G(d,3)),this.setAttribute(`uv`,new G(f,2));function _(n){let i=p,a=new V,m=new H,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},hh=class e extends mh{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},gh=class e extends wf{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new H,r=new H,i=new H;for(let a=0;a<t.length;a+=3)l(t[a+0],n),l(t[a+1],r),l(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new H;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new H;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=f(e)/2/Math.PI+.5,r=p(e)/Math.PI+.5;a.push(n,1-r)}u(),s()}(),this.setAttribute(`position`,new G(i,3)),this.setAttribute(`normal`,new G(i.slice(),3)),this.setAttribute(`uv`,new G(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(c(a[e][n+1]),c(a[e+1][n]),c(a[e][n])):(c(a[e][n+1]),c(a[e+1][n+1]),c(a[e+1][n]))}}function s(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function c(e){i.push(e.x,e.y,e.z)}function l(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function u(){let e=new H,t=new H,n=new H,r=new H,o=new V,s=new V,c=new V;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=f(r);d(o,u+0,e,p),d(s,u+2,t,p),d(c,u+4,n,p)}}function d(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function f(e){return Math.atan2(e.z,-e.x)}function p(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},_h=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){B(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new V:new H);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new H,r=[],i=[],a=[],o=new H,s=new xl;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new H)}i[0]=new H,a[0]=new H;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(_c(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(_c(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},vh=class extends _h{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new V){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},yh=class extends vh{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function bh(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var xh=new H,Sh=new H,Ch=new bh,wh=new bh,Th=new bh,Eh=class extends _h{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new H){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o,c,l;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1),this.closed||o>0?c=r[(o-1)%i]:(Sh.subVectors(r[0],r[1]).add(r[0]),c=Sh);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(xh.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=xh),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),Ch.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),wh.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),Th.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(Ch.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),wh.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),Th.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(Ch.calc(s),wh.calc(s),Th.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new H().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function eg(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function tg(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+function(e,t){return 2*(1-e)*e*t}(e,n)+function(e,t){return e*e*t}(e,r)}function ng(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+function(e,t){return 3*(1-e)*e*e*t}(e,r)+function(e,t){return e*e*e*t}(e,i)}var rg=class extends _h{constructor(e=new V,t=new V,n=new V,r=new V){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new V){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(ng(e,r.x,i.x,a.x,o.x),ng(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ig=class extends _h{constructor(e=new H,t=new H,n=new H,r=new H){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new H){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(ng(e,r.x,i.x,a.x,o.x),ng(e,r.y,i.y,a.y,o.y),ng(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ag=class extends _h{constructor(e=new V,t=new V){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new V){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new V){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},og=class extends _h{constructor(e=new H,t=new H){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new H){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new H){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},sg=class extends _h{constructor(e=new V,t=new V,n=new V){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new V){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(tg(e,r.x,i.x,a.x),tg(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},cg=class extends _h{constructor(e=new H,t=new H,n=new H){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new H){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(tg(e,r.x,i.x,a.x),tg(e,r.y,i.y,a.y),tg(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},lg=class extends _h{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new V){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(eg(o,s.x,c.x,l.x,u.x),eg(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new V().fromArray(n))}return this}},ug=Object.freeze({__proto__:null,ArcCurve:yh,CatmullRomCurve3:Eh,CubicBezierCurve:rg,CubicBezierCurve3:ig,EllipseCurve:vh,LineCurve:ag,LineCurve3:og,QuadraticBezierCurve:sg,QuadraticBezierCurve3:cg,SplineCurve:lg}),dg=class extends _h{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new ug[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new ug[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},fg=class extends dg{constructor(e){super(),this.type=`Path`,this.currentPoint=new V,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new ag(this.currentPoint.clone(),new V(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new sg(this.currentPoint.clone(),new V(e,t),new V(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new rg(this.currentPoint.clone(),new V(e,t),new V(n,r),new V(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new lg([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new vh(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},pg=class extends fg{constructor(e){super(e),this.uuid=gc(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new fg().fromJSON(n))}return this}};function mg(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=hg(e,0,i,n,!0),o=[],s,c,l;if(!a||a.next===a.prev)return o;if(r&&(a=Sg(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return _g(a,o,n,s,c,l,0),o}function hg(e,t,n,r,i){let a;if(i===y_(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=g_(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=g_(i/r|0,e[i],e[i+1],a);return a&&c_(a,a.next)&&(__(a),a=a.next),a}function gg(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(c_(n,n.next)||s_(n.prev,n,n.next)===0)){if(__(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function _g(e,t,n,r,i,a,o){if(!e)return;!o&&a&&e_(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?yg(e,r,i,a):vg(e))t.push(c.i,e.i,l.i),__(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=bg(gg(e),t),_g(e,t,n,r,i,a,2)):o===2&&xg(e,t,n,r,i,a):_g(gg(e),t,n,r,i,a,1);break}}}function vg(e){let t=e.prev,n=e,r=e.next;if(s_(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&a_(i,s,a,c,o,l,m.x,m.y)&&s_(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function yg(e,t,n,r){let i=e.prev,a=e,o=e.next;if(s_(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=n_(p,m,t,n,r),v=n_(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&a_(s,u,c,d,l,f,y.x,y.y)&&s_(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&a_(s,u,c,d,l,f,b.x,b.y)&&s_(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&a_(s,u,c,d,l,f,y.x,y.y)&&s_(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&a_(s,u,c,d,l,f,b.x,b.y)&&s_(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function bg(e,t){let n=e;do{let r=n.prev,i=n.next.next;!c_(r,i)&&l_(r,n,n.next,i)&&p_(r,i)&&p_(i,r)&&(t.push(r.i,n.i,i.i),__(n),__(n.next),n=e=i),n=n.next}while(n!==e);return gg(n)}function xg(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&o_(o,e)){let s=h_(o,e);o=gg(o,o.next),s=gg(s,s.next),_g(o,t,n,r,i,a,0),_g(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function Sg(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=hg(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(r_(o))}i.sort(Cg);for(let e=0;e<i.length;e++)n=wg(i[e],n);return n}function Cg(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y)===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)),n}function wg(e,t){let n=Tg(e,t);if(!n)return t;let r=h_(n,e);return gg(r,r.next),gg(n,n.next)}function Tg(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(c_(e,n))return n;do{if(c_(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&i_(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);p_(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&Eg(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function Eg(e,t){return s_(e.prev,e,t.prev)<0&&s_(t.next,e,e.next)<0}function e_(e,t,n,r){let i=e;do i.z===0&&(i.z=n_(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,t_(i)}function t_(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function n_(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function r_(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function i_(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function a_(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&i_(e,t,n,r,i,a,o,s)}function o_(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!f_(e,t)&&(p_(e,t)&&p_(t,e)&&m_(e,t)&&(s_(e.prev,e,t.prev)||s_(e,t.prev,t))||c_(e,t)&&s_(e.prev,e,e.next)>0&&s_(t.prev,t,t.next)>0)}function s_(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function c_(e,t){return e.x===t.x&&e.y===t.y}function l_(e,t,n,r){let i=d_(s_(e,t,n)),a=d_(s_(e,t,r)),o=d_(s_(n,r,e)),s=d_(s_(n,r,t));return!!(i!==a&&o!==s||i===0&&u_(e,n,t)||a===0&&u_(e,r,t)||o===0&&u_(n,e,r)||s===0&&u_(n,t,r))}function u_(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function d_(e){return e>0?1:e<0?-1:0}function f_(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&l_(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function p_(e,t){return s_(e.prev,e,e.next)<0?s_(e,t,e.next)>=0&&s_(e,e.prev,t)>=0:s_(e,t,e.prev)<0||s_(e,e.next,t)<0}function m_(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function h_(e,t){let n=v_(e.i,e.x,e.y),r=v_(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function g_(e,t,n,r){let i=v_(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function __(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function v_(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function y_(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var b_=class{static triangulate(e,t,n=2){return mg(e,t,n)}},x_=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];S_(e),C_(n,e);let a=e.length;t.forEach(S_);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,C_(n,t[e]);let o=b_.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function S_(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function C_(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var w_=class e extends wf{constructor(e=new pg([new V(.5,.5),new V(-.5,.5),new V(-.5,-.5),new V(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new G(r,3)),this.setAttribute(`uv`,new G(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?T_:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new H,b=new H,x=new H}l||(f=d=u=p=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!x_.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];x_.isClockWise(t)&&(w[e]=t.reverse())}}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||sc(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new V(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new V(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(D[e],D[n],D[r]);let ee=[],M,N=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];M=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),M[e]=A(t[e],t[r],t[i]);ee.push(M),N=N.concat(M)}let te;if(p===0)te=x_.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);ie(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];M=ee[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],M[e],a);ie(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}te=x_.triangulateShape(e,t)}let ne=te.length,re=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],N[e],re):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),ie(x.x,x.y,x.z)):ie(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],N[t],re):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),ie(x.x,x.y,x.z)):ie(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);ie(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];M=ee[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],M[e],r);_?ie(i.x,i.y+g[s-1].y,g[s-1].x+n):ie(i.x,i.y,c+n)}}}(function(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<ne;e++){let n=te[e];ae(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<ne;e++){let n=te[e];ae(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<ne;e++){let t=te[e];ae(t[2],t[1],t[0])}for(let e=0;e<ne;e++){let t=te[e];ae(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)})(),function(){let e=r.length/3,t=0;P(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];P(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}();function P(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);oe(t+r+n,t+i+n,t+i+a,t+r+a)}}}function ie(e,t,n){a.push(e),a.push(t),a.push(n)}function ae(e,t,i){se(e),se(t),se(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);F(o[0]),F(o[1]),F(o[2])}function oe(e,t,i,a){se(e),se(t),se(a),se(t),se(i),se(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);F(s[0]),F(s[1]),F(s[3]),F(s[1]),F(s[2]),F(s[3])}function se(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function F(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return E_(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new ug[i.type]().fromJSON(i)),new e(r,t.options)}},T_={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new V(a,o),new V(s,c),new V(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new V(o,1-c),new V(l,1-d),new V(f,1-m),new V(h,1-_)]:[new V(s,1-c),new V(u,1-d),new V(p,1-m),new V(g,1-_)]}};function E_(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var e1=class e extends wf{constructor(e=[new V(0,-.5),new V(.5,0),new V(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=_c(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new H,d=new V,f=new H,p=new H,m=new H,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r,o=r+e.length,s=r+e.length+1,c=r+1;i.push(a,o,c),i.push(s,c,o)}this.setIndex(i),this.setAttribute(`position`,new G(a,3)),this.setAttribute(`uv`,new G(o,2)),this.setAttribute(`normal`,new G(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},t1=class e extends gh{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type=`OctahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},n1=class e extends wf{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new G(p,3)),this.setAttribute(`normal`,new G(m,3)),this.setAttribute(`uv`,new G(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},r1=class e extends wf{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new H,p=new V;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new G(s,3)),this.setAttribute(`normal`,new G(c,3)),this.setAttribute(`uv`,new G(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},i1=class e extends wf{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new H,d=new H,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new G(p,3)),this.setAttribute(`normal`,new G(m,3)),this.setAttribute(`uv`,new G(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},a1=class e extends wf{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new H,f=new H,p=new H;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new G(c,3)),this.setAttribute(`normal`,new G(l,3)),this.setAttribute(`uv`,new G(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},o1=class e extends wf{constructor(e=new cg(new H(-1,-1,0),new H(-1,1,0),new H(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new H,s=new H,c=new V,l=new H,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),h()})(),this.setIndex(p),this.setAttribute(`position`,new G(u,3)),this.setAttribute(`normal`,new G(d,3)),this.setAttribute(`uv`,new G(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}function h(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new ug[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function s1(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(l1(i))i.isRenderTargetTexture?(B(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(l1(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function c1(e){let t={};for(let n=0;n<e.length;n++){let r=s1(e[n]);for(let e in r)t[e]=r[e]}return t}function l1(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function u1(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function d1(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:al.workingColorSpace}var f1={clone:s1,merge:c1},p1=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,m1=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,h1=class extends rp{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=p1,this.fragmentShader=m1,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=s1(e.uniforms),this.uniformsGroups=u1(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new W().setHex(r.value);break;case`v2`:this.uniforms[n].value=new V().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new H().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new gl().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new tl().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new xl().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},g1=class extends h1{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},_1=class extends rp{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new W(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new W(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new V(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new iu,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},v1=class extends rp{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new W(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new W(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new V(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new iu,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},y1=class extends rp{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=ys,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},b1=class extends rp{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function x1(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function S1(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var C1=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},w1=class extends C1{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:gs,endingEnd:gs}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case _s:i=e,o=2*t-n;break;case vs:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case _s:a=e,s=2*n-t;break;case vs:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},T1=class extends C1{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},E1=class extends C1{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},e0=class extends C1{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=r0(n,t,g,y,r);i[p]=t0(x,o,_,b,m)}return i}};function t0(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function n0(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function r0(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=t0(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=n0(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var i0=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=x1(t,this.TimeBufferType),this.values=x1(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:x1(e.times,Array),values:x1(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),S1(e.settings)&&(n.settings={inTangents:x1(e.settings.inTangents,Array),outTangents:x1(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new E1(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new T1(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new w1(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new e0(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case fs:t=this.InterpolantFactoryMethodDiscrete;break;case ps:t=this.InterpolantFactoryMethodLinear;break;case ms:t=this.InterpolantFactoryMethodSmooth;break;case hs:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return B(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return fs;case this.InterpolantFactoryMethodLinear:return ps;case this.InterpolantFactoryMethodSmooth:return ms;case this.InterpolantFactoryMethodBezier:return hs}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;S1(this.settings)&&(a0(this.settings.inTangents,e),a0(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;S1(this.settings)&&(o0(this.settings.inTangents,e),o0(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(sc(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(sc(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){sc(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){sc(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&tc(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){sc(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===ms,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,S1(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function a0(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function o0(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}i0.prototype.ValueTypeName=``,i0.prototype.TimeBufferType=Float32Array,i0.prototype.ValueBufferType=Float32Array,i0.prototype.DefaultInterpolation=ps;var s0=class extends i0{constructor(e,t,n){super(e,t,n)}};s0.prototype.ValueTypeName=`bool`,s0.prototype.ValueBufferType=Array,s0.prototype.DefaultInterpolation=fs,s0.prototype.InterpolantFactoryMethodLinear=void 0,s0.prototype.InterpolantFactoryMethodSmooth=void 0;var c0=class extends i0{constructor(e,t,n,r){super(e,t,n,r)}};c0.prototype.ValueTypeName=`color`;var l0=class extends i0{constructor(e,t,n,r){super(e,t,n,r)}};l0.prototype.ValueTypeName=`number`;var u0=class extends C1{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)Tc.slerpFlat(i,0,a,c-o,a,c,s);return i}},d0=class extends i0{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new u0(this.times,this.values,this.getValueSize(),e)}};d0.prototype.ValueTypeName=`quaternion`,d0.prototype.InterpolantFactoryMethodSmooth=void 0;var f0=class extends i0{constructor(e,t,n){super(e,t,n)}};f0.prototype.ValueTypeName=`string`,f0.prototype.ValueBufferType=Array,f0.prototype.DefaultInterpolation=fs,f0.prototype.InterpolantFactoryMethodLinear=void 0,f0.prototype.InterpolantFactoryMethodSmooth=void 0;var p0=class extends i0{constructor(e,t,n,r){super(e,t,n,r)}};p0.prototype.ValueTypeName=`vector`;var m0=class extends xu{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new W(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},h0=class extends m0{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(xu.DEFAULT_UP),this.updateMatrix(),this.groundColor=new W(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},g0=new xl,_0=new H,v0=new H,y0=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new V(512,512),this.mapType=oa,this.map=null,this.mapPass=null,this.matrix=new xl,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Cm,this._frameExtents=new V(1,1),this._viewportCount=1,this._viewports=[new gl(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;_0.setFromMatrixPosition(e.matrixWorld),t.position.copy(_0),v0.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(v0),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){g0.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(g0,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(g0)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},b0=new H,x0=new Tc,S0=new H,C0=class extends xu{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new xl,this.projectionMatrix=new xl,this.projectionMatrixInverse=new xl,this.coordinateSystem=Es,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(b0,x0,S0),S0.x===1&&S0.y===1&&S0.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(b0,x0,S0.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(b0,x0,S0),S0.x===1&&S0.y===1&&S0.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(b0,x0,S0.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},w0=new H,T0=new V,E0=new V,ev=class extends C0{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=hc*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(mc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return hc*2*Math.atan(Math.tan(mc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){w0.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(w0.x,w0.y).multiplyScalar(-e/w0.z),w0.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(w0.x,w0.y).multiplyScalar(-e/w0.z)}getViewSize(e,t){return this.getViewBounds(e,T0,E0),t.subVectors(E0,T0)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(mc*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},tv=class extends y0{constructor(){super(new ev(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=hc*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,i=e.distance||t.far;(n!==t.fov||r!==t.aspect||i!==t.far)&&(t.fov=n,t.aspect=r,t.far=i,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},nv=class extends m0{constructor(e,t,n=0,r=Math.PI/3,i=0,a=2){super(e,t),this.isSpotLight=!0,this.type=`SpotLight`,this.position.copy(xu.DEFAULT_UP),this.updateMatrix(),this.target=new xu,this.distance=n,this.angle=r,this.penumbra=i,this.decay=a,this.map=null,this.shadow=new tv}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},rv=class extends y0{constructor(){super(new ev(90,1,.5,500)),this.isPointLightShadow=!0}},iv=class extends m0{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new rv}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},av=class extends C0{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},ov=class extends y0{constructor(){super(new av(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},sv=class extends m0{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(xu.DEFAULT_UP),this.updateMatrix(),this.target=new xu,this.shadow=new ov}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},cv=-90,lv=1,uv=class extends xu{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new ev(cv,lv,e,t);r.layers=this.layers,this.add(r);let i=new ev(cv,lv,e,t);i.layers=this.layers,this.add(i);let a=new ev(cv,lv,e,t);a.layers=this.layers,this.add(a);let o=new ev(cv,lv,e,t);o.layers=this.layers,this.add(o);let s=new ev(cv,lv,e,t);s.layers=this.layers,this.add(s);let c=new ev(cv,lv,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},dv=class extends ev{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},fv=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=pv.bind(this),e.addEventListener(`visibilitychange`,this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener(`visibilitychange`,this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e===void 0?performance.now():e)-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function pv(){this._document.hidden===!1&&this.reset()}var mv=RegExp(`[\\[\\]\\.:\\/]`,`g`),hv=`[^\\[\\]\\.:\\/]`,gv=`((?:WC+[\\/:])*)`.replace(`WC`,hv),_v=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,hv),vv=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,hv),yv=RegExp(`^`+gv+`([^\\[\\]:\\/]+)?`+_v+vv+`$`),bv=[`material`,`materials`,`bones`,`map`],xv=class{constructor(e,t,n){let r=n||Sv.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Sv=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(mv,``)}static parseTrackName(e){let t=yv.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);bv.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){B(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){sc(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){sc(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){sc(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){sc(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){sc(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){sc(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){sc(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){sc(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){sc(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){sc(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Sv.Composite=xv,Sv.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Sv.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Sv.prototype.GetterByBindingType=[Sv.prototype._getValue_direct,Sv.prototype._getValue_array,Sv.prototype._getValue_arrayElement,Sv.prototype._getValue_toArray],Sv.prototype.SetterByBindingTypeAndVersioning=[[Sv.prototype._setValue_direct,Sv.prototype._setValue_direct_setNeedsUpdate,Sv.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Sv.prototype._setValue_array,Sv.prototype._setValue_array_setNeedsUpdate,Sv.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Sv.prototype._setValue_arrayElement,Sv.prototype._setValue_arrayElement_setNeedsUpdate,Sv.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Sv.prototype._setValue_fromArray,Sv.prototype._setValue_fromArray_setNeedsUpdate,Sv.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function Cv(e,t,n,r){let i=wv(r);switch(n){case ya:return e*t;case wa:case Ta:return e*t/i.components*i.byteLength;case Ea:case eo:return e*t*2/i.components*i.byteLength;case ba:return e*t*3/i.components*i.byteLength;case xa:case to:return e*t*4/i.components*i.byteLength;case no:case ro:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case io:case ao:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case so:case lo:return Math.max(e,16)*Math.max(t,8)/4;case oo:case co:return Math.max(e,8)*Math.max(t,8)/2;case uo:case fo:case mo:case ho:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case po:case go:case _o:case vo:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case yo:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case bo:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case xo:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case So:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case Co:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case wo:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case To:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Eo:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case es:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case ts:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case ns:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case rs:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case is:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case as:case os:case ss:return Math.ceil(e/4)*Math.ceil(t/4)*16;case cs:case ls:return Math.ceil(e/4)*Math.ceil(t/4)*8;case us:case ds:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function wv(e){switch(e){case oa:case sa:return{byteLength:1,components:1};case la:case ca:case pa:return{byteLength:2,components:1};case ma:case ha:return{byteLength:2,components:4};case da:case ua:case fa:return{byteLength:4,components:1};case _a:case va:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?B(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function Tv(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Ev(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var ey={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},q={common:{diffuse:{value:new W(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new tl},alphaMap:{value:null},alphaMapTransform:{value:new tl},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new tl}},envmap:{envMap:{value:null},envMapRotation:{value:new tl},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new tl}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new tl}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new tl},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new tl},normalScale:{value:new V(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new tl},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new tl}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new tl}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new tl}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new W(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new W(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new tl},alphaTest:{value:0},uvTransform:{value:new tl}},sprite:{diffuse:{value:new W(0xffffff)},opacity:{value:1},center:{value:new V(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new tl},alphaMap:{value:null},alphaMapTransform:{value:new tl},alphaTest:{value:0}}},ty={basic:{uniforms:c1([q.common,q.specularmap,q.envmap,q.aomap,q.lightmap,q.fog]),vertexShader:ey.meshbasic_vert,fragmentShader:ey.meshbasic_frag},lambert:{uniforms:c1([q.common,q.specularmap,q.envmap,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.fog,q.lights,{emissive:{value:new W(0)},envMapIntensity:{value:1}}]),vertexShader:ey.meshlambert_vert,fragmentShader:ey.meshlambert_frag},phong:{uniforms:c1([q.common,q.specularmap,q.envmap,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.fog,q.lights,{emissive:{value:new W(0)},specular:{value:new W(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ey.meshphong_vert,fragmentShader:ey.meshphong_frag},standard:{uniforms:c1([q.common,q.envmap,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.roughnessmap,q.metalnessmap,q.fog,q.lights,{emissive:{value:new W(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ey.meshphysical_vert,fragmentShader:ey.meshphysical_frag},toon:{uniforms:c1([q.common,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.gradientmap,q.fog,q.lights,{emissive:{value:new W(0)}}]),vertexShader:ey.meshtoon_vert,fragmentShader:ey.meshtoon_frag},matcap:{uniforms:c1([q.common,q.bumpmap,q.normalmap,q.displacementmap,q.fog,{matcap:{value:null}}]),vertexShader:ey.meshmatcap_vert,fragmentShader:ey.meshmatcap_frag},points:{uniforms:c1([q.points,q.fog]),vertexShader:ey.points_vert,fragmentShader:ey.points_frag},dashed:{uniforms:c1([q.common,q.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ey.linedashed_vert,fragmentShader:ey.linedashed_frag},depth:{uniforms:c1([q.common,q.displacementmap]),vertexShader:ey.depth_vert,fragmentShader:ey.depth_frag},normal:{uniforms:c1([q.common,q.bumpmap,q.normalmap,q.displacementmap,{opacity:{value:1}}]),vertexShader:ey.meshnormal_vert,fragmentShader:ey.meshnormal_frag},sprite:{uniforms:c1([q.sprite,q.fog]),vertexShader:ey.sprite_vert,fragmentShader:ey.sprite_frag},background:{uniforms:{uvTransform:{value:new tl},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ey.background_vert,fragmentShader:ey.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new tl}},vertexShader:ey.backgroundCube_vert,fragmentShader:ey.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ey.cube_vert,fragmentShader:ey.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ey.equirect_vert,fragmentShader:ey.equirect_frag},distance:{uniforms:c1([q.common,q.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ey.distance_vert,fragmentShader:ey.distance_frag},shadow:{uniforms:c1([q.lights,q.fog,{color:{value:new W(0)},opacity:{value:1}}]),vertexShader:ey.shadow_vert,fragmentShader:ey.shadow_frag}};ty.physical={uniforms:c1([ty.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new tl},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new tl},clearcoatNormalScale:{value:new V(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new tl},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new tl},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new tl},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new tl},sheen:{value:0},sheenColor:{value:new W(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new tl},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new tl},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new tl},transmissionSamplerSize:{value:new V},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new tl},attenuationDistance:{value:0},attenuationColor:{value:new W(0)},specularColor:{value:new W(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new tl},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new tl},anisotropyVector:{value:new V},anisotropyMap:{value:null},anisotropyMapTransform:{value:new tl}}]),vertexShader:ey.meshphysical_vert,fragmentShader:ey.meshphysical_frag};var ny={r:0,b:0,g:0},ry=new xl,iy=new tl;iy.set(-1,0,0,0,1,0,0,0,1);function ay(e,t,n,r,i,a){let o=new W(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t,r){t.getRGB(ny,d1(e)),n.buffers.color.setClear(ny.r,ny.g,ny.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,m(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,m(o,s)},render:function(t){let r=!1,i=p(t);i===null?m(o,s):i&&i.isColor&&(m(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new K(new dh(1,1,1),new h1({name:`BackgroundCubeMaterial`,uniforms:s1(ty.backgroundCube.uniforms),vertexShader:ty.backgroundCube.vertexShader,fragmentShader:ty.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(ry.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(iy),l.material.toneMapped=al.getTransfer(i.colorSpace)!==Cs,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new K(new n1(2,2),new h1({name:`BackgroundMaterial`,uniforms:s1(ty.background.uniforms),vertexShader:ty.background.vertexShader,fragmentShader:ty.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=al.getTransfer(i.colorSpace)!==Cs,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}}}function oy(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function sy(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function cy(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(B(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&B(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&B(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function ly(e){let t=this,n=null,r=0,i=!1,a=!1,o=new tp,s=new tl,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var uy=class extends vl{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new oh(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new dh(5,5,5),i=new h1({name:`CubemapFromEquirect`,uniforms:s1(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new K(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=ra),new uv(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},dy=256,fy=3,py=20,my=256,hy=16,gy=3,_y=new H,vy=new W,yy=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new uv(1,10,null),this._boxMesh=new K(new dh(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=_y}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(vy));let h=new uv(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ey(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ty(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(dy,bc(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?dy:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=by(e,!1,!1),n=Math.log2(e)-fy;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=by(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ey()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Ty()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Sy(),this._integrationMaterial=Cy());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/hy);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-gy)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(my*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=wy());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function by(e,t,n){return new uy(e,{minFilter:aa,generateMipmaps:t,type:pa,colorSpace:xs,depthBuffer:n})}function xy(e,t,n){return new h1({name:e,uniforms:t,vertexShader:ey.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Sy(){return xy(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${my}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Cy(){return xy(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:hy}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function wy(){return xy(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${py}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Ty(){return xy(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Ey(){return xy(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function e2(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new uy(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new yy(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new yy(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function t2(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&cc(`WebGLRenderer: `+e+` extension not supported.`),t}}}function n2(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?ff:df)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function r2(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function i2(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:sc(`WebGLInfo: Unknown draw mode:`,r)}}}}function a2(e,t,n){let r=new WeakMap,i=new gl;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new yl(h,p,m,u);g.type=fa,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new V(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function o2(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var s2={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function c2(e,t,n,r,i,a){let o=new vl(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new wf;u.setAttribute(`position`,new G([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new G([0,2,0,0,2,0],2));let d=new g1({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new K(u,d),p=new av(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new vl(t,n,{type:pa,depthBuffer:!1,stencilBuffer:!1}),c=new vl(t,n,{type:pa,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new ch(t,n),a===!0&&(l.format=Ca,l.type=ga)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},al.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=s2[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var l2=new hl,u2=new ch(1,1),d2=new lh(1),f2=new yl,p2=new bl,m2=new oh,h2=[],g2=[],_2=new Float32Array(16),v2=new Float32Array(9),y2=new Float32Array(4);function b2(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=h2[i];if(a===void 0&&(a=new Float32Array(i),h2[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function x2(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function S2(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function C2(e,t){let n=g2[t];n===void 0&&(n=new Int32Array(t),g2[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function w2(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function T2(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(x2(n,t))return;e.uniform2fv(this.addr,t),S2(n,t)}}function E2(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(x2(n,t))return;e.uniform3fv(this.addr,t),S2(n,t)}}function e4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(x2(n,t))return;e.uniform4fv(this.addr,t),S2(n,t)}}function t4(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(x2(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),S2(n,t)}else{if(x2(n,r))return;y2.set(r),e.uniformMatrix2fv(this.addr,!1,y2),S2(n,r)}}function n4(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(x2(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),S2(n,t)}else{if(x2(n,r))return;v2.set(r),e.uniformMatrix3fv(this.addr,!1,v2),S2(n,r)}}function r4(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(x2(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),S2(n,t)}else{if(x2(n,r))return;_2.set(r),e.uniformMatrix4fv(this.addr,!1,_2),S2(n,r)}}function i4(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function a4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(x2(n,t))return;e.uniform2iv(this.addr,t),S2(n,t)}}function o4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(x2(n,t))return;e.uniform3iv(this.addr,t),S2(n,t)}}function s4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(x2(n,t))return;e.uniform4iv(this.addr,t),S2(n,t)}}function c4(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function l4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(x2(n,t))return;e.uniform2uiv(this.addr,t),S2(n,t)}}function u4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(x2(n,t))return;e.uniform3uiv(this.addr,t),S2(n,t)}}function d4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(x2(n,t))return;e.uniform4uiv(this.addr,t),S2(n,t)}}function f4(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function p4(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?f4(u2):l2,n.setTexture2D(t||a,i)}function m4(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||p2,i)}function h4(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?f4(d2):m2,n.setTextureCube(t||a,i)}function g4(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||f2,i)}function _4(e){switch(e){case 5126:return w2;case 35664:return T2;case 35665:return E2;case 35666:return e4;case 35674:return t4;case 35675:return n4;case 35676:return r4;case 5124:case 35670:return i4;case 35667:case 35671:return a4;case 35668:case 35672:return o4;case 35669:case 35673:return s4;case 5125:return c4;case 36294:return l4;case 36295:return u4;case 36296:return d4;case 35678:case 36198:case 36298:case 36306:case 35682:return p4;case 35679:case 36299:case 36307:return m4;case 35680:case 36300:case 36308:case 36293:return h4;case 36289:case 36303:case 36311:case 36292:return g4}}function v4(e,t){e.uniform1fv(this.addr,t)}function y4(e,t){let n=b2(t,this.size,2);e.uniform2fv(this.addr,n)}function b4(e,t){let n=b2(t,this.size,3);e.uniform3fv(this.addr,n)}function x4(e,t){let n=b2(t,this.size,4);e.uniform4fv(this.addr,n)}function S4(e,t){let n=b2(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function C4(e,t){let n=b2(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function w4(e,t){let n=b2(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function T4(e,t){e.uniform1iv(this.addr,t)}function E4(e,t){e.uniform2iv(this.addr,t)}function e3(e,t){e.uniform3iv(this.addr,t)}function t3(e,t){e.uniform4iv(this.addr,t)}function n3(e,t){e.uniform1uiv(this.addr,t)}function r3(e,t){e.uniform2uiv(this.addr,t)}function i3(e,t){e.uniform3uiv(this.addr,t)}function a3(e,t){e.uniform4uiv(this.addr,t)}function o3(e,t,n){let r=this.cache,i=t.length,a=C2(n,i),o;x2(r,a)||(e.uniform1iv(this.addr,a),S2(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?f4(u2):l2;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function s3(e,t,n){let r=this.cache,i=t.length,a=C2(n,i);x2(r,a)||(e.uniform1iv(this.addr,a),S2(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||p2,a[e])}function c3(e,t,n){let r=this.cache,i=t.length,a=C2(n,i),o;x2(r,a)||(e.uniform1iv(this.addr,a),S2(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?f4(d2):m2;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function l3(e,t,n){let r=this.cache,i=t.length,a=C2(n,i);x2(r,a)||(e.uniform1iv(this.addr,a),S2(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||f2,a[e])}function u3(e){switch(e){case 5126:return v4;case 35664:return y4;case 35665:return b4;case 35666:return x4;case 35674:return S4;case 35675:return C4;case 35676:return w4;case 5124:case 35670:return T4;case 35667:case 35671:return E4;case 35668:case 35672:return e3;case 35669:case 35673:return t3;case 5125:return n3;case 36294:return r3;case 36295:return i3;case 36296:return a3;case 35678:case 36198:case 36298:case 36306:case 35682:return o3;case 35679:case 36299:case 36307:return s3;case 35680:case 36300:case 36308:case 36293:return c3;case 36289:case 36303:case 36311:case 36292:return l3}}var d3=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=_4(t.type)}},f3=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=u3(t.type)}},p3=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},m3=/(\w+)(\])?(\[|\.)?/g;function h3(e,t){e.seq.push(t),e.map[t.id]=t}function g3(e,t,n){let r=e.name,i=r.length;for(m3.lastIndex=0;;){let a=m3.exec(r),o=m3.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){h3(n,l===void 0?new d3(s,e,t):new f3(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new p3(s),h3(n,e)),n=e}}}var _3=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);g3(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function v3(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var y3=37297,b3=0;function x3(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var S3=new tl;function C3(e){al._getMatrix(S3,al.workingColorSpace,e);let t=`mat3( ${S3.elements.map(e=>e.toFixed(4))} )`;switch(al.getTransfer(e)){case Ss:return[t,`LinearTransferOETF`];case Cs:return[t,`sRGBTransferOETF`];default:return B(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function w3(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+x3(e.getShaderSource(t),r)}return i}var T3={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},E3=new H;function e6(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function t6(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function n6(e){return e!==``}function r6(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function i6(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var a6=/^[ \t]*#include +<([\w\d./]+)>/gm;function o6(e){return e.replace(a6,s6)}function s6(e,t){let n=ey[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return o6(n)}var c6=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function l6(e){return e.replace(c6,u6)}function u6(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function d6(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var f6={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},p6={302:`ENVMAP_MODE_REFRACTION`},m6={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function h6(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return f6[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:p6[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:m6[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(n6).join(`
`),p=e6(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(n6).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(n6).join(`
`)).length>0&&(g+=`
`)):(h=[d6(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(n6).join(`
`),g=[d6(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:ey.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=T3[t];return n===void 0?(B(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,ey.colorspace_pars_fragment,function(e,t){let n=C3(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(al.getLuminanceCoefficients(E3),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${E3.x.toFixed(4)}, ${E3.y.toFixed(4)}, ${E3.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(n6).join(`
`)),o=o6(o),o=r6(o,n),o=i6(o,n),s=o6(s),s=r6(s,n),s=i6(s,n),o=l6(o),s=l6(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=v3(i,i.VERTEX_SHADER,v),x=v3(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=w3(i,b,`vertex`),n=w3(i,x,`fragment`);sc(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):B(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new _3(i,m),w=t6(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,y3)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=b3++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var g6=0,_6=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new v6(e),t.set(e,n)),n}},v6=class{constructor(e){this.id=g6++,this.code=e,this.usedTimes=0}};function y6(e,t,n,r,i,a){let o=new au,s=new _6,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function h(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&B(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=ty[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),ee=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,te=!!i.map,ne=!!i.matcap,re=!!x,P=re&&x.isPMREMTexture===!0,ie=!!i.aoMap,ae=!!i.lightMap,oe=!!i.bumpMap&&i.wireframe===!1,se=!!i.normalMap,F=!!i.displacementMap,ce=!!i.emissiveMap,le=!!i.metalnessMap,ue=!!i.roughnessMap,de=i.anisotropy>0,fe=i.clearcoat>0,pe=i.diffuseRoughness>0,me=i.dispersion>0,he=i.retroreflectivity>0,ge=i.iridescence>0,_e=i.sheen>0,ve=i.transmission>0,ye=de&&!!i.anisotropyMap,be=fe&&!!i.clearcoatMap,xe=fe&&!!i.clearcoatNormalMap,Se=fe&&!!i.clearcoatRoughnessMap,I=pe&&!!i.diffuseRoughnessMap,Ce=ge&&!!i.iridescenceMap,we=ge&&!!i.iridescenceThicknessMap,Te=_e&&!!i.sheenColorMap,L=_e&&!!i.sheenRoughnessMap,Ee=!!i.specularMap,et=!!i.specularColorMap,tt=!!i.specularIntensityMap,nt=ve&&!!i.transmissionMap,rt=ve&&!!i.thicknessMap,it=!!i.gradientMap,at=!!i.alphaMap,ot=i.alphaTest>0,st=!!i.alphaHash,ct=!!i.extensions,R=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(R=e.toneMapping);let lt=P?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,ut={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:al.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:te,matcap:ne,envMap:re,envMapMode:re&&x.mapping,envMapPMREM:P,envMapMaxLod:P?lt.length-1:null,envMapSize:P?lt[0].width:null,aoMap:ie,lightMap:ae,bumpMap:oe,normalMap:se,displacementMap:F,emissiveMap:ce,normalMapObjectSpace:se&&i.normalMapType===1,normalMapTangentSpace:se&&i.normalMapType===0,packedNormalMap:se&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:le,roughnessMap:ue,anisotropy:de,anisotropyMap:ye,clearcoat:fe,clearcoatMap:be,clearcoatNormalMap:xe,clearcoatRoughnessMap:Se,diffuseRoughness:pe,diffuseRoughnessMap:I,dispersion:me,retroreflection:he,iridescence:ge,iridescenceMap:Ce,iridescenceThicknessMap:we,sheen:_e,sheenColorMap:Te,sheenRoughnessMap:L,specularMap:Ee,specularColorMap:et,specularIntensityMap:tt,transmission:ve,transmissionMap:nt,thicknessMap:rt,gradientMap:it,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:at,alphaTest:ot,alphaHash:st,combine:i.combine,mapUv:te&&p(i.map.channel),aoMapUv:ie&&p(i.aoMap.channel),lightMapUv:ae&&p(i.lightMap.channel),bumpMapUv:oe&&p(i.bumpMap.channel),normalMapUv:se&&p(i.normalMap.channel),displacementMapUv:F&&p(i.displacementMap.channel),emissiveMapUv:ce&&p(i.emissiveMap.channel),metalnessMapUv:le&&p(i.metalnessMap.channel),roughnessMapUv:ue&&p(i.roughnessMap.channel),anisotropyMapUv:ye&&p(i.anisotropyMap.channel),clearcoatMapUv:be&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:xe&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Se&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:I&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Ce&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:we&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:Te&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:L&&p(i.sheenRoughnessMap.channel),specularMapUv:Ee&&p(i.specularMap.channel),specularColorMapUv:et&&p(i.specularColorMap.channel),specularIntensityMapUv:tt&&p(i.specularIntensityMap.channel),transmissionMapUv:nt&&p(i.transmissionMap.channel),thicknessMapUv:rt&&p(i.thicknessMap.channel),alphaMapUv:at&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(se||de),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(te||at),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&se===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ee,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:R,decodeVideoTexture:te&&i.map.isVideoTexture===!0&&al.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ce&&i.emissiveMap.isVideoTexture===!0&&al.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:ct&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(ct&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return ut.vertexUv1s=c.has(1),ut.vertexUv2s=c.has(2),ut.vertexUv3s=c.has(3),c.clear(),ut},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(m(n,t),h(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=ty[t];n=f1.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new h6(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function b6(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function x6(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function S6(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function C6(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||x6),r.length>1&&r.sort(t||S6),i.length>1&&i.sort(t||S6)}}}function w6(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new C6,e.set(t,[i])):n>=r.length?(i=new C6,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function T6(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new H,color:new W};break;case`SpotLight`:n={position:new H,direction:new H,color:new W,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new H,color:new W,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new H,skyColor:new W,groundColor:new W};break;case`RectAreaLight`:n={color:new W,position:new H,halfWidth:new H,halfHeight:new H}}return e[t.id]=n,n}}}function E6(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new V};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new V,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var eb=0;function tb(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function nb(e){let t=new T6,n=E6(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new H);let i=new H,a=new xl,o=new xl;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(tb);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=q.LTC_FLOAT_1,r.rectAreaLTC2=q.LTC_FLOAT_2):(r.rectAreaLTC1=q.LTC_HALF_1,r.rectAreaLTC2=q.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=eb++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function rb(e){let t=new nb(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function ib(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new rb(e),t.set(n,[a])):r>=i.length?(a=new rb(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var ab=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ob=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,sb=[new H(1,0,0),new H(-1,0,0),new H(0,1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1)],cb=[new H(0,-1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1),new H(0,-1,0),new H(0,-1,0)],lb=new xl,ub=new H,db=new H;function fb(e,t,n){let r=new Cm,i=new V,a=new V,o=new gl,s=new y1,c=new b1,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new h1({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new V},radius:{value:4}},vertexShader:ab,fragmentShader:ob}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new wf;m.setAttribute(`position`,new uf(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new K(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(B(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){B(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){B(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new vl(i.x,i.y,{format:Ea,type:pa,minFilter:ra,magFilter:ra,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new ch(i.x,i.y,fa),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=Sa,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=ea,d.map.depthTexture.magFilter=ea}else l.isPointLight?(d.map=new uy(i.x),d.map.depthTexture=new lh(i.x,da)):(d.map=new vl(i.x,i.y),d.map.depthTexture=new ch(i.x,i.y,da)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=Sa,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=ra,d.map.depthTexture.magFilter=ra):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=ea,d.map.depthTexture.magFilter=ea);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),ub.setFromMatrixPosition(l.matrixWorld),e.position.copy(ub),db.copy(e.position),db.add(sb[t]),e.up.copy(cb[t]),e.lookAt(db),e.updateMatrixWorld(),n.makeTranslation(-ub.x,-ub.y,-ub.z),lb.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(lb,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new vl(i.x,i.y,{format:Ea,type:pa}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function pb(e,t){let n=new function(){let t=!1,n=new gl,r=null,i=new gl(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?oe(e.DEPTH_TEST):se(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=uc[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?oe(e.STENCIL_TEST):se(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new W(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,ee=e.getParameter(e.VERSION);ee.indexOf(`WebGL`)===-1?ee.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(ee)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(ee)[1]),A=j>=1);let M=null,N={},te=e.getParameter(e.SCISSOR_BOX),ne=e.getParameter(e.VIEWPORT),re=new gl().fromArray(te),P=new gl().fromArray(ne);function ie(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ae={};ae[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),ae[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ae[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ae[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),oe(e.DEPTH_TEST),r.setFunc(3),ue(!1),de(1),oe(e.CULL_FACE),le(0);function oe(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function se(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let F={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};F[103]=e.MIN,F[104]=e.MAX;let ce={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function le(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(se(e.BLEND),p=!1);else if(p===!1&&(oe(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:sc(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:sc(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:sc(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:sc(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(F[n],F[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(ce[r],ce[i],ce[o],ce[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function ue(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function de(t){t===0?se(e.CULL_FACE):(oe(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function fe(t,n,i){t?(oe(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):se(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:oe,disable:se,bindFramebuffer:function(t,n){return l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,t===e.DRAW_FRAMEBUFFER&&(l[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(l[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:le,setMaterial:function(t,a){t.side===2?se(e.CULL_FACE):oe(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ue(o),t.blending===1&&t.transparent===!1?le(0):le(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),fe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?oe(e.SAMPLE_ALPHA_TO_COVERAGE):se(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ue,setCullFace:de,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:fe,setScissorTest:function(t){t?oe(e.SCISSOR_TEST):se(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),M!==t&&(e.activeTexture(t),M=t)},bindTexture:function(t,n,r){r===void 0&&(r=M===null?e.TEXTURE0+k-1:M);let i=N[r];i===void 0&&(i={type:void 0,texture:void 0},N[r]=i),(i.type!==t||i.texture!==n)&&(M!==r&&(e.activeTexture(r),M=r),e.bindTexture(t,n||ae[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=N[M];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){sc(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){sc(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){sc(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){sc(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){sc(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){sc(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){sc(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){sc(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){sc(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){sc(`WebGLState:`,e)}},scissor:function(t){re.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),re.copy(t))},viewport:function(t){P.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),P.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},M=null,N={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new W(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,re.set(0,0,e.canvas.width,e.canvas.height),P.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function mb(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new V,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):nc(`canvas`)}function v(e,t,n){let r=1,i=ye(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),B(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&B(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];B(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||B(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?Ss:al.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,B(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),j(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),M(e)}function j(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&ee(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function ee(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function M(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let N=0;function te(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function ne(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)B(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)B(`WebGLRenderer: Texture marked for update but image is incomplete`);else{le(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function re(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?ue(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let P={[wi]:e.REPEAT,[Ti]:e.CLAMP_TO_EDGE,[Ei]:e.MIRRORED_REPEAT},ie={[ea]:e.NEAREST,[ta]:e.NEAREST_MIPMAP_NEAREST,[na]:e.NEAREST_MIPMAP_LINEAR,[ra]:e.LINEAR,[ia]:e.LINEAR_MIPMAP_NEAREST,[aa]:e.LINEAR_MIPMAP_LINEAR},ae={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function oe(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&B(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,P[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,P[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,P[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ie[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ie[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ae[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function se(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=te(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&ee(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function F(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ce(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=F(n.start,r.width,4),c=F(t.start,r.width,4);n.start<=i+1&&a===c&&F(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function le(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=se(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=al.getPrimaries(al.workingColorSpace),r=o.colorSpace===``?null:al.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=ve(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);oe(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,T=u.dataReady,E=w(o,t);if(o.isDepthTexture)m=C(o.format===Ca,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&ce(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(T){if(o.layerUpdates.size>0){let t=Cv(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=Cv(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=ye(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=ye(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ue(t,o,s){if(o.image.length!==6)return;let c=se(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=al.getPrimaries(al.workingColorSpace),r=o.colorSpace===``?null:al.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=ve(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),k;if(oe(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===Ca,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=ye(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function de(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),_e(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,ge(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function fe(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;_e(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ge(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ge(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);_e(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ge(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ge(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function pe(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?re(i.depthTexture,0):ne(i.depthTexture,0);let u=c.__webglTexture,d=ge(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)_e(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)_e(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function me(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)pe(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?pe(i.__webglFramebuffer[0],t,0):pe(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),fe(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),fe(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let he=[];function ge(e){return Math.min(i.maxSamples,e.samples)}function _e(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function ve(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(al.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&B(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):sc(`WebGLTextures: Unsupported texture color space:`,n)),t}function ye(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=N;return e>=i.maxTextures&&B(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),N+=1,e},this.resetTextureUnits=function(){N=0},this.getTextureUnits=function(){return N},this.setTextureUnits=function(e){N=e},this.setTexture2D=ne,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?le(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?le(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=re,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&de(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&me(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&_e(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=ge(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),fe(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),oe(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)de(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else de(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),oe(c,a),de(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),oe(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)de(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else de(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&me(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(_e(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(he.length=0,he.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&he.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,he))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=me,this.setupFrameBufferTexture=de,this.useMultisampledRTT=_e,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function hb(e,t){return{convert:function(n,r=``){let i,a=al.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var gb=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,_b=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,vb=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new uh(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new h1({vertexShader:gb,fragmentShader:_b,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new K(new n1(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},yb=class extends dc{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new vb,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new V,C=null,w=null,T=new ev;T.viewport=new gl;let E=new ev;E.viewport=new gl;let D=[T,E],O=new dv,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new Cu,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new Cu,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new Cu,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ee(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,ee),r.removeEventListener(`inputsourceschange`,M);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,re.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,ee),r.addEventListener(`inputsourceschange`,M),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?Ca:Sa,a=_.stencil?ga:da);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new vl(d.textureWidth,d.textureHeight,{format:xa,type:oa,depthTexture:new ch(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new vl(f.framebufferWidth,f.framebufferHeight,{format:xa,type:oa,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),re.setContext(r),re.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function M(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function N(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;N(O,i);for(let e=0;e<a.length;e++)N(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),te(e,O,i)};function te(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=hc*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let ne=null,re=new Tv;re.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new ev,o.layers.enable(n),o.viewport=new gl,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new uh,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ne&&ne(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){ne=e},this.dispose=function(){}}},bb=new xl,xb=new tl;xb.set(-1,0,0,0,1,0,0,0,1);function Sb(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(bb.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(xb),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,d1(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function Cb(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?B(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):B(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var wb=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Tb=null;function Eb(){return Tb===null&&(Tb=new sm(wb,16,16,Ea,pa),Tb.name=`DFG_LUT`,Tb.minFilter=ra,Tb.magFilter=ra,Tb.wrapS=Ti,Tb.wrapT=Ti,Tb.generateMipmaps=!1,Tb.needsUpdate=!0),Tb}var e8=class{constructor(e={}){let{canvas:t=rc(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=oa}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([to,eo,Ta]),g=new Set([oa,da,la,ga,ma,ha]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=bs;let j=0,ee=0,M=null,N=-1,te=null,ne=new gl,re=new gl,P=null,ie=new W(0),ae=0,oe=t.width,se=t.height,F=1,ce=null,le=null,ue=new gl(0,0,oe,se),de=new gl(0,0,oe,se),fe=!1,pe=new Cm,me=new Tm,he=!1,ge=!1,_e=new xl,ve=new H,ye=new gl,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},xe=!1;function Se(){return M===null?F:1}let I=n;function Ce(e,n){return t.getContext(e,n)}let we,Te,L,Ee,et,tt,nt,rt,it,at,ot,st,ct,R,lt,ut,dt,ft,pt,mt,ht,gt,_t;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,bt,!1),t.addEventListener(`webglcontextrestored`,xt,!1),t.addEventListener(`webglcontextcreationerror`,St,!1),I===null){let t=`webgl2`;if((I=Ce(t,e))===null)throw Ce(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}vt()}catch(e){throw t.removeEventListener(`webglcontextlost`,bt,!1),t.removeEventListener(`webglcontextrestored`,xt,!1),t.removeEventListener(`webglcontextcreationerror`,St,!1),sc(`WebGLRenderer: `+e.message),e}function vt(){we=new t2(I),we.init(),ht=new hb(I,we),Te=new cy(I,we,e,ht),L=new pb(I,we),Te.reversedDepthBuffer&&d&&L.buffers.depth.setReversed(!0),O=I.createFramebuffer(),k=I.createFramebuffer(),A=I.createFramebuffer(),Ee=new i2(I),et=new b6,tt=new mb(I,we,L,et,Te,ht,Ee),nt=new e2(T),rt=new Ev(I),gt=new oy(I,rt),it=new n2(I,rt,Ee,gt),at=new o2(I,it,rt,gt,Ee),ft=new a2(I,Te,tt),lt=new ly(et),ot=new y6(T,nt,we,Te,gt,lt),st=new Sb(T,et),ct=new w6,R=new ib(we),dt=new ay(T,nt,L,at,p,s),ut=new fb(T,at,Te),_t=new Cb(I,Ee,Te,L),pt=new sy(I,we,Ee),mt=new r2(I,we,Ee),Ee.programs=ot.programs,T.capabilities=Te,T.extensions=we,T.properties=et,T.renderLists=ct,T.shadowMap=ut,T.state=L,T.info=Ee}m!==1009&&(w=new c2(m,t.width,t.height,o,r,i));let yt=new yb(T,I);this.xr=yt,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let e=we.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=we.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return F},this.setPixelRatio=function(e){e!==void 0&&(F=e,this.setSize(oe,se,!1))},this.getSize=function(e){return e.set(oe,se)},this.setSize=function(e,n,r=!0){yt.isPresenting?B(`WebGLRenderer: Can't change size while VR device is presenting.`):(oe=e,se=n,t.width=Math.floor(e*F),t.height=Math.floor(n*F),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(oe*F,se*F).floor()},this.setDrawingBufferSize=function(e,n,r){oe=e,se=n,F=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)sc(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){B(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ne)},this.getViewport=function(e){return e.copy(ue)},this.setViewport=function(e,t,n,r){e.isVector4?ue.set(e.x,e.y,e.z,e.w):ue.set(e,t,n,r),L.viewport(ne.copy(ue).multiplyScalar(Se()).round())},this.getScissor=function(e){return e.copy(de)},this.setScissor=function(e,t,n,r){e.isVector4?de.set(e.x,e.y,e.z,e.w):de.set(e,t,n,r),L.scissor(re.copy(de).multiplyScalar(Se()).round())},this.getScissorTest=function(){return fe},this.setScissorTest=function(e){L.setScissorTest(fe=e)},this.setOpaqueSort=function(e){ce=e},this.setTransparentSort=function(e){le=e},this.getClearColor=function(e){return e.copy(dt.getClearColor())},this.setClearColor=function(){dt.setClearColor(...arguments)},this.getClearAlpha=function(){return dt.getClearAlpha()},this.setClearAlpha=function(){dt.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(M!==null){let t=M.texture.format;e=h.has(t)}if(e){let e=M.texture.type,t=g.has(e),n=dt.getClearColor(),r=dt.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,I.clearBufferuiv(I.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,I.clearBufferiv(I.COLOR,0,v))}else r|=I.COLOR_BUFFER_BIT}t&&(r|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&I.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,bt,!1),t.removeEventListener(`webglcontextrestored`,xt,!1),t.removeEventListener(`webglcontextcreationerror`,St,!1),dt.dispose(),ct.dispose(),R.dispose(),tt.dispose(),et.dispose(),nt.dispose(),at.dispose(),it.dispose(),gt.dispose(),_t.dispose(),ot.dispose(),yt.dispose(),yt.removeEventListener(`sessionstart`,Et),yt.removeEventListener(`sessionend`,en),tn.stop()};function bt(e){e.preventDefault(),ac(`WebGLRenderer: Context Lost.`),E=!0}function xt(){ac(`WebGLRenderer: Context Restored.`),E=!1;let e=Ee.autoReset,t=ut.enabled,n=ut.autoUpdate,r=ut.needsUpdate,i=ut.type;vt(),Ee.autoReset=e,ut.enabled=t,ut.autoUpdate=n,ut.needsUpdate=r,ut.type=i}function St(e){sc(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function Ct(e){let t=e.target;t.removeEventListener(`dispose`,Ct),function(e){(function(e){let t=et.get(e).programs;t!==void 0&&(t.forEach(function(e){ot.releaseProgram(e)}),e.isShaderMaterial&&ot.releaseShaderCache(e))})(e),et.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=be);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=fn(e,t,n,r,i);L.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=it.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;gt.setup(i,r,s,n,c);let h,g=pt;if(c!==null&&(h=rt.get(c),(g=mt).setIndex(h)),i.isMesh)r.wireframe===!0?(L.setLineWidth(r.wireframeLinewidth*Se()),g.setMode(I.LINES)):g.setMode(I.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),L.setLineWidth(e*Se()),i.isLineSegments?g.setMode(I.LINES):i.isLineLoop?g.setMode(I.LINE_LOOP):g.setMode(I.LINE_STRIP)}else i.isPoints?g.setMode(I.POINTS):i.isSprite&&g.setMode(I.TRIANGLES);if(i.isBatchedMesh){if(we.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?rt.get(c).bytesPerElement:1,o=et.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(I,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function wt(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),he===!0&&lt.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,cn(e,t,r),e.side=0,e.needsUpdate=!0,cn(e,t,r),e.side=2):cn(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=R.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),ge=this.localClippingEnabled,(he=lt.init(this.clippingPlanes,ge))===!0&&lt.setGlobalState(this.clippingPlanes,t),D!==null&&ut.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];wt(o,n,t,e),r.add(o)}else wt(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=et.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}we.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let Tt=null;function Et(){tn.stop()}function en(){tn.start()}let tn=new Tv;tn.setAnimationLoop(function(e){Tt&&Tt(e)}),typeof self<`u`&&tn.setContext(self),this.setAnimationLoop=function(e){Tt=e,yt.setAnimationLoop(e),e===null?tn.stop():tn.start()},yt.addEventListener(`sessionstart`,Et),yt.addEventListener(`sessionend`,en),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){sc(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=yt.enabled===!0&&yt.isPresenting===!0,r=w!==null&&(M===null||n)&&w.begin(T,M);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),yt.enabled===!0&&yt.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(yt.cameraAutoUpdate===!0&&yt.updateCamera(t),t=yt.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,M),x=R.get(e,C.length),x.init(t),x.state.textureUnits=tt.getTextureUnits(),C.push(x),_e.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?me.setFromArrayCamera(t):pe.setFromProjectionMatrix(_e,Es,t.reversedDepth),ge=this.localClippingEnabled,he=lt.init(this.clippingPlanes,ge),b=ct.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,yt.enabled===!0&&yt.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&nn(e,t,-1/0,T.sortObjects)}nn(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(ce,le),(xe=yt.enabled===!1||yt.isPresenting===!1||yt.hasDepthSensing()===!1)&&dt.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),he===!0&&lt.beginShadows();let i=x.state.shadowsArray;if(ut.render(i,e,t),he===!0&&lt.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)rn(n,r,e,i[t]);xe&&dt.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];z(b,e,n,n.viewport)}}else r.length>0&&rn(n,r,e,t),xe&&dt.render(e),z(b,e,t)}M!==null&&ee===0&&(tt.updateMultisampleRenderTarget(M),tt.updateRenderTargetMipmap(M)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),gt.resetDefaultState(),N=-1,te=null,C.pop(),C.length>0?(x=C[C.length-1],tt.setTextureUnits(x.state.textureUnits),he===!0&&lt.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function nn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?me:pe;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ye.setFromMatrixPosition(e.matrixWorld).applyMatrix4(_e);let i=at.update(e),a=e.material;a.visible&&b.push(e,i,a,n,ye.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?me:pe;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=at.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ye.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ye.copy(e.boundingSphere.center)),ye.applyMatrix4(e.matrixWorld).applyMatrix4(_e)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,ye.z,s,t)}}else a.visible&&b.push(e,i,a,n,ye.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)nn(i[e],t,n,r)}function z(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),he===!0&&lt.setGlobalState(T.clippingPlanes,n),r&&L.viewport(ne.copy(r)),i.length>0&&an(i,t,n),a.length>0&&an(a,t,n),o.length>0&&an(o,t,n),L.buffers.depth.setTest(!0),L.buffers.depth.setMask(!0),L.buffers.color.setMask(!0),L.setPolygonOffset(!1)}function rn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=we.has(`EXT_color_buffer_half_float`)||we.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new vl(1,1,{generateMipmaps:!0,type:e?pa:oa,minFilter:aa,samples:Math.max(4,Te.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:al.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||ne;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ie),(ae=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),xe&&dt.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),he===!0&&lt.setGlobalState(T.clippingPlanes,r),an(e,n,r),tt.updateMultisampleRenderTarget(a),tt.updateRenderTargetMipmap(a),we.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,on(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(tt.updateMultisampleRenderTarget(a),tt.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ie,ae),d!==void 0&&(r.viewport=d),T.toneMapping=u}function an(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&on(o,t,n,s,l,c)}}function on(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function sn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function cn(e,t,n){t.isScene!==!0&&(t=be);let r=et.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=ot.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=ot.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=nt.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,Ct),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return dn(e,s),d}else s.uniforms=ot.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=ot.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=lt.uniform),dn(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=sn(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function ln(e,t,n,r,i){let a=et.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=cn(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function un(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=_3.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function dn(e,t){let n=et.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function fn(e,t,n,r,i){t.isScene!==!0&&(t=be),tt.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=M===null?T.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:al.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=nt.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=et.get(r),b=x.state.lights;if(he===!0&&(ge===!0||e!==te)){let t=e===te&&r.id===N;lt.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==lt.numPlanes||v.numIntersection!==lt.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===sn(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?ln(r,t,i,s,h):cn(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(L.useProgram(w.program)&&(k=O=E=!0),r.id!==N&&(N=r.id,O=!0),E||te!==e){L.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(I,`projectionMatrix`,e.projectionMatrix),A.setValue(I,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(I,ve.setFromMatrixPosition(e.matrixWorld)),Te.logarithmicDepthBuffer&&A.setValue(I,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(I,`isOrthographic`,e.isOrthographicCamera===!0),te!==e&&(te=e,k=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(I,`sunShadowMap`,b.state.sunShadowMap,tt),b.state.directionalShadowMap.length>0&&A.setValue(I,`directionalShadowMap`,b.state.directionalShadowMap,tt),b.state.spotShadowMap.length>0&&A.setValue(I,`spotShadowMap`,b.state.spotShadowMap,tt),b.state.pointShadowMap.length>0&&A.setValue(I,`pointShadowMap`,b.state.pointShadowMap,tt)),i.isSkinnedMesh){A.setOptional(I,i,`bindMatrix`),A.setOptional(I,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(I,`boneTexture`,e.boneTexture,tt))}i.isBatchedMesh&&(A.setOptional(I,i,`batchingTexture`),A.setValue(I,`batchingTexture`,i._matricesTexture,tt),A.setOptional(I,i,`batchingIdTexture`),A.setValue(I,`batchingIdTexture`,i._indirectTexture,tt),A.setOptional(I,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(I,`batchingColorTexture`,i._colorsTexture,tt));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0)&&ft.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(I,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=Eb()),O){if(A.setValue(I,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&pn(j,k),a&&r.fog===!0&&st.refreshFogUniforms(j,a),st.refreshMaterialUniforms(j,r,F,se,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}_3.upload(I,un(v),j,tt)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(_3.upload(I,un(v),j,tt),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(I,`center`,i.center),A.setValue(I,`modelViewMatrix`,i.modelViewMatrix),A.setValue(I,`normalMatrix`,i.normalMatrix),A.setValue(I,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];_t.update(n,w),_t.bind(n,w)}}return w}function pn(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return ee},this.getRenderTarget=function(){return M},this.setRenderTargetTextures=function(e,t,n){let r=et.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),et.get(e.texture).__webglTexture=t,et.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=et.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){M=e,j=t,ee=n;let r=null,i=!1,a=!1;if(e){let o=et.get(e);if(o.__useDefaultFramebuffer!==void 0){L.bindFramebuffer(I.FRAMEBUFFER,o.__webglFramebuffer),ne.copy(e.viewport),re.copy(e.scissor),P=e.scissorTest,L.viewport(ne),L.scissor(re),L.setScissorTest(P),N=-1;return}if(o.__webglFramebuffer===void 0)tt.setupRenderTarget(e);else if(o.__hasExternalTextures)tt.rebindTextures(e,et.get(e.texture).__webglTexture,et.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&et.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);tt.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=et.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&tt.useMultisampledRTT(e)===!1?et.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ne.copy(e.viewport),re.copy(e.scissor),P=e.scissorTest}else ne.copy(ue).multiplyScalar(F).floor(),re.copy(de).multiplyScalar(F).floor(),P=fe;if(n!==0&&(r=O),L.bindFramebuffer(I.FRAMEBUFFER,r)&&L.drawBuffers(e,r),L.viewport(ne),L.scissor(re),L.setScissorTest(P),i){let r=et.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=et.get(e.textures[t]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=et.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,t.__webglTexture,n)}N=-1};function mn(e){let t=et.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Te.textureFormatReadable(e.format),t.__typeReadable=Te.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){sc(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=et.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){L.bindFramebuffer(I.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let u=mn(o);if(u.__formatReadable===!1){sc(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){sc(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&I.readPixels(t,n,r,i,ht.convert(c),ht.convert(l),a)}finally{let e=M===null?null:et.get(M).__webglFramebuffer;L.bindFramebuffer(I.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=et.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){L.bindFramebuffer(I.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let d=mn(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,f),I.bufferData(I.PIXEL_PACK_BUFFER,a.byteLength,I.STREAM_READ),I.readPixels(t,n,r,i,ht.convert(l),ht.convert(u),0),I.bindBuffer(I.PIXEL_PACK_BUFFER,null);let p=M===null?null:et.get(M).__webglFramebuffer;L.bindFramebuffer(I.FRAMEBUFFER,p);let m=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await lc(I,m,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,f),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,a),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),I.deleteBuffer(f),I.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;tt.setTexture2D(e,0),I.copyTexSubImage2D(I.TEXTURE_2D,n,0,0,o,s,i,a),L.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=ht.convert(t.format),_=ht.convert(t.type),v;t.isData3DTexture?(tt.setTexture3D(t,0),v=I.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(tt.setTexture2DArray(t,0),v=I.TEXTURE_2D_ARRAY):(tt.setTexture2D(t,0),v=I.TEXTURE_2D),L.activeTexture(I.TEXTURE0),L.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,t.flipY),L.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),L.pixelStorei(I.UNPACK_ALIGNMENT,t.unpackAlignment);let y=L.getParameter(I.UNPACK_ROW_LENGTH),b=L.getParameter(I.UNPACK_IMAGE_HEIGHT),x=L.getParameter(I.UNPACK_SKIP_PIXELS),S=L.getParameter(I.UNPACK_SKIP_ROWS),C=L.getParameter(I.UNPACK_SKIP_IMAGES);L.pixelStorei(I.UNPACK_ROW_LENGTH,h.width),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,h.height),L.pixelStorei(I.UNPACK_SKIP_PIXELS,l),L.pixelStorei(I.UNPACK_SKIP_ROWS,u),L.pixelStorei(I.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=et.get(e),r=et.get(t),h=et.get(n.__renderTarget),g=et.get(r.__renderTarget);L.bindFramebuffer(I.READ_FRAMEBUFFER,h.__webglFramebuffer),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,et.get(e).__webglTexture,i,d+n),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,et.get(t).__webglTexture,a,m+n)),I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.DEPTH_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||et.has(e)){let n=et.get(e),r=et.get(t);L.bindFramebuffer(I.READ_FRAMEBUFFER,k),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,n.__webglTexture,i),T?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,r.__webglTexture,a),i===0?T?I.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):I.copyTexSubImage2D(v,a,f,p,l,u,o,s):I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.COLOR_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?I.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h);L.pixelStorei(I.UNPACK_ROW_LENGTH,y),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,b),L.pixelStorei(I.UNPACK_SKIP_PIXELS,x),L.pixelStorei(I.UNPACK_SKIP_ROWS,S),L.pixelStorei(I.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&I.generateMipmap(v),L.unbindTexture()},this.initRenderTarget=function(e){et.get(e).__webglFramebuffer===void 0&&tt.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?tt.setTextureCube(e,0):e.isData3DTexture?tt.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?tt.setTexture2DArray(e,0):tt.setTexture2D(e,0),L.unbindTexture()},this.resetState=function(){j=0,ee=0,M=null,L.reset(),gt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return Es}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=al._getDrawingBufferColorSpace(e),t.unpackColorSpace=al._getUnpackColorSpace()}},t8=2.6,n8=.45,r8=.25,i8=.2,a8=.6,o8=class{mistura=0;fase=0;olhos=ee.olhos;braco=t8;chao=0;get emTerceira(){return this.mistura>.4&&this.braco>=a8}primeiraPessoa(e,t){e.position.set(t.pos.x,this.chao+this.olhos,t.pos.z),e.rotation.set(t.pitch,t.yaw,0,`YXZ`)}ombro(e,n){let r=s(e.yaw),i=c(e.yaw),a=t8*Math.cos(e.pitch),o=Math.max(.35,this.olhos+.25-Math.sin(e.pitch)*t8)+this.chao,l=Math.min(1.6,o),u=n.caixas.filter(e=>e.altura>=l).map(e=>({minX:e.minX-i8,maxX:e.maxX+i8,minZ:e.minZ-i8,maxZ:e.maxZ+i8,altura:e.altura})),d=(e,n,r)=>{let i=Math.max(0,r*ft(e,t(e.x+n.x*r,e.z+n.z*r),u,0)-.01);return t(e.x+n.x*i,e.z+n.z*i)},f=d(d(e.pos,i,n8),t(-r.x,-r.z),a),p=Math.min(n.tetoEm?.(f)??(n.tetoBaixo?2.7:6),o);return this.braco=Math.hypot(f.x-e.pos.x,p-this.olhos-this.chao,f.z-e.pos.z),new H(f.x,p,f.z)}aplicar(e,t,n,r){let i=n/r8;this.mistura=Math.min(1,Math.max(0,this.mistura+(r.terceira?i:-i)));let a=t.agachado?ee.olhosAgachado:ee.olhos;this.olhos+=(a-this.olhos)*Math.min(1,n*12),this.chao+=((r.chao??0)-this.chao)*Math.min(1,n*9),this.fase+=n*t.velocidade*3.2,this.primeiraPessoa(e,t),r.balanco&&t.movendo&&(e.position.y+=Math.sin(this.fase*2)*.035*(1-this.mistura)),this.mistura>0&&e.position.lerp(this.ombro(t,r),this.mistura),r.tremor>0&&(e.rotation.z=Math.sin(this.fase+performance.now()/90)*.012*r.tremor)}},s8={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},c8=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},l8=new av(-1,1,1,-1,0,1),u8=new class extends wf{constructor(){super(),this.setAttribute(`position`,new G([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new G([0,2,0,0,2,0],2))}},d8=class{constructor(e){this._mesh=new K(u8,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,l8)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},f8=class extends c8{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof h1?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=f1.clone(e.uniforms),this.material=new h1({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new d8(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},p8=class extends c8{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state,a,o;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0),this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},m8=class extends c8{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},h8=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new V);this._width=n.width,this._height=n.height,t=new vl(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:pa}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new f8(s8),this.copyPass.material.blending=0,this.timer=new fv}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}p8!==void 0&&(r instanceof p8?n=!0:r instanceof m8&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new V);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,(e=this.renderTarget1.clone()).setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},g8=class extends rd{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new dh;e.deleteAttribute(`uv`);let t=new _1({side:1}),n=new _1,r=new iv(0xffffff,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new K(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new ym(e,n,6),o=new xu;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let s=new K(e,_8(50));s.position.set(-16.116,14.37,8.208),s.scale.set(.1,2.428,2.739),this.add(s);let c=new K(e,_8(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let l=new K(e,_8(17));l.position.set(14.904,12.198,-1.832),l.scale.set(.15,4.265,6.331),this.add(l);let u=new K(e,_8(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new K(e,_8(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new K(e,_8(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function _8(e){return new v1({color:0,emissive:0xffffff,emissiveIntensity:e})}var v8={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},y8=class extends c8{constructor(){super(),this.isOutputPass=!0,this.uniforms=f1.clone(v8.uniforms),this.material=new g1({name:v8.name,uniforms:this.uniforms,vertexShader:v8.vertexShader,fragmentShader:v8.fragmentShader}),this._fsQuad=new d8(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},al.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},b8=class extends c8{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new W}render(e,t,n){let r=e.autoClear,i,a;e.autoClear=!1,this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},x8={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new W(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},S8=class e extends c8{constructor(e,t=1,n,r){super(),this.strength=t,this.radius=n,this.threshold=r,this.resolution=e===void 0?new V(256,256):new V(e.x,e.y),this.clearColor=new W(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new vl(i,a,{type:pa,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new vl(i,a,{type:pa,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new vl(i,a,{type:pa,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),i=Math.round(i/2),a=Math.round(a/2)}let o=x8;this.highPassUniforms=f1.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new h1({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let s=[6,10,14,18,22];i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(s[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new V(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new H(1,1,1),new H(1,1,1),new H(1,1,1),new H(1,1,1),new H(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=f1.clone(s8.uniforms),this.blendMaterial=new h1({uniforms:this.copyUniforms,vertexShader:s8.vertexShader,fragmentShader:s8.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new W,this._oldClearAlpha=1,this._basic=new lp,this._fsQuad=new d8(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new V(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new h1({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new V(.5,.5)},direction:{value:new V(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new h1({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};S8.BlurDirectionX=new V(1,0),S8.BlurDirectionY=new V(0,1);function C8(e,t,n){let r=document.createElement(`canvas`);r.width=e,r.height=t;let i=r.getContext(`2d`);if(!i)throw Error(`Canvas 2D indisponível neste navegador.`);n(i,e,t);let a=new sh(r);return a.colorSpace=bs,a.anisotropy=4,a}function w8(e){let t=new Map;return n=>{let r=t.get(n);return r||(r=e(n),r.userData.compartilhada=!0,t.set(n,r)),r.clone()}}function T8(e,t,n,r,i=3){let a=P(i);for(let i=0;i<t*n/12;i++)e.fillStyle=a()<.5?`rgba(0,0,0,${r})`:`rgba(255,255,255,${r})`,e.fillRect(a()*t,a()*n,2,2)}var E8=w8(()=>{let e=C8(256,256,(e,t,n)=>{e.fillStyle=`#808080`,e.fillRect(0,0,t,n),T8(e,t,n,.28,71)});return e.colorSpace=``,e.wrapS=e.wrapT=wi,e}),ex=w8(()=>C8(64,64,(e,t,n)=>{let r=e.createRadialGradient(t/2,n/2,2,t/2,n/2,t/2);r.addColorStop(0,`rgba(0,0,0,0.7)`),r.addColorStop(1,`rgba(0,0,0,0)`),e.fillStyle=r,e.fillRect(0,0,t,n)})),tx=()=>C8(256,256,(e,t,n)=>{e.fillStyle=`#c8252c`,e.fillRect(0,0,t,n),e.fillStyle=`#fff`,e.font=`bold 84px Arial`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillText(`PARE`,t/2,n/2)}),nx=()=>{let e=C8(128,96,(e,t,n)=>{e.fillStyle=`#6d7b80`,e.fillRect(0,0,t,n),T8(e,t,n,.6,33)});return e.wrapS=e.wrapT=wi,e},rx=e=>C8(128,160,(t,n,r)=>{t.fillStyle=`#efe6c8`,t.fillRect(0,0,n,r),t.strokeStyle=`#4a3a2a`,t.lineWidth=2;for(let e=56;e<r-12;e+=14)t.beginPath(),t.moveTo(14,e),t.lineTo(n-14-e*7%30,e),t.stroke();t.fillStyle=`#8c2f2f`,t.font=`bold 34px Georgia`,t.textAlign=`center`,t.fillText(e,n/2,40)}),ix=e=>C8(512,160,(t,n,r)=>{t.fillStyle=`#b3122a`,t.font=`bold italic 56px Georgia`,t.textAlign=`center`,e.split(`
`).forEach((e,i)=>t.fillText(e,n/2,r/2-12+i*62))}),ax=w8(e=>C8(256,192,(t,n,r)=>{let i=P(100+e);t.fillStyle=`#fbf6e8`,t.fillRect(0,0,n,r),t.lineCap=`round`,t.lineJoin=`round`;let a=(e,n,r=5)=>{t.strokeStyle=e,t.lineWidth=r,t.beginPath();for(let[e,r]of n)t.lineTo(e+i()*4-2,r+i()*4-2);t.stroke()},o=(e,n,r)=>{a(`#8a4b2d`,[[e,n],[e+70,n],[e+70,n+55],[e,n+55],[e,n]]),a(`#c2324a`,[[e-8,n+2],[e+35,n-34],[e+78,n+2]]),t.fillStyle=r?`#ffd23f`:`#3b4166`,t.fillRect(e+12,n+16,20,20),a(`#8a4b2d`,[[e+45,n+55],[e+45,n+24],[e+60,n+24],[e+60,n+55]],4)};if(a(`#4a9c4a`,[[0,172],[n,170]],7),o(e%2==0?30:150,112,e!==1),e>0&&(e=>{a(`#3a2a48`,[[e,90],[e,140],[e-12,165]]),a(`#3a2a48`,[[e,140],[e+12,165]]),a(`#3a2a48`,[[e-28,135],[e,100],[e+28,135]]),o(e-17,66,!0)})(e%2==0?180:70),e===5||e===8?(a(`#2c3f7a`,[[80,34],[128,12],[176,34],[128,56],[80,34]],4),t.fillStyle=`#2c3f7a`,t.beginPath(),t.arc(128,34,12,0,Math.PI*2),t.fill()):a(`#f2a93b`,[[212,20],[230,32],[218,48],[200,36],[212,20]],6),e===2)for(let e=0;e<3;e++)a(`#111`,[[104+e*14,108],[104+e*14,126]],4);e===8&&a(`#f2a93b`,[[30,70],[60,92],[110,92]],4)})),ox=null;function J(e,t={}){let n=!!(t.emissive||t.transparent)||typeof document>`u`,r=t.map??(n?null:ox??=E8());return new _1({color:e,roughness:.9,...r?{bumpMap:r,bumpScale:t.map?1.6:.7}:{},...t})}function sx(e){let t=new K(new n1(e*2,e*2),new lp({map:ex(),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4}));return t.rotation.x=-Math.PI/2,t.position.y=.025,t}function cx(e,t,n=0,r=0,i=0){let a=new K(e,t);return a.position.set(n,r,i),a.castShadow=!0,a.receiveShadow=!0,a}var Y=(e,t,n,r,i=0,a=0,o=0)=>cx(new dh(e,t,n),r,i,a,o);function lx(e,t){let n=e.getAttribute(`position`),r=e.getAttribute(`normal`),i=e.getAttribute(`uv`);for(let e=0;e<n.count;e++){let[a,o,s]=[Math.abs(r.getX(e)),Math.abs(r.getY(e)),Math.abs(r.getZ(e))],c=a>o&&a>s?n.getZ(e):n.getX(e),l=o>=a&&o>=s?n.getZ(e):n.getY(e);i.setXY(e,c/t,l/t)}}function ux(e,t,n,r,i,a,o,s){let c=new dh(e,t,n).translate(i,a,o);return lx(c,s),cx(c,r)}function dx(e){e.traverse(e=>{let t=e;t.geometry?.userData.compartilhada||t.geometry?.dispose(),e instanceof ym&&e.dispose();for(let e of[t.material].flat())if(e){for(let t of Object.values(e))t instanceof hl&&!t.userData.compartilhada&&t.dispose();e.dispose()}(e instanceof sv||e instanceof nv)&&e.shadow.dispose()}),e.clear()}var fx=.12,px=.9;function mx(e,t,n){let r=Math.min(1,Math.hypot(e,t)/n);if(r<fx)return{frente:0,lado:0,correr:!1};let i=Math.hypot(e,t);return{frente:-t/i*r,lado:e/i*r,correr:r>=px}}function hx(e=window){return new URLSearchParams(e.location.search).get(`toque`)===`1`||e.matchMedia(`(pointer: coarse)`).matches}var gx=(e,t)=>e===`sim`||e===`auto`&&t,_x=e=>e?`medio`:`alto`,vx=(e,t)=>Math.min(e,t?1.25:1.5),yx=100,bx=(e,t)=>t>=1?e:e+Math.max(0,yx-e)*(1-Math.max(0,t)),xx={uniforms:{tDiffuse:{value:null},tempo:{value:0},medo:{value:0},escurecer:{value:0},branco:{value:0}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float tempo;
    uniform float medo;
    uniform float escurecer;
    uniform float branco;
    varying vec2 vUv;

    float ruido(vec2 p) {
      return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 uv = vUv + medo * 0.005 * vec2(sin(vUv.y * 17.0 + tempo * 2.3), cos(vUv.x * 14.0 + tempo * 1.9));
      vec2 centro = uv - 0.5;
      float desvio = 0.0012 + 0.009 * medo;
      vec3 cor = vec3(
        texture2D(tDiffuse, uv + centro * desvio).r,
        texture2D(tDiffuse, uv).g,
        texture2D(tDiffuse, uv - centro * desvio).b
      );
      float cinza = dot(cor, vec3(0.299, 0.587, 0.114));
      cor = mix(vec3(cinza), cor, 1.04 + 0.4 * medo);
      // Nitidez leve e acabamento de filme: mais contraste, sombra fria e luz quente.
      vec2 ponto = 1.0 / vec2(textureSize(tDiffuse, 0));
      vec3 vizinhos = texture2D(tDiffuse, uv + vec2(ponto.x, 0.0)).rgb + texture2D(tDiffuse, uv - vec2(ponto.x, 0.0)).rgb
        + texture2D(tDiffuse, uv + vec2(0.0, ponto.y)).rgb + texture2D(tDiffuse, uv - vec2(0.0, ponto.y)).rgb;
      cor += (texture2D(tDiffuse, uv).rgb - vizinhos * 0.25) * 0.35;
      cor = clamp(cor, 0.0, 1.0);
      cor = mix(cor, cor * cor * (3.0 - 2.0 * cor), 0.22);
      cor *= mix(vec3(0.94, 0.98, 1.08), vec3(1.04, 1.01, 0.96), smoothstep(0.1, 0.75, cinza));
      float pulso = 0.5 + 0.5 * sin(tempo * (3.0 + 5.0 * medo));
      float borda = smoothstep(0.25, 0.9 - 0.25 * medo - 0.06 * medo * pulso, length(centro));
      cor *= 1.0 - borda * (0.3 + 0.6 * medo);
      cor += (ruido(uv * (fract(tempo) + 1.0)) - 0.5) * (0.035 + 0.06 * medo);
      cor = mix(cor, vec3(0.0), escurecer);
      cor = mix(cor, vec3(1.0), branco);
      gl_FragColor = vec4(cor, 1.0);
    }
  `},Sx={baixo:{escala:.7,bloom:!1,sombra:0},medio:{escala:.85,bloom:!0,sombra:0},alto:{escala:1,bloom:!0,sombra:1024},ultra:{escala:1.5,bloom:!0,sombra:2048}},Cx=[`baixo`,`medio`,`alto`,`ultra`],wx=1/45;function Tx(e,t){return t>wx?e+t:Math.max(0,e-t)}var Ex=()=>new Promise(e=>requestAnimationFrame(e)),e5={largura:320,altura:240},t5=31,n5=6,r5=e=>`material`in e&&!!e.material,i5=e=>[e.material].flat();function a5(e){let t=[];for(let n of e)n.traverse(e=>void(r5(e)&&t.push(e)));return t}function o5(e){let t=e instanceof h1?Object.values(e.uniforms).map(e=>e.value):[];return[...Object.values(e),...t].filter(e=>e instanceof hl&&!e.isRenderTargetTexture)}function s5(e,t,n){let r=new Uint8ClampedArray(t*n*4),i=t*4;for(let t=0;t<n;t++)r.set(e.subarray(t*i,(t+1)*i),(n-1-t)*i);for(let e=3;e<r.length;e+=4)r[e]=255;return r}var c5=class{canvas;celular;aprendido;camera=new ev(75,1,.1,800);webgl;composer;passeCena;bloom;efeito;nivel;automatico=!0;quadrosLentos=0;estudio;pmrem;reflexos=new Map;ajustes=new WeakMap;ensaio=new vl(16,16,{type:pa});sonda=new ev(75,1,.1,800);programasUsados=new WeakSet;foto={luz:new vl(e5.largura,e5.altura,{type:pa,samples:4}),papel:new vl(e5.largura,e5.altura,{depthBuffer:!1}),revelar:new y8};vigiar=!0;baixando=!1;aoBaixar=()=>{};constructor(e,t=!1,n=null){this.canvas=e,this.celular=t,this.aprendido=n,this.nivel=n??_x(t),this.webgl=new e8({canvas:e,antialias:!0,powerPreference:`high-performance`}),this.webgl.toneMapping=4,this.webgl.shadowMap.type=1,this.webgl.debug.checkShaderErrors=!1,this.sonda.layers.set(t5),this.pmrem=new yy(this.webgl),this.estudio=this.pmrem.fromScene(new g8,.04).texture,this.composer=new h8(this.webgl),this.passeCena=new b8(new rd,this.camera),this.bloom=new S8(new V(512,512),.35,.5,.92),this.efeito=new f8(xx);for(let e of[this.passeCena,this.bloom,new y8,this.efeito])this.composer.addPass(e);window.addEventListener(`resize`,()=>this.redimensionar()),this.aplicarNivel()}usarCena(e,t){this.iluminar(e,t),this.passeCena.scene=e,this.ajustarCena(e)}get comSombra(){return Sx[this.nivel].sombra>0}iluminar(e,t){e.environment||(t&&this.reflexos.set(e,{alvo:this.pmrem.fromScene(t.cena,.03,.1,500),origem:t.cena}),e.environment=this.reflexos.get(e)?.alvo.texture??this.estudio,e.environmentIntensity=t?.forca??.14)}soltarCena(e){let t=this.reflexos.get(e);e.environment=null,t&&(t.alvo.dispose(),dx(t.origem),this.reflexos.delete(e))}noEnsaio(e){let t=this.webgl.getRenderTarget();this.webgl.setRenderTarget(this.ensaio);try{e()}finally{this.webgl.setRenderTarget(t)}}pedirShaders(e,t){let n=new xu;n.traverse=e=>t.forEach(t=>e(t)),n.traverseVisible=()=>{},this.noEnsaio(()=>this.webgl.compile(n,this.camera,e))}async programasProntos(){let e=e=>e.program!==void 0&&e.isReady?.()===!1;for(;this.webgl.info.programs?.some(e);)await new Promise(e=>setTimeout(e,12))}*estrearProgramas(){yield this.programasProntos();for(let e of[...this.webgl.info.programs??[]])this.programasUsados.has(e)||e.program===void 0||(this.programasUsados.add(e),e.getUniforms(),e.getAttributes(),yield)}*prepararReflexo(e,t){t&&!e.environment&&(this.pedirShaders(t.cena,a5([t.cena])),yield*this.estrearProgramas()),this.iluminar(e,t)}*prepararShaders(e,t,n=[]){this.ajustarCena(e);let r=new Set,i=a5([e,...n]).filter(e=>{let t=`${i5(e).map(e=>e.id)}|${e instanceof ym?Number(e.instanceColor!==null):``}`;return!r.has(t)&&!!r.add(t)});for(let n of i)e.add(t),this.pedirShaders(e,[n]),t.removeFromParent(),yield;yield*this.estrearProgramas()}*enviarTexturas(e,t=[]){let n=new Set;for(let r of a5([e,...t]))for(let e of i5(r).flatMap(o5))n.has(e)||(n.add(e),this.webgl.initTexture(e),yield)}*aquecer(e,t){let n=[];t.layers.enable(t5),e.traverseVisible(e=>{e instanceof m0&&e.layers.test(this.camera.layers)?e.layers.enable(t5):r5(e)&&n.push(e)});for(let r=0;r<n.length;r+=n5){let i=n.slice(r,r+n5),a=i.map(e=>e.frustumCulled);for(let e of i)e.layers.enable(t5),e.frustumCulled=!1;e.add(t),this.noEnsaio(()=>this.webgl.render(e,this.sonda)),t.removeFromParent(),i.forEach((e,t)=>{e.layers.disable(t5),e.frustumCulled=a[t]}),yield}}definirQualidade(e){this.automatico=e===`auto`,this.nivel=e===`auto`?this.aprendido??_x(this.celular):e,this.aplicarNivel()}aplicarNivel(){this.bloom.enabled=Sx[this.nivel].bloom;let e=this.celular||this.nivel===`baixo`?2:4;for(let t of[this.composer.renderTarget1,this.composer.renderTarget2])t.samples!==e&&(t.samples=e,t.dispose());this.ajustarCena(this.passeCena.scene),this.redimensionar()}ajustarCena(e){let t=Sx[this.nivel].sombra;this.webgl.shadowMap.enabled=t>0;let n=this.ajustes.get(e);if(n?.nivel===this.nivel)return;this.ajustes.set(e,{nivel:this.nivel,sombra:t});let r=n!==void 0&&n.sombra>0!=t>0;e.traverse(e=>{let i=e.userData.porQualidade;if(i&&e instanceof ym&&(e.count=i[Cx.indexOf(this.nivel)]),(e instanceof sv||e instanceof nv)&&e.castShadow&&t>0&&n?.sombra!==t&&(e.shadow.map?.dispose(),e.shadow.map=null,e.shadow.mapSize.set(t,t)),r5(e))for(let t of i5(e))t.transparent&&t.side===2&&(t.forceSinglePass=!0),r&&(t.needsUpdate=!0)})}redimensionar(){let e=Math.max(1,window.innerWidth),t=Math.max(1,window.innerHeight),n=vx(window.devicePixelRatio,this.celular)*Sx[this.nivel].escala;this.webgl.setPixelRatio(n),this.webgl.setSize(e,t,!1),this.composer.setPixelRatio(n),this.composer.setSize(e,t),this.camera.aspect=e/t,this.camera.updateProjectionMatrix()}definirFov(e){this.camera.fov!==e&&(this.camera.fov=e,this.camera.updateProjectionMatrix())}vigiarDesempenho(e){if(!this.automatico||!this.vigiar||this.baixando||document.hidden)return;this.quadrosLentos=Tx(this.quadrosLentos,e);let t=Cx.indexOf(this.nivel);this.quadrosLentos<4||t===0||(this.quadrosLentos=0,this.baixarPara(Cx[t-1]).finally(()=>this.baixando=!1))}async baixarPara(e){let t=this.nivel;if(this.comSombra&&Sx[e].sombra===0){this.baixando=!0;let{scene:e}=this.passeCena,n=a5([e]),r=()=>this.automatico&&this.nivel===t&&this.passeCena.scene===e;for(let t=0;t<n.length&&r();t+=2){let r=n.slice(t,t+2);this.webgl.shadowMap.enabled=!1,this.pedirShaders(e,r),this.webgl.shadowMap.enabled=!0,this.pedirShaders(e,r),await Ex()}await Promise.race([this.programasProntos(),new Promise(e=>setTimeout(e,8e3))]);let i=this.estrearProgramas();for(i.next();!i.next().done;)await Ex();this.baixando=!1}this.automatico&&this.nivel===t&&(this.nivel=e,this.aprendido=e,this.aoBaixar(e),this.aplicarNivel())}desenhar(e,t){let n=this.efeito.uniforms;n.tempo.value=e.tempo,n.medo.value=e.medo,n.escurecer.value=e.escurecer,n.branco.value=e.branco,this.composer.render(t),this.vigiarDesempenho(t)}async fotografar(){let{webgl:e,camera:t,foto:n}=this,{aspect:r}=t,i=new Uint8Array(e5.largura*e5.altura*4);t.aspect=e5.largura/e5.altura,t.updateProjectionMatrix(),t.layers.enable(1),e.shadowMap.autoUpdate=!1;try{e.setRenderTarget(n.luz),e.render(this.passeCena.scene,t),n.revelar.render(e,n.papel,n.luz,0,!1)}finally{e.shadowMap.autoUpdate=!0,e.setRenderTarget(null),t.layers.disable(1),t.aspect=r,t.updateProjectionMatrix()}try{await e.readRenderTargetPixelsAsync(n.papel,0,0,e5.largura,e5.altura,i)}catch{return null}let a=document.createElement(`canvas`);return a.width=e5.largura,a.height=e5.altura,a.getContext(`2d`)?.putImageData(new ImageData(s5(i,e5.largura,e5.altura),e5.largura,e5.altura),0,0),new Promise(e=>a.toBlob(e,`image/jpeg`,.82))}},l5=2.04,u5=.9,d5=1.5,f5=1.36,p5=2/3,[m5,h5,g5]=[.13,.04,.255];function _5(e,t,n,r){e.strokeStyle=t,e.lineWidth=n,e.lineCap=e.lineJoin=`round`,e.beginPath();for(let[t,n]of r)e.lineTo(t,n);e.stroke()}function v5(e,t,n,r,i,a,o=0){e.fillStyle=t,e.beginPath(),e.ellipse(n,r,i,a,o,0,Math.PI*2),e.fill()}function y5(e,t,n,r){e.save(),e.translate(t,n),e.rotate(.27),e.shadowColor=`#08070b`,e.shadowBlur=r*.16;let i=e.createRadialGradient(r*.15,-r*.1,r*.1,0,0,r*1.6);i.addColorStop(0,`#2b272d`),i.addColorStop(.6,`#18151b`),i.addColorStop(1,`#09080c`),e.fillStyle=i,e.beginPath(),e.moveTo(0,-r*1.5),e.bezierCurveTo(r*1.15,-r*1.5,r*1.1,-r*.1,r*.72,r*.62),e.bezierCurveTo(r*.5,r*1.35,r*.2,r*1.62,0,r*1.62),e.bezierCurveTo(-r*.2,r*1.62,-r*.5,r*1.35,-r*.72,r*.62),e.bezierCurveTo(-r*1.1,-r*.1,-r*1.15,-r*1.5,0,-r*1.5),e.fill(),e.shadowBlur=r*.2;for(let t of[-1,1])v5(e,`#050407`,t*r*.42,-r*.12,r*.27,r*.33,t*.2),v5(e,`rgba(6,5,8,0.55)`,t*r*.5,r*.6,r*.16,r*.42,t*.25);v5(e,`rgba(6,5,8,0.7)`,0,r*.45,r*.11,r*.16),v5(e,`#050407`,0,r*1.02,r*.24,r*.1),e.shadowColor=`#8f8a9c`,e.shadowBlur=r*.1;for(let t of[-1,1])v5(e,`#b8b3c0`,t*r*.4,-r*.1,r*.062,r*.062);e.restore()}var b5=()=>C8(384,1152,(e,t)=>{let n=e.createLinearGradient(0,0,t,0);n.addColorStop(.3,`#060509`),n.addColorStop(.72,`#141218`),n.addColorStop(1,`#09080c`),e.shadowColor=`#060509`,e.shadowBlur=9;let r=(t,n)=>_5(e,`#0c0a0f`,t,n);r(44,[[172,610],[162,860],[170,1118]]),r(44,[[222,610],[236,850],[224,1118]]),r(20,[[166,1126],[140,1136]]),r(20,[[228,1126],[256,1136]]),r(26,[[146,262],[92,400],[60,392]]),e.fillStyle=n,e.beginPath(),e.moveTo(206,176),e.bezierCurveTo(168,220,122,214,132,290),e.bezierCurveTo(150,420,148,500,146,640),e.lineTo(250,640),e.bezierCurveTo(244,500,268,400,272,290),e.bezierCurveTo(280,224,250,214,238,176),e.fill(),r(25,[[262,266],[290,440],[286,640]]);for(let[t,n]of[84,104,98,76].entries()){let r=274+t*8;_5(e,`#100e13`,8,[[r,640],[r+(t-1.5)*5,640+n*.5],[r+(t-1.5)*3,640+n]])}_5(e,`#0e0c11`,32,[[222,210],[232,150]]),y5(e,237,112,41);for(let t=0;t<5;t++)_5(e,`rgba(44,39,46,0.35)`,4,[[214,322+t*25],[236,330+t*25],[254,322+t*25]])}),x5=()=>C8(768,768,e=>{e.shadowColor=`#060509`,e.shadowBlur=12,e.fillStyle=`#0b090e`,e.beginPath(),e.moveTo(296,300),e.bezierCurveTo(270,420,130,430,12,520),e.lineTo(12,756),e.lineTo(120,756),e.bezierCurveTo(250,690,340,560,352,330),e.fill(),y5(e,341,247,78),e.shadowBlur=6,_5(e,`#121015`,74,[[742,150],[742,250]]);for(let t of[[[736,112],[664,74],[590,66],[552,78]],[[732,160],[648,134],[570,136],[528,152]],[[732,208],[650,196],[574,206],[534,226]],[[736,256],[664,258],[604,278],[572,300]]]){_5(e,`#17141a`,23,t),_5(e,`#2b272d`,7,t.slice(0,3).map(([e,t])=>[e,t-5]));let[n,r]=t[2];v5(e,`#211d23`,n,r,14,13)}}),S5=(e,t)=>new n1(e,t);function C5(e,t,n,i){let a=e.getAttribute(`position`),o=e.getAttribute(`uv`),s=r(i,-t,t);for(let e of[0,2])a.setX(e,s),o.setX(e,(s+t)/(2*t)*n),o.setX(e+1,n);a.needsUpdate=o.needsUpdate=!0}function w5(){let e=new lp({map:b5(),transparent:!0,depthWrite:!1,opacity:0,fog:!0}),t=new lp({map:x5(),transparent:!0,depthWrite:!1,opacity:0,fog:!0}),n=new K(S5(vr*2,l5).translate(0,l5/2,0),e),r=new K(S5(yr*2,u5),t),a=new K(S5(m5+h5,g5).translate((h5-m5)/2,0,0),t),o=a.geometry.getAttribute(`uv`);for(let e=0;e<o.count;e++)o.setXY(e,p5+o.getX(e)*.33333333333333337,.5+o.getY(e)*.5);a.renderOrder=1;let s=new U;s.add(n,r,a),s.visible=!1;function c(t,i,o){let s=1-t.resta/t.duracao;n.visible=!0,r.visible=a.visible=!1,C5(n.geometry,vr,1,-vr),e.opacity=Math.min(1,s*6,(1-s)*3),n.position.set(t.pos.x+Math.sin(i*61)*.025,0,t.pos.z),n.rotation.y=Math.atan2(o.position.x-t.pos.x,o.position.z-t.pos.z),n.scale.set(1.4,1.08,1)}function l(o,s,c){let{centro:l,lado:u,borda:d,recuo:f,exposto:p,espia:m}=o.abrigo,h=l.x-c.position.x,g=l.z-c.position.z,_=Math.hypot(h,g)||1,[v,y]=[h/_,g/_],b=Math.atan2(-v,-y),x=si(o.abrigo),S=Math.sin(s*1.5),C=m?r:n,w=m?yr:vr,T=x<=-w+.002;n.visible=!m&&!T,r.visible=m&&!T,C5(C.geometry,w,m?p5:1,-x),C.position.set(l.x+v*f-y*u*x,m?d5+S*.005:0,l.z+y*f+v*u*x),C.rotation.y=b,C.scale.set(u,1+S*.005,1);let E=i(0,.14,1-o.resta/o.duracao),D=m?i(0,.2,p):E;e.opacity=t.opacity=D;let O=i(.08,.5,p);a.visible=O>.02;let k=o.jeito===`porta`?.22:f-.08;a.position.set(l.x-v*k-y*u*d,f5,l.z-y*k+v*u*d),a.rotation.y=b,a.scale.set(u*Math.max(.02,O),1,1)}return{malha:s,atualizar(e,t,n){s.visible=e!==null,e&&(e.abrigo?l(e,t,n):c(e,t,n))}}}var T5=[`O VIZINHO. Ele não quer te machucar. Ele só quer entrar.`,`Fraqueza: ele não resiste a uma casa acesa. Ache a casa de porta aberta e acenda as três luzes.`,`Ritual: quando ele entrar, saia pela janela e feche a porta por fora.`],E5=[`Minha casa. A luz da frente sempre acesa.`,`O moço do lado. Na casa dele não tinha lâmpada.`,`Ele batia na porta três vezes.`,`Mamãe disse: finge que não tem ninguém.`,`Ele ficou olhando pela janela a noite toda.`,`O céu viu tudo e não piscou.`,`Fizemos uma cara de casa para ele.`,`Ele só queria um lugar aceso.`,`Se ele voltar, deixa entrar. E fecha a porta por fora.`],e7={camera:`Pegue a câmera.
Sem ela o portão
não abre.`,portaAberta:`Só uma casa
está de
porta aberta.`,abajures:`Lá dentro tem
três abajures.
Acenda os três.`,batidas:`Três batidas?
Não abra.
Porta fechada,
ele desiste.`,rosto:`No lugar do rosto
ele tem uma
janela acesa.`,contagem:`Uma luz: ele olha.
Duas: ele vem.
Três: ele entra.`,cansaco:`Ele não corre.
Mas não cansa.
Eu canso.`,ninguemAbriu:`Ele não é mau.
Só ninguém nunca
abriu a porta.`,amarela:`Porta amarela
no meio do
campo: lá ele
não entra.`,nosDois:`Fechei a porta
com nós dois
dentro. Ela
se abriu.`,estaCasa:`É esta.
Deixe acesa,
deixe aberta.`,janela:`Ele usa a porta.
Eu usei
a janela.`,porFora:`Dê a volta.
Tranque ele
por fora.`,trilha:`Quando ele
ficar, nasce
outra porta no
fim da trilha.`},t7={rotulos:{porta:`Abrir a porta`,camera:`Pegar a câmera`,interruptor:`Acender a luz`,fechar:`Fechar a porta`,abrir:`Abrir a porta`,janela:`Pular a janela`,portaAmarela:`Abrir a porta amarela`,sairFundos:`Voltar para fora`,telefone:`Atender o telefone`,tv:`Olhar a televisão`,pista:`Ler o papel`,placa:`Ler a placa`,escada:`Olhar a escada`,lembranca:`Pegar a Lembrança`,saida:`Ir para o próximo andar`,desenho:`Olhar o desenho`,recado:`Ler o recado`},objetivo:`O portão está trancado. Há uma câmera na cadeira: pegue.`,pegouCamera:`O portão se abriu. Procure a casa de porta aberta. (Botão direito mira, clique fotografa.)`,pegouCameraToque:`O portão se abriu. Procure a casa de porta aberta. (Toque no botão redondo para fotografar.)`,luzAcesa:e=>`Luz acesa (${e} de 3).`,todasAcesas:`A casa está acesa. Alguém vai querer entrar.`,naoPrende:`A porta bate e volta a abrir. A casa ainda não está acesa o bastante.`,voceDentro:`A porta se recusa a fechar com você aqui dentro.`,vaoOcupado:`Tem algo no vão da porta.`,venceu:`Ele ficou onde queria estar. A casa apagou o sorriso. Uma porta apareceu.`,fundos:`Sala dos Fundos. Aqui ele não entra.`,salvo:`A televisão chia. Progresso salvo.`,dicaSemPistas:`"...leia... os papéis... na parede..."`,dicaSemLuzes:`"...a casa aberta... três luzes... ele gosta de luz..."`,dicaFinal:`"...deixe entrar... saia por trás... feche por fora..."`,dicaDisponivel:`O telefone da Sala dos Fundos está tocando sem parar.`,placa:`PARE. Embaixo, riscado: "de olhar para cima".`,escada:`A escada sobe até uma tampa no céu. Está trancada por fora.`,lembranca:`Lembrança: uma caixinha de música. Você conhece essa melodia.`,legendaGrito:`uma porta range e alguém grita`,legendaBatidas:`três batidas`,fotoDoOlho:`Ele apareceu na foto. Ele está olhando para você.`,fotoDaEscrita:`Na foto há algo escrito na parede.`,legendaRangido:`uma porta range`,legendaVulto:`um vulto passa`,legendaNaPorta:`batem na porta`,estaBatendo:`Ele está batendo. Não abra.`,algoSegura:`Algo segura a porta.`,saiaDaSoleira:`Saia da frente da porta para fechar.`,achouDesenho:(e,t,n)=>`Desenho ${e} de ${t}: "${n}"`,achouRecado:(e,t,n)=>`Recado ${e} de ${t}: "${n}"`,tituloAchados:(e,t,n,r)=>`Desenhos (${e} de ${t}) e recados (${n} de ${r})`,semAchados:`Nada ainda. Há um desenho em cada casa e recados pelas paredes.`,todosDesenhos:`Você lembra agora: a casa acesa era a sua.`,legendaOfegante:`sua respiração está ofegante`,legendaSurgiu:`três batidas leves, muito longe`,legendaEstrondo:`a porta bate com força`,legendaTelefone:`um telefone toca`};function X(e,t=``,n=[]){let r=document.createElement(e);return t&&(r.className=t),r.append(...typeof n==`string`?[n]:n),r}function n7(e,t,n=`botao`){let r=X(`button`,n,e);return r.type=`button`,r.addEventListener(`click`,t),r.addEventListener(`keydown`,e=>e.repeat&&e.preventDefault()),r}function r7(e){let t=X(`div`,`hud-acao`),n=X(`div`,`hud-mensagem`),r=X(`div`,`hud-legenda`),i=X(`div`,`hud-folego-barra`),a=X(`div`,`hud-folego`,[i]),o=X(`div`,`hud-mira`,[X(`span`,``,`● REC`),X(`span`,`hud-mira-dica`,`clique para fotografar`)]),s=X(`div`,`hud-flash`),c=X(`img`,`hud-polaroid`);c.alt=`Última fotografia`;let l=X(`div`,`hud-atalhos`,`Tab diário · V visão · F luz · Esc pausa`),u=X(`div`,`hud-objetivo-titulo`),d=X(`div`),f=X(`div`,`hud-objetivo`,[u,d]),p=X(`div`,`hud-sem-luz`),m=o.querySelector(`.hud-mira-dica`),h=X(`div`,`hud`,[X(`div`,`hud-ponto`),t,n,r,a,o,c,s,l,f,p]),g=X(`div`);g.setAttribute(`role`,`status`),g.style.cssText=`position:fixed;left:0;right:0;bottom:14vh;text-align:center;letter-spacing:0.12em;pointer-events:none;opacity:0;transition:opacity 400ms`;let _=g.animate?.([{opacity:.35},{opacity:.9}],{duration:1100,direction:`alternate`,iterations:1/0,easing:`ease-in-out`});_?.cancel(),e.append(h,g);let v=!1,y=0,b=0,x=0,S=0,C=``,w=``,T=``,E=[],D=(e,t)=>void e.classList.toggle(`visivel`,t);return{visivel:e=>D(h,e),modoToque(e){v=e,l.hidden=e,m.textContent=e?`toque no obturador`:`clique para fotografar`},mensagem(e){n.textContent=e,y=S+3+e.length*.045},legenda(e){r.textContent=`[${e}]`,b=S+4},clarao(){s.classList.remove(`ativo`),s.offsetWidth,s.classList.add(`ativo`)},polaroid(e){c.src=e,x=S+3.5},objetivo(e,t){if(D(f,e!==null),!e)return;let n=[e.titulo,...e.linhas.map(e=>e.texto)].join(`|`);n!==T&&(T=n,u.textContent=e.titulo,E=e.linhas.map(()=>({seta:X(`span`,`hud-objetivo-seta`,`↑`),metros:X(`span`,`hud-objetivo-metros`)})),d.replaceChildren(...e.linhas.map((e,t)=>X(`div`,`hud-objetivo-linha`,[E[t].seta,X(`span`,``,e.texto),E[t].metros])))),t.forEach((e,t)=>{let n=E[t];if(!n||(n.seta.style.visibility=e?`visible`:`hidden`,!e))return;n.seta.style.transform=`rotate(${Math.round(e.giro*180/Math.PI)}deg)`;let r=`${Math.round(e.metros)} m`;n.metros.textContent!==r&&(n.metros.textContent=r)})},semLuz(e){e&&(p.textContent=v?`Toque em ✦ para acender a luz da câmera`:`[F] Acender a luz da câmera`),D(p,e)},carregando(e){e&&(g.textContent=`Abrindo a porta…`),g.style.opacity=e?`0.8`:`0`,e?_?.play():_?.cancel()},limpar(){y=b=x=0},atualizar(e,s){S+=e;let l=s.acao&&!v?`[E] ${s.acao}`:``;l!==C&&(t.textContent=C=l);let u=`scaleX(${s.folego.toFixed(3)})`;u!==w&&(i.style.transform=w=u),D(a,s.folego<.99),D(o,s.mirando),D(n,S<y),D(r,S<b),D(c,S<x)}}}var i7=54,a7=.45;function o7(e,t){let n=X(`div`,`toque-zona`),r=X(`div`,`joy-base`,[X(`div`,`joy-botao`)]),i=r.firstElementChild,a=X(`span`,`toque-rotulo`),o=X(`button`,`toque-botao toque-interagir`,[a]),s=new Map,c=!1,l=1;function u(e,t,n,r){let i=X(`button`,`toque-botao ${n}`,[X(`span`,`toque-icone`,e)]);return i.type=`button`,i.setAttribute(`aria-label`,t),i.addEventListener(`pointerdown`,e=>{e.preventDefault(),e.stopPropagation(),r()}),i}let d=e=>()=>t.comandar(e),f=u(`◉`,`Fotografar`,`toque-foto`,d(`foto`)),p=u(`✦`,`Lanterna`,`toque-lanterna`,d(`lanterna`)),m=u(`◐`,`Trocar visão`,`toque-vista`,d(`vista`)),h=u(`⌄`,`Agachar`,`toque-agachar`,()=>{g(!c)});function g(e){c=e,t.definirAgachar(e),h.setAttribute(`aria-pressed`,String(e))}window.addEventListener(`blur`,()=>g(!1)),h.setAttribute(`aria-pressed`,`false`);let _=u(`☰`,`Diário`,`toque-diario`,d(`diario`)),v=u(`Ⅱ`,`Pausar`,`toque-pausa`,d(`pausa`));o.type=`button`,o.addEventListener(`pointerdown`,e=>{e.preventDefault(),e.stopPropagation(),t.comandar(`interagir`)}),o.hidden=!0;let y=X(`div`,`toque`,[n,r,o,X(`div`,`toque-lateral`,[f,p,m,h]),X(`div`,`toque-topo`,[_,v]),X(`p`,`toque-gire`,`Gire o celular para jogar melhor`)]);e.append(y);let b=()=>i7*l;function x(e){let n=e.x-e.origemX,a=e.y-e.origemY,o=Math.hypot(n,a)||1,s=Math.min(o,b());i.style.transform=`translate(${n/o*s}px, ${a/o*s}px)`;let c=mx(n,a,b());r.classList.toggle(`correndo`,c.correr),t.definirMovimento(c)}function S(){r.classList.remove(`ativo`,`correndo`),i.style.transform=``,r.style.removeProperty(`--x`),r.style.removeProperty(`--y`),t.definirMovimento({frente:0,lado:0,correr:!1})}n.addEventListener(`pointerdown`,e=>{e.preventDefault(),n.setPointerCapture(e.pointerId);let t=![...s.values()].some(e=>e.tipo===`joystick`),i={tipo:e.clientX<window.innerWidth*a7&&t?`joystick`:`olhar`,x:e.clientX,y:e.clientY,origemX:e.clientX,origemY:e.clientY};s.set(e.pointerId,i),i.tipo===`joystick`&&(function(e,t){r.style.setProperty(`--x`,`${e}px`),r.style.setProperty(`--y`,`${t}px`)}(e.clientX,e.clientY),r.classList.add(`ativo`))}),n.addEventListener(`pointermove`,e=>{let n=s.get(e.pointerId);n&&(e.preventDefault(),n.tipo===`olhar`&&t.girar(e.clientX-n.x,e.clientY-n.y),n.x=e.clientX,n.y=e.clientY,n.tipo===`joystick`&&x(n))});let C=e=>{let t=s.get(e.pointerId);t&&(s.delete(e.pointerId),t.tipo===`joystick`&&S())};return n.addEventListener(`pointerup`,C),n.addEventListener(`pointercancel`,C),y.addEventListener(`touchmove`,e=>e.preventDefault(),{passive:!1}),y.addEventListener(`contextmenu`,e=>e.preventDefault()),{mostrar(e){y.classList.toggle(`visivel`,e),e||(s.clear(),S(),c=!1,t.definirAgachar(!1),h.setAttribute(`aria-pressed`,`false`))},definirTamanho(e){l=e,y.style.setProperty(`--escala`,String(e))},atualizar(e){o.hidden=e.acao===null,e.acao!==null&&(a.textContent=e.acao),f.hidden=!e.temCamera,p.classList.toggle(`ligada`,e.lanterna),m.classList.toggle(`ligada`,e.terceira)}}}var s7=(e,t)=>Array.isArray(e)?[...new Set(e.filter(e=>Number.isInteger(e)&&e>=0&&e<t))]:[],c7=e=>typeof e==`number`&&Number.isFinite(e)?Math.floor(e):0;function l7(e){let t=e&&typeof e==`object`?e:{},n=s7(t.ordem,3),r=n.length===3,i=r&&t.resolvido===!0,a=c7(t.desligados);return{ordem:r?n:[],desligados:i?3:r?Math.min(2,Math.max(0,a)):0,viuMonitor:t.viuMonitor===!0,relogios:s7(t.relogios,3),pistas:s7(t.pistas,3),recados:s7(t.recados,12),lembranca:t.lembranca===!0,achouFundos:t.achouFundos===!0,capturas:Math.max(0,c7(t.capturas)),olho:t.olho===!0,entidadeAtiva:t.entidadeAtiva===!0,resolvido:i}}var u7=[[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],d7=e=>[...u7[Math.floor(e()*u7.length)]],f7=[[2,10],[5,40],[9,25]],p7=(e,t)=>f7[Math.max(0,e.indexOf(t))],m7=([e,t])=>`${e}h${String(t).padStart(2,`0`)}`,h7=0,g7=Math.PI,_7=-Math.PI/2,v7=Math.PI/2;function y7(e,n,r,i){let{x:a,z:o}=bt[n].centro;return{id:e,pos:t(a+r,o-mt+ht),yaw:h7,...i}}var b7=[{id:`camera`,pos:t(-2.92,32.2),yaw:v7,y:.74,largura:1.7,altura:.64,estilo:`papel`,seta:`direita`},{id:`portaAberta`,pos:t(-9,7.25),yaw:v7,y:1.6,largura:2.4,altura:1,estilo:`tinta`,seta:`direita`},y7(`abajures`,2,-1.75,{y:1.65,largura:1.6,altura:.9,estilo:`carvao`}),function(e,n,r,i){let{x:a,z:o}=bt[n].centro;return{id:e,pos:t(a+4-ht,o+r),yaw:_7,...i}}(`batidas`,1,-.2,{y:1.6,largura:1.2,altura:.85,estilo:`papel`}),y7(`rosto`,6,1.75,{y:1.7,largura:1.6,altura:.9,estilo:`carvao`}),y7(`contagem`,5,-1.9,{y:1.6,largura:1.8,altura:1.05,estilo:`papel`}),y7(`cansaco`,8,-1.75,{y:1.75,largura:1.6,altura:.9,estilo:`carvao`}),y7(`ninguemAbriu`,4,2.1,{y:1.65,largura:1.9,altura:.9,estilo:`giz`}),y7(`amarela`,7,1.65,{y:1.65,largura:1.5,altura:1,estilo:`giz`,seta:`cima`}),y7(`nosDois`,0,1.65,{y:1.7,largura:1.5,altura:.9,estilo:`carvao`}),{id:`estaCasa`,pos:t(7.35,-7.4),yaw:_7,y:1.6,largura:2,altura:1,estilo:`carvao`,seta:`direita`},{id:`janela`,pos:t(14.25,-13.85),yaw:h7,y:1.65,largura:1.7,altura:.9,estilo:`tinta`,seta:`esquerda`},{id:`porFora`,pos:t(9.5,-14.15),yaw:g7,y:1.6,largura:2,altura:1,estilo:`tinta`,seta:`direita`},y7(`trilha`,3,1.75,{y:1.65,largura:1.7,altura:.95,estilo:`giz`,seta:`direita`})],x7=2.4,S7=.7,C7=e=>e7[e].replaceAll(`
`,` `);function w7(e,t){let r=null,i=x7;for(let a of b7){let c=n(e,a.pos);if(c>i)continue;let u=s(a.yaw);(a.pos.x-e.x)*u.x+(a.pos.z-e.z)*u.z>.2&&Math.abs(l(o(e,a.pos),t))<S7&&([r,i]=[a,c])}return r}function T7(e){let t=e&&typeof e==`object`?e:{},n=Array.isArray(t.luzes)?t.luzes:[],r=Array.isArray(t.pistas)?t.pistas:[],i=t.temCamera===!0,a=Array.isArray(t.desenhos)?t.desenhos:[],o=Array.isArray(t.recados)?t.recados:[];return{temCamera:i,luzes:[0,1,2].map(e=>n[e]===!0),pistas:r.filter(e=>e===0||e===1||e===2),lembranca:t.lembranca===!0,achouFundos:t.achouFundos===!0,capturas:typeof t.capturas==`number`&&t.capturas>0?Math.floor(t.capturas):0,olho:t.olho===!0,entidadeAtiva:i&&t.entidadeAtiva===!0,resolvido:i&&t.resolvido===!0,desenhos:bt.map((e,t)=>t).filter(e=>a.includes(e)),recados:b7.map(e=>e.id).filter(e=>o.includes(e))}}var E7=(e,t)=>Array.isArray(e)?[...new Set(e.filter(e=>Number.isInteger(e)&&e>=0&&e<t))]:[];function e9(e){let t=e&&typeof e==`object`?e:{},n=typeof t.capturas==`number`&&Number.isFinite(t.capturas)?Math.floor(t.capturas):0;return{valvulas:E7(t.valvulas,2),comBoia:t.comBoia===!0,pistas:E7(t.pistas,3),lembranca:t.lembranca===!0,achouFundos:t.achouFundos===!0,capturas:Math.max(0,n),olho:t.olho===!0,entidadeAtiva:t.entidadeAtiva===!0}}function t9(e=0){let t=Math.floor(e/60);return t<60?`${t} min`:`${Math.floor(t/60)} h ${String(t%60).padStart(2,`0`)} min`}var n9=(e,t)=>t-e>600,r9={dreamcore(e){let t=T7(e);return`luzes ${t.luzes.filter(Boolean).length}/3 · desenhos ${t.desenhos.length}/${bt.length}`},backroom(e){let t=l7(e);return`disjuntores ${t.desligados}/3 · recados ${t.recados.length}/12`},poolroom(e){let t=e9(e);return`drenos ${t.valvulas.length}/2 · pistas ${t.pistas.length}/3`}},i9=e=>`Andar ${bn(e)} · ${yn(e).nome}`;function a9(e){let t=e.andar?.id;if(t&&yn(t)?.disponivel&&Object.hasOwn(r9,t))return{vazio:!1,emAndamento:t,titulo:i9(t),detalhe:`${r9[t](e.andar.estado)} · ${t9(e.tempo)}`};if(!e.concluidos.length)return{vazio:!0,titulo:`Vazio`,detalhe:`Começar do zero`};let n=Sn(e.concluidos);return n?{vazio:!1,titulo:i9(n.id),detalhe:`na porta de entrada · ${t9(e.tempo)}`}:{vazio:!1,vencido:!0,titulo:`Todos os andares vencidos`,detalhe:t9(e.tempo)}}var o9=(e,t=0)=>({pos:e,yaw:t,pitch:0,folego:ee.folego,exausto:!1,agachado:!1,correndo:!1,movendo:!1,velocidade:0}),s9=(e,t,n)=>({...e,yaw:t,pitch:r(n,-ee.pitchMaximo,ee.pitchMaximo)});function c9(e,n,i,a,o=0){let l=Math.hypot(n.frente,n.lado),u=l>.01,d=n.agachar,f=n.correr&&u&&!d&&!e.exausto&&e.folego>0,p=o>=ee.medoDoBonus?ee.bonusMedo:1,m=f?ee.correr:d?ee.agachado:ee.andar,h=u?m*p:0,g=h*Math.min(1,l),_=s(e.yaw),v=c(e.yaw),y=h*i/Math.max(1,l),b=t((_.x*n.frente+v.x*n.lado)*y,(_.z*n.frente+v.z*n.lado)*y),x=u?ut(e.pos,b,ee.raio,a):e.pos;return{...e,pos:x,agachado:d,correndo:f,movendo:u,velocidade:g,...function(e,t,n){let i=r(e.folego+(t?-n:ee.recuperaPorSegundo*n),0,ee.folego);return{folego:i,exausto:i<=0||e.exausto&&i<ee.folegoMinimo}}(e,f,i)}}var l9=(e,t,n=0,r=0,i=0)=>cx(new i1(e,20,16),t,n,r,i),u9=(e,t,n,r=0,i=0,a=0)=>cx(new fh(e,t,6,14),n,r,i,a),d9=(e,t,n,r=0,i=0,a=0,o=8)=>cx(new hh(e,t,o),n,r,i,a),Z=(e,t,n,...r)=>{let i=new U;return i.position.set(e,t,n),r.length&&i.add(...r),i};function f9(e,t,n,r){return Z(0,0,0,cx(new mh(t,n,e,14),r,0,-e/2,0),l9(t,r),l9(n,r,0,-e,0))}var p9=(e,t)=>cx(new e1(e.map(([e,t])=>new V(e,t)),28),t),m9=(e,t=2.2)=>J(`#000000`,{emissive:e,emissiveIntensity:t});function h9(e,t,n){let r=e.geometry,i=r.getAttribute(`position`);for(let e=0;e<i.count;e++){let[r,a,o]=[i.getX(e),i.getY(e),i.getZ(e)],s=Math.hypot(r,o)||1,c=Math.sin(r*23+n)*Math.sin(a*17+n*2)+Math.sin(o*29+a*11+n*3);i.setXYZ(e,r+r/s*c*t*.5,a,o+o/s*c*t*.5)}r.computeVertexNormals()}function g9(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new wf;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=_9(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=_9(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function _9(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new uf(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var v9=(e,t)=>{let n=(e+t*1.7)%(3.1+t*.4);return n<.14?Math.sin(n*160):0};function y9(e,t,n){let r=l9(.06*n,e,0,-.04*n,0);r.scale.set(1.15,1.3,.42);let i=Z(0,0,0,r);return[-.06,-.02,.02,.06].forEach((r,a)=>{let o=(.2+a%2*.07)*n,s=Z(r*n,-.07*n,0,f9(o,.014*n,.009*n,e)),c=d9(.012*n,.13*n,t,0,-o-.06*n,0,5);c.rotation.x=Math.PI,s.add(c),s.rotation.set(.25,0,r*2.4),i.add(s)}),i}function b9(e,t,n,r,i,a){a.position.y=-r;let o=Z(0,-r,0,f9(r,.038,.026,i),a),s=Z(e*t,n,0,f9(r,.06,.038,i),o);return s.rotation.z=e*.14,{ombro:s,antebraco:o}}function x9(e,t,n,r,i,a){let o=P(a),s=Array.from({length:e},(a,s)=>{let c=s/e*Math.PI*2+o()*.3,l=r*(.5+o()*.8),u=d9(.05+o()*.06,l,i,0,-l/2,0,4);u.rotation.x=Math.PI,u.scale.z=.25;let d=Z(Math.sin(c)*t,n,Math.cos(c)*t,u);return d.rotation.y=c,d});return{tiras:s,balancar:(e,t)=>s.forEach((n,r)=>n.rotation.x=Math.sin(e*2.3+r*1.7)*(.06+t*.22))}}function S9(e,t,n,r,i){let a=P(i),o=new U;for(let i=0;i<t;i++){let s=.035+a()*.055,c=d9(e/t/2.2,s,r,-e/2+e/t*(i+.5),(n?-s:s)/2,0,5);c.rotation.set(0,0,(n?Math.PI:0)+(a()-.5)*.5),o.add(c)}return o}function C9(e){e.updateMatrixWorld(!0);let t=e.matrixWorld.clone().invert(),n=new Map;e.traverse(e=>{if(!(e instanceof K))return;let r=e.geometry.clone().applyMatrix4(t.clone().multiply(e.matrixWorld));for(let e of Object.keys(r.attributes))[`position`,`normal`,`uv`].includes(e)||r.deleteAttribute(e);let i=e.material;n.set(i,[...n.get(i)??[],r.index?r.toNonIndexed():r]),e.geometry.dispose()});let r=new U;for(let[e,t]of n){let n=g9(t,!1);if(!n)throw Error(`Não consegui montar o chefe.`);t.forEach(e=>e.dispose()),r.add(cx(n,e))}return r}var w9=e=>C9(new U().add(e)),T9=e=>-.3-.7*e*e,E9=e=>-.47+.62*e*e,eS=(e,t,n,r,i,a)=>{let o=((e-n)/i)**2+((t-r)/a)**2;return Math.exp(-o*o)};function tS({medidas:[e,t,n],pele:r,boca:i,tipo:a}){let o=new i1(1,72,56);o.rotateY(Math.PI/2);let s=o.getAttribute(`position`),c=s.count,l=new Float32Array(c*3),u=new W(r),d=new W,f=(r,i)=>{let o=new Float32Array(c*3);for(let f=0;f<c;f++){let[c,p,m]=[s.getX(f),s.getY(f),s.getZ(f)],h=Math.max(0,-m),g=Math.min(1,h*2.2),_=a===`sorriso`,v=a===`afogado`,y=_||v?eS(c,p,-.36,.18,.25,.23)+eS(c,p,.38,.15,.25,.26):.42*(eS(c,p,-.36,.2,.3,.2)+eS(c,p,.36,.2,.3,.2)),b=v?eS(c,p,0,T9(c)-r*.1,.56,.05+r*.24):_?eS(c,p,0,E9(c)-r*.04,.6,.075+r*.1):eS(c,p,0,-.42-r*.06,.4+r*.1,.2+r*.24),x=eS(c,p,0,-.1,.09,.17),S=eS(c,p,-.5,-.12,.2,.13)+eS(c,p,.5,-.12,.2,.13),C=eS(c,p,-.52,-.42,.17,.26)+eS(c,p,.52,-.42,.17,.26),w=eS(c,p,0,.36,.55,.1),T=Math.sin(p*46+Math.sin(c*7)*1.6)*.006*(1-y),E=1-g*(y*.42+b*.62+x*.1+C*(v?-.12:.13)-S*.1-w*.07)+T,D=Math.max(0,-p-.1),O=_?.18:v?.5:.8,k=1-D*(_?.2:.12);if(o[f*3]=c*e*k*(1-.1*r*D),o[f*3+1]=p*t-D*r*t*O,o[f*3+2]=m*n*E,!i)continue;let A=v?eS(c,p,0,T9(c)-.1,.55,.29)*1.2:b,j=Math.min(1,g*(y*(_?1.1:v?1.3:.85)+A*1.35+x*.5)),ee=Math.max(0,Math.sin(c*19+p*13+Math.sin(p*9)*2)-.86)*2.2;d.copy(u).multiplyScalar((1-j)*(1-g*C*(v?.1:.4)-ee*.5)*(.82+.18*p)),l.set([Math.max(.002,d.r),Math.max(.002,d.g),Math.max(.002,d.b)],f*3)}return o},p=f(i,!0),m=f(1,!1),h=e=>{let t=new wf;return t.setIndex(o.index),t.setAttribute(`position`,new uf(e,3)),t.computeVertexNormals(),t.getAttribute(`normal`)};return o.setAttribute(`position`,new uf(p,3)),o.setAttribute(`normal`,h(p)),o.setAttribute(`color`,new uf(l,3)),o.morphAttributes.position=[new uf(m,3)],o.morphAttributes.normal=[h(m)],cx(o,J(`#ffffff`,{vertexColors:!0,roughness:.42}))}function nS(e,t,n,r){let i=J(`#e9e2cf`,{roughness:.12,emissive:`#4a4436`}),a=J(`#030203`,{roughness:.1});return C9(Z(0,0,0,...[-1,1].flatMap(o=>[l9(r,i,o*e,t,n),l9(r*.36,a,o*e*.97,t,n-r*.74)])))}function rS(e,t,n,r){let i=new U;for(let a=-8;a<=8;a++){let o=a/8*.5,s=t*(.115-Math.abs(a)*.004),c=n*Math.sqrt(1-o*o*1.5)*.98;for(let n of[-1,1]){let a=Y(e*.056,s,.012,r,o*e*.98,t*E9(o)+n*s*.53,c);a.rotation.set(0,-o*.9,o*.9),i.add(a)}}return C9(i)}var iS=e=>e*e*(3-2*e),aS=(e,t,n)=>cx(new o1(new Eh(e.map(e=>new H(...e))),14,t,5),n),oS=1.7,sS=new H,cS=new H;function lS(e,t,n,r,i){let{grupo:a,rosto:o}=e;if(!o)return;a.visible=!0;for(let e of a.children)e.visible=!0;a.scale.setScalar(1),e.presenca?.(1),e.escancarar?.(),e.animar(n,1),t.getWorldDirection(cS),a.rotation.y=t.rotation.y+Math.PI,a.position.set(0,0,0),a.updateMatrixWorld(!0),o.getWorldPosition(sS);let s=1-(1-Math.min(1,r*2.6))**3,c=oS+-1.18*s,l=i?.012*s:0;a.position.set(t.position.x+cS.x*c-sS.x+Math.sin(n*61)*l,t.position.y-.05-sS.y+Math.sin(n*47)*l,t.position.z+cS.z*c-sS.z)}var uS=[[.03,-.16],[.2,-.08],[.25,.08],[.29,.24],[.27,.42],[.24,.56],[.25,.7],[.19,.82],[.07,.9]],dS=e=>{let t=uS.findIndex(([,t])=>t>=e);if(t<=0)return uS[0][0];let[[n,r],[i,a]]=[uS[t-1],uS[t]];return n+(i-n)*(e-r)/(a-r)};function fS(){let e=P(33),t=t=>(e()-.5)*t,n=J(`#56645b`,{roughness:.34}),r=J(`#26302c`,{roughness:.2}),i=J(`#020303`,{roughness:.5}),a=[J(`#141c2e`,{roughness:.4}),J(`#b9b39c`,{roughness:.45})],o=Z(0,1.02,0),s=Array.from({length:11},(e,t)=>-.16+t*.08),c=s.slice(1).map((e,t)=>p9([0,.25,.5,.75,1].map(n=>s[t]+(e-s[t])*n).map(e=>[dS(e),e]),a[t%2])),l=p9([0,.2,.4,.6,.8,1].map(e=>.64+.26*e).map(e=>[dS(e),e]),n);for(let e of[...c,l])e.scale.z=.74,h9(e,.016,13);let u=[-1,1].flatMap(e=>[-.17,.17].map(t=>Y(.055,.26,.012,a[0],e*.12,.72,t))),d=Array.from({length:6},(e,t)=>l9(.024,n,0,.62+t*.055,.17-t*.017)),f=C9(Z(0,0,0,...c,l,...u,...d)),[p,m]=[J(`#a8566a`,{roughness:.3}),J(`#c9c0a2`,{roughness:.35})],h=C9(Z(0,0,0,...Array.from({length:8},(e,t)=>{let n=cx(new a1(.36,.085,12,7,Math.PI/4),t%2?m:p);return n.rotation.set(Math.PI/2,0,t*Math.PI/4),n})));h.position.y=.2;let g=[-1,1].map(e=>({lado:e,...b9(e,.26,.76,.68,n,C9(y9(n,r,1.55)))})),_=[-1,1].map(e=>{let t=Z(0,-.5,0,cx(new i1(1,14,10).scale(.075,.035,.19),n,0,-.02,-.1)),r=Z(0,-.5,0,f9(.5,.07,.045,n),t);return{coxa:Z(e*.13,0,0,f9(.5,.115,.07,n),r),canela:r,pe:t}}),[v,y,b]=[.17,.215,.19],x=tS({medidas:[v,y,b],pele:`#56645b`,boca:.5,tipo:`afogado`}),S=J(`#9fb0a8`,{roughness:.15,emissive:`#7d968f`,emissiveIntensity:.7}),C=C9(Z(0,0,0,...[-1,1].map(e=>l9(.0125,S,e*.061,.032,-.108)))),w=J(`#8d8461`,{roughness:.3}),T=n=>{let r=new U;for(let i=-7;i<=7;i++){let a=i/7*.44,o=.026+e()*.02,s=T9(a)+(n>0?.11:-.36),c=cx(new mh(n>0?.0065:.002,n>0?.002:.0065,o,6),w,a*v,y*s-n*o*.4,-b*Math.sqrt(Math.max(.1,1-a*a-s*s))*.84);c.rotation.set(t(.2),0,t(.35)),r.add(c)}return C9(r)},E=T(1),D=T(-1),O=Array.from({length:84},(n,r)=>{let a=r/84*Math.PI*2+t(.1),[o,s]=[Math.sin(a),Math.cos(a)],c=s<-.45;if(c&&(Math.abs(o)<.5?r%4!=0:r%3==0))return[];let l=-.24-e()*.4,u=1.02+e()*.07;return[aS([[o*.03,y+.004,s*.03],[o*v*.78,y*.74,s*b*.82],[o*v*u,.03+t(.03),s*b*u],[o*v*u+t(.05),l,s*b*(c?1.04:1.12)+t(.03)]],.0028+e()*.0042,i)]}).flat();O.push(cx(new i1(1,28,10,0,Math.PI*2,0,.72).scale(v*1.04,y*1.03,b*1.04),i));let k=Z(0,.19,-.04,x,C,E,D,C9(Z(0,0,0,...O))),A=Z(0,.86,0,f9(.24,.07,.09,n).translateY(.17),k);o.add(f,h,...g.map(e=>e.ombro),A,..._.map(e=>e.coxa));let j=new ym(new i1(.013,6,5),J(`#d5f2f4`,{roughness:.05,metalness:.3}),14);j.frustumCulled=!1;let ee=Z(0,0,0,o,j),M=new xl,N=0;return{grupo:ee,rosto:k,nadar:e=>void(N=e),escancarar:()=>void(N=0),animar(e,t){let n=1-N,r=Math.sin(e*(1.7+t*4.6)),i=Math.sin(e*1.1)*.03;f.scale.set(1+i,1,1+i),o.position.y=.13*N+n*(1.02-t*.08-Math.abs(r)*.04),o.rotation.set(-1.42*N-n*(.12+t*.34),r*.08,r*(.05+N*.1)),_.forEach(({coxa:e,canela:i,pe:a},o)=>{let s=r*(o?-1:1);e.rotation.x=n*(s*(.16+t*.42)+.14+t*.3)+N*s*.2,i.rotation.x=-n*(.2+Math.max(0,-s)*(.2+t*.6))-N*.12,a.rotation.x=-N*1.1}),g.forEach(({lado:r,ombro:i,antebraco:a},o)=>{let s=Math.sin(e*1.7+o*Math.PI);i.rotation.x=n*(.1+t*1.3+v9(e,o+2)*.2)+N*(2.35+s*.5),i.rotation.z=r*(.16+t*.1+N*.28),a.rotation.x=.25+t*.4+N*(.2-s*.25)}),A.rotation.x=N*.72+n*.05,k.rotation.set(N*.6+n*(.06+t*.28),0,Math.sin(e*.45)*.3*(1-t*.6)+v9(e,3)*.3);let a=Math.min(1,t*(.9+.1*Math.sin(e*8)));if(x.morphTargetInfluences[0]=a,D.position.y=-a*.075,h.rotation.y=Math.sin(e*.5)*.2,j.visible=n>.5,j.visible){for(let n=0;n<14;n++){let r=(e*.7+n*.173)%1;j.setMatrixAt(n,M.makeTranslation(Math.sin(n*2.4)*.34,1.7*(1-r*r),Math.cos(n*2.4)*.3-t*.15))}j.instanceMatrix.needsUpdate=!0}}}}var pS=[{andar:`Dream Core`,nome:`O Vizinho`,texto:`Bate três vezes. Só quer que você abra.`,altura:3,criar:function(){let e=J(`#120c14`,{roughness:.95}),t=J(`#8a7f86`,{roughness:.5}),n=J(`#cfc3a6`,{roughness:.4}),r=J(`#0d090e`,{roughness:.25}),i=Z(0,1.3,0),a=p9([[.02,-.1],[.17,0],[.1,.3],[.23,.68],[.17,.84],[.05,.9]],e);a.scale.z=.66,h9(a,.03,5);let o=C9(Z(0,0,0,a,...[.36,.45,.54,.63].map((e,t)=>{let r=cx(new a1(.13+t*.026,.011,6,24,Math.PI*1.25),n,0,e,-.02);return r.rotation.set(Math.PI/2,0,Math.PI*1.875),r.scale.y=.72,r}))),s=x9(16,.17,.1,.8,e,11),c=[-1,1].map(e=>({lado:e,...b9(e,.25,.76,.86,t,C9(y9(t,r,1.5)))})),l=[-1,1].map(n=>{let i=Z(0,-.66,0,cx(new i1(1,14,10).scale(.055,.04,.2),r,0,-.02,-.12)),a=Z(0,-.64,0,f9(.66,.04,.024,t),i);return{coxa:Z(n*.11,0,0,f9(.64,.07,.04,e),a),canela:a,pe:i}}),[u,d,f]=[J(`#6f655b`,{roughness:1}),J(`#260b10`,{roughness:.9,flatShading:!0}),J(`#050305`,{roughness:1})],p=new U;p.add(Y(.62,.03,.54,u,0,-.24,0),Y(.62,.56,.03,f,0,.04,.25),...[-1,1].flatMap(e=>[Y(.03,.56,.5,u,e*.3,.04,0),Y(.026,.54,.46,f,e*.275,.04,0),Y(.12,.56,.03,u,e*.245,.04,-.25),Y(.085,.11,.02,f,e*.243,.14,-.262),Y(.1,.012,.012,n,e*.243,.14,-.276),Y(.012,.13,.012,n,e*.243,.14,-.276)]),Y(.62,.08,.03,u,0,.29,-.25),Y(.1,.28,.1,f,.2,.52,.08));for(let e=0;e<7;e++)p.add(Y(.635,.006,.515,f,0,-.18+e*.075,.012));let m=d9(.55,.36,d,.02,.49,0,4);m.rotation.set(.05,Math.PI/4,-.12),p.add(m);let h=Z(-.18,.01,-.255,C9(Z(0,0,0,Y(.36,.48,.028,J(`#3d1218`,{roughness:.7}),.18,0,0),Y(.24,.15,.01,f,.18,.11,-.016),Y(.24,.15,.01,f,.18,-.12,-.016),l9(.016,n,.32,0,-.03)))),g=tS({medidas:[.15,.205,.17],pele:`#b39a8e`,boca:.35,tipo:`sorriso`}),_=Z(0,.02,0,g,rS(.15,.205,-.125,J(`#d9cda6`,{roughness:.25})),nS(.054,.034,-.108,.029)),v=cx(new mh(.045,.06,.42,14).rotateX(Math.PI/2).translate(0,-.05,.24),t);_.add(v);let y=Z(0,1.16,-.06,C9(p),h,_),b=Z(0,.84,0,cx(new mh(.04,.055,.32,12).translate(0,.1,-.02),t));b.rotation.x=-.2,i.add(o,...s.tiras,...c.map(e=>e.ombro),b,y,...l.map(e=>e.coxa));let x=new iv(`#ff8a3c`,1.1,5,2);x.position.set(0,2.2,-.62);let S=Z(0,0,0,i,x),C=0,w=0;return{grupo:S,rosto:_,animar(e,t){let n=Math.min(.1,Math.max(0,e-w));w=e;let r=Math.max(0,Math.sin(e*.55))**3*.34,a=t>.6?1:r;C+=(a-C)*Math.min(1,n*(a>.9?3.2:1.6));let o=iS(Math.min(1,Math.max(0,C)));h.rotation.y=o*2.25,_.position.set(Math.sin(e*.9)*.012,.02+o*.01,.1-o*.47),_.rotation.set(.12*o,0,Math.sin(e*.7)*.18+v9(e,1)*.5*t),_.visible=o>.02,g.morphTargetInfluences[0]=Math.min(1,Math.max(0,t-.3)*1.45);let u=Math.sin(e*(2.2+t*6));i.position.y=1.3-Math.abs(u)*.05*t-t*.06,i.rotation.set(-.1-t*.3,0,u*.05),l.forEach(({coxa:e,canela:n,pe:r},i)=>{let a=u*(i?-1:1);e.rotation.x=a*(.12+t*.6)+.1+t*.25,n.rotation.x=-.18-Math.max(0,-a)*(.2+t*.85),r.rotation.x=.08-a*t*.3}),c.forEach(({lado:n,ombro:r,antebraco:i},a)=>{r.rotation.x=.04+t*1.08+Math.sin(e*1.1+a*3)*.07+v9(e,a+2)*.25,r.rotation.z=n*(.12+t*.3),i.rotation.x=.14+t*.42+v9(e,a)*.3}),y.rotation.set(.1+t*.26,0,Math.sin(e*.6)*.2*(1-t*.6)+v9(e,1)*.35),x.color.setHSL(.07-o*.045,1,.6),s.balancar(e,t)},escancarar:()=>void(C=1),bater(e){let t=e%2.8;c[1].ombro.rotation.x=1.45+(t<1.1?Math.abs(Math.sin(t*8.5))*.35:0),c[1].antebraco.rotation.x=.35}}}},{andar:`Backroom`,nome:`O Zumbido`,texto:`Não tem olhos. Ouve a lâmpada falhar.`,altura:2.5,criar:function(){let e=P(22),t=t=>(e()-.5)*t,n=J(`#241d17`,{roughness:.34}),r=J(`#4a3f31`,{roughness:.5}),i=J(`#0b0a09`,{roughness:.55}),a=J(`#0a0807`,{roughness:.2}),o=Z(0,1.18,0),s=p9([[.02,-.12],[.15,-.04],[.085,.2],[.1,.36],[.2,.68],[.17,.82],[.05,.9]],n);s.scale.z=.62,h9(s,.026,9);let c=[.34,.42,.5,.58,.66].map((e,t)=>{let n=cx(new a1(.112+t*.019,.012,6,24,Math.PI*1.35),r,0,e,0);return n.rotation.set(Math.PI/2-.12,0,Math.PI*1.825),n.scale.y=.72,n}),l=Array.from({length:9},(e,t)=>l9(.027-Math.abs(t-5)*.0016,r,0,.02+t*.094,.055+Math.sin(t*.38)*.065)),u=Array.from({length:11},(n,r)=>{let a=(r%2?1:-1)*(.03+e()*.13);return aS([[a,.72+t(.2),.08],[a*1.8+t(.1),.35,.24+e()*.1],[a*2.2,-.5+t(.3),.26+t(.12)],[a*2.6+t(.2),-1.12,.3+e()*.42]],.006+e()*.007,i)}),d=C9(Z(0,0,0,s,...c,...l,...u)),f=[-1,1].map(e=>({lado:e,...b9(e,.21,.74,.84,n,C9(y9(n,a,1.75)))})),p=[-1,1].map(e=>{let t=Z(0,-.58,0,cx(new i1(1,14,10).scale(.045,.034,.17),n,0,-.01,-.1)),r=Z(0,-.58,0,f9(.58,.036,.022,n),t);return{coxa:Z(e*.09,0,0,f9(.58,.062,.036,n),r),canela:r,pe:t}}),m=tS({medidas:[.15,.225,.19],pele:`#7d6845`,boca:.1,tipo:`goela`}),h=new lp({color:`#fff3c0`}),g=new K(new fh(.017,.12,4,10),h);g.position.set(0,-.12,-.098);let _=J(`#c9b98c`,{roughness:.3}),v=S9(.13,11,!0,_,4);v.position.set(0,-.052,-.142);let y=S9(.12,10,!1,_,7);y.position.set(0,-.15,-.125);let b=w9(y),x=Array.from({length:16},(n,r)=>{let a=r/16*Math.PI+t(.2),[o,s]=[Math.cos(a)*.12,Math.sin(a)*.12+.03];return aS([[o*.5,.2,s*.6],[o*1.25,.12,s*1.2],[o*1.45+t(.04),-.1,s*1.5],[o*1.3+t(.08),-.36-e()*.3,s*1.6]],.004+e()*.004,i)}),S=Z(0,.2,-.05,m,g,w9(v),b,C9(Z(0,0,0,...x))),C=Z(0,.86,0,f9(.3,.036,.048,n).translateY(.24),S);o.add(d,...f.map(e=>e.ombro),C,...p.map(e=>e.coxa));let w=Z(0,0,0,o),T=new Set;w.traverse(e=>{e instanceof K&&T.add(e.material)});for(let e of T)e.transparent=!0;return{grupo:w,rosto:S,presenca(e){for(let t of T)t.opacity=e},animar(e,t){let n=Math.sin(e*(2+t*6.4));o.position.y=1.18-t*.1-Math.abs(n)*.035*t,o.rotation.set(-.16-t*.42,n*.09,n*.04),p.forEach(({coxa:e,canela:r,pe:i},a)=>{let o=n*(a?-1:1);e.rotation.x=o*(.18+t*.6)+.2+t*.45,r.rotation.x=-.26-Math.max(0,-o)*(.2+t*.9)-t*.16,i.rotation.x=.1-o*t*.25}),f.forEach(({lado:n,ombro:r,antebraco:i},a)=>{r.rotation.x=.2+t*1.55+Math.sin(e*.8+a*2.6)*.09+v9(e,a+1)*.2,r.rotation.z=n*(.1+t*.06),i.rotation.x=.22+t*.5+v9(e,a+3)*.3}),C.rotation.x=-.28+t*.1;let r=v9(e,2)*.35;S.rotation.set(.42+t*.32,Math.sin(e*.43)*.22*(1-t),Math.sin(e*.37)*.42*(1-t*.7)+r),m.morphTargetInfluences[0]=Math.min(1,t*(.86+.14*Math.sin(e*11))),g.position.y=-.12-t*.05,b.position.y=-t*.13,h.color.setRGB(1,.92,.66).multiplyScalar(.5+t*1.3+.25*Math.sin(e*4.1))}}}},{andar:`Pool Room`,nome:`O Banhista`,texto:`Não enxerga. Ouve a água se mexer.`,altura:2.4,criar:fS},{andar:`Liminal Space`,nome:`O Passageiro`,texto:`Só anda quando ninguém olha.`,altura:2.8,criar:function(){let e=J(`#242a38`,{roughness:.7}),t=J(`#e6d3c8`,{roughness:.45}),n=J(`#050304`),r=p9([[.16,1.15],[.19,1.4],[.3,1.95],[.22,2.08],[.06,2.12]],e);r.scale.z=.6;let i=l9(.2,t,0,0,0);i.scale.set(.85,1.75,.85);let a=l9(.07,n,0,-.08,-.15);a.scale.set(.45,2.6,.5);let o=Z(0,2.48,0,i,a,Z(0,.04,-.175,S9(.05,3,!0,J(`#efe8da`),4))),s=[-.12,.12].map(t=>Z(t,1.18,0,f9(1.12,.085,.05,e),Y(.12,.07,.3,n,0,-1.15,-.07))),c=Z(0,-.72,0,Y(.14,.36,.52,J(`#5a3a24`),0,-.2,0)),l=[-1,1].map(r=>b9(r,.31,1.98,.72,e,r>0?c:y9(t,n,1)));return{grupo:Z(0,0,0,r,o,...s,...l.map(e=>e.ombro),Y(.09,.55,.03,J(`#8c1f2a`),0,1.68,-.17)),animar(e,t){o.rotation.z=.35+v9(e,4)*.6,a.scale.y=2.6+t*1.6+Math.sin(e*.7)*.2,l[0].ombro.rotation.x=t*1.4,l[0].antebraco.rotation.x=t*.4}}}},{andar:`Kid Core`,nome:`O Animador`,texto:`A festa acabou. Ele não sabe.`,altura:3.4,criar:function(){let e=[`#b5243a`,`#c78a12`,`#2b56a8`,`#2d8b57`,`#7b3a9e`].map(e=>J(e,{roughness:.18,metalness:.15})),t=J(`#030203`),n=P(55),r=Array.from({length:34},(t,r)=>{let i=.25+r/34*1.65,a=l9(.14+n()*.13,e[r%5],(n()-.5)*.42,i,(n()-.5)*.3);return a.scale.set(1,.8+n()*.6,1),a}),i=Z(0,2.22,0,l9(.42,J(`#d9c9bd`,{roughness:.2})),...[-.15,.15].map(e=>l9(.085,t,e,.08,-.36)),...[-.15,.15].map(e=>l9(.016,m9(`#ff3b3b`,3),e,.08,-.455))),a=cx(new a1(.25,.03,8,30,Math.PI),t,0,-.06,-.37);a.rotation.z=Math.PI,i.add(a,Z(0,-.2,-.39,S9(.36,11,!0,J(`#f3ead2`),6)));let o=[-1,1].map(n=>b9(n,.34,1.75,n>0?.55:.85,e[(n+3)%5],y9(t,t,1.2))),s=u9(.008,.9,t,.5,2.75,0);return{grupo:Z(0,0,0,...r,i,...o.map(e=>e.ombro),s,l9(.17,e[0],.5,3.3,0)),animar(e,t){r.forEach((t,n)=>t.position.z=Math.sin(e*1.4+n)*.03),i.rotation.z=Math.sin(e*1.1)*.2+v9(e,5)*.7,o.forEach(({ombro:n},r)=>n.rotation.x=t*1.5+Math.sin(e*2+r*3)*.2)}}}},{andar:`Nostalgia Core`,nome:`Quem Chama Para o Jantar`,texto:`Usa a voz de quem você ama.`,altura:2.4,criar:function(){let e=J(`#5a3b3a`,{roughness:1}),t=J(`#6e5750`,{roughness:.8}),n=J(`#000000`),r=p9([[.55,.02],[.4,.45],[.17,1.15],[.27,1.55],[.18,1.72],[.05,1.76]],e),i=l9(.09,n,0,-.06,-.17);h9(r,.045,17);let a=[-.07,.07].map(e=>l9(.022,m9(`#ffe9c4`,1.8),e,.05,-.185)),o=Z(0,1.98,0,l9(.2,t),l9(.11,n,0,.19,.1),i,...a,Z(0,-.01,-.235,S9(.11,6,!0,J(`#d8cdbd`),12))),s=Z(0,-.1,0,u9(.02,.8,J(`#8b8f98`,{metalness:.9,roughness:.3}),0,-.45,0),l9(.11,J(`#8b8f98`,{metalness:.9,roughness:.3}),0,-.92,0)),c=[-1,1].map(e=>b9(e,.3,1.6,.78,t,e>0?s:y9(t,n,1.25))),l=Y(.34,.75,.04,J(`#cfc4ae`),0,.85,-.31);return l.rotation.x=.17,{grupo:Z(0,0,0,r,l,o,...c.map(e=>e.ombro)),animar(e,t){let n=Math.max(0,Math.sin(e*1.2));i.scale.set(1,1+n*1.6+t,1),o.rotation.z=-.3+v9(e,6)*.3,c[0].ombro.rotation.x=.4+n*1.1+t*.4,c[0].antebraco.rotation.x=.5+n*.6}}}},{andar:`Surreal Core`,nome:`O Olho que Caminha`,texto:`Parar de olhar não adianta.`,altura:3.1,criar:function(){let e=J(`#d8d2c4`,{roughness:.4}),t=l9(.55,J(`#ece2d8`,{roughness:.12})),n=l9(.27,J(`#7a1420`,{roughness:.15,emissive:`#3a0008`}),0,0,-.36),r=l9(.14,J(`#000000`,{roughness:.05}),0,0,-.55);r.scale.set(.45,1.2,.6);let i=Z(0,2.5,0,t,n,r),a=[0,1,2,3].map(t=>{let n=t/4*Math.PI*2+Math.PI/4,r=Z(0,-1.05,0,f9(2.05,.05,.008,e)),i=Z(0,0,0,f9(1.05,.08,.05,e),r),a=Z(Math.sin(n)*.3,2.3,Math.cos(n)*.3,i);return a.rotation.y=n,i.rotation.x=-1.35,r.rotation.x=1.2,{cima:i,baixo:r}});return{grupo:Z(0,0,0,i,...a.map(e=>e.cima.parent)),animar(e,t){i.position.y=2.5+Math.sin(e*1.7)*.08,i.rotation.y=Math.sin(e*.6)*.35*(1-t)+v9(e,2)*.3,r.scale.set(.45+t*.5,1.2,.6),a.forEach(({cima:n,baixo:r},i)=>{let a=Math.max(0,Math.sin(e*(2+t*5)+i*Math.PI*.5));n.rotation.x=-1.35-a*.25,r.rotation.x=1.2+a*.3})}}}},{andar:`Soft Dream Core`,nome:`O Sono`,texto:`Se você fechar os olhos, ele abre os dele.`,altura:2.6,criar:function(){let e=J(`#b7b3cf`,{roughness:1,emissive:`#22203a`}),t=J(`#141225`),n=P(88),r=Array.from({length:30},()=>l9(.18+n()*.26,e,(n()-.5)*.9,1.1+n()*1.2,(n()-.5)*.6)),i=Array.from({length:9},()=>{let e=cx(new a1(.08,.012,6,18,Math.PI),t,(n()-.5)*.9,1.3+n()*.9,-.55);return e.rotation.z=Math.PI+(n()-.5)*.4,e}),a=l9(.07,m9(`#e8f0ff`,3),.05,1.85,-.58),o=[-1,1].map(n=>b9(n,.6,1.6,.7,e,y9(J(`#e7e3f2`),t,1.3))),s=d9(.4,1.1,e,0,.62,0,16);s.rotation.x=Math.PI;let c=Z(0,0,0,...r,...i,a,...o.map(e=>e.ombro),s);return{grupo:c,animar(e,t){c.position.y=Math.sin(e*.9)*.1,r.forEach((t,n)=>t.scale.setScalar(1+Math.sin(e*1.2+n)*.07)),a.visible=t>.3||e%4<1.2,o.forEach(({ombro:n,antebraco:r},i)=>{n.rotation.x=.5+Math.sin(e*.8+i*2.5)*.5+t*.7,r.rotation.x=.4})}}}},{andar:`Analog Horror`,nome:`O Locutor`,texto:`Aparece na televisão antes de aparecer atrás de você.`,altura:3,criar:function(){let e=J(`#2a2522`,{roughness:.75}),t=J(`#050505`),n=m9(`#9fc4c9`,1.3),r=p9([[.2,1.05],[.22,1.35],[.34,1.82],[.2,1.95],[.05,1.98]],e);r.scale.z=.62;let i=Y(.5,.02,.005,t,0,0,-.335),a=Z(0,2.34,0,Y(.78,.6,.6,J(`#4a3b2c`,{roughness:.5})),Y(.58,.46,.04,n,-.06,0,-.3),...[-.2,.08].map(e=>l9(.05,t,e,.09,-.32)),Z(-.06,-.07,-.325,Y(.44,.1,.01,t),Z(0,.05,-.006,S9(.44,14,!0,n,9))),i,...[-1,1].map(e=>{let t=u9(.008,.55,J(`#c9ccd6`,{metalness:.9}),e*.18,.55,0);return t.rotation.z=-e*.55,t})),o=[-.13,.13].map(n=>Z(n,1.08,0,f9(1.02,.09,.055,e),Y(.13,.07,.3,t,0,-1.05,-.07))),s=[-1,1].map(n=>b9(n,.36,1.85,.6,e,y9(J(`#8d8f92`),t,1))),c=new iv(`#a8dce6`,3,5,2);return c.position.set(0,2.34,-.6),{grupo:Z(0,0,0,r,a,...o,...s.map(e=>e.ombro),c),animar(e,t){n.emissiveIntensity=1.1+Math.abs(Math.sin(e*23))*.35,i.position.y=e*.45%1*.44-.22,a.rotation.z=v9(e,7)*.35,s[0].ombro.rotation.x=.7+t*.8+Math.sin(e)*.15,s[0].antebraco.rotation.x=1.1}}}},{andar:`Weed Core`,nome:`O Jardineiro`,texto:`Dorme de pé. Respira a neblina.`,altura:2.8,criar:function(){let e=J(`#3a3a24`,{roughness:1,flatShading:!0}),t=J(`#24502a`,{roughness:.9,flatShading:!0}),n=P(100),r=p9([[.5,.6],[.62,1.2],[.85,1.9],[.55,2.35],[.1,2.5]],e);r.rotation.x=-.22,h9(r,.11,7);let i=Array.from({length:70},()=>{let e=n()*Math.PI*2,r=1.3+n()*1.3,i=d9(.09+n()*.1,.35+n()*.25,t,Math.sin(e)*.72,r,Math.cos(e)*.55,4);return i.rotation.set(n()*3,n()*3,n()*3),i}),a=m9(`#7dffb0`,2),o=Array.from({length:7},(t,r)=>Z((n()-.5)*1.3,2.05+n()*.4,.1+n()*.4,u9(.03,.14,e),d9(.11+r%3*.03,.1,a,0,.13,0,14))),s=Z(0,2.2,-.65,l9(.3,e),...[-.1,.1].map(e=>l9(.035,m9(`#d6ff4a`,3),e,.03,-.28)),Z(0,-.13,-.25,S9(.3,6,!0,J(`#8b7a4a`),3))),c=x9(18,.55,1.75,1.3,t,44),l=[-1,1].map(t=>b9(t,.8,2.05,1.05,e,y9(e,e,2.2))),u=[-.34,.34].map(t=>Z(t,.75,0,f9(.7,.24,.18,e)));return{grupo:Z(0,0,0,r,...i,...o,s,...c.tiras,...l.map(e=>e.ombro),...u),animar(e,t){let n=Math.sin(e*.7);r.scale.set(1+n*.03,1,1+n*.04),s.position.y=2.2+n*.04,s.rotation.z=Math.sin(e*.35)*.2,a.emissiveIntensity=1.4+Math.sin(e*2.2)*.8,l.forEach(({ombro:n,antebraco:r},i)=>{n.rotation.x=.25+t*1.1+Math.sin(e*.6+i*3)*.12,r.rotation.x=.35}),c.balancar(e,t)}}}},{andar:`Dark Fantasy`,nome:`O Porteiro`,texto:`Guarda todas as portas. Inclusive a sua.`,altura:4.2,criar:function(){let e=J(`#14101c`,{roughness:.95}),t=J(`#7a6a48`,{metalness:.85,roughness:.35}),n=J(`#cbbfa8`,{roughness:.45}),r=p9([[.75,.02],[.5,.9],[.32,1.8],[.55,2.35],[.3,2.55],[.05,2.6]],e),i=cx(new i1(.36,24,18,0,Math.PI*2,0,Math.PI*.72),J(`#14101c`,{side:2}),0,2.85,0);i.rotation.x=.55;let a=l9(.26,J(`#000000`),0,2.8,-.02),o=[-1,1].map(e=>cx(new o1(new Eh([new H(e*.22,3.05,0),new H(e*.55,3.3,.05),new H(e*.62,3.75,-.1),new H(e*.4,4.1,-.25)]),24,.055,8),n)),s=m9(`#ff2f4a`,2.6),c=l9(.2,J(`#e8ddd0`,{roughness:.15}),0,2.05,-.3),l=l9(.085,s,0,2.05,-.47),u=Y(.025,.14,.02,J(`#000000`),0,2.05,-.555),d=Z(.46,1.5,-.3,cx(new a1(.2,.018,8,28),t)),f=Array.from({length:11},(e,n)=>{let r=Z((n-5)*.035,-.19,n%3*.02,u9(.009,.3+n%4*.07,t,0,-.17,0),Y(.05,.02,.008,t,.025,-.34,0));return d.add(r),r}),p=[-1,1].map(t=>b9(t,.55,2.35,1.05,e,y9(n,e,2))),m=x9(24,.68,.55,.55,e,111),h=new iv(`#ff3050`,4,7,2);return h.position.set(0,2.05,-.8),{grupo:Z(0,0,0,r,i,a,...o,c,l,u,d,...p.map(e=>e.ombro),...m.tiras,h),animar(e,t){l.position.x=Math.sin(e*.8)*.05*(1-t),u.position.x=l.position.x,s.emissiveIntensity=2.2+Math.sin(e*3)*.6+t,f.forEach((n,r)=>n.rotation.z=Math.sin(e*2.4+r*.6)*(.1+t*.25)),p.forEach(({ombro:n,antebraco:r},i)=>{n.rotation.x=.15+t*1.2+Math.sin(e*.5+i*3)*.08,r.rotation.x=.3+t*.3}),m.balancar(e,t)}}}}].map(e=>({...e,criar:()=>{let t=e.criar();return t.grupo.add(sx(.75)),t}})),mS=.92,hS=.42,gS=.42,_S=.08000000000000002,vS=.08,yS={andar:.5,correr:.8,agachar:.32},bS=(e,t)=>t?yS.agachar:e?yS.correr:yS.andar,xS=e=>Math.asin(.94*Math.sin(e))/Math.asin(.94);function SS(e,t,n){let r=e+t+n,i=Math.max(-.18*Math.sin(r),vS*Math.sin(r));return hS*Math.cos(e)+gS*Math.cos(e+t)+_S*Math.cos(r)+i}var CS=e=>Math.max(SS(e.quadrilE,e.joelhoE,e.tornozeloE),SS(e.quadrilD,e.joelhoD,e.tornozeloD))-mS;function wS({fase:e,movendo:t,correndo:n,agachado:r,tempo:i,pitch:a},o={}){let s=t&&n&&!r,c=t?bS(n,r):0,l=xS(e),u=Math.cos(e),d=+!!r,f=t?0:Math.sin(i*1.6),p=e=>{let t=c*l*e,n=t+d,r=c*(s?1.75:1.4)*Math.max(0,u*e),i=-(.05+(s?.2:0)+r+d*1.8);return{quadril:n,joelho:i,tornozelo:t*(t>0?.4:.75)-r*.5-n-i}},m=p(1),h=p(-1),g=c*l*(s?.95:.75),_=e=>(s?1.25:.24)+c*.45*Math.max(0,-l*e)+d*.55,v=-((s?.22:t?.07:.015)+d*.45)+f*.006;return o.quadrilE=m.quadril,o.quadrilD=h.quadril,o.joelhoE=m.joelho,o.joelhoD=h.joelho,o.tornozeloE=m.tornozelo,o.tornozeloD=h.tornozelo,o.ombroE=-g+d*.4+f*.015,o.ombroD=g+d*.4+f*.015,o.cotoveloE=_(1),o.cotoveloD=_(-1),o.tronco=v,o.torcao=c*l*.24,o.gingado=t?u*(s?.035:.05):Math.sin(i*.55)*.012,o.cabeca=a*.55-v*.9,o.voo=s?.05*l*l:0,o.altura=CS(o)+o.voo,o}var TS=new H;function ES(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;TS.copy(t),TS[r]=0,TS.normalize();let l=.5*o/(o+s),u=1-TS.angleTo(e)/c;return Math.sign(TS[n])===1?u*l:s/(o+s)+l+l*(1-u)}var eC=class e extends dh{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new H,c=new H,l=new H(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new H,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=ES(m,c,`z`,`y`,i,n),f[a+1]=1-ES(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-ES(m,c,`z`,`y`,i,n),f[a+1]=1-ES(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-ES(m,c,`x`,`z`,i,e),f[a+1]=ES(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-ES(m,c,`x`,`z`,i,e),f[a+1]=1-ES(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-ES(m,c,`x`,`y`,i,e),f[a+1]=1-ES(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=ES(m,c,`x`,`y`,i,e),f[a+1]=1-ES(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function tC(e){for(;;){let t=e.next();if(t.done)return t.value}}var nC=32;function rC(e,t,n,r,i,a){let o=P(i),s=Float32Array.from({length:n*r},()=>o()),c=new Uint16Array(t),l=new Uint16Array(t),u=new Float64Array(t);for(let e=0;e<t;e++){let r=e/t*n,i=Math.floor(r),a=r-i;c[e]=i,l[e]=(i+1)%n,u[e]=a*a*(3-2*a)}for(let i=0,o=0;i<t;i++){let d=i/t*r,f=Math.floor(d),p=d-f,m=p*p*(3-2*p),h=f*n,g=(f+1)%r*n;for(let n=0;n<t;n++,o++){let t=c[n],r=l[n],i=u[n],d=s[h+t],f=s[g+t],p=d+(s[h+r]-d)*i,_=f+(s[g+r]-f)*i;e[o]+=Math.fround(p+(_-p)*m)*a}}}function iC(e,t,n,r){let i=new Float32Array(e*e);return rC(i,e,t,n,r,1),i}var aC=(...e)=>tC(oC(...e));function*oC(e,t,n,r,i){let a=new Float32Array(e*e),o=.5,s=0;for(let c=0;c<r;c++){let[r,l]=[t*2**c,n*2**c];if(Math.max(r,l)>e)break;rC(a,e,r,l,i+c*101,o),yield,s+=o,o*=.5}for(let e=0;e<a.length;e++)a[e]/=s;return a}function*sC(e,t,n){let r=P(n),i=Float64Array.from({length:t*t*3},()=>r()),a=new Float32Array(e*e),o=new Float32Array(e*e),s=new Float64Array(9),c=new Float64Array(9),l=new Float64Array(9);for(let n=0,r=0;n<e;n++){n%nC===0&&(yield);let u=n/e*t,d=Math.floor(u),f=-1;for(let n=0;n<e;n++,r++){let p=n/e*t,m=Math.floor(p);if(m!==f){f=m;for(let e=0;e<9;e++){let n=e%3-1,r=Math.floor(e/3)-1,a=((d+r+t)%t*t+(m+n+t)%t)*3;s[e]=m+n+i[a],c[e]=d+r+i[a+1],l[e]=i[a+2]}}let h=9,g=0;for(let e=0;e<9;e++){let t=s[e]-p,n=c[e]-u,r=t*t+n*n;r<h&&(h=r,g=e)}a[r]=Math.min(1,Math.sqrt(h)),o[r]=l[g]}}return{distancia:a,tom:o}}var cC=(...e)=>tC(lC(...e));function*lC(e,t,n){let r=new Uint8Array(t*t*4);for(let i=0;i<t;i++){i%nC===0&&(yield);let a=(i+1)%t*t,o=(i-1+t)%t*t;for(let s=0;s<t;s++){let c=(e[i*t+(s-1+t)%t]-e[i*t+(s+1)%t])*n,l=(e[o+s]-e[a+s])*n,u=1/Math.sqrt(c*c+l*l+1),d=(i*t+s)*4;r[d]=(c*u*.5+.5)*255,r[d+1]=(l*u*.5+.5)*255,r[d+2]=(u*.5+.5)*255,r[d+3]=255}}return r}var uC=[`raiz`,`coluna`,`peito`,`folego`,`cabeca`,`etiqueta`,`ombroE`,`antebracoE`,`maoE`,`ombroD`,`antebracoD`,`maoD`,`coxaE`,`canelaE`,`peE`,`coxaD`,`canelaD`,`peD`],dC=.28,fC=.7,pC=.16,mC=[.18,1.415,0],hC=.095;function gC(){let e=Object.fromEntries(uC.map(e=>[e,Object.assign(new om,{name:e})])),t=(t,n,r,i,a=0)=>{e[t].position.set(r,i,a),e[n].add(e[t])};e.raiz.position.y=mS,t(`coluna`,`raiz`,0,.09),t(`peito`,`coluna`,0,.21),t(`folego`,`peito`,0,.08),t(`cabeca`,`peito`,0,.3),t(`etiqueta`,`peito`,-.1,-.13,.262);for(let[n,r]of[[`E`,-1],[`D`,1]])t(`ombro${n}`,`peito`,r*mC[0],mC[1]-1.22),t(`antebraco${n}`,`ombro${n}`,0,-.28),t(`mao${n}`,`antebraco${n}`,0,-.25),t(`coxa${n}`,`raiz`,r*hC,0),t(`canela${n}`,`coxa${n}`,0,-hS),t(`pe${n}`,`canela${n}`,0,-gS),e[`ombro${n}`].rotation.z=r*fC,e[`coxa${n}`].rotation.z=r*pC;return e.raiz.updateMatrixWorld(!0),e}function _C(e,t,n){let r=0;for(;r<e.length-2&&t>e[r+1][0];)r++;let a=e[r],o=e[r+1];return a[n]+(o[n]-a[n])*i(a[0],o[0],t)}var vC=[[.82,.172,.13],[.92,.176,.136],[1.02,.158,.124],[1.1,.172,.136],[1.28,.186,.142],[1.4,.17,.126],[1.47,.112,.1],[1.56,.088,.095]],yC=[[0,.073],[.12,.069],[.28,.061],[.36,.06],[.43,.06],[.53,.038]],bC=[[0,.1],[.15,.098],[.3,.087],[.42,.079],[.52,.076],[.6,.087],[.645,.058],[.78,.045]],xC=[0,1.652,-.006],SC=[.112,.128,.13],CC=(e,t,n)=>{let r=Math.max(n-Math.abs(e-t),0)/n;return Math.min(e,t)-r*r*n*.25},wC=(e,t,n)=>Math.sqrt(e*e+t*t+n*n);function TC(e,t,n,r,i,a){let o=wC(e/r,t/i,n/a),s=wC(e/(r*r),t/(i*i),n/(a*a))||1;return o*(o-1)/s}var EC=(e,t,n,r,i)=>{let a=(e-t)/n;return Math.abs(a)>2.5?0:r*Math.exp(-a*a)*Math.sin(e*Math.PI*2/.062+i)},ew=(e,t)=>{let n=t?fC:pC;return{x:e*(t?mC[0]:hC),y:t?mC[1]:mS,dx:e*Math.sin(n),dy:-Math.cos(n),comprimento:t?.53:.76,perfil:t?yC:bC,braco:t}},tw=[ew(-1,!0),ew(1,!0),ew(-1,!1),ew(1,!1)],nw=new Float64Array(5),rw=new Float64Array(5);function iw(e,t,n){let i=r(t,.82,1.56),a=EC(t,1.075,.055,.0055,e*9+n*6)+.003*Math.sin(e*31+t*19)*Math.sin(t*27-n*23);return CC(Math.max(TC(e,Math.min(0,t-.93),n,_C(vC,i,1),.115,_C(vC,i,2)),t-1.56)+a,TC(e,t-xC[1],n-xC[2],SC[0],SC[1],SC[2]),.07)}var aw=.12;function ow(e,t,n,i,a){let o=tw[e],s=r((t-o.x)*o.dx+(n-o.y)*o.dy,0,o.comprimento);rw[e+1]=s;let c=wC(t-o.x-o.dx*s,n-o.y-o.dy*s,i);if(c-aw>=a)return 1/0;let l=t*14+i*24,u=o.braco?EC(s,.28,.075,.0065,l)+EC(s,.41,.03,.004,-l):EC(s,.42,.085,.007,l)+EC(s,.59,.045,.007,-l);return c-_C(o.perfil,s,1)+u}function sw(e,t,n){let r=iw(e,t,n),i=Math.min(ow(0,e,t,n,r+.06),ow(1,e,t,n,r+.06)),a=i===1/0?r:CC(r,i,.06),o=Math.min(ow(2,e,t,n,a+.045),ow(3,e,t,n,a+.045));return o===1/0?a:CC(a,o,.045)}var cw=new H;function lw(e,t,n){let r=.002;return cw.set(sw(e+r,t,n)-sw(e-r,t,n),sw(e,t+r,n)-sw(e,t-r,n),sw(e,t,n+r)-sw(e,t,n-r)).normalize()}function uw(e,t=0){for(let n=0;n<4;n++)e.addScaledVector(lw(e.x,e.y,e.z),(t-sw(e.x,e.y,e.z))*.85);return e}var dw=new Float64Array(uC.length),fw=e=>uC.indexOf(e),pw=e=>()=>{dw.fill(0),dw[fw(e)]=1},mw=(e,t,n)=>{(function(e,t,n){nw[0]=iw(e,t,n);for(let r=0;r<4;r++)nw[r+1]=ow(r,e,t,n,1/0)})(e,t,n),dw.fill(0);let r=Math.min(...nw),a=0,o=[0,0,0,0,0];for(let e=0;e<5;e++)a+=o[e]=Math.exp((r-nw[e])/.02);let[s,...c]=o.map(e=>e/a),l=i(1.47,1.56,t),u=i(1.12,1.32,t)*(1-l),d=i(.95,1.08,t)*(1-l)-u,f=.7*Math.exp(-(((t-1.29)/.09)**2))*u;dw[0]=s*(1-d-u-l),dw[1]=s*d,dw[2]=s*(u-f),dw[3]=s*f,dw[4]=s*l,c.forEach((e,t)=>{let n=6+t*3,[r,a]=t<2?[dC,.53]:[hS,hS+gS],o=i(r-.055,r+.055,rw[t+1]),s=i(a-.04,a+.02,rw[t+1]);dw[n]=e*(1-o),dw[n+1]=e*(o-s),dw[n+2]=e*s})},hw=e=>()=>[e,e,e],gw=e=>{let t=new W(e);return()=>[t.r,t.g,t.b]},_w=400;function vw(){let e=[],t=[],n=[],r=[],i=[],a=[],o=new H,s=new H,c=new tl,l=[0,0,0,0],u=[0,0,0,0];function d(){let e=0;for(let t=0;t<4;t++){let n=0;for(let e=1;e<dw.length;e++)dw[e]>dw[n]&&(n=e);l[t]=n,u[t]=dw[n],e+=dw[n],dw[n]=0}for(let t=0;t<4;t++)r.push(l[t]),i.push(u[t]/e)}function*f(r,i,l,u){let f=e.length/3,p=r.getAttribute(`position`),m=r.getAttribute(`normal`);u&&c.getNormalMatrix(u);for(let r=0;r<p.count;r++)r%_w===399&&(yield),o.fromBufferAttribute(p,r),s.fromBufferAttribute(m,r),u&&(o.applyMatrix4(u),s.applyMatrix3(c).normalize()),e.push(o.x,o.y,o.z),t.push(s.x,s.y,s.z),n.push(...l(o.x,o.y,o.z,s)),i(o.x,o.y,o.z),d();if(r.index)for(let e of r.index.array)a.push(f+e);else for(let e=0;e<p.count;e++)a.push(f+e);r.dispose()}return{somar:(...e)=>tC(f(...e)),somarEmFatias:f,construir:function(){let o=new wf;return o.setAttribute(`position`,new G(e,3)),o.setAttribute(`normal`,new G(t,3)),o.setAttribute(`color`,new G(n,3)),o.setAttribute(`skinIndex`,new df(r,4)),o.setAttribute(`skinWeight`,new G(i,4)),o.setIndex(a),o}}}var yw=(e,t,n)=>{let r=new wf;return r.setAttribute(`position`,new G(e,3)),r.setIndex(t),n?r.setAttribute(`normal`,new G(n,3)):r.computeVertexNormals(),r};function*bw(e,t,n,r,i=!0){let[a,o,s]=t.map((e,t)=>Math.ceil((n[t]-e)/r)+1),c=new Float32Array(a*o*s),l=(e,t,n)=>e+a*(t+o*n);for(let n=0;n<s;n++){yield;for(let i=0;i<o;i++)for(let o=0;o<a;){let s=e(t[0]+o*r,t[1]+i*r,t[2]+n*r),u=Math.max(1,Math.floor(Math.abs(s)*.5/r));for(let e=Math.min(a,o+u);o<e;o++)c[l(o,i,n)]=s}}let u=new Int32Array(c.length).fill(-1),d=[],f=[];for(let e=0;e<s-1;e++){yield;for(let n=0;n<o-1;n++)for(let i=0;i<a-1;i++){let a=0;for(let t=0;t<8;t++)c[l(i+(t&1),n+(t>>1&1),e+(t>>2))]<0&&a++;if(a===0||a===8)continue;let o=[0,0,0],s=0;for(let t=0;t<3;t++)for(let r=0;r<4;r++){let a=[0,0,0];a[(t+1)%3]=r&1,a[(t+2)%3]=r>>1;let u=c[l(i+a[0],n+a[1],e+a[2])],d=[...a];d[t]=1;let f=c[l(i+d[0],n+d[1],e+d[2])];if(u<0!=f<0){a[t]=u/(u-f);for(let e=0;e<3;e++)o[e]+=a[e];s++}}u[l(i,n,e)]=d.length/3,d.push(t[0]+(i+o[0]/s)*r,t[1]+(n+o[1]/s)*r,t[2]+(e+o[2]/s)*r)}}yield;let p=[1,a,a*o];for(let e=1;e<s-1;e++){yield;for(let t=1;t<o-1;t++)for(let n=1;n<a-1;n++){let r=l(n,t,e);for(let e=0;e<3;e++){let t=c[r]<0;if(t===c[r+p[e]]<0)continue;let[n,i]=[p[(e+1)%3],p[(e+2)%3]],[a,o,s,l]=[u[r-n-i],u[r-i],u[r],u[r-n]];t?f.push(a,o,s,a,s,l):f.push(a,s,o,a,l,s)}}}return yield,yw(d,f,i?void 0:d.map(()=>0))}function xw(e,t,n,i=!1){let a=[],o=[],s=e.length,c=t=>e[i?(t+s)%s:r(t,0,s-1)],l=new H,u=new H(1,0,0),d=new H;for(let r=0;r<s;r++){l.subVectors(c(r+1),c(r-1)).normalize(),Math.abs(u.dot(l))>.98&&u.set(0,0,1),u.addScaledVector(l,-u.dot(l)).normalize(),d.crossVectors(l,u);let[i,o]=t(r);for(let t=0;t<n;t++){let s=t/n*Math.PI*2,[c,l]=[Math.cos(s)*i,Math.sin(s)*o];a.push(e[r].x+u.x*c+d.x*l,e[r].y+u.y*c+d.y*l,e[r].z+u.z*c+d.z*l)}}for(let e=0;e<(i?s:s-1);e++)for(let t=0;t<n;t++){let[r,i]=[e*n+t,e*n+(t+1)%n],[a,c]=[(e+1)%s*n+t,(e+1)%s*n+(t+1)%n];o.push(r,i,c,r,c,a)}return yw(a,o)}function Sw(e,t,n,r=!1){let i=e.length,a=e.map(e=>uw(e.clone())),o=[],s=[],c=new H,l=new H,u=new H,d=t<=.022?[[-.5,-.004],[0,n*1.3],[.5,-.004]]:[[-.5,-.004],[-.42,n],[.42,n],[.5,-.004]],f=d.length;a.forEach((e,n)=>{let s=a[r?(n+i-1)%i:Math.max(0,n-1)],f=a[r?(n+1)%i:Math.min(i-1,n+1)];c.subVectors(f,s).normalize(),l.crossVectors(lw(e.x,e.y,e.z),c).normalize();for(let[n,r]of d)uw(u.copy(e).addScaledVector(l,n*t),r),o.push(u.x,u.y,u.z)});for(let e=0;e<(r?i:i-1);e++)for(let t=0;t<f-1;t++){let[n,r]=[e*f+t,(e+1)%i*f+t];s.push(n,r+1,n+1,n,r,r+1)}return yw(o,s)}var Cw=(e,t,n)=>new H(e,t,n),ww=(e,t)=>Array.from({length:e+1},(n,r)=>t(r/e)),Tw=(e,t)=>Array.from({length:e},(n,r)=>t(r/e*Math.PI*2)),Ew=(e,t,n)=>.5+.5*Math.sin(e*47+n*31)*Math.sin(t*39-e*17),eT=(e,t,n,a)=>{let o=.5+.5*r(sw(e+a.x*.022,t+a.y*.022,n+a.z*.022)/.022,0,1),s=i(.02,-.06,n),c=r((Math.exp(-(((t-.49)/.075)**2))*s+i(.46,.3,t)*.8)*(.45+.55*Ew(e,t,n)),0,.85);return[o*(1-.42*c),o*(1-.5*c),o*(1-.6*c)]},tT=hw(.62);function*nT(e){let t=(t,n,r=.003,i=!1,a=tT)=>e.somar(Sw(t,n,r,i),mw,a);t(ww(24,e=>Cw(0,.93+e*.57,-.16)),.05,.006,!1,hw(.86)),yield,t(ww(24,e=>Cw(.017,.93+e*.57,-.16)),.007,.0085,!1,hw(.4)),yield,t(ww(12,e=>Cw(0,1.652+.15*Math.sin(.95+e*2.1),-.15*Math.cos(.95+e*2.1))),.02);for(let e of tw){let n=Math.sign(e.x),[r,i]=e.braco?[n*Math.cos(fC),Math.sin(fC)]:[n*Math.cos(pC),Math.sin(pC)],a=(t,n)=>Cw(e.x+e.dx*t+r*.09*Math.cos(n),e.y+e.dy*t+i*.09*Math.cos(n),.09*Math.sin(n));t(ww(e.braco?16:20,t=>a(e.braco?.02+t*.37:.03+t*.56,0)),.02),yield,t(Tw(16,t=>a(e.braco?.175:.235,t)),.02,.003,!0),yield}for(let e of[-1,1])t(ww(10,t=>Cw(e*.2,1.08+t*.2,0)),.02)}function rT(e){let[t,n,r]=[.05,.1,.012],i={cima:[0,n/2,t-r,r],baixo:[0,-n/2,t-r,r],ec:[-t/2,n/4,r,n/2-r],eb:[-t/2,-n/4,r,n/2-r],dc:[t/2,n/4,r,n/2-r],db:[t/2,-n/4,r,n/2-r]};[[`cima`,`baixo`,`ec`,`eb`,`dc`,`db`],[`cima`,`dc`,`db`]].forEach((t,n)=>{for(let r of t){let[t,a,o,s]=i[r];e.somar(new dh(o,s,.004).translate(-.082+n*.075+t,1.27+a,.262),pw(`peito`),hw(.95))}})}function iT(e,t,n){let r=1.612+t*.108-.012*(1-t)*Math.cos(e),i=Math.sqrt(Math.max(0,1-((r-xC[1])/SC[1])**2)),a=n+.006*Math.sin(t*Math.PI);return Cw(Math.sin(e)*(SC[0]*i+a),r,xC[2]-Math.cos(e)*(SC[2]*i+a))}var aT=1.32;function oT(e){let[t,n]=[22,6],r=[],i=[];for(let e=0;e<=n;e++)for(let i=0;i<=t;i++)r.push(...iT(aT*(1-2*i/t),e/n,.01).toArray());for(let e=0;e<n;e++)for(let n=0;n<t;n++){let r=e*(t+1)+n,a=r+t+1;i.push(r,a+1,a,r,r+1,a+1)}e.somar(yw(r,i),pw(`cabeca`),(e,t)=>{let n=Math.exp(-((e/.05)**2)-((t-1.645)/.045)**2),r=Math.exp(-(((Math.abs(e)-.03)/.015)**2)-((t-1.665)/.01)**2),i=.075*n*(1-.8*r);return[.012+i,.014+i*.68,.018+i*.5]})}function sT(e){let t=pw(`cabeca`),n=[...ww(14,e=>iT(aT*(1-2*e),0,.006)),...ww(4,e=>iT(-1.32,.15+e*.7,.006)),...ww(14,e=>iT(aT*(2*e-1),1,.006)),...ww(4,e=>iT(aT,.85-e*.7,.006))];e.somar(xw(n,()=>[.0095,.0095],5,!0),t,hw(.85)),e.somar(new i1(1,14,8).scale(.052,.044,.05).translate(0,1.578,-.112),t,hw(1));let r=e=>new xl().makeRotationFromEuler(new iu(Math.PI/2,0,e*.75,`YXZ`)).setPosition(e*.05,1.57,-.14);e.somar(new mh(.036,.033,.034,14),t,hw(.72),r(-1)),e.somar(new mh(.024,.024,.006,14).translate(0,-.019,0),t,hw(.35),r(-1)),e.somar(new mh(.022,.024,.03,12),t,hw(.72),r(1)),e.somar(new mh(.018,.02,.012,14).rotateX(Math.PI/2).translate(0,1.572,-.162),t,hw(.45))}function*cT(e,t){let n=pw(`peito`);e.somar(new eC(.185,.35,.115,1,.018).translate(-.045,1.25,.202),n,hw(.92)),e.somar(new fh(.047,.25,3,12).translate(.1,1.24,.2),n,hw(.8));for(let t of[1.15,1.33])e.somar(new mh(.0495,.0495,.022,14,1,!0).translate(.1,t,.2),n,hw(.4));e.somar(new mh(.016,.02,.045,10).translate(.1,1.43,.2),n,hw(.5)),e.somar(new mh(.022,.022,.016,10).rotateZ(Math.PI/2).translate(.128,1.437,.2),n,hw(.55));let r=new Eh([Cw(.1,1.45,.2),Cw(.118,1.515,.155),Cw(.135,1.535,.05),Cw(.142,1.51,-.055),Cw(.118,1.515,-.145),Cw(.068,1.565,-.158)]).getSpacedPoints(36);e.somar(xw(r,e=>e%2?[.0165,.0165]:[.0135,.0135],6),(e,t,n)=>{dw.fill(0),dw[4]=i(0,-.14,n),dw[2]=1-dw[4]},hw(.6));for(let t of[-1,1]){let n=new Eh([Cw(t*.085,1.36,.15),Cw(t*.095,1.46,.09),Cw(t*.1,1.5,0),Cw(t*.1,1.42,-.13),Cw(t*.105,1.28,-.16),Cw(t*.14,1.15,-.13),Cw(t*.19,1.1,0),Cw(t*.12,1.11,.15)]);e.somar(Sw(n.getSpacedPoints(26),.034,.006),mw,hw(.55)),yield}e.somar(Sw(ww(8,e=>Cw(-.1+e*.2,1.29,-.17)),.022,.008),mw,hw(.5)),e.somar(new mh(.0025,.0025,.03,5).translate(-.1,1.075,.262),pw(`etiqueta`),hw(.4)),t.somar(new eC(.03,.05,.007,1,.003).translate(-.1,1.04,.262),pw(`etiqueta`),gw(`#a8442f`))}function lT(e,t){let n=pw(`raiz`);e.somar(Sw(Tw(36,e=>Cw(Math.cos(e)*.17,1.015,Math.sin(e)*.14)),.042,.009,!0),mw,hw(.5)),e.somar(new eC(.052,.044,.014,1,.004).translate(0,1.015,-.138),n,hw(.75));let r=new xl().makeRotationX(.12).setPosition(-.168,.985,-.07);e.somar(new mh(.0165,.0165,.12,12),n,hw(.85),r),e.somar(new mh(.024,.018,.03,12).translate(0,.072,0),n,hw(.65),r),t.somar(new mh(.02,.02,.004,12).translate(0,.088,0),n,gw(`#d8d2b4`),r);let i=new xl().makeRotationY(-.55).setPosition(.112,.985,-.128);e.somar(new eC(.068,.096,.036,1,.006),n,hw(.8),i),t.somar(new dh(.048,.034,.004).translate(0,.02,-.019),n,gw(`#d9cf9c`),i),t.somar(new dh(.003,.026,.002).rotateZ(.5).translate(.004,.02,-.022),n,gw(`#7a1d16`),i),e.somar(new mh(.009,.009,.01,10).rotateX(Math.PI/2).translate(0,-.022,-.02),n,hw(.4),i)}function*uT(e,t,n){let r=n===`E`?-1:1,a=t[`mao${n}`].matrixWorld,o=(e,t,n)=>{let r=.98-.3*Ew(e*1.7,t,n);return[r,r*.95,r*.88]},s=[[.1,.05,.05],[.112,.066,.066],[.104,.071,.071],[.095,.067,.067],[.05,.06,.06],[.012,.045,.049],[-.012,.036,.046],[-.045,.034,.053],[-.08,.032,.054],[-.1,.024,.047],[-.108,.002,.004]],c=a.clone().invert(),l=new H,u=(e,t,r)=>{l.set(e,t,r).applyMatrix4(c),dw.fill(0),dw[fw(`mao${n}`)]=i(.035,-.03,l.y),dw[fw(`antebraco${n}`)]=1-dw[fw(`mao${n}`)]};e.somar(xw(s.map(([e])=>Cw(0,e,0)),e=>[s[e][1],s[e][2]],13),u,o,a),yield;let d=(t,n)=>{let r=new Eh(t).getPoints(5),i=[1,1.02,.98,1.03,.86,.12];e.somar(xw(r,e=>[n*i[e],n*i[e]],6),u,o,a)};[-.039,-.013,.013,.038].forEach((e,t)=>{let n=[.068,.078,.073,.058][t];d([Cw(0,-.088,e),Cw(-r*.006,-.1-n*.45,e*1.06),Cw(-r*.03,-.1-n,e*1.04)],.0128)}),d([Cw(-r*.004,-.03,-.036),Cw(-r*.018,-.07,-.066),Cw(-r*.032,-.105,-.062)],.0145)}function dT(e,t,n){let i=r((.03-n)/.165,0,1),a=Math.hypot(e,t+.028+i*.012,n-.03+i*.165)-(.053-.004*i),o=r(t,0,.2),s=Math.hypot(e,t-o,n-.004)-(.06+o*.08)+EC(t,.06,.035,.004,n*20);return Math.max(CC(a,s,.07),-.056-t,t-.2)}function*fT(e,t,n){let r=t[`pe${n}`].matrixWorld,a=r.clone().invert(),o=new H,s=(e,t,r)=>{o.set(e,t,r).applyMatrix4(a),dw.fill(0),dw[fw(`canela${n}`)]=i(-.01,.07,o.y),dw[fw(`pe${n}`)]=1-dw[fw(`canela${n}`)]};e.somar(yield*bw(dT,[-.1,-.08,-.22],[.1,.23,.12],.023),s,(e,t,n)=>{let r=1-.35*i(.16,.03,t)*(.4+.6*Ew(e,t,n));return[r,r*.95,r*.87]},r),yield,e.somar(new a1(.075,.007,4,14).rotateX(Math.PI/2).translate(0,.196,.004),s,hw(.7),r);let c=(t,i,a,o,s)=>{let c=new pg;c.absarc(0,-i-a,a,0,Math.PI),c.absarc(0,-t+a,a,Math.PI,Math.PI*2);let l=new w_(c,{depth:s,bevelEnabled:!1,curveSegments:5}).rotateX(-Math.PI/2);e.somar(l.translate(0,o,0),pw(`pe${n}`),hw(.5),r)};c(.086,-.186,.055,-.068,.018),c(.086,-.03,.054,-.08,.014),c(-.055,-.184,.053,-.08,.014)}var pT=null,mT=null;function*hT(){let e=gC(),[t,n,r]=[vw(),vw(),vw()],i=yield*bw(sw,[-.6,.15,-.19],[.6,1.83,.19],.0302,!1);yield,yield*bT(i),yield,yield*t.somarEmFatias(i,mw,eT),yield,yield*nT(t),rT(t),yield,oT(r),yield,sT(n),yield,yield*cT(n,r),yield,lT(n,r);for(let t of[`E`,`D`])yield,yield*uT(n,e,t),yield,yield*fT(n,e,t);yield;let a={traje:t.construir(),borracha:n.construir(),vidro:r.construir()};for(let e of Object.values(a))e.userData.compartilhada=!0;return a}function gT(){let e=mT??hT();mT=null;let t=e.next();t.done?pT=t.value:mT=e}function*_T(){for(;!pT;)gT(),yield}var vT=!1;function yT(e){vT=!0;try{return e()}finally{vT=!1}}function*bT(e){let t=e.getAttribute(`position`),n=e.getAttribute(`normal`);for(let e=0;e<t.count;e++){e%_w===399&&(yield);let r=lw(t.getX(e),t.getY(e),t.getZ(e));n.setXYZ(e,r.x,r.y,r.z)}}var xT=[`#1d1e20`,`#cfc9b8`],ST=e=>{let t=new W(e);return .2126*t.r+.7152*t.g+.0722*t.b},CT=(e,t)=>{let[n,r]=[ST(e),ST(t)];return(Math.max(n,r)+.05)/(Math.min(n,r)+.05)},wT=e=>{let t=se(e);return CT(t,xT[0])>=CT(t,xT[1])?xT[0]:xT[1]};function TT(e){for(;!pT&&!vT;)gT();let t=gC(),n=new um(uC.map(e=>t[e])),r=new _1({vertexColors:!0,roughness:.55}),i=new _1({vertexColors:!0,roughness:.48}),a=new _1({vertexColors:!0,roughness:.08,metalness:.15,envMapIntensity:2.4});r.addEventListener(`dispose`,()=>n.dispose());let o=new U;o.add(t.raiz),o.updateMatrixWorld(!0);let s=pT&&!vT?[[pT.traje,r],[pT.borracha,i],[pT.vidro,a]]:[];for(let[e,t]of s){let r=new am(e,t);r.castShadow=!0,r.receiveShadow=!0,r.bind(n,new xl),r.boundingSphere=new gf(new H(0,.9,0),1.25),o.add(r)}let c=e=>{r.color.set(se(e)),i.color.set(wT(e))};return c(e),{grupo:o,ossos:t,trocarCor:c}}var ET=(e,t,n)=>{let r=Math.atan2(Math.sin(t-e.rotation.y),Math.cos(t-e.rotation.y))*Math.min(1,n*12);return e.rotation.y+=r,r},eE=.17,tE=.035;function nE(e=ae){let{grupo:t,ossos:n,trocarCor:r}=TT(e);typeof document<`u`&&t.add(sx(.42));let i=[{sinal:-1,coxa:n.coxaE,canela:n.canelaE,pe:n.peE,ombro:n.ombroE,antebraco:n.antebracoE,mao:n.maoE},{sinal:1,coxa:n.coxaD,canela:n.canelaD,pe:n.peD,ombro:n.ombroD,antebraco:n.antebracoD,mao:n.maoD}],a=n.ombroE.position.y,o=0,s=0,c=0,l=0,u=0,d=-1,f=0,p=0,m={fase:0,movendo:!1,correndo:!1,agachado:!1,tempo:0,pitch:0},h=wS(m),g={...h},_={...h},v=Object.keys(h);v.forEach(e=>_[e]=0);let y=(e,t)=>{wS(m,h);let n=+!!e.movendo+(e.correndo?2:0)+(e.agachado?4:0);if(d>=0&&n!==d)for(let e of v)_[e]=g[e]-h[e];d=n;let r=Math.exp(-t*9);for(let e of v)_[e]*=r,g[e]=h[e]+_[e]},b=(e,t)=>{let n=e.pos.x-f,r=e.pos.z-p;f=e.pos.x,p=e.pos.z;let i=Math.hypot(n,r),a=1,o=0;if(e.movendo&&i>1e-4&&i<1){let t=-(n*Math.sin(e.yaw)+r*Math.cos(e.yaw))/i,s=(n*Math.cos(e.yaw)-r*Math.sin(e.yaw))/i;a=t<-.3?-1:1,o=-s*a*.6}return c+=(o-c)*Math.min(1,t*8),a};return{grupo:t,trocarCor:r,atualizar(e,r,d,f){t.position.set(e.pos.x,0,e.pos.z);let p=ET(t,e.yaw,r);s+=(wc.clamp(p/Math.max(r,.001)*.03,-.1,.1)-s)*Math.min(1,r*6),o+=r*e.velocidade*function(e,t){let n=t?.55:.84,r=e&&!t?1.35:1;return Math.PI/(2*n*Math.sin(bS(e,t))*r)}(e.correndo,e.agachado)*b(e,r),l+=(e.pitch-l)*Math.min(1,r*14),m.fase=o,m.tempo=f,m.pitch=l,m.movendo=e.movendo,m.correndo=e.correndo,m.agachado=e.agachado,y(e,r);let h=g;n.raiz.position.y=mS+CS(h)+h.voo,n.raiz.rotation.y=c,n.coluna.rotation.set(h.tronco*.55,h.torcao*.4-c*.6,h.gingado+s),n.peito.rotation.set(h.tronco*.45,h.torcao*.6-c*.4,-h.gingado*.5),n.cabeca.rotation.set(h.cabeca,-h.torcao*.9+Math.sin(f*2.7)*d*.22,-h.gingado*.5-s*.6),u+=r*(1.6+d*5+(e.correndo?2.5:0));let _=Math.sin(u)*(.014+d*.03);n.folego.scale.set(1+_,1,1+_*1.8);for(let e of i){let t=e.sinal<0;e.coxa.rotation.set(t?h.quadrilE:h.quadrilD,0,e.sinal*tE),e.canela.rotation.x=t?h.joelhoE:h.joelhoD,e.pe.rotation.set(t?h.tornozeloE:h.tornozeloD,0,-e.sinal*tE);let n=t?h.cotoveloE:h.cotoveloD;e.ombro.position.y=a+_*.35+d*.012,e.ombro.rotation.set(t?h.ombroE:h.ombroD,0,e.sinal*eE),e.antebraco.rotation.set(n,0,-e.sinal*(.06+n*.12)),e.mao.rotation.set(n*.12,0,Math.sin(f*31+e.sinal)*.03*d)}n.etiqueta.rotation.set(h.tronco*-.6+Math.sin(o*2)*.12*Math.min(1,e.velocidade),0,Math.sin(f*38)*.3*d)}}}function rE(){let e=pS[0].criar(),{grupo:t}=e,n=t.children.filter(e=>!(e instanceof m0)),r=t.children.filter(e=>e instanceof m0).map(e=>({luz:e,forca:e.intensity})),i=0;return{grupo:t,atualizar(a,o,s){let c=a.modo!==`ausente`;t.scale.setScalar(.92);for(let e of n)e.visible=c;for(let{luz:e,forca:t}of r)e.intensity=c?t:0;t.position.set(a.pos.x,0,a.pos.z),ET(t,a.yaw,o);let l=a.modo===`batendo`&&a.paradaPor>0,u=l||a.modo===`na_casa`||a.modo===`vencida`,d=a.modo===`perseguindo`?1:u?0:.3;i+=(d-i)*Math.min(1,o*4),e.animar(s,i),l&&e.bater?.(s)},bote:(t,n,r,i)=>lS(e,t,n,r,i)}}var iE=ae,aE=e=>e!==null&&`vestir`in e;function oE(e){let n=nE(e),r=o9(t(0,0)),i=new U;i.add(n.grupo);let a=0;return{grupo:i,vestir:n.trocarCor,animar(e,t){let i=Math.min(.1,Math.max(.001,e-a));a=e;let o=t>.5;n.atualizar({...r,movendo:o,velocidade:o?1.7:0},i,.1,e)}}}var sE=[{andar:`Seu personagem`,nome:`Quem abriu a porta`,texto:`Cientista de campo. Traje selado, ar nas costas e ninguém no rádio.`,altura:1.8,criar:()=>oE(iE)},...pS.map((e,t)=>({...e,andar:`Andar ${t+1} · ${e.andar}`}))],cE=()=>({jogador:o9(t(0,0)),medo:0,atualizar:()=>[],acaoDisponivel:()=>null,interagir:()=>[],mirar:()=>{},caixas:()=>[]});function lE(e,t,n,r,i,a=!1){let o=new sv(e,t);return o.position.set(n,r,i),o.castShadow=a,a&&(o.shadow.mapSize.set(1024,1024),Object.assign(o.shadow.camera,{left:-5,right:5,top:6,bottom:-2,near:.5,far:20})),o}function uE(){let e=new rd;e.background=new W(`#07030a`),e.fog=new nd(`#07030a`,9,24);let t=cx(new ph(12,48),J(`#1d121b`));t.rotation.x=-Math.PI/2,t.castShadow=!1;let n=new h0(`#7a6a96`,`#12070c`,1.1),r=lE(`#ffe0c0`,2.2,2.5,5,-4,!0),i=lE(`#ff2a3d`,3.2,-3,2.8,4),a=lE(`#4a6bff`,1.4,4,1.4,1.5);e.add(t,n,r,i,a);let o=e=>{n.color.set(e?`#d8d8dc`:`#7a6a96`),n.groundColor.set(e?`#3a3836`:`#12070c`),r.color.set(e?`#fffaf2`:`#ffe0c0`),i.color.set(e?`#ffffff`:`#ff2a3d`),i.intensity=e?1.6:3.2,a.color.set(e?`#ffffff`:`#4a6bff`),a.intensity=e?.6:1.4},s=null,c=3,l=0,u=0;return{id:`galeria`,sim:cE(),cena:{scene:e,terceira:()=>{},atualizar(e,t){s&&(l+=(+(t%9>6)-l)*Math.min(1,e*3),s.animar(t,l),u+=e*.35,s.grupo.rotation.y=aE(s)?u:Math.sin(t*.45)*.6)}},mostrar(t,n){if(iE=n,t===0&&aE(s))return s.vestir(n);s&&(e.remove(s.grupo),dx(s.grupo));let r=sE[t];s=r.criar(),c=r.altura,l=0,u=.4,o(aE(s)),e.add(s.grupo)},enquadrar(e){let t=c*.9+1;e.position.set(t*.3,c*.56,-t),e.rotation.set(-.02,Math.PI,0,`YXZ`)}}}var dE=(e,t,n=0,r=1,i=.05)=>({tipo:`faixa`,chave:e,rotulo:t,min:n,max:r,passo:i}),fE=(e,t)=>({tipo:`chave`,chave:e,rotulo:t}),pE={auto:`Automática`,baixo:`Baixa`,medio:`Média`,alto:`Alta`,ultra:`Ultra`},mE=[{nome:`Vídeo`,itens:[{tipo:`lista`,chave:`qualidade`,rotulo:`Qualidade gráfica`,valores:ce.map(e=>[e,pE[e]])},{tipo:`lista`,chave:`vista`,rotulo:`Visão`,valores:[[`primeira`,`1ª pessoa`],[`terceira`,`3ª pessoa`]]},dE(`fov`,`Campo de visão`,60,100,1)]},{nome:`Áudio`,itens:[dE(`volumeGeral`,`Volume geral`),dE(`volumeMusica`,`Música`),dE(`volumeEfeitos`,`Efeitos sonoros`),dE(`volumeVoz`,`Voz e telefone`)]},{nome:`Controles`,itens:[{tipo:`lista`,chave:`toque`,rotulo:`Botões na tela`,valores:[[`auto`,`Automático`],[`sim`,`Sempre`],[`nao`,`Nunca`]]},dE(`tamanhoToque`,`Tamanho dos botões`,.7,1.5,.05),dE(`sensibilidade`,`Sensibilidade (mouse e toque)`,.2,3,.1),fE(`inverterY`,`Inverter eixo Y`)]},{nome:`Conforto`,itens:[fE(`sustos`,`Vultos (aparições)`),dE(`psicodelia`,`Efeitos psicodélicos`),fE(`reduzirFlashes`,`Reduzir flashes`),fE(`tremor`,`Tremor com o medo`),fE(`balanco`,`Balanço ao andar`)]}],hE=(e,t)=>X(`label`,`opcao`,[X(`span`,``,e),t]);function gE(e,t,n){if(e.tipo===`lista`){let r=X(`select`);for(let[t,n]of e.valores)r.add(new Option(n,t));return r.value=t[e.chave],r.addEventListener(`change`,()=>n({[e.chave]:r.value})),hE(e.rotulo,r)}let r=X(`input`);return e.tipo===`chave`?(r.type=`checkbox`,r.checked=t[e.chave],r.addEventListener(`change`,()=>n({[e.chave]:r.checked}))):(Object.assign(r,{type:`range`,min:String(e.min),max:String(e.max),step:String(e.passo),value:String(t[e.chave])}),r.addEventListener(`input`,()=>n({[e.chave]:Number(r.value)}))),hE(e.rotulo,r)}function _E(e,t){let n={...e},r=e=>{n={...n,...e},t(n)},i=X(`div`,`opcoes`),a=mE.map((e,t)=>n7(e.nome,()=>o(t),`aba`));function o(e){a.forEach((t,n)=>t.setAttribute(`aria-pressed`,String(n===e))),i.replaceChildren(...mE[e].itens.map(e=>gE(e,n,r)))}o(0);let s=n7(`Tela cheia`,()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>s.textContent=`O navegador não deixou`)});return s.hidden=!document.documentElement.requestFullscreen,X(`div`,`painel`,[X(`div`,`abas`,a),i,s])}var vE=[{id:`primeira`,nome:`1ª pessoa`,texto:`Pelos seus olhos. Mais medo.`},{id:`terceira`,nome:`3ª pessoa`,texto:`Câmera atrás de você. Dá para olhar em volta.`}],yE=`Backroom`,bE=5;function xE(e,t){let n=X(`div`,`tela`);e.append(n);let r=(e,t,r=`button`)=>{n.className=`tela visivel ${e}`,n.replaceChildren(X(`div`,`quadro`,t)),n.querySelector(r)?.focus()},i=e=>X(`h1`,`titulo`,e),a=e=>X(`p`,`nota`,e),o=()=>X(`h1`,`titulo letreiro`,yE),s=e=>X(`h2`,`secao`,e);function c(e,t,n,r){let i=n7(``,r,`cartao ${n}${e?` marcado`:``}`);i.setAttribute(`aria-pressed`,String(e));let[a,...o]=t;return i.append(X(`strong`,``,a),...o.map(e=>X(`span`,``,e))),i}function l(e){let n=t.arquivoAtual(),s=t.resumo(n),c=s.vazio?[]:[n7(s.vencido?`Jogar de novo`:`Continuar`,()=>t.jogarArquivo(n),`botao destaque`),a(`Arquivo ${n} · ${s.titulo} · ${s.detalhe}`)];r(`menu principal`,[X(`p`,`chamada`,`ele ainda está esperando`),o(),...e?[a(e)]:[],X(`nav`,`lista`,[...c,n7(`Jogar`,()=>m(n),s.vazio?`botao destaque`:`botao`),n7(`Personagem`,()=>d()),n7(`Escolher andar`,()=>g()),n7(`Galeria`,()=>h(0)),n7(`Opções`,()=>v(()=>l())),n7(`Créditos`,()=>(r(`menu`,[i(`Créditos`),a(`Backroom: ideia e direção do dono do repositório; feito em parceria com o Claude.`),a(`Imagens, sons e músicas são gerados pelo próprio jogo. Motor gráfico: Three.js (licença MIT).`),n7(`Voltar`,()=>l())]),void 0))]),a(`Cores fortes, imagem ondulando e sons que sobem de repente. Sensível a luzes? Ative "Reduzir flashes" nas opções.`),...t.semSave()?[a(`Seu navegador bloqueou o armazenamento: o progresso vale só até fechar a página.`)]:[]])}let u=()=>ie.find(e=>e.id===t.opcoes().traje);function d(e){let n=X(`p`,`cor-atual`);n.setAttribute(`aria-live`,`polite`);let o=ie.map((e,n)=>{let r=n7(``,()=>function(e){let{id:n}=ie[e];n!==t.opcoes().traje&&(t.mudarOpcoes({...t.opcoes(),traje:n}),t.verEntidade(0),s())}(n),`cor`);return r.style.backgroundColor=e.cor,r.setAttribute(`aria-label`,e.nome),r.title=e.nome,r.addEventListener(`keydown`,e=>{let t=function(e,t,n,r){let i={ArrowRight:1,ArrowLeft:-1,ArrowDown:r,ArrowUp:-r}[e];return i===void 0?null:(t+i+n)%n}(e.key,n,ie.length,bE);t!==null&&(e.preventDefault(),o[t].focus())}),r}),s=()=>{let e=u();n.textContent=`Traje: ${e.nome}`,o.forEach((t,n)=>t.setAttribute(`aria-pressed`,String(ie[n].id===e.id)))};s(),t.verEntidade(0);let c=X(`div`,`cores`,o);c.setAttribute(`role`,`group`),c.setAttribute(`aria-label`,`Cor do traje`),r(`menu personagem`,[i(`Personagem`),a(`Escolha a cor do traje de proteção.`),c,n,n7(`Voltar`,()=>{t.sair(),e?.()})],`.cor[aria-pressed="true"]`)}function f(e){let n=X(`span`,`amostra`);return n.style.backgroundColor=se(t.opcoes().traje),X(`div`,`fileira`,[s(`Seu traje`),X(`span`,`traje-atual`,[n,u().nome]),n7(`Trocar cor`,()=>d(e),`botao trocar-cor`)])}let p=0;function m(e,n=`.cartao.marcado`,a=!1){let o=t.resumo(e),u=X(`div`,`cartoes arquivos`,F.map(n=>{let r=t.resumo(n);return c(n===e,[`Arquivo ${n}`,r.titulo,r.detalhe],`arquivo-${n}`,()=>m(n,`.arquivo-${n}`))})),d=n7(a?`Apagar mesmo? Clique de novo`:`Apagar este arquivo`,()=>{if(!a)return p=performance.now(),m(e,`.apagar`,!0);n9(p,performance.now())&&(t.apagarArquivo(e),m(e))},`botao apagar`);r(`menu`,[i(`Antes de entrar`),s(`Como você quer ver`),function(e){let n=t.opcoes().vista;return X(`div`,`cartoes visoes`,vE.map(r=>c(n===r.id,[r.nome,r.texto],`visao-${r.id}`,()=>{t.mudarOpcoes({...t.opcoes(),vista:r.id}),e()})))}(()=>m(e,`.visao-${t.opcoes().vista}`)),f(()=>m(e,`.trocar-cor`)),s(`Onde guardar`),u,X(`nav`,`fileira`,[n7(o.vazio?`Começar`:o.vencido?`Jogar de novo`:`Continuar`,()=>t.jogarArquivo(e),`botao destaque`),...o.vazio?[]:[d],n7(`Configurações`,()=>v(()=>m(e))),n7(`Voltar`,()=>l())])],n)}function h(e,n=`.proxima`){let o=sE.length,s=sE[e],c=e>0&&!vn[e-1]?.disponivel;t.verEntidade(e),r(`menu bestiario`,[X(`p`,`chamada`,s.andar),i(s.nome),a(s.texto),...c?[a(`Este andar chega numa próxima atualização.`)]:[],X(`nav`,`fileira`,[n7(`Anterior`,()=>h((e+o-1)%o,`.anterior`),`botao anterior`),n7(`Próxima`,()=>h((e+1)%o),`botao destaque proxima`),n7(`Voltar`,()=>t.sair())])],n)}function g(){let{emAndamento:e}=t.resumo(t.arquivoAtual()),n=vn.map((n,r)=>{let i=n.disponivel?n.id===e?` · continuar`:``:` · em breve`,a=n7(`${r+1}. ${n.nome}${i}`,()=>{e&&e!==n.id?_(e,n.id):t.escolher(n.id)});return a.disabled=!n.disponivel,a});r(`menu`,[i(`Andares`),X(`nav`,`lista duas-colunas`,n),n7(`Voltar`,()=>l())])}function _(e,n){let o=e=>`andar ${bn(e)}, ${yn(e).nome}`;r(`menu`,[i(`Trocar de andar?`),a(`Você está no meio do ${o(e)}. Se entrar no ${o(n)}, esse progresso se perde.`),X(`nav`,`lista`,[n7(`Continuar no andar ${bn(e)}`,()=>t.escolher(e),`botao destaque`),n7(`Ir para o andar ${bn(n)}`,()=>t.escolher(n)),n7(`Voltar`,()=>g())])])}function v(e){r(`menu`,[i(`Configurações`),_E(t.opcoes(),e=>t.mudarOpcoes(e)),n7(`Voltar`,e)])}let y=0;function b(e,n=!1){let o=n7(n?`Perder o que fez no andar? Clique de novo`:`Reiniciar andar`,()=>{if(!n)return y=performance.now(),b(e,!0);n9(y,performance.now())&&t.reiniciar()},`botao reiniciar`),s=[i(`Pausa`),a(t.toque()?`Joystick à esquerda anda (até a borda, corre) · arraste à direita para olhar · botões redondos: foto, lanterna, visão, agachar · ☰ diário`:`WASD anda · Shift corre · C agacha · E interage · F luz da câmera · V troca a visão · Tab diário · botão direito + clique fotografa`),X(`nav`,`lista`,[n7(`Continuar`,()=>t.retomar()),n7(`Configurações`,()=>v(()=>b(e))),...e?[n7(`Destravar (volta à entrada)`,()=>t.destravar()),o]:[],n7(`Sair para o menu`,()=>t.sair())])];n?r(`pausa`,s,`.reiniciar`):r(`pausa`,s)}return{principal:l,pausa:b,diario:function(e){let n=e.pistas.map(e=>X(`li`,e?``:`faltando`,e??`· · · página em branco · · ·`)),o=e.fotos.map((e,t)=>{let n=X(`img`,`foto`);return n.src=e,n.alt=`Fotografia ${t+1}`,n}),c=e.achados.frases.map(e=>X(`li`,``,`"${e}"`));r(`diario`,[i(`Diário`),X(`ul`,`pistas`,n),s(e.achados.titulo),c.length?X(`ul`,`pistas`,c):a(e.achados.vazio),s(`Fotografias`),X(`div`,`album`,o.length?o:[a(`Nenhuma foto ainda.`)]),a(`Lembrança: ${e.lembranca??`ainda não encontrada`} · O Olho: ${e.olho?`registrado`:`não fotografado`}`),n7(`Fechar`,()=>t.retomar())])},fim:function(e){let n=vn.find(e=>!e.disponivel);r(`menu`,[i(`${e} vencido`),a(n?`A porta do andar ${bn(n.id)}, ${n.nome}, ainda está trancada. Ela abre numa próxima atualização.`:`Não há mais portas. Por enquanto.`),a(`Seu progresso está guardado. Para jogar um andar de novo, use "Escolher andar".`),n7(`Voltar ao menu`,()=>t.sair())])},imagemPerdida:function(){r(`menu`,[i(`A imagem parou`),a(`A placa de vídeo do aparelho reiniciou. Seu progresso está guardado.`),n7(`Recarregar o jogo`,()=>location.reload(),`botao destaque`)])},erro:e=>r(`aviso`,[o(),a(e)]),fechar:()=>{n.className=`tela`,n.replaceChildren()}}}var SE=9,CE=()=>new nv(`#fff1d2`,0,30,.98,1,.7);function wE(e){let t=CE();t.position.set(.12,-.12,0),t.target.position.set(0,0,-5),e.add(t,t.target);let n=!1,r=!1,i=!1;return{alternar(){n=!n,r=!1},ligada:()=>n,desligar(){n=r=i=!1,t.intensity=0},atualizar(e,a,o){a&&!i&&!n&&(n=r=!0),!a&&i&&r&&(n=r=!1),i=a,t.intensity+=((n||o?SE:0)-t.intensity)*Math.min(1,e*14),t.intensity<.01&&(t.intensity=0)}}}var TE=`
  varying vec3 vMundo;
  varying vec3 vFace;
  float dgAcaso(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float dgRuido(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(dgAcaso(i), dgAcaso(i + vec2(1, 0)), f.x), mix(dgAcaso(i + vec2(0, 1)), dgAcaso(i + vec2(1, 1)), f.x), f.y);
  }
  float dgManchas(vec2 p) { return dgRuido(p) * 0.55 + dgRuido(p * 2.3 + 7.0) * 0.3 + dgRuido(p * 5.1 + 3.0) * 0.15; }
  float dgCanto(float d) { return 1.0 - 0.34 * exp(-max(d, 0.0) * 2.4) - 0.2 * exp(-max(d, 0.0) * 14.0); }
`,EE=e=>e.toFixed(4),eD=e=>`vec3(${e.map(EE).join(`,`)})`;function tD(e,t){let n=t.comodo===`atributo`,r=``,i=``,a=``;if(t.comodo){let e=n?`vec3 dgMin = vec3(vComodo.x - vComodo.z, 0.0, vComodo.y - vComodo.w); vec3 dgMax = vec3(vComodo.x + vComodo.z, 3.0, vComodo.y + vComodo.w);`:`vec3 dgMin = ${eD(t.comodo.min)}; vec3 dgMax = ${eD(t.comodo.max)};`;r+=`${e}
    // Quem está fora do cômodo (ou não tem cômodo) não recebe nada disto.
    vec3 dgCabe = step(dgMin - 0.03, vMundo) * step(vMundo, dgMax + 0.03);
    float dgDentro = dgCabe.x * dgCabe.y * dgCabe.z * step(dgMax.x - dgMin.x, 100.0);
    {
      vec3 a = vMundo - dgMin;
      vec3 b = dgMax - vMundo;
      vec3 n = abs(normalize(vFace));
      float s = 1.0;
      s *= mix(dgCanto(a.x) * dgCanto(b.x), 1.0, step(0.7, n.x));
      s *= mix(dgCanto(a.y) * dgCanto(b.y), 1.0, step(0.7, n.y));
      s *= mix(dgCanto(a.z) * dgCanto(b.z), 1.0, step(0.7, n.z));
      diffuseColor.rgb *= mix(1.0, s, dgDentro);
    }`,a=`{
      float media = dot(irradiance + iblIrradiance, vec3(0.3333)) * (1.25 + 0.9 * max(-normalize(vFace).y, 0.0));
      irradiance = mix(irradiance, media * vec3(1.08, 1.0, 0.86), dgDentro);
      iblIrradiance *= 1.0 - dgDentro;
    }`}if(t.sujeira&&(r+=`{
      float lado = vMundo.x + vMundo.z;
      float mancha = dgManchas(vec2(lado * 0.9, vMundo.y * 0.7));
      float escorre = dgRuido(vec2(lado * 5.0, vMundo.y * 0.35)) * dgRuido(vec2(lado * 1.3, 4.0));
      float baixo = smoothstep(0.55, 0.0, vMundo.y - mancha * 0.5);
      float alto = smoothstep(2.0, 3.0, vMundo.y + mancha * 0.3) * escorre * 1.6;
      float k = clamp(baixo * 0.55 + alto + smoothstep(0.6, 0.85, mancha) * 0.45, 0.0, 1.0) * ${EE(t.sujeira)};
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.6, 0.5, 0.36), k);
    }`),t.bolhas&&(r+=`{
      vec2 p = vec2((vMundo.x + vMundo.z) * 2.6, vMundo.y * 1.9);
      float onde = smoothstep(0.5, 0.75, dgRuido(p * 0.23 + 11.0));
      float b = smoothstep(0.55, 0.8, dgRuido(p)) - smoothstep(0.55, 0.8, dgRuido(p + vec2(0.0, 0.11)));
      diffuseColor.rgb *= 1.0 + b * onde * ${EE(t.bolhas)};
    }`),t.goteira&&(r+=`{
      float m = dgManchas(vMundo.xz * 0.55 + 21.0);
      float dentro = smoothstep(0.6, 0.66, m);
      float anel = dentro * (1.0 - smoothstep(0.66, 0.74, m));
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.8, 0.7, 0.48), dentro * 0.7 * ${EE(t.goteira)});
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.62, 0.48, 0.28), anel * ${EE(t.goteira)});
    }`),t.umido&&(r+=`float dgPoca = smoothstep(0.52, 0.72, dgManchas(vMundo.xz * 0.62 + 3.7)) * ${EE(t.umido)};
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.5, 0.45, 0.36), dgPoca);`,i+=`roughnessFactor = mix(roughnessFactor, 0.42, dgPoca * 0.8);`),t.fachada&&(r+=`{
      float m = dgManchas(vec2((vMundo.x + vMundo.z) * 1.1, vMundo.y * 1.6));
      float baixo = smoothstep(0.95, 0.15, vMundo.y - (m - 0.5) * 0.9);
      float beiral = smoothstep(2.35, 3.0, vMundo.y) * (1.0 - smoothstep(3.0, 3.12, vMundo.y));
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.68, 0.62, 0.5), baixo * 0.6) * (1.0 - beiral * 0.38);
      diffuseColor.rgb *= 0.9 + m * 0.2;
    }`),t.gramado){let e=t.gramado===`mundo`?`vMundo.x * 0.55 + vMundo.z * 0.18`:`vMapUv.x * 1.9`;r+=`{
      float m = dgManchas(vMundo.xz * 0.13);
      float f = sin(${e} + (dgRuido(vMundo.xz * 0.9) - 0.5) * 0.5);
      diffuseColor.rgb *= 0.78 + m * 0.5 + smoothstep(-0.35, 0.35, f) * 0.2;
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.35, 1.1, 0.75), smoothstep(0.55, 0.8, dgManchas(vMundo.xz * 0.31 + 9.0)) * 0.45);
    }`}let o=`getDirectionalLightInfo( directionalLight, directLight );`,s=t.comodo?ey.lights_fragment_begin.replace(o,`${o}
${n?`#ifndef USE_SHADOWMAP
`:``}directLight.color *= 1.0 - dgDentro;${n?`
#endif`:``}`):`#include <lights_fragment_begin>`;e.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vMundo;
varying vec3 vFace;${n?`
attribute vec4 comodo;
varying vec4 vComodo;`:``}`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
        vMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vFace = mat3(modelMatrix) * objectNormal;${n?`
vComodo = comodo;`:``}`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
${TE}${n?`
varying vec4 vComodo;`:``}`).replace(`#include <color_fragment>`,`#include <color_fragment>
${r}`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
${i}`).replace(`#include <lights_fragment_begin>`,s).replace(`#include <lights_fragment_maps>`,`#include <lights_fragment_maps>
${a}`)};let c=JSON.stringify(t);return e.customProgramCacheKey=()=>`desgaste:${c}`,e}var nD=`luzPorMapa`;function rD(e,t,n={}){let{teto:r=2.8,tom:i=`vec3(1.0, 0.975, 0.85)`,minimo:a=`vec3(0.05, 0.047, 0.038)`,fundo:o=!1}=n;if(e.userData[nD])return e;e.userData[nD]=!0;let s=e.onBeforeCompile,c=e.customProgramCacheKey();return e.onBeforeCompile=(n,c)=>{s.call(e,n,c),Object.assign(n.uniforms,t),n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vLuzPonto;
varying vec3 vLuzFace;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
        {
          vec4 lzP = vec4(transformed, 1.0);
          vec3 lzN = objectNormal;
          #ifdef USE_INSTANCING
            lzP = instanceMatrix * lzP;
            lzN = mat3(instanceMatrix) * lzN;
          #endif
          vLuzPonto = (modelMatrix * lzP).xyz;
          vLuzFace = mat3(modelMatrix) * lzN;
        }`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
        varying vec3 vLuzPonto;
        varying vec3 vLuzFace;
        uniform sampler2D mapaDaLuz;
        uniform vec4 areaDaLuz;
        uniform vec4 claraboia;
        uniform float luzDeCima;
        uniform float luzDeBaixo;`).replace(`#include <color_fragment>`,`#include <color_fragment>
        vec3 lzFace = normalize(vLuzFace);
        #ifdef DOUBLE_SIDED
          if (!gl_FrontFacing) lzFace = -lzFace;
        #endif
        // Lê um pouco à frente da parede: dentro dela o mapa é escuro.
        vec2 lzUv = (vLuzPonto.xz + lzFace.xz * 0.25 - areaDaLuz.xy) * areaDaLuz.zw;
        float lzArea = step(0.0, lzUv.x) * step(lzUv.x, 1.0) * step(0.0, lzUv.y) * step(lzUv.y, 1.0);
        vec4 lzMapa = texture2D(mapaDaLuz, lzUv);
        float lzForca = lzMapa.r * lzMapa.r * 2.5;
        float lzY = vLuzPonto.y;
        float lzPiso = step(0.7, lzFace.y) * step(-0.02, lzY) * step(lzY, 0.06);
        {
          vec2 a = step(claraboia.xy, vLuzPonto.xz) * step(vLuzPonto.xz, claraboia.zw);
          float acima = smoothstep(${EE(r+.02)}, ${EE(r+.5)}, lzY);
          lzForca = mix(lzForca, mix(lzForca * 0.22, luzDeCima, a.x * a.y), acima);
          ${o?`lzForca *= exp(min(lzY + 0.4, 0.0) * 0.45);`:`lzForca = mix(luzDeBaixo * exp(lzY * 0.1), lzForca, smoothstep(-0.4, -0.03, lzY));`}
          // Trilha: pelo amassado e encardido onde se passa sempre.
          float trilha = max(lzMapa.a - 0.5, 0.0) * 2.0 * lzPiso * lzArea;
          diffuseColor.rgb *= mix(vec3(1.0), vec3(0.7, 0.66, 0.58), trilha);
        }`).replace(`#include <lights_fragment_maps>`,`#include <lights_fragment_maps>
        {
          vec3 n = transformNormalByInverseViewMatrix(normal, viewMatrix);
          vec3 de = normalize(vec3(lzMapa.gb * 2.0 - 1.0, 0.75).xzy);
          float total = lzForca * (0.38 + 0.78 * max(dot(n, de), 0.0));
          float parede = 1.0 - step(0.5, abs(lzFace.y));
          float quina = 1.0 - 0.34 * exp(-max(lzY, 0.0) * 6.0) - 0.22 * exp(-max(${EE(r)} - lzY, 0.0) * 7.0);
          total *= mix(1.0, quina, parede * step(0.0, lzY) * step(lzY, ${EE(r)}));
          total *= 1.0 - max(0.5 - lzMapa.a, 0.0) * 1.5 * lzPiso;
          irradiance = mix(irradiance, (${i} * total + ${a}) * PI, lzArea);
          iblIrradiance *= 1.0 - lzArea;
          radiance *= mix(1.0, min(lzForca, 1.4), lzArea);
        }`).replace(`#include <fog_fragment>`,`#ifdef USE_FOG
          float lzNevoa = smoothstep(fogNear, fogFar, vFogDepth);
          // A névoa só é amarela onde há luz: o fundo apagado some no escuro.
          vec3 lzTom = fogColor * mix(1.0, 0.06 + 0.94 * clamp(lzForca * 1.6, 0.0, 1.0), lzArea);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, lzTom, lzNevoa);
        #endif`)},e.customProgramCacheKey=()=>`${c}:mapa${Object.keys(n).length?JSON.stringify(n):``}`,e}function iD(e,t,n){e.traverse(e=>{for(let r of[e.material].flat())r instanceof _1&&rD(r,t,n)})}var aD=(e,t)=>{e.r=e.g=e.b=t},oD=(e,t,n,r,i)=>{e.r=t*i,e.g=n*i,e.b=r*i},sD=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},cD=e=>e-Math.floor(e),lD=(e,t=0)=>cD(Math.sin(e*127.1+t*311.7)*43758.5453),uD={papel:{tam:512,relevo:1.4,*preparar(e){let t=yield*oC(e,3,3,5,11),n=iC(e,256,256,12);return yield,(e,r,i,a)=>{let o=cD(r*6),s=sD(.06,.09,o)-sD(.44,.47,o),c=Math.floor(r*6),[l,u]=[Math.abs(o-.72),cD(i*9+c%2*.5)-.5],d=(1-sD(.012,.03,Math.abs(l-.075+Math.abs(u)*.22)))*(Math.abs(u)<.3);oD(e,.8,.705,.4,.91+t[a]*.15-s*.045-d*.1+(n[a]-.5)*.025);let f=sD(.004,0,Math.min(r,1-r));e.h=n[a]*.12+d*.11+s*.08-f*.8,e.k=.72+t[a]*.16-d*.08}}},florido:{tam:512,relevo:1.2,*preparar(e){let t=yield*oC(e,4,4,4,21),n=iC(e,256,256,22);return yield,(e,r,i,a)=>{let o=Math.floor(r*6),s=cD(r*6)-.5,c=cD(i*6+o%2*.5)-.5,l=Math.sqrt(s*s+c*c),u=l>.2?0:sD(.02,-.02,l-.12-.05*Math.cos(Math.atan2(c,s)*5)),d=sD(.025,.008,Math.abs(s-Math.sin(c*6.28)*.09))*sD(.14,.2,l),f=sD(.47,.49,Math.abs(s));aD(e,.93+(t[a]-.5)*.1-u*.13-d*.09-f*.07),e.h=n[a]*.12+u*.3+d*.2,e.k=.8-u*.12}}},carpete:{tam:512,relevo:1.7,*preparar(e){let t=yield*sC(e,96,31),n=yield*oC(e,4,4,5,32);return(e,r,i,a)=>{let o=1-t.distancia[a];oD(e,.6,.52,.29,.52+o*.3+t.tom[a]*.17+(n[a]-.5)*.3),e.h=o*.8+t.tom[a]*.3,e.k=.96}}},forro:{tam:512,relevo:1.9,*preparar(e){let t=yield*sC(e,72,41),n=yield*oC(e,40,40,3,42),r=yield*oC(e,2,2,5,43);return(e,i,a,o)=>{let[s,c]=[cD(i*2),cD(a*2)],l=Math.min(s,c,1-s,1-c),u=1-sD(.018,.021,l),d=lD(Math.floor(i*2),Math.floor(a*2)),f=Math.max(t.tom[o]>.6?sD(.3,.16,t.distancia[o]):0,sD(.27,.22,n[o])*.6)*(1-u);oD(e,.97,.93,.79,(u?.93:.86+d*.05-f*.26+(r[o]-.5)*.16)*(1-.35*sD(.03,.021,l)*(1-u))),e.h=u?1.4:.9-f*.9,e.k=u?.45:.95}}},madeira:{tam:512,relevo:1.1,*preparar(e){let t=yield*oC(e,24,2,4,51),n=yield*oC(e,3,2,3,52);return(e,r,i,a)=>{let o=.5+.5*Math.sin((r*16+n[a]*1.6)*Math.PI*2);aD(e,.74+t[a]*.3+o*.05),e.h=t[a]*.7+o*.1,e.k=.62-o*.1+t[a]*.12}}},tabuas:{tam:512,relevo:1.6,*preparar(e){let t=yield*oC(e,48,3,4,61),n=yield*oC(e,3,3,4,62);return(e,r,i,a)=>{let o=Math.floor(r*12),s=cD(r*12),c=cD(i*2+lD(o)),l=lD(o,Math.floor(i*2+lD(o))%2),u=1-Math.min(sD(0,.045,Math.min(s,1-s)),sD(0,.006,Math.min(c,1-c)));aD(e,(.62+l*.2+t[a]*.28)*(1-u*.65)),e.h=.8+t[a]*.22-u,e.k=.36+n[a]*.34+u*.3}}},estofado:{tam:256,relevo:1.6,*preparar(e){let t=yield*oC(e,3,3,4,71),n=iC(e,128,128,72);return yield,(e,r,i,a)=>{let o=Math.sin(r*200)*Math.sin(i*200);aD(e,.8+o*.08+(t[a]-.5)*.25+(n[a]-.5)*.1),e.h=.5+o*.4+n[a]*.2,e.k=.93}}},ripado:{tam:512,relevo:5,*preparar(e){let t=yield*oC(e,3,64,3,81),n=yield*oC(e,4,3,5,82),r=yield*oC(e,24,40,3,83);return(e,i,a,o)=>{let s=Math.floor(a*10),c=cD(a*10),l=cD(i+lD(s,3)),u=sD(.9,.99,c)*.5+sD(.05,0,c)*.12,d=sD(.0035,.001,Math.min(l,1-l)),f=sD(.78,.86,r[o]*.72+n[o]*.42);aD(e,(.93+lD(s,9)*.05+(n[o]-.5)*.16+(t[o]-.5)*.06-f*.12)*(1-u)*(1-d*.4)),e.h=(1-c)*.7+t[o]*.06-d*.3-f*.05,e.k=.66+n[o]*.2+f*.15}}},telha:{tam:512,relevo:4,*preparar(e){let t=iC(e,200,200,91);yield;let n=yield*oC(e,4,4,5,92);return(e,r,i,a)=>{let o=Math.floor(i*10),s=cD(i*10),c=cD(r*10+o%2*.5),l=Math.floor(r*10+o%2*.5)%10+o*13,u=sD(.05,0,s-Math.max(0,Math.abs(c-.5)-.28)*1.6*.5);aD(e,(.66+lD(l)*.26+(t[a]-.5)*.16-(n[a]-.4)*.28)*(1-u*.6)*(1-sD(.86,1,s)*.3)),e.h=(1-s)*.6+t[a]*.08+lD(l)*.1-u*.4,e.k=.88}}},grama:{tam:512,relevo:2.2,*preparar(e){let t=dD(e);yield;let n=yield*oC(e,4,4,5,102);return(e,r,i,a)=>{let o=t[a],s=sD(.58,.75,n[a])*.35;e.r=(.15+o*.4)*(1+s*1.1),e.g=(.23+o*.46)*(1+s*.25),e.b=.07+o*.18,e.h=o,e.k=.92-o*.12}}},terra:{tam:512,relevo:2.6,*preparar(e){let t=yield*sC(e,26,111),n=yield*sC(e,90,112),r=yield*oC(e,3,3,5,113);return(e,i,a,o)=>{let s=t.tom[o]>.62?sD(.42,.24,t.distancia[o]):0,c=1-n.distancia[o],l=.6+(r[o]-.5)*.4+c*.12+n.tom[o]*.14;oD(e,.86+s*.05,.62+s*.16,.62+s*.13,l+s*(.05+t.tom[o]*.12)),e.h=c*.35+s*.8+r[o]*.5,e.k=.95-s*.2}}},casca:{tam:256,relevo:5,*preparar(e){let t=yield*oC(e,10,3,4,121),n=yield*oC(e,4,4,4,122);return(e,r,i,a)=>{let o=Math.abs(t[a]-.5)*2,s=Math.min(1,o*2.6),c=sD(.6,.72,n[a])*s;oD(e,.62-c*.1,.5+c*.03,.42-c*.06,.36+s*.55),e.h=s,e.k=.95}}}};function dD(e){let t=document.createElement(`canvas`);t.width=t.height=e;let n=t.getContext(`2d`,{willReadFrequently:!0});if(!n)throw Error(`Canvas 2D indisponível neste navegador.`);n.fillStyle=`#1c1c1c`,n.fillRect(0,0,e,e),n.lineCap=`round`;let r=P(101),i=9e3;for(let t=0;t<i;t++){let a=Math.floor(45+t/i*120+r()*80);n.strokeStyle=`rgb(${a},${a},${a})`,n.lineWidth=1.2+r()*1.8;let[o,s,c,l]=[r()*e,r()*e,r()*Math.PI*2,9+r()*20],[u,d]=[Math.cos(c)*l,Math.sin(c)*l];for(let t of o+u<0?[0,e]:o+u>e?[0,-e]:[0])for(let r of s+d<0?[0,e]:s+d>e?[0,-e]:[0])n.beginPath(),n.moveTo(o+t,s+r),n.quadraticCurveTo(o+t+u*.5-d*.15,s+r+d*.5+u*.15,o+t+u,s+r+d),n.stroke()}let a=n.getImageData(0,0,e,e).data;return Float32Array.from({length:e*e},(e,t)=>a[t*4]/255)}function fD(e,t,n){let r=new sm(e,t,t);return r.wrapS=r.wrapT=wi,r.magFilter=ra,r.minFilter=aa,r.generateMipmaps=!0,r.anisotropy=8,n&&(r.colorSpace=bs),r.needsUpdate=!0,r}var pD=new Map,mD=new Map,hD=16;function gD(e){return e.userData.compartilhada=!0,e}function*_D(e){let{tam:t,relevo:n,preparar:r}=uD[e],i=yield*r(t),a=t*t,o=new Uint8Array(a*4).fill(255),s=new Uint8Array(a*4).fill(255),c=new Float32Array(a),l={r:0,g:0,b:0,h:0,k:1},u=e=>Math.min(255,Math.max(0,e*255));for(let e=0,n=0;e<t;e++){e%hD===0&&(yield);for(let r=0;r<t;r++,n++){i(l,r/t,e/t,n);let a=n*4;o[a]=u(l.r),o[a+1]=u(l.g),o[a+2]=u(l.b),s[a+1]=u(l.k),s[a+2]=0,c[n]=l.h}}let d=yield*lC(c,t,n);pD.set(e,{map:gD(fD(o,t,!0)),normalMap:gD(fD(d,t,!1)),roughnessMap:gD(fD(s,t,!1))})}function*vD(e){if(pD.has(e))return;let t=mD.get(e);for(t||mD.set(e,t=_D(e));!t.next().done;)yield;mD.delete(e)}function yD(e,t=[1,1]){tC(vD(e));let n=pD.get(e),r=e=>{let n=e.clone();return n.repeat.set(...t),n};return{map:r(n.map),normalMap:r(n.normalMap),roughnessMap:r(n.roughnessMap)}}function bD(e,t={},n){return new _1({roughness:1,...yD(e,n),...t})}var xD=()=>(SD??=gD(CD())).clone(),SD=null;function CD(){let e=document.createElement(`canvas`);e.width=e.height=256;let t=e.getContext(`2d`,{willReadFrequently:!0});if(!t)throw Error(`Canvas 2D indisponível neste navegador.`);let n=P(131);for(let e=0;e<170;e++){let r=n()*Math.PI*2,i=Math.sqrt(n())*256*.41,a=Math.floor(120+e/170*95+n()*40);t.save(),t.translate(128+Math.cos(r)*i,128+Math.sin(r)*i),t.rotate(r+(n()-.5)*2.4),t.fillStyle=`rgb(${a},${a},${a})`,t.beginPath(),t.moveTo(-13,0),t.quadraticCurveTo(-2,-8-n()*3,13,0),t.quadraticCurveTo(-2,8+n()*3,-13,0),t.fill(),t.strokeStyle=`rgba(60,60,60,0.35)`,t.lineWidth=1,t.beginPath(),t.moveTo(-12,0),t.lineTo(12,0),t.stroke(),t.restore()}let r=t.getImageData(0,0,256,256),i=new Uint8Array(r.data);for(let e=0;e<i.length;e+=4)i[e+3]<8&&i.set([170,170,170],e);return fD(i,256,!0)}var wD=()=>C8(128,256,(e,t,n)=>{e.fillStyle=`#cfc7a2`,e.fillRect(0,0,t,n);for(let r of[.28,.72]){let i=e.createLinearGradient((r-.24)*t,0,(r+.24)*t,0);i.addColorStop(0,`rgba(255,252,232,0)`),i.addColorStop(.5,`rgba(255,253,240,1)`),i.addColorStop(1,`rgba(255,252,232,0)`),e.fillStyle=i,e.fillRect(0,6,t,n-12)}e.fillStyle=`rgba(120,105,60,0.13)`;for(let r=0;r<n;r+=6)e.fillRect(0,r,t,1.5);for(let r=0;r<t;r+=6)e.fillRect(r,0,1.5,n)});function TD(e,t,n,r=!1,i=e){let a=new U,o=J(`#d9d2b4`,{roughness:.4}),s=new lp({map:wD()}),[c,l]=[.6,1.2],u=new K(new n1(c,l).rotateX(Math.PI/2),s);u.position.set(e,2.988,t),a.add(u);for(let n of[-1,1])a.add(Y(.035,.03,l+.035,o,e+n*c/2,2.988,t),Y(c+.035,.03,.035,o,e,2.988,t+n*l/2));let d=new nv(`#ffedb8`,n,13,1.42,1,1.25);d.position.set(i,2.95,t),d.target.position.set(i,0,t),d.castShadow=r,d.shadow.bias=-.002,d.shadow.normalBias=.04,d.shadow.radius=5,n>0&&a.add(d,d.target);let f=e=>{d.intensity=n*e,s.color.setScalar(.2+1.15*e)};return f(1),{grupo:a,brilho:f}}function ED(e){return{papel:tD(bD(`papel`),{comodo:e,sujeira:.75}),carpete:tD(bD(`carpete`),{comodo:e,umido:.85}),forro:tD(bD(`forro`),{comodo:e,sujeira:0}),rodape:tD(bD(`madeira`,{color:`#8d7440`}),{comodo:e})}}var eO={papel:1.2,carpete:1.1,forro:1.2,rodape:.7};function tO(e,t,n){let r=new U;r.add(Y(.012,.115,.072,J(`#d8cba0`,{roughness:.35}),0,0,0));for(let e of[-.026,.026])for(let t of[-.009,.009])r.add(Y(.004,.012,.003,J(`#2a2415`),n*.006,e,t));return r.position.set(e,.34,t),r}function nO(e,t){let n=new U,r=J(`#cfc6a4`,{roughness:.45,metalness:.2});n.add(Y(.56,.01,.56,J(`#1c180d`),0,-.004,0));for(let e=-6;e<=6;e++){let t=Y(.56,.004,.04,r,0,-.018,e*.042);t.rotation.x=.6,n.add(t)}for(let e of[-1,1])n.add(Y(.03,.022,.6,r,e*.285,-.014,0),Y(.6,.022,.03,r,0,-.014,e*.285));return n.position.set(e,3,t),n}function rO(e,t=1.2,n=2.2){let r=new U,i=bD(`madeira`,{color:e}),a=bD(`madeira`,{color:new W(e).multiplyScalar(.72)}),o=J(`#c9a354`,{metalness:.9,roughness:.32}),s=.9;r.add(ux(t,n,.05,a,t/2,n/2,0,s));let[c,l]=[.15,.16];for(let e of[c/2,t-c/2])r.add(ux(c,n,.085,i,e,n/2,0,s));for(let e of[l/2+.02,n*.42,n-l/2])r.add(ux(t-c*2,l,.084,i,t/2,e,0,s));r.add(ux(.12,n,.083,i,t/2,n/2,0,s));for(let e of[-1,1]){let i=cx(new mh(.034,.036,.012,24).rotateX(Math.PI/2),o,t-.08,n*.46,e*.048),a=cx(new mh(.011,.011,.05,12).rotateX(Math.PI/2),o,t-.08,n*.46,e*.07),s=cx(new i1(.03,24,16).scale(1,1,.8),o,t-.08,n*.46,e*.102);r.add(i,a,s)}return r}function iO(){let e=new rd,t=(e,t)=>new lp({color:new W(e).multiplyScalar(t),side:1}),n=t(`#b39a4c`,.5);e.add(new K(new dh(6,3,8),[n,n,t(`#c9bb8a`,.42),t(`#6f5f30`,.3),n,n]));let r=new K(new n1(1,2).rotateX(Math.PI/2),new lp({color:new W(7,6.4,4.6)}));return r.position.y=1.45,e.add(r),{cena:e,forca:.62}}var aO=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},oO=null;function sO(e={}){if(!oO){let e=aC(512,3,3,5,211),t=aC(512,7,5,4,212),n=iC(512,256,256,213),r=new Uint8Array(1048576),i=new Uint8Array(1048576),a=new Float32Array(262144);for(let o=0;o<262144;o++){let[s,c]=[o%512/512,Math.floor(o/512)/512],l=Math.abs(s*12%1-.5),u=(c*16+l*1.5)%1,d=(aO(.1,.17,u)-aO(.36,.43,u)+(aO(.56,.6,u)-aO(.66,.7,u))*.6)*(1-.75*aO(.5,.7,t[o])),f=s*2%1,p=aO(.006,.001,Math.min(f,1-f)),m=aO(.05,0,Math.min(f,1-f)),h=.95+(e[o]-.5)*.17+(n[o]-.5)*.03-d*.115-p*.3-m*.035;r.set([Math.min(255,215*h),Math.min(255,192*h),Math.min(255,(110-d*8)*h),255],o*4),i.set([255,(.76+e[o]*.16-d*.1)*255,0,255],o*4),a[o]=n[o]*.12+d*.12+m*.35-p*.9}let o=(e,t)=>{let n=new sm(e,512,512);return n.wrapS=n.wrapT=wi,n.magFilter=ra,n.minFilter=aa,n.generateMipmaps=!0,n.anisotropy=8,t&&(n.colorSpace=bs),n.needsUpdate=!0,n};oO={map:o(r,!0),normalMap:o(cC(a,512,1.5),!1),roughnessMap:o(i,!1)}}let{map:t,normalMap:n,roughnessMap:r}=oO;return new _1({roughness:1,map:t.clone(),normalMap:n.clone(),roughnessMap:r.clone(),...e})}var cO=e=>{let t=g9(e,!1);if(!t)throw Error(`Não consegui juntar as peças da luminária.`);return e.forEach(e=>e.dispose()),t};function lO(){let[e,t]=[.6,1.2];return{aro:cO([-1,1].flatMap(n=>[new dh(.035,.03,t+.035).translate(n*e/2,0,0),new dh(e+.035,.03,.035).translate(0,0,n*t/2)])),vidro:new n1(e,t).rotateX(Math.PI/2),brilho:new lp({map:wD()})}}function uO(){let e=[];for(let t=-6;t<=6;t++)e.push(new dh(.56,.004,.04).rotateX(.6).translate(0,-.012,t*.042));for(let t of[-1,1])e.push(new dh(.03,.022,.6).translate(t*.285,-.008,0),new dh(.6,.022,.03).translate(0,-.008,t*.285));return cO(e)}var dO=11;function*fO(e,t,n){let{min:r,lado:i,porMetro:a}=e,o=Math.round(i*a),s=e=>r+(e+.5)/a,c=new Uint8Array(o*o),l=new Uint8Array(o*o*4);for(let t=0;t<o;t++)for(let r=0;r<o;r++){let i=e.aberto(s(r),s(t));c[t*o+r]=+!!i;let a=i?n(s(r),s(t)):.5;l[(t*o+r)*4+3]=Math.round(Math.min(1,Math.max(0,a))*255)}let u=e=>Math.min(o-1,Math.max(0,Math.floor((e-r)*a))),d=(e,t)=>c[u(t)*o+u(e)]===1;function f(e,t,n){let r=0;for(let[i,o]of[[-.25,-.4],[.25,-.4],[-.25,.4],[.25,.4]]){let[s,c]=[e.x+i-t,e.z+o-n],l=Math.ceil(Math.hypot(s,c)*a),u=.25;for(let e=1;e<l;e++)if(!d(t+s*e/l,n+c*e/l)){u=0;break}r+=u}return r}let p=new Float32Array(o*o);function m(e){p.fill(1/0);let t=u(e.z)*o+u(e.x);p[t]=0;let n=[t];for(let e=0;e<n.length;e++){let t=n[e],[r,i]=[t%o,Math.floor(t/o)];for(let e=-1;e<=1;e++)for(let s=-1;s<=1;s++){let[l,u]=[r+s,i+e];if(l<0||u<0||l>=o||u>=o||!c[u*o+l])continue;let d=p[t]+(s&&e?Math.SQRT2:1)/a;d>=p[u*o+l]-1e-4||d>dO||(p[u*o+l]=d,n.push(u*o+l))}}let r=[],i=[];for(let t of new Set(n)){let[n,a]=[s(t%o),s(Math.floor(t/o))],c=Math.hypot(e.x-n,e.z-a),l=1-aO(dO*.6,dO,p[t]),u=(.98/(1+(c/2.1)**2)*f(e,n,a)+.17*Math.exp(-p[t]/4))*l;if(u<.002)continue;let d=u/Math.hypot(c,1.1);r.push(t),i.push(u,(e.x-n)*d,(e.z-a)*d)}return{onde:Uint32Array.from(r),valores:Float32Array.from(i)}}let h=[];for(let e of t)h.push(m(e)),yield;let g=[];for(let e=0;e<o*o;e++){if(c[e])continue;let t=e%o,n=[t>0?e-1:-1,t<o-1?e+1:-1,e-o,e+o].filter(e=>c[e]===1);n.length&&g.push([e,n])}let _=new sm(l,o,o);_.magFilter=_.minFilter=ra;let v=new Float32Array(o*o*3),y=new Float32Array(t.length).fill(-1);return{luz:{mapaDaLuz:{value:_},areaDaLuz:{value:new gl(r,r,1/i,1/i)},claraboia:{value:new gl(...e.claraboia)},luzDeCima:{value:1},luzDeBaixo:{value:1}},tamanho:o,compor(e){let t=!1;for(let n=0;n<y.length;n++)Math.abs(y[n]-e[n])<.01||(y[n]=e[n],t=!0);if(!t)return!1;v.fill(0);for(let e=0;e<h.length;e++){let t=y[e];if(t<=0)continue;let{onde:n,valores:r}=h[e];for(let e=0;e<n.length;e++){let i=n[e]*3;v[i]+=r[e*3]*t,v[i+1]+=r[e*3+1]*t,v[i+2]+=r[e*3+2]*t}}for(let[e,t]of g)for(let n=0;n<3;n++){let r=0;for(let e of t)r+=v[e*3+n];v[e*3+n]=r/t.length*.5}for(let e=0;e<o*o;e++){let t=v[e*3];l[e*4]=Math.min(255,Math.sqrt(t/2.5)*255),l[e*4+1]=t>0?127.5+v[e*3+1]/t*127:127,l[e*4+2]=t>0?127.5+v[e*3+2]/t*127:127}return _.needsUpdate=!0,!0},luzEm:(e,t)=>v[(u(t)*o+u(e))*3]}}var pO=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];function mO(e,t,n=.5,r=.4){let i=Math.ceil((e.maxX-e.minX)/n),a=Math.ceil((e.maxZ-e.minZ)/n),o=new Uint8Array(i*a),s=(e,t)=>Math.floor((e-t)/n-.5);for(let n of t){let t=Math.max(0,s(n.minX-r,e.minX)+1),c=Math.min(i-1,s(n.maxX+r,e.minX)),l=Math.max(0,s(n.minZ-r,e.minZ)+1),u=Math.min(a-1,s(n.maxZ+r,e.minZ));for(let e=l;e<=u;e++)o.fill(1,e*i+t,e*i+c+1)}return{limites:e,celula:n,colunas:i,linhas:a,bloqueada:o,caixas:t}}var hO=(e,t,n)=>t>=0&&n>=0&&t<e.colunas&&n<e.linhas&&e.bloqueada[n*e.colunas+t]===0,gO=(e,n)=>t(e.limites.minX+(n%e.colunas+.5)*e.celula,e.limites.minZ+(Math.floor(n/e.colunas)+.5)*e.celula),_O=(e,t)=>Math.floor((t.x-e.limites.minX)/e.celula),vO=(e,t)=>Math.floor((t.z-e.limites.minZ)/e.celula);function yO(e,t){let r=_O(e,t),i=vO(e,t);if(r<0||i<0||r>=e.colunas||i>=e.linhas)return-1;let a=-1;for(let o=0;o<=4;o++){let s=-1,c=1/0,l=1/0;for(let u=i-o;u<=i+o;u++)for(let i=r-o;i<=r+o;i++){if(!hO(e,i,u))continue;let r=u*e.colunas+i,d=gO(e,r),f=n(t,d);f>=c||(o===0||pt(t,d,e.caixas)?[s,c]=[r,f]:f<l&&(a<0||l<1/0)&&([a,l]=[r,f]))}if(s>=0)return s}return a}var bO=[],xO=[];function SO(e,t){let[n,r]=[bO[e],xO[e]];bO[e]=bO[t],xO[e]=xO[t],bO[t]=n,xO[t]=r}function CO(e,t){bO.push(t),xO.push(e);for(let e=bO.length-1;e>0;){let t=e-1>>1;if(bO[e]>=bO[t])return;SO(e,t),e=t}}function wO(){let e=xO[0],[t,n]=[bO.pop(),xO.pop()],r=bO.length;if(r===0)return e;bO[0]=t,xO[0]=n;for(let t=0;;){let n=t;for(let e=2*t+1;e<=2*t+2&&e<r;e++)bO[e]<bO[n]&&(n=e);if(n===t)return e;SO(t,n),t=n}}var TO=new WeakMap;function EO(e){let t=new Int32Array(e.bloqueada.length).fill(-1),n=[],r=0;for(let i=0;i<t.length;i++)if(!(t[i]!==-1||e.bloqueada[i])){for(t[i]=r,n.push(i);n.length>0;){let i=n.pop(),a=i%e.colunas,o=(i-a)/e.colunas;for(let s=0;s<4;s++){let[c,l]=pO[s],u=i+l*e.colunas+c;hO(e,a+c,o+l)&&t[u]===-1&&(t[u]=r,n.push(u))}}r++}return t}function ek(e){let t=TO.get(e);if(!t){let n=e.bloqueada.length;t={custo:new Float32Array(n),veio:new Int32Array(n),fechado:new Uint8Array(n),regiao:EO(e)},TO.set(e,t)}return t}function tk(e,t,n){let{custo:r,veio:i,fechado:a,regiao:o}=ek(e);if(o[t]!==o[n])return null;r.fill(1/0),a.fill(0),bO.length=xO.length=0;let s=n%e.colunas,c=(n-s)/e.colunas;for(r[t]=0,CO(t,0);bO.length>0;){let t=wO();if(t===n)return i;if(a[t])continue;a[t]=1;let o=t%e.colunas,l=(t-o)/e.colunas;for(let n=0;n<pO.length;n++){let a=pO[n][0],u=pO[n][1];if(!hO(e,o+a,l+u)||!hO(e,o+a,l)||!hO(e,o,l+u))continue;let d=(l+u)*e.colunas+o+a,f=r[t]+(a&&u?Math.SQRT2:1);if(f>=r[d])continue;r[d]=f,i[d]=t;let p=Math.abs(o+a-s),m=Math.abs(l+u-c);CO(d,f+Math.max(p,m)+(Math.SQRT2-1)*Math.min(p,m))}}return null}function nk(e,t,r){let i=Math.ceil(n(t,r)/(e.celula/2));for(let n=1;n<=i;n++)if(!hO(e,Math.floor((t.x+(r.x-t.x)*n/i-e.limites.minX)/e.celula),Math.floor((t.z+(r.z-t.z)*n/i-e.limites.minZ)/e.celula)))return!1;return!0}function rk(e,t){let n=[],r=0;for(;r<t.length-1;){let i=t.length-1;for(;i>r+1&&!nk(e,t[r],t[i]);)i--;n.push(t[i]),r=i}return n}function ik(e,t,n){let r=yO(e,t),i=yO(e,n);if(r<0||i<0)return null;let a=r===i?new Int32Array:tk(e,r,i);if(!a)return null;let o=[];for(let t=i;t!==r;t=a[t])o.unshift(gO(e,t));return hO(e,_O(e,n),vO(e,n))&&o.splice(-1,1,n),rk(e,[t,...o])}function ak(e,t){return t.reduce((r,i,a)=>r+n(a===0?e:t[a-1],i),0)}function ok(e,t){for(let n=0;n<200;n++){let n=Math.floor(t()*e.bloqueada.length);if(!e.bloqueada[n])return gO(e,n)}return gO(e,e.bloqueada.indexOf(0))}var sk={sofa:[2,.9,.85],poltrona:[.95,.9,.95],luminaria:[.42,.42,1.65],criados:[.52,.46,1.7],mesa:[1.4,.7,.76],colchaoEmPe:[1.4,.5,1.9],colchao:[1.4,1.9,.24],comoda:[1.1,.5,1.3],torre:[1.5,1.4,2.6],cadeira:[.46,.46,.9],pilha:[.56,.6,1.7],cadeiraNaParede:[.5,.42,1.7],batente:[1.5,.16,2.2],degraus:[1.6,1.8,.8],divisoria:[1.8,.75,1.9]},Q=(e,t,n,r,i=0)=>({tipo:e,x:t,z:n,giro:r,variante:i}),ck=[Q(`sofa`,-21.55,-15,1),Q(`luminaria`,-21.75,-13.6,1),Q(`poltrona`,-12.45,-20.4,3,1),Q(`criados`,-12.28,-12.3,3),Q(`mesa`,8.8,-21.6,0),Q(`sofa`,-9.55,-18.6,1,1),Q(`comoda`,9.7,-17.4,3),Q(`cadeira`,4.1,-18.1,2),Q(`cadeira`,5,-18.2,2),Q(`cadeira`,5.9,-18.1,2),Q(`cadeira`,6.8,-18.2,2),Q(`batente`,18.4,-17,0),Q(`colchaoEmPe`,21.75,-14.6,3),Q(`poltrona`,12.5,-20.8,1),Q(`luminaria`,12.25,-19.7,1,1),Q(`sofa`,-20.6,-9.55,0,2),Q(`comoda`,-21.7,-.9,1,1),Q(`mesa`,-12.4,-1.1,3,1),Q(`pilha`,-12.35,-9.6,0),Q(`torre`,21.25,-.9,3),Q(`poltrona`,12.5,-8.9,1,2),Q(`poltrona`,12.5,-7.7,1,2),Q(`criados`,12.28,-.3,1,1),Q(`cadeiraNaParede`,1,-1.79,0),Q(`divisoria`,-7.62,1,1),Q(`sofa`,7.55,3,3,1),Q(`pilha`,-7.6,3.6,1),Q(`pilha`,-7.6,4.4,1,1),Q(`sofa`,-16,11.55,2),Q(`poltrona`,-21.45,2.6,1,1),Q(`luminaria`,-20.5,2.25,0),Q(`pilha`,-10.3,11.6,3),Q(`degraus`,21.1,10.9,3),Q(`mesa`,10.4,3.4,1),Q(`comoda`,16.6,2.3,0),Q(`colchaoEmPe`,21.75,3.4,3,1),Q(`colchao`,-9.2,21,0),Q(`criados`,-4.3,21.7,2),Q(`luminaria`,-9.7,19.4,1,1),Q(`comoda`,-4.3,18.3,3),Q(`mesa`,8.8,21.6,2),Q(`sofa`,9.55,18.4,3,2),Q(`pilha`,4.4,21.6,0,1),Q(`cadeira`,4.4,18,1),Q(`poltrona`,-12.5,15,3),Q(`comoda`,-12.3,21.2,3,1),Q(`sofa`,12.45,16,1),Q(`mesa`,21.6,19.6,3,1),Q(`criados`,12.3,21.7,1)],lk=ck.flatMap(function({tipo:e,x:t,z:n,giro:r}){let[i,a,o]=sk[e],[s,c]=r%2?[a/2,i/2]:[i/2,a/2];if(e!==`batente`)return[R(t-s,n-c,t+s,n+c,o)];let l=i/2-.08;return[-l,l].map(e=>{let[i,a]=r%2?[t,n+e]:[t+e,n];return R(i-.08,a-.08,i+.08,a+.08,o)})}),uk=[`########################`,`#1....#....E.....#....3#`,`#.....#..P...P...#.P...#`,`#..P..#..........#.....#`,`#........P...P.........#`,`#.....###..####..###...#`,`###.###..........###.###`,`#.....#..bbbbbb..#.....#`,`#.P...#..b####b..#...P.#`,`#........b#M.bb........#`,`#.P...#..b####b..#...P.#`,`#.....#..bbbbbb..#.....#`,`####.###........###.####`,`#......#..HHHH..#......#`,`#.P..P.#..HHHH..#.P..P.#`,`#.........HHHH.........#`,`#.P..P.#........#.P..P.#`,`#......#..P..P..#......#`,`##.#####........#####.##`,`#T....#..........#....L#`,`#.....#...#..#...#.....#`,`#.........#..#.........#`,`#..F..#...#S.#...#..2..#`,`########################`],dk=2.8,fk=2.2,pk=.8,mk=uk.length*2/2,hk={minX:-mk,maxX:mk,minZ:-mk,maxZ:mk},gk=(e,t)=>uk[t]?.[e]??`#`,_k=(e,n)=>t((e+.5)*2-mk,(n+.5)*2-mk),vk=e=>gk(Math.floor((e.x+mk)/2),Math.floor((e.z+mk)/2));function yk(e){return uk.flatMap((t,n)=>[...t].flatMap((t,r)=>e.includes(t)?[{coluna:r,linha:n,centro:_k(r,n)}]:[]))}var bk=e=>yk(e)[0].centro,xk=(e,n,r)=>t(bk(e).x+n,bk(e).z+r),$={nascimento:bk(`S`),monitor:xk(`M`,-.6,0),disjuntores:[xk(`1`,0,-.9),xk(`2`,0,.9),xk(`3`,0,-.9)],relogios:[xk(`1`,2,-1),xk(`2`,2,1),xk(`3`,-2,-1)],telefone:xk(`T`,0,-.6),portaAmarela:xk(`F`,0,1),lembranca:xk(`L`,.4,-.4),saida:xk(`E`,0,-1),chegadaFundos:t(200,2.5),portaFundos:t(200,4),tvFundos:t(204,-2.6),pistasFundos:[t(198,-3.2),t(200,-3.2),t(202,-3.2)],surgimentos:[_k(3,9),_k(20,9),_k(4,15),_k(19,15),_k(11,4)]},Sk=e=>e.z>1?1:e.x<0?0:2,Ck=yk(`.b13S2TFLE`).flatMap(({coluna:e,linha:t,centro:n})=>{let r=(e*7+t*13+e*t%5)%11;return(e+t*2)%4!=0||r===3?[]:[{...n,setor:Sk(n),ruim:r%4==1}]}),wk=uk.flatMap((e,t)=>[...e.matchAll(/#+/g)].map(e=>{let n=_k(e.index,t),r=_k(e.index+e[0].length-1,t);return R(n.x-1,n.z-1,r.x+1,r.z+1)})),Tk=pk/2,Ek=yk(`P`).map(({centro:e})=>R(e.x-Tk,e.z-Tk,e.x+Tk,e.z+Tk)),eA=(()=>{let e=yk(`H`),t=e[0].centro,n=e[e.length-1].centro;return R(t.x-1,t.z-1,n.x+1,n.z+1,.9)})(),tA=[R(194.7,-4.3,205.3,-4),R(194.7,4,205.3,4.3),R(194.7,-4,195,4),R(205,-4,205.3,4)],nA=[$.telefone,t($.tvFundos.x,$.tvFundos.z-.7)].map(e=>R(e.x-.43,e.z-.31,e.x+.43,e.z+.31,.7)),rA=R($.monitor.x-.35,$.monitor.z-.6,$.monitor.x+.35,$.monitor.z+.6,.75),iA=[R(195,-4,195.55,-3.45,1.35),R(204.4,2.9,205,4,.75),R(21.2,14.4,21.6,14.8,1.5)],aA=[...wk,...Ek,eA,...tA,...nA,rA,...iA,...lk];function oA(e,t,n,r){if(r[e.setor])return 0;if(!e.ruim)return 1;let i=Math.sin(n*1.1+t*2.3)+.5*Math.sin(n*2.7+t);return i>.9?.12:i>.6?.55:1}var sA=7,cA=5,lA=3,uA=1.2;function dA(e,t,r){let i=!1;for(let a=0;a<Ck.length;a++){let o=Ck[a];if(r[o.setor])continue;let s=n(e,o);if(o.ruim&&s<cA&&oA(o,a,t,r)<1)return uA;!o.ruim&&s<lA&&(i=!0)}return i?-.6:-.25}var fA=.6,pA=uk.length,{minX:mA,minZ:hA}=hk,gA=new Set,_A=9;for(let e=-4;e<=0;e++)gA.add(`${e},${_A}`).add(`${pA-1-e},${_A}`);for(let e=-4;e<=0;e++)for(let t=-1;t<=1;t++)gA.add(`${14+t},${e}`);var vA=(e,t)=>gA.has(`${e},${t}`)?`,`:gk(e,t),yA=(e,t)=>vA(e,t)===`#`,bA=e=>e===`b`?fk:dk,xA=e=>Math.floor((e-mA)/2),SA=e=>Math.floor((e-hA)/2),CA=(e,t,n=0)=>{let r=Math.sin(e*127.1+t*311.7+n*74.7)*43758.5453;return r-Math.floor(r)},wA=e=>(Math.floor(e/fA)+.5)*fA,TA=e=>Math.round(e/fA)*fA,EA=[...Ck,...[[-27.3,-5],[27.3,-5],[5.1,-26.2]].map(([e,t])=>({x:e,z:t,setor:Sk({x:e,z:t}),ruim:!1}))].map((e,t)=>{let n=CA(t,3)<.3,[r,i]=[e.x-mA,e.z-hA];return{...e,x:mA+(n?TA(r):wA(r)),z:hA+(n?wA(i):TA(i)),y:bA(vA(xA(e.x),SA(e.z))),deitada:n}}),ej=(()=>{let e=new Map,t=Math.round((hk.maxX-mA)/fA);for(let n=0;n<t;n++)for(let r=0;r<t;r++){let[t,i]=[mA+(r+.5)*fA,hA+(n+.5)*fA];if(![-1,1].every(e=>[-1,1].every(n=>`b#H,`.indexOf(vA(xA(t+e*.31),SA(i+n*.31)))<0))||EA.some(e=>Math.abs(e.x-t)<1.1&&Math.abs(e.z-i)<1.1))continue;let a=CA(r,n,7),o=Math.max(eA.minX-t,t-eA.maxX,eA.minZ-i,i-eA.maxZ)<1.4,s=a<(o?.2:.016)?`falta`:a<(o?.42:.026)?`torta`:a>.991?`grelha`:null;s&&e.set(`${r},${n}`,{tipo:s,x:t,z:i})}return e})(),tj=[...ej.values()].filter(e=>e.tipo===`falta`),nj={papel:1.2,carpete:1.1,carpeteEscuro:1.1,forro:1.2,rodape:.7,laje:1.6,entreforro:1.5},rj=16;function ij(){let e=new Map;function t(t,n,r,i,a=1,o){let s=new H(...r).cross(new H(...i)).normalize(),[c,l]=[n[0]+(r[0]+i[0])/2,n[2]+(r[2]+i[2])/2],u=`${t}|${Math.floor((c+40)/rj)}|${Math.floor((l+40)/rj)}`,d=e.get(u);d||e.set(u,d={posicoes:[],normais:[],uvs:[],cores:[]});let f=nj[t];for(let[e,t]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){let c=[0,1,2].map(a=>n[a]+r[a]*e+i[a]*t);d.posicoes.push(...c),d.normais.push(s.x,s.y,s.z),d.cores.push(a,a,a),o?d.uvs.push(o[0]+(o[2]-o[0])*e,o[1]+(o[3]-o[1])*t):Math.abs(s.y)>.7?d.uvs.push((c[0]-mA)/f,(c[2]-hA)/f):d.uvs.push((Math.abs(s.x)>Math.abs(s.z)?c[2]:c[0])/f,c[1]/f)}}function n(e,n,r,i,a,o,s,c,l=1){let u=o-a;u<=0||c<=s||t(e,r?[r>0?a:o,s,i]:[i,s,n>0?o:a],[r*u,0,-n*u],[0,c-s,0],l)}let r=(e,n,r,i,a,o,s=1)=>t(e,[n,o,r],[0,0,a-r],[i-n,0,0],s),i=(e,n,r,i,a,o,s=1)=>t(e,[n,o,r],[i-n,0,0],[0,0,a-r],s);return{quadra:t,parede:n,chao:r,teto:i,bloco:function(e,t,a,o,s,c,l,u=1){n(e,1,0,s,o,l,a,c,u),n(e,-1,0,t,o,l,a,c,u),n(e,0,1,l,t,s,a,c,u),n(e,0,-1,o,t,s,a,c,u),r(e,t,o,s,l,c,u),i(e,t,o,s,l,a,u)},construir:function(t){return[...e].map(([e,n])=>{let r=e.split(`|`)[0],i=new wf;i.setAttribute(`position`,new G(n.posicoes,3)),i.setAttribute(`normal`,new G(n.normais,3)),i.setAttribute(`uv`,new G(n.uvs,2)),i.setAttribute(`color`,new G(n.cores,3)),i.computeBoundingSphere();let a=new K(i,t[r]);return a.name=r,a})}}}var aj=[[0,-1],[0,1],[-1,0],[1,0]],oj=[$.portaAmarela,$.saida];function sj(e,t,n,r,i,a){let o=[[i,a]];for(let e of oj){let[t,s]=n?[Math.abs(e.z-r),e.x]:[Math.abs(e.x-r),e.z];t>.3||s<i||s>a||o.splice(0,1,[i,s-.72],[s+.72,a])}let s=.016;for(let[i,a]of o)a<=i||(e.parede(`rodape`,t,n,r+(t+n)*s,i,a,0,.11),n?e.chao(`rodape`,i,Math.min(r,r+n*s),a,Math.max(r,r+n*s),.11):e.chao(`rodape`,Math.min(r,r+t*s),i,Math.max(r,r+t*s),a,.11))}function cj(e){for(let[t,n]of aj){let r=n!==0;for(let i=-5;i<=pA+4;i++){let a=0,o=``;for(let s=-5;s<=pA+5;s++){let[c,l]=r?[s,i]:[i,s],[u,d]=[vA(c,l),vA(c+t,l+n)],f=``;if(u!==`#`&&d===`#`?f=`0:${bA(u)}`:u!==`#`&&u!==`b`&&d===`b`&&(f=`${fk}:${dk}`),f&&(f+=`:${Math.floor(s/8)}`),f!==o){if(o){let[r,c]=o.split(`:`).map(Number),[l,u]=[mA+a*2,mA+s*2],d=mA+(i+ +(t+n>0))*2;e.parede(`papel`,-t,-n,d,l,u,r,c),r===0&&sj(e,-t,-n,d,l,u)}[o,a]=[f,s]}}}}}function lj(e){let t=pk/2;for(let{centro:{x:n,z:r}}of yk(`P`))for(let i of[-1,1])e.parede(`papel`,i,0,n+i*t,r-t,r+t,0,dk),e.parede(`papel`,0,i,r+i*t,n-t,n+t,0,dk),sj(e,i,0,n+i*t,r-t-.016,r+t+.016),sj(e,0,i,r+i*t,n-t-.016,n+t+.016)}var uj=17,dj=(e,t)=>e>=uj&&t<12?`carpeteEscuro`:`carpete`;function fj(e){for(let t=-4;t<pA;t++){let n=0,r=``;for(let i=-5;i<=pA+5;i++){let a=vA(i,t),o=a===`#`||a===`H`?``:`${dj(i,t)}:${Math.floor(i/8)}`;if(o===r)continue;let s=hA+t*2;r&&e.chao(r.split(`:`)[0],mA+n*2,s,mA+i*2,s+2,0),[r,n]=[o,i]}if(t>0&&t<12&&!yA(uj,t)&&!yA(16,t)){let[n,r]=[mA+uj*2,hA+t*2];e.bloco(`laje`,n-.025,0,r,n+.025,.012,r+2,1.3)}}}function pj(e,t){let n=[e];for(let r=Math.floor((e-t)/fA+1e-6)+1;t+r*fA<e+2-1e-6;r++)n.push(t+r*fA);return[...n,e+2]}function mj(e){for(let t=-4;t<pA;t++)for(let n=-4;n<pA+4;n++){let r=vA(n,t);if(r===`#`||r===`H`)continue;let[i,a]=[pj(mA+n*2,mA),pj(hA+t*2,hA)];for(let t=0;t+1<i.length;t++)for(let n=0;n+1<a.length;n++){let o=Math.floor(((i[t]+i[t+1])/2-mA)/fA),s=Math.floor(((a[n]+a[n+1])/2-hA)/fA);ej.has(`${o},${s}`)||e.teto(`forro`,i[t],a[n],i[t+1],a[n+1],bA(r),CA(o,s,5)<.07?.8:.94+CA(o,s)*.09)}}let t=fA/2-.012;for(let{tipo:n,x:r,z:i}of ej.values()){if(n!==`torta`)continue;let a=.1+CA(r,i)*.22,o=dk,s=[t*2-a*.1,-a,0];e.quadra(`forro`,[r-t,o-.005,i-t],s,[0,0,t*2],.86,[.02,.02,.48,.48]),e.quadra(`forro`,[r-t+s[0],o-a-.005,i-t],[0,.02,0],[0,0,t*2],.7)}let[n,r]=[mA-10,-mA+10],[i,a]=[3.55,eA];e.teto(`entreforro`,n,n,r,a.minZ,i),e.teto(`entreforro`,n,a.maxZ,r,r,i),e.teto(`entreforro`,n,a.minZ,a.minX,a.maxZ,i),e.teto(`entreforro`,a.maxX,a.minZ,r,a.maxZ,i);for(let t=mA+1;t<-mA;t+=2)t>a.minX-.2&&t<a.maxX+.2?(e.bloco(`entreforro`,t-.07,3.3,hA,t+.07,i,a.minZ-.05,.8),e.bloco(`entreforro`,t-.07,3.3,a.maxZ+.05,t+.07,i,-hA,.8)):e.bloco(`entreforro`,t-.07,3.3,hA,t+.07,i,-hA,.8);e.bloco(`laje`,mA,2.98,-15.6,-mA,3.24,-15.1,.9),e.bloco(`laje`,mA,2.98,12.9,-mA,3.24,13.4,.9)}function hj(e){let[t,n]=[.14,.94],r=fk,i=(e,t)=>!yA(e,t)&&vA(e,t)!==`b`;for(let{coluna:a,linha:o}of yk(`b`)){let[s,c]=[mA+a*2,hA+o*2];if(vA(a+1,o)===`b`){let[l,u]=[s+2,2.02];e.teto(`papel`,l-t,c,l+t,c+2,u,n);for(let s of[-1,1]){e.parede(`papel`,s,0,l+s*t,c,c+2,u,r,n);let d=s<0?c:c+2;i(a,o+s)&&e.parede(`papel`,0,s,d,l-t,l,u,r,n),i(a+1,o+s)&&e.parede(`papel`,0,s,d,l,l+t,u,r,n)}}if(vA(a,o+1)===`b`){let[l,u]=[c+2,2];e.teto(`papel`,s,l-t,s+2,l+t,u,n);for(let c of[-1,1]){e.parede(`papel`,0,c,l+c*t,s,s+2,u,r,n);let d=c<0?s:s+2;i(a+c,o)&&e.parede(`papel`,c,0,d,l-t,l,u,r,n),i(a+c,o+1)&&e.parede(`papel`,c,0,d,l,l+t,u,r,n)}}}}function gj(e){let t=hA+_A*2;for(let n of[-1,1]){let r=n*(-mA-2),[i,a]=[Math.min(r,r+n*.18),Math.max(r,r+n*.18)];e.bloco(`papel`,i,0,t,a,1.12,t+2),e.bloco(`rodape`,i-.03,1.12,t,a+.03,1.17,t+2),e.bloco(`papel`,i,2.35,t,a,dk,t+2),sj(e,-n,0,r,t,t+2)}let[n,r]=[hA+2,hA+2-.16],[i,a]=[mA+26,mA+32],{minX:o,maxX:s,minY:c,maxY:l}=_j;for(let[t,u,d,f]of[[i,o,0,dk],[s,a,0,dk],[o,s,0,c],[o,s,l,dk]])e.parede(`papel`,0,1,n,t,u,d,f),e.parede(`papel`,0,-1,r,t,u,d,f);sj(e,0,1,n,i,a);let u=.05;for(let t of[o,s])e.bloco(`rodape`,t-u,c-u,r-.02,t+u,l+u,n+.02,1.15);for(let t of[c,l])e.bloco(`rodape`,o-u,t-u,r-.02,s+u,t+u,n+.03,1.15);e.bloco(`rodape`,(o+s)/2-.02,c,r+.05,(o+s)/2+.02,l,n-.05,1.1)}var _j={minX:3.9,maxX:6.1,minY:.95,maxY:2.1},vj=5,yj=3.3;function bj(e){let{minX:t,maxX:n,minZ:r,maxZ:i}=eA,a=P(77),o=[[`carpete`,0,.02,.7],[`rodape`,.02,.07,.8],[`laje`,.07,.36,.85],[`entreforro`,.36,.46,.8],[`forro`,.46,.5,.9]];function s(t,n,r,i,s,c){let l=t+n,[u,d]=[Math.round((s-i)/.4),[]];for(let e=0;e<u;e++)d.push(.1+a()*.32);d.forEach((f,p)=>{let[m,h]=[i+p*(s-i)/u,i+(p+1)*(s-i)/u],g=r+l*f,[_,v]=[Math.min(r,g),Math.max(r,g)];o.forEach(([r,i,o,s],u)=>{let d=g-l*Math.min(f-.02,u*.045+a()*.05);e.parede(r,t,n,d,m,h,c-o,c-i,s)}),n?e.chao(`carpete`,m,_,h,v,c,.88):e.chao(`carpete`,_,m,v,h,c,.88);for(let t of[-1,1]){let i=d[p+t]??0;if(i>=f)continue;let[a,o]=[Math.min(r+l*i,g),Math.max(r+l*i,g)];e.parede(`laje`,n?t:0,n?0:t,t>0?h:m,a,o,c-.36,c-.02,.8)}if(a()<.45){let[r,i]=[.12+a()*.4,.05+a()*.1],o=(h-m)*.8,s=n?[n>0?m:h,c-r,g+l*i]:[g+l*i,c-r,t>0?h:m];e.quadra(`carpete`,s,[n*o,0,-t*o],[-t*i,r,-n*i],.72)}})}for(let a=0;a<=vj;a++){let o=-a*yj,[c,l]=a?[(CA(a,1)-.5)*1.1,(CA(a,2)-.5)*.9]:[0,0],[u,d,f,p]=[t+c,n+c,r+l,i+l];if(s(1,0,u,f,p,o),s(-1,0,d,f,p,o),s(0,1,f,u,d,o),s(0,-1,p,u,d,o),!a)continue;let[m,h,g,_]=[u-3,d+3,f-3,p+3];e.chao(`carpete`,m,g,h,f,o),e.chao(`carpete`,m,p,h,_,o),e.chao(`carpete`,m,f,u,p,o),e.chao(`carpete`,d,f,h,p,o);let v=o+dk;for(let t of[-1,1])e.parede(`papel`,t,0,t>0?m:h,g,_,o,v+.5),e.parede(`papel`,0,t,t>0?g:_,m,h,o,v+.5),sj(e,t,0,t>0?m:h,g,_),e.parede(`entreforro`,t,0,(t>0?m:h)+t*.01,(g+_)/2-.7,(g+_)/2+.7,o,o+2.1,.12);let[y,b]=[h-1.6,g+1.2];e.bloco(`papel`,y-.4,o,b-.4,y+.4,v,b+.4)}e.chao(`entreforro`,t-5,r-5,n+5,i+5,-6*yj,.03);for(let a of[1,-1])for(let[o,s]of[[a,.9],[-a,.5]])e.parede(`laje`,o,0,a>0?t:n,r,i,dk,3.6,s),e.parede(`laje`,0,o,a>0?r:i,t,n,dk,3.6,s);e.bloco(`laje`,t,3.8,r-1.7,n,4.05,r+.1,.95),e.chao(`carpete`,t,r-1.7,n,r+.1,4.06),e.parede(`papel`,0,1,r-1.7,t,-1.2,4.06,6.9),e.parede(`rodape`,0,1,r-1.68,t,-1.2,4.06,4.17)}function xj(e){let t=P(41),n=yk(`.`).filter(({centro:{x:e,z:t}})=>oj.every(n=>Math.hypot(n.x-e,n.z-t)>3));for(let r=0,i=0;r<22&&i<600;i++){let{coluna:i,linha:a,centro:o}=n[Math.floor(t()*n.length)],[s,c]=aj[Math.floor(t()*4)];if(!yA(i+s,a+c))continue;r++;let[l,u]=[-s,-c],[d,f]=[.22+t()*.24,.5+t()*.8],p=Math.round((u?o.x:o.z)/.6)*.6,m=(u?o.z:o.x)+(s+c)*1+(l+u)*.006;e.parede(`laje`,l,u,m,p,p+d,dk-f,dk,1.35);let[h,g]=[dk-f,0];for(let t=0;t<5;t++){let n=.25+t*.55,[r,i]=[Math.cos(n)*f*.16,Math.sin(n)*f*.16],a=m+(l+u)*(g+.004),o=u?[u>0?p:p+d,h,a]:[a,h,l>0?p+d:p];e.quadra(`papel`,o,[u*d,0,-l*d],[l*i,r,u*i],.9),e.quadra(`laje`,o,[l*i,r,u*i],[u*d,0,-l*d],1.25),h+=r,g+=i}}}function Sj(){let e=mO(hk,aA),{nascimento:t,monitor:n,disjuntores:r,telefone:i,portaAmarela:a,lembranca:o,saida:s,surgimentos:c}=$,l=[];for(let[u,d]of[[t,n],[n,s],[n,r[0]],[n,r[1]],[n,r[2]],[t,i],[i,a],[r[1],o],[c[0],c[1]],[c[2],c[3]]]){let t=u;for(let n of ik(e,u,d)??[])l.push([t.x,t.z,n.x,n.z]),t=n}return(e,t)=>{let n=0;for(let r of lk){if(e<r.minX-.45||e>r.maxX+.45||t<r.minZ-.45||t>r.maxZ+.45)continue;let i=Math.hypot(Math.max(r.minX-e,0,e-r.maxX),Math.max(r.minZ-t,0,t-r.maxZ));n=Math.max(n,1-i/.45)}if(n>0)return .5-n*.45;let r=9;for(let[n,i,a,o]of l){if(e<Math.min(n,a)-.8||e>Math.max(n,a)+.8||t<Math.min(i,o)-.8||t>Math.max(i,o)+.8)continue;let[s,c]=[a-n,o-i],l=Math.min(1,Math.max(0,((e-n)*s+(t-i)*c)/(s*s+c*c||1)));r=Math.min(r,Math.hypot(n+s*l-e,i+c*l-t))}return .5+Math.max(0,1-r/.8)*(.3+CA(Math.floor(e*1.5),Math.floor(t*1.5))*.2)}}function Cj(e,t){let n=vA(xA(e),SA(t));if(n===`#`)return!1;let r=hA+2;if(n===`,`&&t>r-.34&&t<r)return e>_j.minX&&e<_j.maxX;if(n!==`P`)return!0;let i=pk/2,[a,o]=[mA+(xA(e)+.5)*2,hA+(SA(t)+.5)*2];return Math.abs(e-a)>i||Math.abs(t-o)>i}function wj(){let e=aC(256,4,4,5,301),t=new Uint8Array(262144);for(let n=0;n<65536;n++){let r=Math.min(1,Math.max(0,(e[n]-.5)*5));t.set([70+r*180,138+r*112,214+r*40,255],n*4)}let n=new sm(t,256,256);n.wrapS=n.wrapT=wi,n.magFilter=ra,n.minFilter=aa,n.generateMipmaps=!0,n.colorSpace=bs,n.needsUpdate=!0;let r=new i1(60,32,10,0,Math.PI*2,0,Math.PI/2),[i,a]=[r.getAttribute(`position`),r.getAttribute(`uv`)];for(let e=0;e<i.count;e++)a.setXY(e,i.getX(e)/(i.getY(e)+22)/3.2,i.getZ(e)/(i.getY(e)+22)/3.2);let o=new K(r,new lp({map:n,side:1,fog:!1}));return o.position.set((eA.minX+eA.maxX)/2,3.56,(eA.minZ+eA.maxZ)/2),o}function Tj(){let e=[],t=[],n=(n,r,i,a,o=1)=>{let s=new W(a),c=e=>[Math.cos(e)*n,Math.sign(Math.sin(e))*Math.abs(Math.sin(e))**o*r,i];for(let n=0;n<40;n++){e.push(0,0,i,...c(n/40*Math.PI*2),...c((n+1)/40*Math.PI*2));for(let e=0;e<3;e++)t.push(s.r,s.g,s.b)}};n(3.5,1.95,0,`#1b1a22`,1.5),n(3.25,1.7,.03,`#f1ead9`,1.5),n(1.5,1.5,.06,`#5f4d17`),n(1.36,1.36,.09,`#c8a83a`),n(.62,.62,.12,`#07060a`),n(.2,.2,.15,`#ffffff`);let r=new wf;r.setAttribute(`position`,new G(e,3)),r.setAttribute(`color`,new G(t,3));let i=new K(r,new lp({vertexColors:!0,fog:!1}));return i.name=`olho`,i.layers.set(1),i.frustumCulled=!1,i}function Ej(){let{aro:e,vidro:t,brilho:n}=lO(),r=new ym(e,J(`#d9d2b4`,{roughness:.4}),EA.length),i=new ym(t,n,EA.length),a=new xu;return EA.forEach((e,t)=>{a.position.set(e.x,e.y-.012,e.z),a.rotation.set(0,e.deitada?Math.PI/2:0,0),e.ruim&&a.rotateX(.035),a.updateMatrix(),r.setMatrixAt(t,a.matrix),i.setMatrixAt(t,a.matrix),i.setColorAt(t,new W(1,1,1))}),{aros:r,vidros:i}}function eM(){let e={vertexColors:!0};return{papel:tD(sO(e),{sujeira:.85,bolhas:.5}),carpete:tD(bD(`carpete`,{...e,color:`#ebe6d8`}),{umido:.95}),carpeteEscuro:tD(bD(`carpete`,{...e,color:`#b9bd9c`}),{umido:.8}),forro:tD(bD(`forro`,e),{goteira:1}),rodape:tD(bD(`madeira`,{...e,color:`#a08a55`}),{sujeira:.4}),laje:new _1({...e,color:`#857f70`,roughness:.95}),entreforro:new _1({...e,color:`#6b6047`,roughness:1})}}var tM=35,nM=2;function*rM(){let e=new U,t=ij();for(let e of[cj,lj,fj,mj,hj,gj,bj,xj])e(t),yield;let{minX:r,maxX:i,minZ:a,maxZ:o}=eA,s=yield*fO({min:mA-8,lado:64,porMetro:3,aberto:Cj,claraboia:[r-2,a-2.2,i+2,o+2]},EA,Sj());yield;let c=eM();yield;for(let e of Object.values(c))rD(e,s.luz);Object.assign(c.laje,{mapaDaLuz:s.luz.mapaDaLuz.value});let l=t.construir(c);yield;let{aros:u,vidros:d}=Ej();rD(u.material,s.luz);let f=[...ej.values()].filter(e=>e.tipo===`grelha`),p=new ym(uO(),rD(J(`#cfc6a4`,{roughness:.45,metalness:.2}),s.luz),f.length);f.forEach((e,t)=>p.setMatrixAt(t,new xl().makeTranslation(e.x,dk,e.z)));let m=wj(),h=Tj();yield;let g=new h0(`#c9b26a`,`#d6bd78`,.9),_=Array.from({length:nM},()=>({luz:new iv(`#fff3d2`,0,7,2),dona:-1}));e.add(...l,u,d,p,m,h,g,..._.map(e=>e.luz));let v=new Float32Array(EA.length),y=new W,b=new Float32Array(EA.length).fill(1);function x(e,{entidade:t,presenca:r,zona:i}){let a=i===`fora`?function(e,t,r){let i=Math.max(0,1-n(e,t)/sA)*r;return 1-Math.round(Math.min(1,i*1.5)*4)*.2}(EA[e],t.pos,r):1,o=a-b[e];return b[e]=Math.abs(o)<.051?a:b[e]+Math.sign(o)*.05,b[e]}function S(e){let{relogio:t,apagados:n}=e;for(let r=0;r<v.length;r++)v[r]=oA(EA[r],r,t,n)*x(r,e);if(!s.compor(v))return;for(let e=0;e<v.length;e++){let t=v[e];d.setColorAt(e,y.setRGB(.03+1.62*t,.028+1.56*t,.022+1.36*t))}d.instanceColor.needsUpdate=!0;let r=n[1]?.06:1;s.luz.luzDeBaixo.value=.75*r,s.luz.luzDeCima.value=.16+.6*r,m.material.color.setScalar(.28+.62*r)}function C(e,t,n){for(let r of _){let i=-1,a=49;for(let e=0;e<EA.length;e++){let o=(EA[e].x-t)**2+(EA[e].z-n)**2;o>=a||(r===_[0]?_[1]:_[0]).dona===e||(a=o,i=e)}let o=r.dona===i,s=o&&i>=0?2.2*v[i]:0;r.luz.intensity+=(s-r.luz.intensity)*Math.min(1,e*6),o||r.luz.intensity>.05||(r.dona=i,i>=0&&r.luz.position.set(EA[i].x,EA[i].y-.35,EA[i].z))}}let[w,T]=[(r+i)/2,(a+o)/2];function E(e,t){let n=Math.hypot(Math.max(r-e,0,e-i),Math.max(a-t,0,t-o)),s=Math.hypot(w-e,T-t)||1,c=Math.min(1.1,.9*(dk-1.65)/Math.max(n,.4)),l=24/Math.hypot(1,c);h.position.set(e+(w-e)/s*l,1.65+c*l,t+(T-t)/s*l),h.lookAt(e,1.65,t)}let D=e=>e>100,O=0;return{grupo:e,luz:s.luz,luzNoJogador:()=>O,atualizar(e,t,n){let{x:r,z:i}=n.jogador.pos,a=D(r);S(n),C(e,r,i),a||E(r,i);let o=a?1:s.luzEm(r,i);O+=(o-O)*Math.min(1,e*5),g.intensity=a?.9:.04+.7*Math.min(1,O);for(let e of l){let t=e.geometry.boundingSphere;e.visible=!a&&Math.hypot(t.center.x-r,t.center.z-i)-t.radius<tM}u.visible=d.visible=p.visible=m.visible=!a}}}var iM=[0,0,1e4,1e4],aM={fachada:2,parede:1.5,piso:1.8,telha:2.4,madeira:.9,estofado:.5,casca:.8};function oM(e){let t={vertexColors:!0};switch(e){case`fachada`:return tD(bD(`ripado`,t),{fachada:!0});case`parede`:return tD(bD(`florido`,t),{comodo:`atributo`,sujeira:.35});case`piso`:return tD(bD(`tabuas`,t),{comodo:`atributo`});case`madeira`:case`estofado`:return tD(bD(e,t),{comodo:`atributo`});case`telha`:case`casca`:return bD(e,t);case`vidro`:return new _1({vertexColors:!0,transparent:!0,opacity:.34,roughness:.04,metalness:.9,envMapIntensity:2.2,depthWrite:!1});case`brilho`:return new lp({vertexColors:!0});default:return tD(new _1({...t,roughness:.62,bumpMap:E8(),bumpScale:.35}),{comodo:`atributo`})}}function sM(e,t){let n=e.getAttribute(`position`),r=e.getAttribute(`normal`),i=e.getAttribute(`uv`);for(let e=0;e<n.count;e++){let[a,o]=[r.getX(e),r.getZ(e)],[s,c]=Math.abs(a)>Math.abs(o)?[n.getZ(e),-Math.sign(a)*n.getX(e)]:[n.getX(e),-Math.sign(o)*n.getZ(e)];i.setXY(e,s/t,c/t)}}function cM(e,t,n,r){let i=[e/2,t/2,n/2],a=[],o=[],s=(e,t)=>{for(let n=0;n<3;n++)a.push(t[n]*(i[n]-(n===e?0:r))),o.push(n===e?t[n]:0)},c=e=>{let[t,n,a]=e.map(([e,t])=>new H(...t.map((t,n)=>t*(i[n]-(n===e?0:r))))),o=n.clone().sub(t).cross(a.clone().sub(t)).dot(t.clone().add(n).add(a))>0;for(let[t,n]of o?e:[e[0],e[2],e[1]])s(t,n)},l=(e,t,n,r)=>{c([e,t,n]),c([e,n,r])},u=[-1,1],d=(e,t,n,r)=>{let i=[0,0,0];return[i[e],i[(e+1)%3],i[(e+2)%3]]=[t,n,r],i};for(let e=0;e<3;e++){for(let t of u)l([e,d(e,t,-1,-1)],[e,d(e,t,1,-1)],[e,d(e,t,1,1)],[e,d(e,t,-1,1)]);let t=(e+1)%3;for(let n of u)for(let r of u)l([e,d(e,n,r,-1)],[t,d(e,n,r,-1)],[t,d(e,n,r,1)],[e,d(e,n,r,1)])}for(let e of u)for(let t of u)for(let n of u)c([[0,[e,t,n]],[1,[e,t,n]],[2,[e,t,n]]]);let f=new wf;return f.setAttribute(`position`,new G(a,3)),f.setAttribute(`normal`,new G(o,3)),f.setAttribute(`uv`,new G(new Float32Array(a.length/3*2),2)),f}function lM(e,t,n){let r=new W(t).multiplyScalar(n),i=e.getAttribute(`position`).count,a=new Float32Array(i*3);for(let e=0;e<i;e++)a.set([r.r,r.g,r.b],e*3);e.setAttribute(`color`,new uf(a,3))}var uM=new Set([`parede`,`piso`,`liso`,`madeira`,`estofado`]),dM=new Set([`liso`,`madeira`,`estofado`]);function fM(){let e=new Map,t=iM;return{em:function(n=0,r=0,i=0,a=0){let o=new xl().makeRotationY(i).setPosition(n,a,r),s=(n,r,i,a,s,c=`liso`,l)=>{let u=n.index?n.toNonIndexed():n;u!==n&&n.dispose(),l&&u.applyQuaternion(new Tc().setFromEuler(new iu(...l))),u.translate(i,a,s).applyMatrix4(o);let d=aM[c];if(d&&(c===`telha`?sM:lx)(u,d),uM.has(c)){let e=u.getAttribute(`position`).count,n=new Float32Array(e*4);for(let r=0;r<e;r++)n.set(t,r*4);u.setAttribute(`comodo`,new uf(n,4))}lM(u,r,c===`brilho`?1.5:1);let f=e.get(c)??[];f.push(u),e.set(c,f)};return{peca:s,caixa:(e,t,n,r,i,a,o,c=`liso`,l)=>{let u=Math.min(e,t,n),d=u>=.08&&dM.has(c)?Math.min(.022,u*.22)*(c===`estofado`?2.4:1):0;s(d?cM(e,t,n,Math.min(d,u*.45)):new dh(e,t,n),r,i,a,o,c,l)},cil:(e,t,n,r,i,a,o,c,l)=>s(new mh(e,t,n,Math.max(e,t)<.06?8:14),r,i,a,o,c,l),bola:(e,t,n,r,i,a)=>s(e<.06?new i1(e,7,5):new i1(e,12,9),t,n,r,i,a)}},construir:function(){let t=new U;for(let[n,r]of e){let e=g9(r,!1);if(r.forEach(e=>e.dispose()),!e)throw Error(`Não consegui juntar as peças do acabamento "${n}".`);let i=new K(e,oM(n));i.castShadow=n!==`vidro`&&n!==`brilho`,i.receiveShadow=i.castShadow,t.add(i)}return e.clear(),t},dentroDe:e=>void(t=e??iM)}}var pM=`#9a7444`,mM=`#5e4226`,hM=[`#a08d6a`,`#8d6f6c`,`#71857c`],gM=e=>hM[e.variante%hM.length],_M=`#c9bd98`,vM=`#8f8b7e`;function yM(e){e.caixa(.42,.03,.4,`#a97e49`,0,.45,0,`madeira`),e.caixa(.4,.2,.022,`#a97e49`,0,.76,-.19,`madeira`,[-.12,0,0]);for(let t of[-1,1])e.caixa(.026,.46,.026,`#6a6355`,t*.18,.225,.17,`madeira`,[-.06,0,0]),e.caixa(.026,.9,.026,`#6a6355`,t*.18,.44,-.18,`madeira`,[-.05,0,0]),e.caixa(.02,.02,.36,`#6a6355`,t*.18,.2,0,`madeira`)}function bM(e,t,n,r){let i=gM(t),a=new W(i).multiplyScalar(.78),o=n-.36;e.caixa(n-.06,.24,.82,a,0,.2,0,`estofado`),e.caixa(n-.1,.55,.2,i,0,.55,-.34,`estofado`,[-.14,0,0]);for(let t of[-1,1]){e.caixa(.18,.42,.84,i,t*(n/2-.09),.36,.01,`estofado`),e.cil(.1,.1,.84,i,t*(n/2-.1),.57,.01,`estofado`,[Math.PI/2,0,0]);for(let r of[-.34,.36])e.caixa(.06,.09,.06,mM,t*(n/2-.12),.045,r,`madeira`)}let s=o/r;for(let n=0;n<r;n++){let r=-o/2+s*(n+.5),a=(n+t.variante)%3==0;e.caixa(s-.02,.17,.6,i,r,a?.36:.4,.07,`estofado`,[a?.05:0,0,a?.05:0]),e.caixa(s-.04,.4,.16,i,r,.64,-.2,`estofado`,[-.2,0,a?.12:0])}e.cil(.13,.13,.004,new W(i).multiplyScalar(.5),o*.2,.487,.12,`estofado`)}function xM(e,t,n,r,i,a,o,s=0){let c=[0,s,0];e.caixa(t,n,r,o,0,i+n/2,0,`madeira`,c);let l=(n-.08)/a;for(let n=0;n<a;n++){let[a,u]=[Math.sin(s),Math.cos(s)],[d,f]=[i+.04+l*(n+.5),r/2+.006];e.caixa(t-.06,l-.03,.02,new W(o).multiplyScalar(1.18),a*f,d,u*f,`madeira`,c);for(let n of t>.8?[-t/4,t/4]:[0])e.bola(.017,`#b59a55`,u*n+a*(f+.022),d,u*(f+.022)-a*n)}}function SM(e,t,n,r,i){let[a,o]=[Math.sin(i),Math.cos(i)],s=[0,i,0];e.caixa(.54,.44,.38,`#3a342c`,t,n+.22,r,`liso`,s),e.caixa(.42,.32,.02,`#15181a`,t+a*.195-o*.04,n+.24,r+o*.195+a*.04,`liso`,s);for(let i of[.3,.22])e.bola(.018,`#b8ad92`,t+a*.2+o*.22,n+i,r+o*.2-a*.22)}function CM(e,t){e.cil(.15,.17,.03,`#a48a4e`,0,.015,0),e.cil(.013,.013,1.35,`#a48a4e`,0,.7,0),e.cil(.11,.2,.27,_M,t*.03,1.47,0,`estofado`,[0,0,t]),e.cil(.002,.002,.2,vM,.06,1.25,.04)}var wM={sofa:(e,t)=>bM(e,t,2,3),poltrona:(e,t)=>bM(e,t,.95,1),luminaria:(e,t)=>CM(e,t.variante?.22:.04),criados:(e,t)=>{[.02,-.16,.24].forEach((n,r)=>xM(e,.44-r*.02,.53,.36,r*.54,2,r===t.variante?mM:pM,n)),e.caixa(.2,.05,.14,`#7a4b46`,.02,1.645,0,`estofado`,[0,.6,0])},mesa:(e,t)=>{e.caixa(1.4,.035,.7,`#a58a5c`,0,.735,0,`madeira`),e.caixa(1.3,.4,.02,`#8d7348`,0,.5,-.3,`madeira`),e.caixa(.03,.72,.64,`#8d7348`,-.66,.36,0,`madeira`);for(let n=0;n<3;n++)e.caixa(.36,.2,n===1&&t.variante?.72:.6,n%2?`#9c8255`:`#94794b`,.48,.14+n*.225,.01,`madeira`);for(let n=0;n<3;n++)e.caixa(.14,.012,.012,vM,.48,.14+n*.225,n===1&&t.variante?.38:.32);e.caixa(.3,.07,.22,`#c7b98a`,-.4,.79,-.08,`liso`,[0,.3,0]),e.caixa(.28,.04,.21,`#b8a468`,-.39,.845,-.07,`liso`,[0,.05,0]),e.caixa(.44,.028,.16,`#c6bfa8`,.06,.767,.12,`liso`,[0,-.12,0]),e.caixa(.4,.012,.11,`#a59d86`,.06,.786,.12,`liso`,[0,-.12,0]),e.cil(.04,.036,.09,`#7d8f86`,.4,.797,-.12)},colchaoEmPe:e=>{e.caixa(1.38,1.88,.22,`#c2b48d`,0,.94,-.06,`estofado`,[-.13,0,0]);for(let t of[-.42,0,.42])e.caixa(.05,1.8,.012,`#8a8f86`,t,.95,.055,`estofado`,[-.13,0,0]);e.cil(.24,.24,.006,`#8b7443`,.25,.7,.09,`estofado`,[Math.PI/2-.13,0,0])},colchao:e=>{e.caixa(1.38,.2,1.88,`#c2b48d`,0,.11,0,`estofado`,[0,.02,0]);for(let t of[-.42,0,.42])e.caixa(.05,.006,1.8,`#8a8f86`,t,.213,0,`estofado`);e.cil(.3,.3,.006,`#8b7443`,-.2,.214,.35,`estofado`),e.caixa(.5,.1,.34,`#d2c7a4`,.25,.26,-.7,`estofado`,[0,.35,0])},comoda:(e,t)=>{xM(e,1.06,.82,.46,0,4,t.variante?mM:pM),SM(e,-.12,.82,0,t.variante?.16:-.1),e.cil(.05,.07,.2,`#71857c`,.38,.92,.05)},torre:(e,t)=>{xM(e,1.1,.8,.5,0,4,pM,.05);let n={...t,tipo:`poltrona`},r=(t,n,r,i)=>{let a=new Tc().setFromEuler(new iu(...i)),o=new H,s=(i,s,c,l,u,d,f)=>{f&&i.applyQuaternion(new Tc().setFromEuler(new iu(...f))),i.translate(c,l,u).applyQuaternion(a),o.set(t,n,r),e.peca(i,s,o.x,o.y,o.z,d)};return{peca:s,caixa:(e,t,n,r,i,a,o,c,l)=>s(new dh(e,t,n),r,i,a,o,c,l),cil:(e,t,n,r,i,a,o,c,l)=>s(new mh(e,t,n,10),r,i,a,o,c,l),bola:(e,t,n,r,i,a)=>s(new i1(e,7,5),t,n,r,i,a)}};bM(r(0,1.62,.05,[Math.PI,.3,.1]),n,.95,1),xM(r(.05,1.64,.02,[.06,-.4,.05]),.46,.5,.38,0,2,mM),yM(r(-.1,2.55,.1,[2.7,.5,.2])),CM(r(.62,0,.45,[-.18,0,.12]),.3),SM(e,-.35,0,.45,.3),SM(e,.3,0,.47,-.2)},cadeira:e=>yM(e),pilha:()=>{},cadeiraNaParede:()=>{},batente:e=>{for(let t of[-1,1])e.caixa(.12,2.12,.14,`#8a6f3f`,t*.67,1.06,0,`madeira`),e.caixa(.2,.03,.3,`#8a6f3f`,t*.67,.015,0,`madeira`);e.caixa(1.46,.12,.14,`#8a6f3f`,0,2.14,0,`madeira`);for(let t of[.35,1.1,1.85])e.caixa(.012,.1,.05,`#b59a55`,-.604,t,.03)},degraus:e=>{let[t,n]=sk.degraus;for(let r=0;r<4;r++){let i=n-r*.45;e.caixa(t,.2,i,r%2?`#8d7c4c`:`#94834f`,0,.1+r*.2,-(n-i)/2,`estofado`),e.caixa(t,.02,.04,vM,0,.2+r*.2,-(n-i)/2+i/2-.02)}},divisoria:e=>{let t=[-.3,0,.03];e.caixa(1.7,1.9,.06,`#b5a05c`,0,.94,0,`estofado`,t);for(let n of[-1,1])e.caixa(.05,1.94,.08,vM,n*.86,.94+n*.026,0,`liso`,t);e.caixa(1.76,.05,.08,vM,-.03,1.87,-.29,`liso`,t)}};function TM(e,t,n=0){for(let t of[-1,1])e.caixa(.09,2.1,.14,`#8a6f3f`,t*.485,1.05,0,`madeira`);e.caixa(1.06,.09,.14,`#8a6f3f`,0,2.145,0,`madeira`);let[r,i]=[Math.sin(n),Math.cos(n)],a=[0,-n,0],o=(n,o,s,c,l,u,d)=>e.caixa(c,l,u,new W(t).multiplyScalar(d),-.43+i*n-r*s,o,r*n+i*s,`madeira`,a);o(.43,1.04,0,.86,2.04,.045,1);for(let e of[.24,.62])for(let[t,n]of[[.5,.7],[1.45,.95]])o(e,t,.024,.28,n,.012,.8);e.bola(.035,`#b59a55`,-.43+i*.78-r*.06,1,r*.78+i*.06)}function EM(e,t,n,r,i=0){let a=[0,0,i];e.caixa(.075,.12,.012,`#d8cba0`,t,n,r,`liso`,a);for(let o of[-1,1])for(let s of[-.01,.01])e.caixa(.004,.014,.004,`#2a2415`,t+s*Math.cos(i)-o*.027*Math.sin(i),n+o*.027*Math.cos(i)+s*Math.sin(i),r+.007,`liso`,a)}function eN(e){let t=Math.PI/2;TM(e(hk.minX+2.02,7,t,1.1),`#a0683c`);let n=e(21.98,-8,-t,.12);n.caixa(.4,.62,.03,`#8b5a34`,0,.31,0,`madeira`),n.caixa(.5,.05,.05,`#8a6f3f`,0,.645,0,`madeira`);for(let e of[-1,1])n.caixa(.05,.64,.05,`#8a6f3f`,e*.225,.32,0,`madeira`);n.bola(.02,`#b59a55`,.14,.3,.03);let r=e(-9.985,-16.6,t);for(let[e,t]of[1.9,1.74,2.05,1.86,2.2,1.7,2.02].entries())EM(r,e*.17-.5,t,0,e*1.7%1.2);EM(e(-3,11.41),0,1.5,0,.5),EM(e(15.41,-19,t),0,2.45,0),EM(e(-5.6,13),0,.02,0),EM(e(5,15.985,Math.PI),0,.34,0),EM(e(-21.985,16.5,t),0,2.6,0,Math.PI/2);let i=e(-7.985,9.5,t);for(let e=0;e<5;e++)i.caixa(.075,.12,.012,`#d8cba0`,e*.1,.24,0),i.caixa(.018,.034,.02,`#c3b588`,e*.1,.24+e%2*.006,.008)}function tN(e){let{minX:t,maxX:n,minZ:r,maxZ:i}=eA,a=e(0,r,0,4.06);for(let e=t+.1;e<=n;e+=.65)a.cil(.014,.014,.95,`#4c4638`,e,.475,0);for(let e of[.5,.95])a.caixa(n-t,.035,.035,`#4c4638`,0,e,0);let o=e(-2.3,r-.55,.12,4.06),s=`#090807`;for(let e of[-1,1])o.cil(.075,.055,.86,s,e*.095,.43,0),o.cil(.05,.038,.72,s,e*.245,1.08,.01,`liso`,[0,0,e*.07]),o.bola(.075,s,e*.2,1.42,0);o.cil(.21,.155,.6,s,0,1.13,0),o.cil(.05,.06,.13,s,.005,1.5,0),o.bola(.115,s,.02,1.66,.01),TM(e(1.6,3.4,.5,9.5),`#8d3f34`,.7),e(1.6,3.4,.5,9.5).caixa(1.5,.12,.9,`#6b6047`,0,-.06,.1,`madeira`);let c=`#a88452`,l=(t,n,r,i)=>{let a=e(n,r,i),o=Math.round(t/1.6);for(let e=0;e<=o;e++){let i=-t/2+e*t/o;if(a.caixa(.07,.88,.05,c,i,.44,.03,`madeira`,[0,0,Math.sin(e*2.3+n)*.05]),e<o){let s=t/o;a.caixa(s+.16,.1,.025,e%3?c:`#8b6a3d`,i+s/2,.82+Math.sin(e*1.7+r)*.03,.065,`madeira`,[0,0,Math.sin(e*3.1+r)*.05]),e%2==0&&a.caixa(s+.12,.08,.025,`#b8955f`,i+s/2,.42,.065,`madeira`,[0,0,Math.cos(e*2.7+n)*.14])}}},u=.1,[d,f]=[(t+n)/2,(r+i)/2];l(n-t,d,i-u,0),l(n-t,d,r+u,Math.PI),l(i-r,n-u,f,Math.PI/2),l(i-r,t+u,f,-Math.PI/2)}function nN(e){let t=P(63),n=e(),r=(e,t,n)=>new H(e,t,n),i=(e,t,r)=>n.peca(new o1(new Eh(e),16,t,5),r,0,0,0);for(let{x:e,z:n}of tj){let a=1+Math.floor(t()*2);for(let o=0;o<a;o++){let[a,o]=[e+(t()-.5)*.4,n+(t()-.5)*.4],s=[`#1d1b17`,`#2b2822`,`#6e6750`,`#54291f`][Math.floor(t()*4)],c=.006+t()*.007,l=1.95+t()*.5,[u,d]=[(t()-.5)*.3,(t()-.5)*.3];t()<.6?i([r(a,3.5,o),r(a+u*.2,2.9,o),r(a+u,(l+2.8)/2,o+d),r(a+u*.8,l,o+d*1.3)],c,s):i([r(a-.18,3.5,o),r(a-.12,2.7,o+d*.4),r(a,l,o+d),r(a+.14,2.75,o+d*.4),r(a+.2,3.5,o)],c,s)}}i([r(8.2,.02,-21.2),r(7.4,.014,-20.4),r(6.6,.014,-20.9),r(5.4,.012,-20.2),r(4.6,-.02,-20.5)],.008,`#8d3b22`)}function rN(){let e=P(39),t=[],n=t=>(e()-.5)*t;for(let e of ck){let r=e.giro*Math.PI/2;if(e.tipo===`pilha`)for(let i=0;i<6;i++)t.push([e.x+n(.03),i*.135,e.z+n(.03),0,r+n(.12),n(.03)]);e.tipo===`cadeiraNaParede`&&t.push([e.x,.82,e.z-.16,.12,r+.35,-.06])}t.push([-21.6,-.3,-11.55,.1,1.2,.12],[-10.35,-.42,2.5,-.15,2.1,.1],[9.7,-.36,14.3,.1,-1.2,-.14]);for(let e of[3.6,4.6,5.6,6.6])t.push([e,0,-24.4,0,n(.2),0]);for(let r of[-1,1])for(let i=0;i<7;i++)t.push([r*(23.2+e()*1.5),i%3*.42,-5.6+e()*1.3,n(1.4),e()*6,n(1.2)]);let{minX:r,maxX:i,minZ:a,maxZ:o}=eA;for(let s=1;s<=5;s++){let c=-s*yj;for(let s=0;s<11;s++){let l=s%4,u=-.3+e()*1.3,d=l===0?r-u:l===1?i+u:r+e()*(i-r),f=l===2?a-u:l===3?o+u:a+e()*(o-a);t.push([d,c+e()*.7,f,n(2.6),e()*6,n(2.6)])}}for(let e=0;e<26;e++){let r=e*.62,i=1.5+Math.sin(e*1.3)*.5;t.push([Math.cos(r)*i-1,-.9-e*.62,5+Math.sin(r)*i*.8,n(3),r,n(3)])}return t.push([-3.3,-.25,6.9,.7,.8,.3],[-3.1,.05,7.1,1.9,2.2,.4],[-2.6,-.5,6.7,2.6,.4,1],[3.2,-.3,2.9,-.8,4,.5],[2.8,-.55,3.2,1.7,1,.9]),t}function iN(){let e=fM();yM(e.em());let t=e.construir().children[0],n=rN(),r=new ym(t.geometry,t.material,n.length),i=new xu,a=new W;return n.forEach(([e,t,n,o,s,c],l)=>{i.position.set(e,t,n),i.rotation.set(o,s,c,`YXZ`),i.updateMatrix(),r.setMatrixAt(l,i.matrix),r.setColorAt(l,a.setScalar(.72+l*7%11*.035))}),r}var aN=[`49,90`,`120,00`,`15,00`,`89,90`];function oN(){let e=C8(256,128,(e,t,n)=>{aN.forEach((r,i)=>{let[a,o]=[i*t/4,t/4];e.fillStyle=i%2?`#e7dcb4`:`#d9b43c`,e.fillRect(a,0,o,n),e.fillStyle=`#3a2f1a`,e.beginPath(),e.arc(a+o/2,12,5,0,Math.PI*2),e.fill(),e.textAlign=`center`,e.font=`bold 13px Arial`,e.fillText(`OFERTA`,a+o/2,40),e.font=`bold 20px Arial`,e.fillText(r,a+o/2,100),e.fillStyle=`#8c2f2f`,e.fillRect(a+10,62,o-20,3),e.font=`14px Arial`,e.fillText(`R$ 199`,a+o/2,68)})}),t={sofa:[.9,.44,.46],poltrona:[.38,.44,.46],criados:[.12,1.24,.24],mesa:[-.55,.62,.36],comoda:[.36,.5,.27],torre:[.3,.55,.32],colchaoEmPe:[.5,1.5,.02],cadeira:[0,.66,.21],divisoria:[.6,1.4,.02],luminaria:[.05,1.12,.05]},n=ck.flatMap((e,n)=>{let r=t[e.tipo];if(!r)return[];let i=new n1(.085,.17),a=i.getAttribute(`uv`);for(let e=0;e<a.count;e++)a.setX(e,(a.getX(e)+n%4)/4);return i.rotateZ(Math.sin(n*2.1)*.14).translate(...r).rotateY(e.giro*Math.PI/2).translate(e.x,0,e.z),[i]}),r=g9(n,!1);if(!r)throw Error(`Não consegui juntar as etiquetas.`);return n.forEach(e=>e.dispose()),new K(r,new _1({map:e,roughness:.8,side:2}))}function*sN(e){let t=new U,n=[fM(),fM(),fM()],r=e=>n[e<-9?0:e<9?1:2];for(let e of ck)wM[e.tipo](r(e.x).em(e.x,e.z,e.giro*Math.PI/2),e);let i=(e=0,t=0,n=0,i=0)=>r(e).em(e,t,n,i);yield,eN(i),tN(i),nN(i),yield,i(-5,-13).cil(.002,.002,.5,vM,0,dk-.25,0);let a=[];for(let e of n)a.push(e.construir()),yield;return t.add(...a,iN(),oN()),iD(t,e),{grupo:t,atualizar:e=>void(t.visible=e<100)}}var cN=[`NOROESTE`,`SUL`,`NORDESTE`],lN=`"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive`;function uN(e,t,n,r){let i=new n1(e,t),a=i.getAttribute(`uv`);for(let e=0;e<a.count;e++)a.setXY(e,(n[0]+a.getX(e)*n[2])/r[0],1-(n[1]+(1-a.getY(e))*n[3])/r[1]);return i}function dN(e,t,n,r,i,a){e.font=`bold ${i}px ${lN}`,e.textAlign=`left`,e.textBaseline=`middle`;let o=n;for(let n of t)e.save(),e.translate(o,r+(a()-.5)*i*.16),e.rotate((a()-.5)*.16),e.fillText(n,0,0),e.restore(),o+=e.measureText(n).width}function fN(e,t,n){let r=[];for(let i of t.split(`
`)){let t=``;for(let a of i.split(` `)){let i=t?`${t} ${a}`:a;t&&e.measureText(i).width>n?(r.push(t),t=a):t=i}r.push(t)}return r}var pN=[512,256];function mN(e){let t=Math.max(1,Math.ceil(e.length/2)),n=[pN[0]*2,pN[1]*t],r=e=>[e%2*pN[0],Math.floor(e/2)*pN[1],pN[0],pN[1]];return{mapa:C8(n[0],n[1],t=>{e.forEach((e,n)=>{let[i,a,o,s]=r(n),c=P(500+n),l=60,u=[];for(;l>18;l-=4){t.font=`bold ${l}px ${lN}`,u=fN(t,e.texto,o-60);let n=Math.max(...u.map(e=>t.measureText(e).width));if(u.length*l*1.2<s-24&&n<o-40)break}t.fillStyle=n%3==2?`#5c1510`:`#24170d`;let d=l*1.2;u.forEach((e,n)=>{t.font=`bold ${l}px ${lN}`;let r=i+(o-t.measureText(e).width)/2,f=a+s/2+(n-(u.length-1)/2)*d;dN(t,e,r,f,l,c),t.globalAlpha=.4,dN(t,e,r+1.5,f+1,l,c),t.globalAlpha=1})})}),tamanho:n,recorte:r}}var hN={tamanho:[1024,512],setor:e=>[e*256,0,256,256],saida:[768,0,256,96],chave:[768,96,128,256],etiqueta:[0,256,192,256],escuro:[204,268,4,4]},gN=()=>C8(hN.tamanho[0],hN.tamanho[1],e=>{e.textAlign=`center`,e.textBaseline=`middle`,cN.forEach((t,n)=>{let r=n*256;e.fillStyle=`#e3d8b4`,e.fillRect(r,0,256,256),e.strokeStyle=`#1d1a14`,e.lineWidth=8,e.strokeRect(r+10,10,236,236),e.fillStyle=`#1d1a14`,e.font=`bold 168px Arial`,e.fillText(String(n+1),r+128,104),e.fillRect(r+14,184,228,58),e.fillStyle=`#f2e9c8`,e.font=`bold 38px Arial`,e.fillText(t,r+128,214,212)}),e.fillStyle=`#23573d`,e.fillRect(768,0,256,96),e.fillStyle=`#eef4e4`,e.font=`bold 66px Arial`,e.fillText(`SAÍDA`,896,52,230),e.fillStyle=`#d8d2bd`,e.fillRect(768,96,128,256),e.fillStyle=`#1d1a14`,e.font=`bold 22px Arial`,e.fillText(`LIGADO`,832,168,116),e.fillText(`DESLIGADO`,832,282,116),e.font=`bold 40px Arial`,e.fillText(`▲`,832,130),e.fillText(`▼`,832,322),e.fillRect(780,222,104,4),e.fillStyle=`#efe3bd`,e.fillRect(0,256,192,256),e.strokeStyle=`#a3271f`,e.lineWidth=7,e.strokeRect(9,265,174,238),e.fillStyle=`#2a2118`,e.beginPath(),e.arc(96,288,9,0,Math.PI*2),e.fill(),e.fillStyle=`#a3271f`,e.font=`bold 29px Arial`,e.fillText(`LIQUIDAÇÃO`,96,330,156),e.fillStyle=`#2a2118`,e.font=`bold 50px Arial`,e.fillText(`R$ 19,90`,96,392,158),e.font=`22px Arial`,e.fillText(`sem devolução`,96,450,156),e.fillRect(200,264,12,12)}),[_N,vN]=[512,384],yN={x:62,y:352,l:16,a:24,tela:[_N,vN]};function bN(){let e=C8(_N,vN,()=>{}),t=e.image.getContext(`2d`),[n,r,i]=[`#5dff8f`,`#d3ffdd`,`#2b9a53`];function a(e,a,o){let s=134+e*60;t.fillStyle=o?i:a?r:n,t.textAlign=`left`,t.font=`bold 44px "Courier New", monospace`,t.fillText(`${e+1} ${cN[e]}`,28,s,280),t.textAlign=`right`,t.font=`bold ${o?24:40}px "Courier New", monospace`,t.fillText(o?`DESLIGADO`:a??`--h--`,_N-28,s),o&&t.fillRect(28,s-2,262,4)}return{mapa:e,desenhar(r,i,o){t.fillStyle=`#03130a`,t.fillRect(0,0,_N,vN),t.textBaseline=`middle`,t.textAlign=`left`,t.fillStyle=n,t.font=`bold 27px "Courier New", monospace`,t.fillText(`RELÓGIOS PARADOS. DESLIGUE`,24,32),t.fillText(`DO MAIS CEDO AO MAIS TARDE`,24,62),t.fillRect(24,84,_N-48,2),r.forEach((e,t)=>a(t,e,i[t]===!0)),t.fillStyle=n,t.textAlign=`left`,t.font=`bold 26px "Courier New", monospace`,t.fillText(o?`SEM CARGA. SAÍDA ABERTA.`:`DESLIGADOS: ${i.filter(Boolean).length} DE 3`,24,318),t.fillText(`>`,28,352),t.fillStyle=`rgba(0,0,0,0.3)`;for(let e=0;e<vN;e+=4)t.fillRect(0,e,_N,1.5);let s=t.createRadialGradient(_N/2,vN/2,vN*.4,_N/2,vN/2,_N*.64);s.addColorStop(0,`rgba(0,0,0,0)`),s.addColorStop(1,`rgba(0,0,0,0.6)`),t.fillStyle=s,t.fillRect(0,0,_N,vN),e.needsUpdate=!0}}}var xN=()=>C8(64,64,(e,t,n)=>{for(let r=0;r<n;r++){let i=(r/n)**2.2,a=e.createLinearGradient(0,0,t,0);a.addColorStop(0,`rgba(255,255,255,0)`),a.addColorStop(.3,`rgba(255,255,255,${i})`),a.addColorStop(.7,`rgba(255,255,255,${i})`),a.addColorStop(1,`rgba(255,255,255,0)`),e.fillStyle=a,e.fillRect(0,r,t,1)}}),SN={tamanho:[1024,512],folha:e=>[e*170,0,160,208],quadro:[512,0,512,384]};function CN(e,t,n,r){e.fillStyle=`#ece3c6`,e.fillRect(t,0,160,208),e.fillStyle=`rgba(120,84,30,0.2)`,e.beginPath(),e.ellipse(t+40+r()*80,150,34,28,r(),0,Math.PI*2),e.fill(),e.fillStyle=`#8c2f2f`,e.font=`bold 46px Georgia`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillText(n,t+80,36),e.fillStyle=`#4a3f30`;for(let n=70;n<192;n+=13)e.fillRect(t+16,n,84+r()*44,2.5)}var wN=()=>C8(SN.tamanho[0],SN.tamanho[1],e=>{let t=P(77);[`I`,`II`,`III`].forEach((n,r)=>CN(e,r*170,n,t)),e.save(),e.translate(512,0),e.fillStyle=`#a47c4c`,e.fillRect(0,0,512,384);for(let n=0;n<1400;n++)e.fillStyle=t()<.5?`rgba(60,34,12,0.25)`:`rgba(240,210,160,0.2)`,e.fillRect(t()*512,t()*384,3,2);let n=(n,r,i,a,o,s,c)=>{e.save(),e.translate(n,r),e.rotate(o),e.fillStyle=`rgba(0,0,0,0.25)`,e.fillRect(4,5,i,a),e.fillStyle=s,e.fillRect(0,0,i,a),e.fillStyle=`#2c2a3a`,c.forEach((n,r)=>dN(e,n,12,32+r*30,19,t)),e.fillStyle=`#b3322a`,e.beginPath(),e.arc(i/2,7,6,0,Math.PI*2),e.fill(),e.restore()};n(22,26,178,112,-.05,`#efe7cf`,[`60 Hz`,`o som anda`,`sozinho`]),n(314,24,176,112,.04,`#f0dc83`,[`não olhar`,`para a lâmpada`,`que pisca`]),n(26,246,176,112,.04,`#efe7cf`,[`dia 9 ou 41?`,`a planta muda`]),n(318,248,170,110,-.05,`#d9e2dc`,[`três caixas`,`três setores`]),e.fillStyle=`#f3eddb`,e.fillRect(212,150,96,108),e.strokeStyle=`#27324f`,e.lineWidth=3,e.strokeRect(220,158,80,92),e.beginPath(),e.moveTo(220,206),e.lineTo(300,206),e.moveTo(260,158),e.lineTo(260,206),e.stroke(),e.fillStyle=`#27324f`,[[`1`,233,183],[`3`,273,183],[`2`,253,230]].forEach(([n,r,i])=>dN(e,n,r,i,24,t)),e.strokeStyle=`#b3322a`,e.lineWidth=2;for(let[t,n]of[[111,34],[402,32],[114,254],[403,256]])e.beginPath(),e.moveTo(260,204),e.lineTo(t,n),e.stroke();e.restore()}),TN=e=>C8(768,256,t=>{e.forEach(([e,n],r)=>{let i=128+r*256;t.fillStyle=`#efe6c8`,t.fillRect(r*256,0,256,256),t.fillStyle=`#1b1712`,t.textAlign=`center`,t.textBaseline=`middle`,t.font=`bold 34px Arial`;for(let e=1;e<=12;e++){let n=e/6*Math.PI;t.fillText(String(e),i+Math.sin(n)*94,128-Math.cos(n)*94)}let a=(e,n,r,a)=>{t.strokeStyle=a,t.lineWidth=r,t.lineCap=`round`,t.beginPath(),t.moveTo(i,128),t.lineTo(i+Math.sin(e)*n,128-Math.cos(e)*n),t.stroke()};a((e+n/60)/6*Math.PI,50,13,`#1b1712`),a(n/30*Math.PI,76,8,`#1b1712`),t.fillStyle=`#a3271f`,t.beginPath(),t.arc(i,128,9,0,Math.PI*2),t.fill()})});function EN(e){let t=g9(e,!1);if(e.forEach(e=>e.dispose()),!t)throw Error(`Não consegui juntar as peças do andar 2.`);return t}function eP(e,t,n,r=0){let i=`#${new W(t).multiplyScalar(.7).getHexString()}`;e.caixa(1.1,2.1,.04,i,0,r+1.05,.04,`madeira`);for(let n of[-.48,0,.48])e.caixa(.13,2.1,.03,t,n,r+1.05,.072,`madeira`);for(let n of[.1,.92,2.02])e.caixa(1.09,.16,.028,t,0,r+n,.071,`madeira`);for(let t of[-1,1])e.caixa(.1,2.2,.12,n,t*.6,r+1.1,.05,`madeira`);e.caixa(1.3,.1,.12,n,0,r+2.16,.05,`madeira`),e.cil(.034,.034,.012,`#8c6f34`,.46,r+1,.092,`liso`,[Math.PI/2,0,0]),e.cil(.011,.011,.05,`#8c6f34`,.46,r+1,.115,`liso`,[Math.PI/2,0,0]),e.bola(.032,`#b08d45`,.46,r+1,.15)}function tP(e,t){e.caixa(.86,.045,.62,t,0,.68,0,`madeira`),e.caixa(.76,.12,.52,t,0,.6,0,`madeira`),e.caixa(.3,.075,.012,`#94704c`,0,.6,.266,`madeira`),e.bola(.016,`#c9a354`,0,.6,.285);for(let n of[-.36,.36])for(let r of[-.24,.24])e.cil(.026,.018,.56,t,n,.28,r,`madeira`)}var nP=[[197.7,.6],[202.5,.6]],rP={value:1};function iP(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey(),r=nP.map(([e,t],n)=>`luz += fundosLampada(ponto, face, vec3(${e.toFixed(2)}, ${2.95.toFixed(2)}, ${t.toFixed(2)}))${n?` * fundosForca`:``};`);return e.onBeforeCompile=(n,i)=>{t.call(e,n,i),n.uniforms.fundosForca=rP,n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
        uniform float fundosForca;
        float fundosLampada(vec3 ponto, vec3 face, vec3 lampada) {
          vec3 raio = lampada - ponto;
          float d2 = dot(raio, raio);
          return 2.5 * (max(dot(face, raio / sqrt(d2)), 0.0) * 0.85 + 0.15) / (1.0 + d2 * 0.28);
        }`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
        {
          vec3 ponto = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz;
          vec3 face = transformDirectionByInverseViewMatrix(normal, viewMatrix);
          float luz = 0.1;
          ${r.join(`
`)}
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.93, 0.74) * luz;
        }`)},e.customProgramCacheKey=()=>`${n}:fundos`,e}function aP(){let e=new U,t=ED({min:[195,0,-4],max:[205,3,4]}),n=(t,n,r)=>{let i=EN(r.map(([e,t,n,r,i,a])=>new dh(e,t,n).translate(r,i,a)));lx(i,n),e.add(new K(i,iP(t)))},r=1.5;return n(t.carpete,eO.carpete,[[10,.2,8,200,-.08,0]]),n(t.forro,eO.forro,[[10,.2,8,200,3.1,0]]),n(t.papel,eO.papel,[[10.6,3,.3,200,r,-4.15],[10.6,3,.3,200,r,4.15],[.3,3,8,194.85,r,0],[.3,3,8,205.15,r,0]]),n(t.rodape,eO.rodape,[[10,.11,.03,200,.075,-3.985],[4.3,.11,.03,197.15,.075,3.985],[4.3,.11,.03,202.85,.075,3.985],[.03,.11,8,195.015,.075,0],[.03,.11,8,204.985,.075,0]]),e}function oP(e){let[t,n,r]=[`#d3a91f`,`#a8851a`,`#1a1916`];e.caixa(.5,.09,.03,`#6d4d2c`,0,2.12,.015,`madeira`),e.cil(.008,.008,.16,`#9a9a94`,0,2.08,.08,`liso`,[Math.PI/2,0,0]),e.cil(.007,.007,.2,`#9a9a94`,0,1.97,.15),e.cil(.012,.012,.46,`#6d4d2c`,0,1.86,.15,`madeira`,[0,0,Math.PI/2]),e.peca(new e1([[.02,.86],[.23,.9],[.21,1.2],[.25,1.6],[.2,1.82],[.07,1.9]].map(([e,t])=>new V(e,t)),18).scale(1,1,.5),t,0,0,.15);for(let i of[-1,1])e.cil(.075,.062,.78,t,i*.28,1.4,.15,`liso`,[0,0,i*.12]),e.cil(.045,.03,.2,r,i*.335,.94,.15,`liso`,[0,0,i*.08]),e.cil(.105,.085,.72,t,i*.115,.56,.15),e.cil(.09,.09,.03,n,i*.115,.24,.15),e.caixa(.13,.16,.28,r,i*.13,.08,.22);e.peca(new i1(.17,16,12).scale(1,1.1,.72),t,0,1.94,.24,`liso`,[.5,0,0]),e.caixa(.22,.13,.02,r,0,1.92,.36,`liso`,[.5,0,0]),e.caixa(.014,.8,.012,r,0,1.38,.272)}function sP(e){e.caixa(.95,.035,.28,`#7a5638`,0,.95,.14,`madeira`);for(let t of[-1,1])e.caixa(.03,.16,.22,`#5e4029`,t*.36,.86,.11,`madeira`);e.caixa(.36,.085,.2,`#2b2a28`,-.1,1.01,.14),e.caixa(.16,.012,.1,`#6f7270`,-.17,1.056,.12);for(let t of[-.205,-.135])e.cil(.02,.02,.008,`#d8d2bd`,t,1.066,.12);for(let t=0;t<6;t++)e.caixa(.034,.022,.03,t===4?`#96281f`:`#bdb7a4`,-.235+t*.041,1.058,.215);for(let t=0;t<5;t++)e.caixa(.1,.004,.008,`#8f8d85`,.01,1.055,.08+t*.02);e.bola(.008,`#ff4a32`,.05,1.058,.21,`brilho`);for(let[t,n]of[[.2,.2],[.33,-.4]])e.caixa(.105,.016,.066,`#d9d0b4`,t,.977,.16,`liso`,[0,n,0])}function cP(e){tP(e,`#6d4d31`),e.caixa(.8,.6,.3,`#4a3527`,0,1.01,.08,`madeira`),e.caixa(.62,.46,.24,`#2a2420`,0,1,-.16),e.caixa(.56,.48,.03,`#191613`,-.08,1.02,.235),e.caixa(.13,.48,.02,`#8d8372`,.3,1.02,.235);for(let t of[1.18,1.07])e.cil(.034,.038,.03,`#c9c0a8`,.3,t,.255,`liso`,[Math.PI/2,0,0]);for(let t=0;t<7;t++)e.caixa(.09,.008,.01,`#2a2420`,.3,.83+t*.022,.248);for(let t of[-1,1])e.cil(.004,.006,.5,`#c9ccd6`,t*.13,1.54,.02,`liso`,[0,0,-t*.5])}function lP(e){let t=e.em(195.3,-3.72);t.caixa(.46,1.32,.5,`#7d8074`,0,.68,0);for(let e of[.25,.68,1.11])t.caixa(.42,.39,.02,`#8d9084`,0,e,.255),t.caixa(.13,.02,.03,`#4b4d47`,0,e+.08,.275),t.caixa(.1,.05,.006,`#e6dfc6`,0,e+.14,.268);t.caixa(.32,.05,.24,`#d9d0b4`,.02,1.365,.02,`liso`,[0,.2,0]);for(let[t,n,r,i]of[[204.68,3.66,.05,.02],[204.7,3.68,-.12,.37],[204.72,3.15,.2,.02]]){let a=e.em(t,n,r,i);a.caixa(.5,.33,.4,`#a07c4d`,0,.165,0),a.caixa(.53,.07,.43,`#8d6b40`,0,.31,0),a.caixa(.14,.04,.44,`#2c2016`,0,.21,0)}}function uP(){let e=aP(),{tvFundos:t,portaFundos:n}=$,r=nx(),i=fM();i.dentroDe([200,0,5,4]),eP(i.em(n.x,n.z,Math.PI),`#d9b42c`,`#5b4124`),cP(i.em(t.x,t.z-.7)),oP(i.em(195,-.9,Math.PI/2)),sP(i.em(195,1.7,Math.PI/2)),lP(i);let a=i.em(205,.5,-Math.PI/2);for(let e of[-1,1])a.caixa(1.9,.05,.035,`#6d4d2c`,0,1.6+e*.68,.018,`madeira`),a.caixa(.05,1.41,.035,`#6d4d2c`,e*.93,1.6,.018,`madeira`);let o=i.construir();o.traverse(e=>{e instanceof K&&e.material instanceof _1&&iP(e.material)});let s=$.pistasFundos.map((e,t)=>uN(.55,.715,SN.folha(t),SN.tamanho).rotateZ((t-1)*.07).translate(e.x,1.5,-3.985)),c=uN(1.82,1.34,SN.quadro,SN.tamanho).rotateY(-Math.PI/2).translate(204.985,1.6,.5),l=new K(EN([...s,c]),iP(new _1({map:wN(),roughness:.95}))),u=new K(new i1(.85,24,16,Math.PI/2-.29,.58,Math.PI/2-.23,.46),new lp({map:r,color:new W(1.1,1.2,1.3)}));u.position.set(t.x-.08,1.02,t.z-.7+.3-.85);let d=nP.map(([e,t])=>TD(e,t,0));return e.add(o,l,u,...d.map(e=>e.grupo)),{grupo:e,atualizar(e){let t=Math.sin(e*.9+2)>.99?.6:1;rP.value=t,d[1].brilho(t);let n=Math.floor(e*12);r.offset.set(n*.37%1,n*.61%1)}}}var dP=pS[1],fP=3;function pP(){let e=dP.criar(),{grupo:t}=e;t.visible=!1;let n=0,r=0,i=1;return{grupo:t,atualizar(a,o,s){let c=s.entidade,u=c.modo!==`ausente`&&c.modo!==`vencida`&&!s.resolvido&&s.zona===`fora`,d=u&&n<.01;if(n+=((u?s.presenca:0)-n)*Math.min(1,a*(u?4:2.5)),t.visible=n>.02,!u&&!t.visible&&(n=0),u){let[e,n]=[c.pos.x-t.position.x,c.pos.z-t.position.z],r=d||Math.hypot(e,n)>fP?1:Math.min(1,a*12);t.position.x+=e*r,t.position.z+=n*r,t.position.y=0,t.rotation.y+=l(c.yaw,t.rotation.y)*(r===1?1:Math.min(1,a*7))}if(!t.visible)return;let f=vk(c.pos)===`b`?fk:dk;i+=(Math.min(1,(f-.08)/dP.altura)-i)*Math.min(1,a*5),t.scale.set(1,i,1),r+=((c.modo===`perseguindo`?1:.12)-r)*Math.min(1,a*3),e.presenca?.(n),e.animar(o,r)},bote:(t,n,r,i)=>lS(e,t,n,r,i)}}var mP=Math.PI/2,hP=-Math.PI/2,gP=[{texto:`PRIMEIRO: ache o MONITOR. Siga em frente, para o norte, e passe o buraco.`,pos:t(2,17.2),yaw:hP,altura:1.6},{texto:`Porta amarela no canto SUDOESTE. Lá dentro ele não entra. Dormi. Acho que dormi.`,pos:t(-10,16),yaw:mP,altura:1.6},{texto:`Luz firme, nada. Luz falhando, ELE. Se guinchar, corra: ele para antes de vir.`,pos:t(8,10),yaw:hP,altura:1.6},{texto:`MONITOR atrás desta parede. Dê a volta pela direita, a leste.`,pos:t(-1.5,-2),yaw:0,altura:1.6},{texto:`A ORDEM IMPORTA: do relógio mais CEDO ao mais TARDE. Errei, tudo religou e ele veio.`,pos:t(1.5,-6),yaw:0,altura:1.6},{texto:`Disjuntor 1: NOROESTE, à esquerda. 3: NORDESTE, à direita. 2: SUL, lá atrás, no canto sudeste.`,pos:t(2,-12),yaw:0,altura:1.6},{texto:`O relógio parou junto com o setor. Anote a hora. Setor apagado: ele não entra.`,pos:t(-17,-22),yaw:0,altura:1.6},{texto:`Olhou o relógio? São TRÊS. No escuro, a câmera dá luz. A saída é ao norte, no meio.`,pos:t(17,-22),yaw:0,altura:1.6},{texto:`DISJUNTOR 1 atrás desta parede. Passagem à esquerda.`,pos:t(-10,-20),yaw:mP,altura:1.6},{texto:`DISJUNTOR 3 atrás desta parede. Passagem à direita.`,pos:t(10,-20),yaw:hP,altura:1.6},{texto:`DISJUNTOR 2 atrás desta parede. Passagem à direita.`,pos:t(10,15),yaw:hP,altura:1.6},{texto:`TRAVOU? Atenda o TELEFONE vermelho, na sala do sudoeste. Ele sabe.`,pos:t(-8,10),yaw:mP,altura:1.6}];function _P(e){let n=[[0,-1,0],[0,1,Math.PI],[-1,0,Math.PI/2],[1,0,-Math.PI/2]];for(let[r,i,a]of n){let n=t(e.x+r*.6,e.z+i*.6);if(vk(n)!==`#`)continue;let o=_k(Math.floor((n.x-hk.minX)/2),Math.floor((n.z-hk.minZ)/2));return{x:r?o.x-r:e.x,z:i?o.z-i:e.z,giro:a}}return{x:e.x,z:e.z,giro:0}}var vP=(e,t)=>e.rotateY(t.giro).translate(t.x,0,t.z),yP=(e,t)=>{let n=e.ordem.indexOf(t);return n>=0&&n<e.desligados},bP=(e,t,n,r)=>e.peca(new o1(new Eh(t.map(e=>new H(...e))),18,n,5),r,0,0,0);function xP(e){let t=_P($.monitor),n=e.em(t.x,t.z,t.giro),[r,i,a]=[`#cfc3a0`,`#b3a683`,`#2a2720`];n.caixa(1.2,.04,.7,`#8a6a44`,0,.73,.4,`madeira`);for(let e of[-1,1])n.caixa(.04,.7,.62,`#6f5334`,e*.56,.36,.4,`madeira`);n.caixa(1.1,.4,.03,`#6f5334`,0,.5,.1,`madeira`),n.caixa(.5,.13,.42,r,0,.815,.3),n.caixa(.17,.012,.012,a,.13,.84,.512),n.caixa(.05,.022,.014,i,-.19,.82,.514);for(let e=0;e<6;e++)n.caixa(.1,.004,.012,a,-.04,.785+e*.01,.511);n.bola(.006,`#8dff9a`,.215,.79,.513,`brilho`),n.cil(.13,.16,.05,i,0,.9,.29),n.caixa(.62,.53,.2,r,0,1.185,.33),n.caixa(.46,.4,.2,i,0,1.18,.16),n.caixa(.62,.055,.075,r,0,1.4275,.465),n.caixa(.62,.12,.075,r,0,.98,.465);for(let e of[-1,1])n.caixa(.062,.37,.075,r,e*.279,1.22,.465);for(let e=0;e<3;e++)n.cil(.011,.011,.014,a,.16+e*.04,.965,.508,`liso`,[Math.PI/2,0,0]);n.caixa(.46,.022,.17,r,-.06,.763,.64);for(let e=0;e<4;e++)for(let t=0;t<14;t++)n.caixa(.026,.012,.026,t>0&&t<11?`#e4dabd`:i,-.265+t*.0315,.779,.582+e*.031);n.caixa(.2,.012,.024,`#e4dabd`,-.1,.779,.706),n.caixa(.06,.03,.1,r,.3,.765,.64),bP(n,[[.3,.77,.59],[.33,.758,.45],[.28,.77,.2]],.004,i),bP(n,[[-.06,.765,.56],[-.3,.757,.5],[-.27,.79,.2]],.005,i);let o=dk+.03;[[`#17150f`,.3,.014],[`#3a352b`,.36,.01],[`#17150f`,.43,.017],[`#6b2a1f`,.48,.008],[`#23303a`,.4,.009]].forEach(([e,t,r],i)=>{let a=t;bP(n,[[a,o,.12+i*.03],[a+.05,2,.07],[a-.03,1.3,.09+i*.012],[a+.04,.9,.07],[.2,.83,.11]],r,e)});let s=new U;s.position.set(t.x,0,t.z),s.rotation.y=t.giro;let c=bN(),l=new K(new i1(1.1,20,14,Math.PI/2-.229,.458,Math.PI/2-.164,.328),new lp({map:c.mapa,color:new W(1.3,1.3,1.3)}));l.position.set(0,1.22,.482-1.1);let[u,d]=[.5,.36],f=new K(new n1(yN.l/yN.tela[0]*u,yN.a/yN.tela[1]*d),new lp({color:`#8dffb0`}));f.position.set((yN.x/yN.tela[0]-.5)*u,1.22+(.5-yN.y/yN.tela[1])*d,.478);let p=new K(new n1(.49,.05),new lp({color:`#6dffa0`,transparent:!0,opacity:.07,depthWrite:!1,blending:2}));return p.position.z=.486,s.add(l,f,p),{grupo:s,desenhar:e=>c.desenhar([0,1,2].map(t=>e.relogios.includes(t)?m7(p7(e.ordem,t)):null),[0,1,2].map(t=>yP(e,t)),e.resolvido),atualizar(e){f.visible=e%1.1<.6,p.position.y=1.375-e*.16%1*.31}}}var SP=.62,CP=Math.PI-.62;function wP(e,n){let r=new U,i=EN([new dh(.035,.2,.025).translate(0,.1,0),new mh(.022,.022,.14,12).rotateZ(Math.PI/2).translate(0,.2,0)]),a=new _1({color:`#a3271f`,roughness:.45}),o=new ym(new i1(.03,14,10),new lp,3),s=new xl,c=$.disjuntores.map((r,c)=>{let l=_P(r),u=e.em(l.x,l.z,l.giro);u.caixa(.58,.92,.16,`#878a80`,0,1.4,.08),u.caixa(.52,.86,.014,`#9da094`,0,1.4,.166),u.caixa(.05,.3,.012,`#15140f`,0,1.2,.176),u.cil(.045,.045,.012,`#24231d`,-.17,1.2,.176,`liso`,[Math.PI/2,0,0]);for(let e of[1.08,1.72])u.cil(.012,.012,.09,`#5c5e56`,-.29,e,.166);u.cil(.028,.028,dk-1.84,`#8f918a`,.17,(dk+1.84)/2,.06),u.cil(.04,.04,.05,`#74766e`,.17,1.88,.06),u.caixa(.12,.025,.012,`#74766e`,.17,2.6,.092),n.push(vP(uN(.32,.32,hN.setor(c),hN.tamanho).translate(-.06,1.63,.176),l),vP(uN(.15,.3,hN.chave,hN.tamanho).translate(.16,1.2,.176),l),vP(uN(.52,.52,hN.setor(c),hN.tamanho).translate(-.12,2.16,.02),l));let d=new K(i,a),f=t(Math.sin(l.giro),Math.cos(l.giro));return d.position.set(l.x+f.x*.175,1.2,l.z+f.z*.175),d.rotation.set(SP,l.giro,0,`YXZ`),o.setMatrixAt(c,s.makeTranslation(l.x+f.x*.18-f.z*.17,1.2,l.z+f.z*.18+f.x*.17)),d}),[l,u]=[new W(`#9dff8a`).multiplyScalar(1.4),new W(`#161a12`)];for(let e=0;e<3;e++)o.setColorAt(e,l);o.computeBoundingSphere(),r.add(...c,o);let d=!0,f=[!1,!1,!1];return{grupo:r,atualizar(e,t){for(let n=0;n<3;n++){let r=yP(t,n),i=r?CP:SP,a=c[n].rotation;a.x=d?i:a.x+(i-a.x)*Math.min(1,e*9),(d||f[n]!==r)&&(f[n]=r,o.setColorAt(n,r?u:l),o.instanceColor.needsUpdate=!0)}d=!1}}}function TP(e,t){let n=$.relogios.map((t,n)=>{let r=t.z<0?0:Math.PI;e.em(t.x,t.z,r).cil(.3,.3,.07,`#2a251c`,0,1.75,.035,`liso`,[Math.PI/2,0,0]);let i=new ph(.262,32),a=i.getAttribute(`uv`);for(let e=0;e<a.count;e++)a.setX(e,(n+a.getX(e))/3);return i.translate(0,1.75,.074).rotateY(r).translate(t.x,0,t.z)}),r=TN([0,1,2].map(e=>p7(t,e)));return new K(EN(n),new _1({map:r,color:`#a8a190`,roughness:.9,emissive:`#ffffff`,emissiveMap:r,emissiveIntensity:.05}))}function EP(e){let t=`#a5141f`;e.caixa(.24,.05,.22,t,0,.73,0),e.caixa(.2,.06,.15,t,0,.77,-.02,`liso`,[.35,0,0]),e.cil(.062,.066,.014,`#e8dfc8`,0,.79,.045,`liso`,[.6,0,0]),e.cil(.024,.024,.02,t,0,.793,.047,`liso`,[.6,0,0]);for(let t=0;t<10;t++){let n=t*.55-2.4;e.bola(.008,`#1c1512`,Math.sin(n)*.045,.797+Math.cos(n)*.026,.05-Math.cos(n)*.036)}e.cil(.017,.017,.2,t,0,.86,-.05,`liso`,[0,0,Math.PI/2]);for(let n of[-1,1])e.cil(.034,.028,.045,t,n*.108,.842,-.05),e.caixa(.02,.05,.03,t,n*.05,.825,-.05);for(let t=0;t<16;t++)e.bola(.009,`#6d0d14`,-.13-t*.011,.74+Math.sin(t*1.9)*.012-(t>11?(t-11)*.012:0),.03+Math.cos(t*1.9)*.012)}function eF(e){eP(e,`#d9b42c`,`#7d6733`),e.caixa(.95,1.75,.05,`#a3946a`,-.52,.88,.25,`estofado`,[-.09,0,0]);for(let t of[-1,1])e.caixa(.035,1.78,.06,`#6d6a60`,-.52+t*.48,.89,.25,`liso`,[-.09,0,0]);e.caixa(1,.035,.06,`#6d6a60`,-.52,1.75,.17,`liso`,[-.09,0,0]),e.caixa(.14,2.3,.03,`#8d7440`,.38,1.14,.24,`madeira`,[-.1,0,.16])}function tF(e,t){let n=_P($.saida),r=e.em(n.x,n.z,n.giro);eP(r,`#8b8f88`,`#5d6059`);for(let e of[-1,1])r.caixa(.09,.2,.04,`#3c3d39`,e*.6,1.2,.13),r.caixa(.09,.03,.1,`#3c3d39`,e*.6,1.12,.18);t.push(vP(uN(.64,.24,hN.saida,hN.tamanho).translate(0,2.4,.03),n));let i=new U;i.position.set(n.x,0,n.z),i.rotation.y=n.giro;let a=new K(EN([new dh(1.34,.085,.035).translate(.6,0,0),new dh(.11,.12,.05).translate(1.08,-.11,.03),new a1(.036,.01,6,14).translate(1.08,-.04,.03)]),new _1({color:`#8c5a2a`,roughness:.5,metalness:.35}));a.position.set(-.6,1.2,.18);let o=new n1(1.7,1.5).rotateX(-Math.PI/2).translate(0,.03,.85),s=new n1(1.06,.035).translate(0,.02,.092),c=s.getAttribute(`uv`);for(let e=0;e<c.count;e++)c.setXY(e,.5,.01);let l=new lp({map:xN(),color:`#a9cbff`,transparent:!0,depthWrite:!1,blending:2,opacity:0}),u=o.getAttribute(`uv`);for(let e=0;e<u.count;e++)u.setY(e,1-u.getY(e));let d=new K(EN([o,s]),l);d.visible=!1;let f=new K(uN(.96,.36,hN.saida,hN.tamanho).translate(0,2.4,.05),new lp({map:gN(),color:new W(1.5,1.7,1.5)}));f.visible=!1,i.add(a,d,f);let p=-1;return{grupo:i,atualizar(e,t,n){let r=+!!n;p=p<0?r:p+(r-p)*Math.min(1,e*3),a.rotation.z=-1.42*p,d.visible=f.visible=p>.01,l.opacity=p*(.5+.06*Math.sin(t*1.3))}}}function nF(e,t){let{x:n,z:r}=$.lembranca,i=e.em(n,r);i.cil(.15,.17,.035,`#6b5330`,0,.02,0),i.cil(.014,.014,1.3,`#94753c`,0,.68,0),i.bola(.035,`#94753c`,0,.72,0),i.cil(.024,.02,.07,`#211d16`,0,1.36,0),i.cil(.017,.017,.004,`#050403`,0,1.397,0),i.peca(new e1([[.24,1.22],[.15,1.52],[.143,1.52],[.233,1.22],[.24,1.22]].map(([e,t])=>new V(e,t)),20),`#bfa877`,0,0,0,`estofado`,[.06,0,.09]);for(let e of[0,Math.PI/2])i.cil(.004,.004,.3,`#94753c`,0,1.5,0,`liso`,[0,e,Math.PI/2]);let a=uN(.15,.2,hN.etiqueta,hN.tamanho).translate(0,-.24,.002),o=uN(.15,.2,hN.etiqueta,hN.tamanho).rotateY(Math.PI).translate(0,-.24,-.002),s=[0,Math.PI/2].map(e=>uN(.005,.16,hN.escuro,hN.tamanho).rotateY(e).translate(0,-.08,0)),c=s.map(e=>e.clone().rotateY(Math.PI)),l=new K(EN([a,o,...s,...c]),t);return l.position.set(n-.16,1.25,r+.16),l}function rF(){if(!gP.length)return null;let{mapa:e,tamanho:t,recorte:n}=mN(gP);return new K(EN(gP.map((e,r)=>uN(1.8,.9,n(r),t).rotateY(e.yaw).translate(e.pos.x+Math.sin(e.yaw)*.012,e.altura,e.pos.z+Math.cos(e.yaw)*.012))),new _1({map:e,transparent:!0,depthWrite:!1,roughness:.95,polygonOffset:!0,polygonOffsetFactor:-4}))}function*iF(e){let t=new U,n=fM(),r=[],i=new _1({map:gN(),roughness:.75}),a=xP(n),o=wP(n,r),s=tF(n,r),c=nF(n,i),l=n.em($.telefone.x,$.telefone.z,_P($.telefone).giro);tP(l,`#7a5638`),EP(l);let u=_P($.portaAmarela);eF(n.em(u.x,u.z,u.giro));let d=TP(n,e.estado.ordem);yield;let f=rF();yield;let p=uP();yield;let m=pP();yield,t.add(n.construir(),new K(EN(r),i),a.grupo,o.grupo,s.grupo,c,d,p.grupo,m.grupo),f&&t.add(f);let h=``;function g(e,t,n){let{estado:r}=n,i=`${r.desligados}|${r.resolvido}|${r.relogios.length}`;i!==h&&(h=i,a.desenhar(r)),a.atualizar(t),o.atualizar(e,r),s.atualizar(e,t,n.resolvido),c.visible=!n.lembranca,c.rotation.set(0,-Math.PI/4+Math.sin(t*.7)*.35,Math.sin(t*1.1)*.05),p.grupo.visible=n.zona===`fundos`,p.grupo.visible&&p.atualizar(t),m.atualizar(e,t,n)}return g(0,0,e),{grupo:t,atualizar:g,bote:m.bote}}var aF=new W(`#756628`),oF=new W(`#070603`);function*sF(e,t){let n=new rd,r=new W,i=new nd(`#000000`,7,34);n.background=r,n.fog=i;let a=yield*rM();yield;let o=yield*sN(a.luz);yield;let s=yield*iF(e);yield;let c=nE(t);yield,c.grupo.visible=!1,iD(s.grupo,a.luz),iD(c.grupo,a.luz),n.add(a.grupo,o.grupo,s.grupo,c.grupo);let l=iO();return{scene:n,reflexo:l,terceira:e=>c.grupo.visible=e,bote:s.bote,atualizar(t,u){let{x:d}=e.jogador.pos;a.atualizar(t,u,e),o.atualizar(d),s.atualizar(t,u,e),c.atualizar(e.jogador,t,e.medo,u);let f=Math.min(1,a.luzNoJogador()*1.4);i.color.lerpColors(oF,aF,.12+.88*f),r.copy(oF),n.environmentIntensity=l.forca*(.04+.96*f)}}}var cF=e=>({modo:`ausente`,pos:e,yaw:0,alvo:null,caminho:[],recalcularEm:0,semContato:0,paradaPor:0,presaPor:0,esperaIsca:0,esperaBatida:0}),lF=e=>e.modo===`ausente`||e.modo===`vencida`,uF=e=>!e.alvo||n(e.pos,e.alvo)<.6,dF=(e,t)=>e.x>t.minX&&e.x<t.maxX&&e.z>t.minZ&&e.z<t.maxZ;function fF(e,t){if(t.protegido)return{vendo:!1,ouvindo:!1};let r=t.jogador,i=n(e.pos,r.pos),a=r.agachado?M.visaoAgachado:M.visao,s=Math.abs(l(o(e.pos,r.pos),e.yaw));return{vendo:i<=a&&(i<M.sempreNota||s<=M.meioAngulo)&&pt(e.pos,r.pos,t.caixas),ouvindo:!t.proibido?.(r.pos)&&(r.correndo&&i<M.ouveCorrendo||r.movendo&&!r.agachado&&i<M.ouveAndando)}}var pF=(e,t,n)=>({...e,modo:t,alvo:n,caminho:t===e.modo?e.caminho:[],recalcularEm:t===e.modo?e.recalcularEm:0});function mF(e){let t=e.rng()<.5,r=hF(e);for(let i=0;t&&i<30&&n(r,e.jogador.pos)>16;i++)r=hF(e);return r}function hF(e){let t=ok(e.grade,e.rng);for(let n=0;n<40&&e.proibido?.(t);n++)t=ok(e.grade,e.rng);return t}function gF(e,t,r,i){return i&&n(e.pos,t.jogador.pos)<=M.largaIsca?{...pF(e,`perseguindo`,t.jogador.pos),semContato:0}:dF(e.pos,r.area)&&n(e.pos,r.ponto)<.8?{...pF(e,`na_casa`,null),paradaPor:M.ficaNaCasa}:pF(e,`indo_casa`,r.ponto)}function _F(e,t,n,r){let{vendo:i,ouvindo:a}=n;if(i)return{...pF(e,`perseguindo`,t.jogador.pos),semContato:0};if(e.modo===`perseguindo`){if(t.protegido)return pF(e,`rondando`,null);if(a)return{...e,alvo:t.jogador.pos,semContato:0};let n=e.semContato+r;return n>=M.desisteApos?pF(e,`rondando`,null):{...e,semContato:n}}return a?pF(e,`desconfiada`,t.jogador.pos):e.modo===`desconfiada`&&!uF(e)&&!t.protegido||e.modo===`rondando`&&!uF(e)?e:pF(e,`rondando`,mF(t))}function vF(e,t,n){if(e.modo===`na_casa`)return function(e,t,n){let r=e.paradaPor-n;return r>0&&t.isca?{...e,paradaPor:r}:{...pF(e,`rondando`,null),paradaPor:0,esperaIsca:M.pausaDaIsca}}(e,t,n);let r={...e,esperaIsca:Math.max(0,e.esperaIsca-n),esperaBatida:Math.max(0,e.esperaBatida-n)},i=fF(r,t);return t.isca&&r.esperaIsca<=0?gF(r,t,t.isca,i.vendo):t.batida&&yF(r,t.batida)?bF(r,t,t.batida,n):_F(r.modo===`batendo`?{...pF(r,`rondando`,null),paradaPor:0}:r,t,i,n)}var yF=(e,t)=>e.esperaBatida<=0&&(e.modo===`batendo`||e.modo===`perseguindo`||e.modo===`desconfiada`||n(e.pos,t)<M.ouvePorta);function bF(e,t,r,i){if(n(e.pos,r)>=.7)return pF(e,`batendo`,r);let a=(e.paradaPor>0?e.paradaPor:M.ficaBatendo)-i;return a<=0?{...pF(e,`rondando`,mF(t)),paradaPor:0,esperaBatida:M.pausaDaBatida}:{...pF(e,`batendo`,null),paradaPor:a,yaw:0}}var xF=e=>e===`perseguindo`?M.perseguir:e===`indo_casa`||e===`batendo`?M.isca:M.rondar;function SF(e,t){let r=hF(t),i=()=>n(r,t.jogador.pos)<20||pt(t.jogador.pos,r,t.caixas);for(let e=0;e<50&&i();e++)r=hF(t);return{...pF(e,`rondando`,null),pos:r,presaPor:0}}function CF(e,r,i){if(e.modo===`na_casa`||!e.alvo)return e;let{caminho:a,recalcularEm:s}=e;if((s-=i)<=0||a.length===0){a=ik(r.grade,e.pos,e.alvo)??[],s=.4;let t=a.at(-1);(!t||n(t,e.alvo)>.5)&&e.modo===`perseguindo`&&pt(e.pos,e.alvo,r.caixas)&&(a=[e.alvo])}for(;a.length>1&&n(e.pos,a[0])<.2;)a=a.slice(1);let c=a[0];if(!c)return{...pF(e,`rondando`,null),esperaIsca:3};let l=n(e.pos,c),u=Math.min(xF(e.modo)*r.fatorVelocidade*i,l);if(u<1e-4)return{...e,caminho:a,recalcularEm:s};let d=t((c.x-e.pos.x)/l*u,(c.z-e.pos.z)/l*u),f=ut(e.pos,d,M.raio,r.caixas),p=n(f,e.pos)<u*.25?e.presaPor+i:0,m={...e,pos:f,yaw:o(e.pos,c),caminho:a,recalcularEm:s,presaPor:p};return p>M.presaApos?SF(m,r):m}function wF(e,t,n){return lF(e)?e:CF(vF(e,t,n),t,n)}function TF(e,t,r){if(lF(e))return!1;let i=e.modo===`perseguindo`&&e.presaPor>.4,a=e.modo===`na_casa`?M.alcanceNaCasa:i?M.alcanceEsticado:M.alcanceCaptura;return n(e.pos,t)<a&&pt(e.pos,t,r)}var EF=[`O ZUMBIDO. Não tem olhos. Ganha corpo onde a luz falha e, quando caça, leva a falha com ele.`,`Fraqueza: sem eletricidade não há zumbido. Setor apagado é seguro. Há três disjuntores.`,`Ritual: ao lado de cada disjuntor há um relógio parado. Desligue do mais cedo ao mais tarde. No escuro completo, ele apaga junto.`],eI=[`NOROESTE`,`SUL`,`NORDESTE`],tI=e=>`${e+1} ${eI[e]}`,nI={rotulos:{monitor:`Ler o monitor`,disjuntor:(e,t)=>`Desligar o disjuntor ${tI(e)}${t.relogios.includes(e)?` (parou às ${m7(p7(t.ordem,e))})`:``}`,recado:`Ler o recado`,telefone:`Atender o telefone`,portaAmarela:`Abrir a porta amarela`,lembranca:`Pegar a Lembrança`,saida:`Ir para o próximo andar`,saidaTrancada:`Tentar abrir a porta`,sairFundos:`Voltar para o andar`,tv:`Olhar a televisão`,pista:`Ler o papel`},chegada:`Andar 2. O zumbido vem de todos os lados. Ache o monitor de letras verdes, no meio do andar. Leia as paredes.`,monitor:`MONITOR. Os relógios pararam quando cada setor caiu. Desligue os disjuntores do relógio mais cedo ao mais tarde.`,viuRelogio:(e,t,n)=>`O relógio do disjuntor ${tI(e)} parou às ${t}. ${n===3?`Já viu os três: comece pelo mais cedo.`:`Relógios vistos: ${n} de 3.`}`,relogioNoDiario:(e,t)=>`Disjuntor ${tI(e)}: relógio parado às ${t}.`,desligou:e=>`Disjuntor ${tI(e)} desligado (1 de 3). O setor apagou: ali ele não entra mais. A luz da câmera acende sozinha no escuro (F apaga e acende).`,segundo:e=>`Disjuntor ${tI(e)} desligado (2 de 3). Falta um. No escuro você está a salvo; use a luz da câmera (F).`,errou:`Ordem errada. Tudo religou, e ele está vindo para cá. Comece de novo, pelo relógio mais cedo.`,venceu:`Silêncio. Pela primeira vez, silêncio. A porta no meio da parede norte se destrancou.`,trancada:`Trancada. A fechadura é elétrica: só solta com os três disjuntores desligados.`,fundos:`Sala dos Fundos. Aqui o zumbido não entra.`,salvo:`A televisão chia. Progresso salvo.`,lembranca:`Lembrança: a etiqueta de preço de uma loja de móveis. O preço foi riscado sete vezes.`,dicaDisponivel:`Ao longe, um telefone vermelho toca sem parar. Canto sudoeste.`,fotoDoOlho:`Na foto, o céu acima do forro tem uma pupila. Ela olha para você.`,fotoDoZumbido:`Na foto dá para ver: onde deviam estar os olhos só há pele esticada.`,legendaTelefone:`um telefone toca`,legendaSurgiu:`o zumbido engrossa, muito longe`,legendaPerto:`as lâmpadas falham e algo zumbe`,legendaGrito:`algo guincha`,legendaErro:`os disjuntores religam com um estalo`,legendaApagao:`o zumbido morre`};function rI(e){return e.resolvido?nI.venceu:e.desligados?`Disjuntores desligados: ${e.desligados} de 3. Siga do relógio mais cedo ao mais tarde.`:e.viuMonitor?`Desligue os três disjuntores, do relógio mais cedo ao mais tarde.`:nI.chegada}function iI(e,t,n){if(t===`fundos`)return{titulo:`Sala dos Fundos`,linhas:[{texto:`Leia os três papéis na parede`},{texto:`Porta de volta`,alvo:$.portaFundos}]};if(e.resolvido)return{titulo:`A saída destrancou`,linhas:[{texto:`Porta de saída, ao norte`,alvo:$.saida}]};let r=[0,1,2].filter(e=>!n[e]),i=r.filter(t=>!e.relogios.includes(t));if(!e.viuMonitor&&!e.desligados&&i.length===3)return{titulo:`Descubra como desligar a luz`,linhas:[{texto:`Monitor de letras verdes`,alvo:$.monitor}]};let a=r.map(t=>({texto:`${tI(t)}: ${e.relogios.includes(t)?`parou às ${m7(p7(e.ordem,t))}`:`relógio não visto`}`,alvo:$.disjuntores[t]}));return{titulo:i.length?`Veja a hora do relógio de cada disjuntor`:`Desligue do mais cedo ao mais tarde`,linhas:a}}var aI=(e,t,n,r,i)=>({id:e,rotulo:t,ponto:n,raio:r,usar:i}),oI=e=>({tipo:`mensagem`,texto:e}),sI=(e,t)=>[...new Set([...e,t])].sort((e,t)=>e-t);function cI(e){let t=e.estado.capturas>=N.capturasParaDica;return[{tipo:`som`,nome:`telefone`,pos:$.telefone},oI(function(e,t){let n=tI(e.ordem[e.desligados]??0);return e.resolvido?`"...acabou... a porta do norte... no meio... vá..."`:e.desligados===2?`"...só falta um... o ${n}... acenda a luz da câmera..."`:t?`"...o próximo é o ${n}... fique longe das lâmpadas que falham..."`:e.viuMonitor?`"...três relógios parados... o mais cedo primeiro... o 1 no noroeste... o 3 no nordeste... o 2 no sudeste..."`:`"...o monitor... letras verdes... na salinha do meio... entre pelo leste..."`}(e.estado,t))]}function lI(e){let t=nI.rotulos;return[aI(`sairFundos`,t.sairFundos,$.portaFundos,1.4,()=>e.irPara(`fora`)),aI(`tv`,t.tv,$.tvFundos,1.3,()=>[oI(nI.salvo),{tipo:`salvar`}]),...$.pistasFundos.map((n,r)=>aI(`pista`,t.pista,n,1,()=>function(e,t){return e.estado.pistas=sI(e.estado.pistas,t),[{tipo:`pista`,indice:t},oI(EF[t]),{tipo:`salvar`}]}(e,r)))]}function uI(e){let t=nI.rotulos,n=[aI(`monitor`,t.monitor,$.monitor,1.8,()=>function(e){return e.estado.viuMonitor=!0,[{tipo:`som`,nome:`interruptor`,pos:$.monitor},oI(nI.monitor),{tipo:`salvar`}]}(e)),aI(`telefone`,t.telefone,$.telefone,1.5,()=>cI(e)),aI(`portaAmarela`,t.portaAmarela,$.portaAmarela,1.6,()=>e.irPara(`fundos`)),aI(`saida`,e.resolvido?t.saida:t.saidaTrancada,$.saida,1.8,()=>e.resolvido?[{tipo:`andarConcluido`}]:[{tipo:`som`,nome:`interruptor`,pos:$.saida},oI(nI.trancada)]),...gP.map(({pos:n},r)=>aI(`recado`,t.recado,n,1.6,()=>function(e,t){return e.estado.recados=sI(e.estado.recados,t),[oI(`"${gP[t].texto}"`),{tipo:`salvar`}]}(e,r)))];return $.disjuntores.forEach((r,i)=>{e.apagados[i]||n.push(aI(`disjuntor`,t.disjuntor(i,e.estado),r,1.5,()=>e.desligar(i)))}),e.lembranca||n.push(aI(`lembranca`,t.lembranca,$.lembranca,1.6,()=>function(e){return e.estado.lembranca=!0,[{tipo:`som`,nome:`pegar`},oI(nI.lembranca),{tipo:`salvar`}]}(e))),n}var dI=e=>e.zona===`fundos`?lI(e):uI(e),fI=yk(`P`).map(({centro:e})=>({tipo:`quina`,pos:e,raio:.4})),pI=mO(hk,aA),{minX:mI,maxX:hI,minZ:gI,maxZ:_I}=hk,vI=[R(mI,gI,0,1,.1),R(mI,1,hI,_I,.1),R(0,gI,hI,1,.1)],yI=1.2,bI=.6,xI=1.1,SI=14,CI=4,wI=30,TI=3,EI=.45,eL=t((eA.minX+eA.maxX)/2,(eA.minZ+eA.maxZ)/2),tL=class{rng;id=`backroom`;tema=`backroom`;assinatura={som:`zumbido`,legenda:`zumbido elétrico`,pausa:4.5};temCamera=!0;jogador;entidade=cF($.surgimentos[0]);medo=0;relogio=0;presenca=0;estado;zona=`fora`;avisou=!1;graca=0;surgeEm=N.surgeAposSegundos;existindo=0;legendaEm=0;atracao=null;encarando=0;proximoGrito=0;distancia=1/0;medirEm=0;energia=null;constructor(e,t){this.rng=e,this.estado=l7(t),this.estado.ordem.length||(this.estado.ordem=d7(e)),this.zona=this.estado.achouFundos?`fundos`:`fora`,this.jogador=o9(this.acordarEm),this.resolvido?this.entidade={...this.entidade,modo:`vencida`}:this.estado.entidadeAtiva&&this.surgir([])}get resolvido(){return this.estado.resolvido}get lembranca(){return this.estado.lembranca}get olho(){return this.estado.olho}get tetoBaixo(){return!0}tetoEm(e){return vk(e)===`b`?1.95:2.7}get aSalvo(){return this.zona===`fundos`}get apagados(){return this.rede().apagados}get noBreu(){return this.zona===`fora`&&this.noEscuro(this.jogador.pos)}objetivo(){return iI(this.estado,this.zona,this.apagados)}get grade(){return pI}get acordarEm(){return this.estado.achouFundos?$.chegadaFundos:$.nascimento}rede(){let{ordem:e,desligados:t}=this.estado,n=e.reduce((e,t)=>e*10+t,t+1);if(this.energia?.chave!==n){let r=[0,1,2].map(n=>e.indexOf(n)<t),i=[...aA,...vI.filter((e,t)=>r[t])];this.energia={chave:n,apagados:r,caixas:i,grade:mO(hk,i)}}return this.energia}noEscuro(e){return this.apagados[Sk(e)]===!0}get protegido(){return this.aSalvo||this.graca>0||this.noEscuro(this.jogador.pos)}caixas(){return aA}mirar(e,t){this.jogador=s9(this.jogador,e,t)}atualizar(e,t){let n=[];return this.avisou||n.push({tipo:`mensagem`,texto:rI(this.estado)}),this.avisou=!0,this.relogio+=e,this.jogador=c9(this.jogador,t,e,this.caixas(),this.medo),this.graca=Math.max(0,this.graca-e),this.olharRelogios(n),this.contarSurgimento(e,n),this.atualizarPresenca(e,n),this.moverEntidade(e,n),this.atualizarMedo(e),n}olharRelogios(e){if(this.aSalvo||this.resolvido||this.estado.relogios.length===3)return;let{pos:r,yaw:i}=this.jogador;$.relogios.forEach((a,s)=>{if(this.estado.relogios.includes(s)||n(r,a)>CI||Math.abs(l(i,o(r,a)))>.8)return;let c=t(a.x,a.z-Math.sign(a.z)*.15);if(!pt(r,c,aA))return;this.estado.relogios=[...this.estado.relogios,s].sort((e,t)=>e-t);let u=m7(p7(this.estado.ordem,s));e.push({tipo:`som`,nome:`pegar`},{tipo:`mensagem`,texto:nI.viuRelogio(s,u,this.estado.relogios.length)},{tipo:`salvar`})})}contarSurgimento(e,t){this.resolvido||this.entidade.modo!==`ausente`||(this.surgeEm-=e,this.surgeEm<=0&&this.surgir(t))}pontoLonge(){let e=this.aSalvo?$.portaAmarela:this.jogador.pos,t=$.surgimentos.filter(e=>!this.noEscuro(e));return t.reduce((t,r)=>n(r,e)>n(t,e)?r:t,t[0]??$.surgimentos[0])}porLonge(){this.entidade={...cF(this.pontoLonge()),modo:`rondando`},this.presenca=0,this.existindo=0,this.encarando=0,this.atracao=null,this.distancia=1/0,this.medirEm=0}surgir(e){this.porLonge(),this.graca=N.graca,this.estado.entidadeAtiva=!0,e.push({tipo:`entidadeSurgiu`},{tipo:`legenda`,texto:nI.legendaSurgiu,pos:this.entidade.pos})}atualizarPresenca(e,t){let{modo:i,pos:a}=this.entidade,o=i!==`ausente`&&i!==`vencida`,s=i===`perseguindo`?2:dA(a,this.relogio,this.apagados),c=o&&!this.noEscuro(a)?s:-1.5;this.presenca=r(this.presenca+c*e,0,1),this.legendaEm-=e;let l=this.existindo;this.existindo=this.presenca>=.5?l+e:0,!(l===0&&this.existindo>0&&!this.protegido&&n(a,this.jogador.pos)<15)||this.legendaEm>0||(this.legendaEm=8,t.push({tipo:`legenda`,texto:nI.legendaPerto,pos:a}))}contexto(){let e=this.existindo>0,{caixas:t,grade:n}=this.rede(),r=this.atracao?.ponto,i=this.estado.capturas>=N.capturasParaDica?N.fatorAposDica:1;return{jogador:this.jogador,caixas:t,grade:n,rng:this.rng,protegido:this.protegido||!e,isca:r?{ponto:r,area:R(r.x-1,r.z-1,r.x+1,r.z+1)}:null,fatorVelocidade:this.encarando>0?.02:(e||r?1:bI)*i}}moverEntidade(e,t){let{modo:n}=this.entidade;if(n===`ausente`||n===`vencida`)return;this.atracao&&(this.atracao.resta-=e)<=0&&(this.atracao=null);let r=this.contexto();this.encarando=Math.max(0,this.encarando-e),this.proximoGrito-=e,this.entidade=wF(this.entidade,r,e),n!==`perseguindo`&&this.entidade.modo===`perseguindo`&&this.proximoGrito<=0&&this.gritar(t),!this.protegido&&this.existindo>yI&&this.encarando<=0&&TF(this.entidade,this.jogador.pos,r.caixas)&&this.capturar(t)}gritar(e){let{pos:t}=this.entidade;this.encarando=xI,this.proximoGrito=SI,e.push({tipo:`som`,nome:`guincho`,pos:t},{tipo:`legenda`,texto:nI.legendaGrito,pos:t})}capturar(e){this.estado.capturas++,this.zona=this.estado.achouFundos?`fundos`:`fora`,this.jogador=o9(this.acordarEm),this.porLonge(),this.graca=N.graca,this.medo=0,e.push({tipo:`capturado`},{tipo:`salvar`}),this.estado.capturas===N.capturasParaDica&&e.push({tipo:`som`,nome:`telefone`,pos:$.telefone},{tipo:`legenda`,texto:nI.legendaTelefone},{tipo:`mensagem`,texto:nI.dicaDisponivel})}atualizarMedo(e){let{modo:t,pos:r}=this.entidade,i=t!==`ausente`&&t!==`vencida`&&!this.aSalvo&&!this.noEscuro(this.jogador.pos);if(this.medirEm-=e,!i)this.distancia=1/0;else if(this.medirEm<=0){let e=ik(this.rede().grade,r,this.jogador.pos);this.distancia=e?ak(r,e):n(r,this.jogador.pos)*1.5,this.medirEm=.4}this.medo=h(this.medo,m(this.distancia)*(.35+.65*this.presenca),e)}desligar(e){if(this.resolvido||this.apagados[e])return[];let t=[];if(this.entidade.modo===`ausente`&&this.surgir(t),this.estado.ordem[this.estado.desligados]!==e)return[...t,...this.errar(e)];if(this.estado.desligados++,this.atracao=null,t.push({tipo:`som`,nome:`disjuntor`,pos:$.disjuntores[e]}),this.estado.desligados===3)return[...t,...this.vencer()];this.noEscuro(this.entidade.pos)&&this.porLonge();let n=this.estado.desligados===2?nI.segundo(e):nI.desligou(e);return[...t,{tipo:`mensagem`,texto:n},{tipo:`salvar`}]}errar(e){let t=$.disjuntores[e];return this.estado.desligados=0,this.atracao={ponto:yk(String(e+1))[0].centro,resta:wI},this.entidade={...this.entidade,esperaIsca:0},[{tipo:`som`,nome:`erro`,pos:t},{tipo:`legenda`,texto:nI.legendaErro},{tipo:`mensagem`,texto:nI.errou},{tipo:`salvar`}]}vencer(){return this.estado.resolvido=!0,this.entidade={...this.entidade,modo:`vencida`,alvo:null,caminho:[]},[{tipo:`som`,nome:`apagao`},{tipo:`legenda`,texto:nI.legendaApagao},{tipo:`mensagem`,texto:nI.venceu},{tipo:`resolvido`},{tipo:`salvar`}]}irPara(e){this.zona=e;let n=e===`fundos`;this.estado.achouFundos||=n,n||(this.graca=N.graca);let r=n?$.chegadaFundos:t($.portaAmarela.x,$.portaAmarela.z-1);this.jogador={...this.jogador,pos:r,yaw:0,pitch:0};let i=[{tipo:`som`,nome:`porta`}];return n&&i.push({tipo:`mensagem`,texto:nI.fundos},{tipo:`salvar`}),i}interativoPerto(){let e=null,t=1/0;for(let r of dI(this)){let i=n(this.jogador.pos,r.ponto);i<=r.raio&&i<t&&([e,t]=[r,i])}return e}acaoDisponivel(){let e=this.interativoPerto();return e&&{id:e.id,rotulo:e.rotulo}}interagir(){return this.interativoPerto()?.usar()??[]}esconderijos(){return this.aSalvo?[]:fI}salvar(){return structuredClone(this.estado)}destravar(){return this.zona=`fora`,this.jogador=o9($.nascimento),this.graca=N.graca,[]}fotografar(){return this.aSalvo?{aviso:null}:this.ceuNoQuadro()?(this.estado.olho=!0,{aviso:nI.fotoDoOlho}):{aviso:this.zumbidoNoQuadro()?nI.fotoDoZumbido:null}}ceuNoQuadro(){let{pos:e,yaw:t,pitch:n}=this.jogador,r=Math.max(eA.minX-e.x,0,e.x-eA.maxX),i=Math.max(eA.minZ-e.z,0,e.z-eA.maxZ);return n>EI&&Math.hypot(r,i)<TI&&Math.abs(l(t,o(e,eL)))<1&&pt(e,eL,aA)}zumbidoNoQuadro(){let{pos:e,yaw:t,pitch:r}=this.jogador,i=this.entidade;return i.modo!==`ausente`&&i.modo!==`vencida`&&this.presenca>=.5&&n(e,i.pos)<25&&Math.abs(r)<.6&&Math.abs(l(t,o(e,i.pos)))<.5&&pt(e,i.pos,aA)}diario(){let{pistas:e,recados:t,viuMonitor:n,relogios:r,ordem:i}=this.estado,a=t.map(e=>gP[e].texto);return{pistas:EF.map((t,n)=>e.includes(n)?t:null),achados:{titulo:`Anotações e recados`,frases:[...n?[nI.monitor]:[],...r.map(e=>nI.relogioNoDiario(e,m7(p7(i,e)))),...a],vazio:`Nenhum ainda. Olhe as paredes.`},lembranca:this.lembranca?`a etiqueta de preço`:null}}},nL=1.2,rL=8,iL=null,aL=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},oL=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function sL(e={}){if(!iL){let e=aC(512,3,3,4,911),t=new Uint8Array(1048576),n=new Uint8Array(1048576),r=new Float32Array(262144);for(let i=0;i<262144;i++){let[a,o]=[i%512/512*rL,Math.floor(i/512)/512*rL],[s,c]=[Math.floor(a),Math.floor(o)],[l,u]=[a-s,o-c],d=Math.min(l,1-l,u,1-u),f=oL(.012,.045,d),p=.9+aL(s,c)*.1-(e[i]-.5)*.08,m=.42+(e[i]-.5)*.35,h=255*(m+(p-m)*f);t.set([Math.min(255,h),Math.min(255,h*1.004),Math.min(255,h*(.95+.05*f)),255],i*4),n.set([255,255*(.85-f*(.68-e[i]*.12)),0,255],i*4);let g=(aL(s,c+31)-.5)*(l-.5)+(aL(s+17,c)-.5)*(u-.5);r[i]=oL(.01,.09,d)*.9+g*.35*f}let i=(e,t)=>{let n=new sm(e,512,512);return n.wrapS=n.wrapT=wi,n.magFilter=ra,n.minFilter=aa,n.generateMipmaps=!0,n.anisotropy=8,t&&(n.colorSpace=bs),n.needsUpdate=!0,n};iL={map:i(t,!0),normalMap:i(cC(r,512,1.3),!1),roughnessMap:i(n,!1)}}let{map:t,normalMap:n,roughnessMap:r}=iL;return new _1({vertexColors:!0,roughness:1,map:t.clone(),normalMap:n.clone(),roughnessMap:r.clone(),...e})}var cL=[`######################`,`#.1..#...#EE#...#..2.#`,`#....#..TTTTTT..#....#`,`#.P..#..TTTTTT..#..P.#`,`#.......TTTTTT.......#`,`#.b..#..TTTTTT..#..b.#`,`##~~##..TTTTTT..##~~##`,`#~~~~#....~~....#~~~~#`,`#~~~~#.P..~~..P.#~~~~#`,`#~~~~~~~~~~~~~~~~~~~~#`,`#~~~~~~~~~~~~~~~~~~~~#`,`#~~P~#~~~P~~P~~~#~P~~#`,`##..##~~~~~~~~~~##..##`,`#....#..........#....#`,`#.b..#.P......P.#..L.#`,`#....................#`,`######....bb....######`,`#F...#..........#...D#`,`#....................#`,`#....#.C..S...P.#....#`,`#....#..........#....#`,`######################`],lL=cL.length*2/2,uL={minX:-lL,maxX:lL,minZ:-lL,maxZ:lL},dL=(e,t)=>cL[t]?.[e]??`#`,fL=(e,n)=>t((e+.5)*2-lL,(n+.5)*2-lL);function pL(e){return cL.flatMap((t,n)=>[...t].flatMap((t,r)=>e.includes(t)?[{coluna:r,linha:n,centro:fL(r,n)}]:[]))}var mL=e=>pL(e)[0].centro,hL=(e,n,r)=>t(mL(e).x+n,mL(e).z+r),gL={nascimento:mL(`S`),valvulas:[hL(`1`,0,-.8),hL(`2`,0,-.8)],boias:[mL(`b`),...pL(`b`).slice(1).map(e=>e.centro)],saida:t(0,fL(10,1).z-.6),telefone:hL(`D`,0,-.6),portaAmarela:hL(`F`,-.9,0),lembranca:mL(`L`),toca:t(0,fL(10,3).z),chegadaFundos:t(200,2.5),portaFundos:t(200,4),tvFundos:t(204,-2.6),pistasFundos:[t(198,-3.2),t(200,-3.2),t(202,-3.2)]},_L=new Set([`3,11`,`9,11`,`12,11`,`18,11`]),vL=e=>e.x<0?0:1,yL=(e,t)=>cL.flatMap((n,r)=>{let i=[];for(let a=0;a<n.length;a++){if(!e(n[a],a))continue;let o=a;for(;o+1<n.length&&e(n[o+1],o+1);)o++;let s=fL(a,r),c=fL(o,r);i.push(R(s.x-1,s.z-1,c.x+1,c.z+1,t)),a=o}return i}),bL=-.4,xL=-1.7,SL={minX:-6,maxX:6,minZ:-18,maxZ:-8,rampa:-11,escada:-14.4,topo:-17.6};function CL(e){let t=Math.floor((e.x+lL)/2),n=Math.floor((e.z+lL)/2),r=dL(t,n);if(r===`~`||_L.has(`${t},${n}`))return bL;if(r!==`T`)return 0;let{maxZ:i,rampa:a,escada:o,topo:s}=SL;return e.z>a?bL+-1.2999999999999998*(i-e.z)/(i-a):e.z>o?xL:Math.min(0,xL-xL*(o-e.z)/(o-s))}var wL=pL(`P`).filter(e=>e.linha===11&&Math.abs(e.centro.x)<10).map(e=>e.centro),TL=mL(`C`),EL={z:11,xs:[-6,-2,2,6]},eR=(e,t,n)=>R(e.x-t,e.z-t,e.x+t,e.z+t,n),tR=wL.map(e=>eR(e,1,1.4)),nR={armarios:R(12.2,19.5,19.8,20,1.9),banco:R(14,16.2,18,16.6,.45)},rR=(e,t,n,r)=>R(e-.08,t-.08,n+.08,r+.08,.9),iR=(({minX:e,maxX:t,minZ:n,maxZ:r})=>[rR(e,n,e,r),rR(t,n,t,r),...[n,r].flatMap(n=>[rR(e,n,-2,n),rR(2,n,t,n)])])(SL),aR=[eR(TL,.95,3),nR.armarios,nR.banco,...iR,...EL.xs.map(e=>R(e-.25,EL.z-1,e+.25,EL.z+1)),...gL.boias.map(e=>eR(e,.3,.8))],oR=.4,sR=yL(e=>e===`#`,3),cR=pL(`P`).map(({centro:e})=>R(e.x-oR,e.z-oR,e.x+oR,e.z+oR)),lR=[R(194.7,-4.3,205.3,-4),R(194.7,4,205.3,4.3),R(194.7,-4,195,4),R(205,-4,205.3,4)],uR=[...sR,...cR,...tR,...aR,...lR],dR=yL(e=>e===`T`,.1),fR=(e,t,n)=>{let r=dL(e,t);return r===`T`?!(n[0]&&n[1]):r!==`~`&&!_L.has(`${e},${t}`)?!1:!n[vL(fL(e,t))]},pR=(e,t)=>fR(Math.floor((e.x+lL)/2),Math.floor((e.z+lL)/2),t);function mR(e){let t=cL.flatMap((t,n)=>{let r=[];for(let i=0;i<t.length;i++){if(fR(i,n,e))continue;let t=fL(i,n);r.push(R(t.x-1,t.z-1,t.x+1,t.z+1,.1))}return r});return[...sR,...cR,...tR,...t]}var hR=-.11,gR=4.2,_R=`
  float agOnda(vec2 p, float t) {
    return sin(p.x * 1.7 + p.y * 0.9 + t * 0.9) * 0.5 + sin(p.x * -1.1 + p.y * 2.3 - t * 1.15) * 0.35
      + sin(p.x * 3.9 + p.y * 3.1 + t * 1.6) * 0.16 + sin(p.x * 5.7 - p.y * 4.3 - t * 1.9) * 0.1;
  }
  // Rede de luz que a água joga no azulejo: cristas finas de duas ondas dobradas uma na outra.
  float agRede(vec2 p, float t) {
    vec2 q = p * 2.1 + vec2(sin(p.y * 2.3 + t * 0.7), cos(p.x * 2.6 - t * 0.6)) * 0.55;
    float a = 1.0 - abs(sin(q.x + 0.6 * sin(q.y * 1.4 + t * 0.5)));
    float b = 1.0 - abs(sin(q.y * 1.1 - 0.7 * sin(q.x * 1.2 - t * 0.45)));
    return pow(max(a, b), 7.0);
  }
`,vR={value:0},yR={value:new H(1,1,1)};function bR(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey();return e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.uniforms.agRelogio=vR,n.uniforms.agCheia=yR,n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float agRelogio;
uniform vec3 agCheia;
${_R}`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
        {
          vec3 p = vLuzPonto;
          float rasa = 1.0 - smoothstep(0.0, 2.2, max(abs(p.z + 2.0) - 6.0, 0.0));
          float funda = (1.0 - smoothstep(0.0, 2.2, max(abs(p.x) - 6.0, 0.0))) * (1.0 - smoothstep(0.0, 2.2, max(abs(p.z + 13.0) - 5.0, 0.0)));
          float perto = max(rasa * (p.x < 0.0 ? agCheia.x : agCheia.y), funda * agCheia.z * 0.7);
          if (perto > 0.01) {
            vec2 q = abs(lzFace.y) > 0.5 ? p.xz : vec2(p.x + p.z, p.y * 0.8);
            float onde = p.y < -0.05 ? 0.85 : 0.34 * exp(-max(p.y, 0.0) * 0.32);
            totalEmissiveRadiance += diffuseColor.rgb * vec3(0.62, 1.0, 0.94) * agRede(q, agRelogio) * perto * onde * (0.25 + min(lzForca, 1.2));
          }
        }`)},e.customProgramCacheKey=()=>`${n}:agua`,e}function xR(e){let t=[];for(let{x:n,z:r}of e)for(let[e,i]of[[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]])t.push(n+e,0,r+i);let n=new wf;return n.setAttribute(`position`,new G(t,3)),n}var SR=3;function CR(e){let t=Array.from({length:SR},()=>new H(0,0,0)),n={relogio:vR,fontes:{value:t},mapaDaLuz:e.mapaDaLuz,areaDaLuz:e.areaDaLuz,corDaNevoa:{value:new W}},r=e=>new h1({uniforms:n,defines:{TANQUE:+!!e,FONTES:SR},transparent:!0,depthWrite:!1,vertexShader:`
        varying vec3 vPonto;
        void main() {
          vPonto = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * viewMatrix * vec4(vPonto, 1.0);
        }`,fragmentShader:`
        uniform float relogio;
        uniform vec3 fontes[FONTES];
        uniform sampler2D mapaDaLuz;
        uniform vec4 areaDaLuz;
        uniform vec3 corDaNevoa;
        varying vec3 vPonto;
        ${_R}
        float altura(vec2 p) {
          float h = agOnda(p, relogio) * 0.028;
          for (int i = 0; i < FONTES; i++) {
            float d = distance(p, fontes[i].xy);
            h += sin(d * 8.0 - relogio * 9.0) * exp(-d * 0.75) * fontes[i].z * 0.05;
          }
          return h;
        }
        void main() {
          vec2 p = vPonto.xz;
          float e = 0.05;
          float h = altura(p);
          vec3 n = normalize(vec3(h - altura(p + vec2(e, 0.0)), e, h - altura(p + vec2(0.0, e))));
          vec3 olho = cameraPosition - vPonto;
          float longe = length(olho);
          vec3 v = olho / longe;
          float raso = 0.03 + 0.97 * pow(1.0 - max(dot(v, n), 0.0), 5.0);
          vec4 mapa = texture2D(mapaDaLuz, (p - areaDaLuz.xy) * areaDaLuz.zw);
          float forca = mapa.r * mapa.r * 2.5;
          float jardim = smoothstep(10.0, 12.0, abs(vPonto.x));
          // Onde o reflexo bate no teto: ali há painel aceso, gesso ou céu.
          vec3 r = reflect(-v, n);
          vec2 q = p + r.xz * (${gR.toFixed(1)} - vPonto.y) / max(r.y, 0.08);
          vec2 m = abs(vec2(mod(q.x + 4.0, 8.0) - 4.0, mod(q.y, 4.0) - 2.0));
          float painel = (1.0 - smoothstep(0.55, 0.75, max(m.x, m.y))) * (1.0 - step(10.0, abs(q.x)));
          vec3 teto = vec3(0.4, 0.56, 0.54) * (0.15 + forca * 0.7) + vec3(1.5, 1.6, 1.5) * painel * (0.1 + min(forca, 1.0));
          vec3 noite = vec3(0.012, 0.03, 0.075) + vec3(0.1, 0.5, 0.55) * forca * 0.35;
          vec3 reflexo = mix(teto, noite, jardim);
          vec3 corpo = TANQUE == 1 ? vec3(0.004, 0.05, 0.055) : mix(vec3(0.05, 0.34, 0.33), vec3(0.01, 0.13, 0.2), jardim);
          corpo *= 0.16 + forca * 0.9;
          float crista = smoothstep(0.03, 0.09, abs(h));
          vec3 cor = mix(corpo, reflexo, raso) + vec3(0.5, 0.75, 0.72) * crista * (0.05 + forca * 0.35);
          float a = mix(TANQUE == 1 ? 0.9 : 0.46, 1.0, raso);
          float nevoa = smoothstep(9.0, 42.0, longe);
          gl_FragColor = vec4(mix(cor, corDaNevoa * (0.1 + 0.9 * clamp(forca * 1.6, 0.0, 1.0)), nevoa), min(1.0, a + crista * 0.3));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}),i=pL(`~P`).map(e=>e.centro).filter(e=>pR(e,[!1,!1])),a=r(!1),o=new U,s=[new K(xR(i.filter(e=>vL(e)===0)),a),new K(xR(i.filter(e=>vL(e)===1)),a),new K(xR(pL(`T`).map(e=>fL(e.coluna,e.linha))),r(!0))];s.forEach((e,t)=>{e.position.y=hR,e.renderOrder=2+t}),o.add(...s);let c=[1,1,1],l=!0;return{grupo:o,corDaNevoa:n.corDaNevoa.value,nivel:c,atualizar(e,n,r,i){vR.value=n,[+!r[0],+!r[1],r[0]&&r[1]?0:1].forEach((t,n)=>{c[n]=l?t:Math.max(t,c[n]-e*(n===2?.16:.22)),t>c[n]&&(c[n]=t);let r=n===2?-1.75:bL-.02;s[n].position.y=r+(hR-r)*c[n],s[n].visible=c[n]>.01}),l=!1,yR.value.set(c[0],c[1],c[2]);for(let e=0;e<SR;e++){let n=i[e];t[e].set(n?.x??0,n?.z??0,n?.forca??0)}}}}var wR=cL.length,TR=uL.minX,ER=e=>Math.abs(e.x)>12&&e.z>-8&&e.z<2,ez={teto:gR,fundo:!0,tom:`mix(vec3(0.86, 1.0, 0.95), vec3(0.3, 0.85, 1.0), smoothstep(10.0, 12.5, abs(vLuzPonto.x)) * step(-8.0, vLuzPonto.z) * step(vLuzPonto.z, 2.0))`,minimo:`vec3(0.04, 0.062, 0.066)`},tz=new W(`#e9eee6`),nz=new W(`#cfdad2`),rz=new W(`#9fd3cb`),iz=new W(`#2f7f93`),az=new W(`#5f9a9c`),oz=new W(`#dfe6df`);function sz(){let[e,t,n,r]=[[],[],[],[]];function i(i,a,o,s){let c=new H(...a).cross(new H(...o)).normalize();for(let[l,u]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){let d=[0,1,2].map(e=>i[e]+a[e]*l+o[e]*u);e.push(...d),t.push(c.x,c.y,c.z),r.push(s.r,s.g,s.b);let f=nL;Math.abs(c.y)>.5?n.push(d[0]/f,d[2]/f):n.push((Math.abs(c.x)>Math.abs(c.z)?d[2]:d[0])/f,d[1]/f)}}function a(e,t,n,r,a,o,s,c){let l=a-r;l<=0||s<=o||i(t?[t>0?r:a,o,n]:[n,o,e>0?a:r],[t*l,0,-e*l],[0,s-o,0],c)}let o=(e,t,n,r,a,o)=>i([e,a,t],[0,0,r-t],[n-e,0,0],o);return{quadra:i,parede:a,chao:o,teto:(e,t,n,r,a,o)=>i([e,a,t],[n-e,0,0],[0,0,r-t],o),bloco:function(e,t,n,r,i,s,c,l=c){a(1,0,r,n,s,t,i,c),a(-1,0,e,n,s,t,i,c),a(0,1,s,e,r,t,i,c),a(0,-1,n,e,r,t,i,c),o(e,n,r,s,i,l)},geometria:function(){let i=new wf;return i.setAttribute(`position`,new G(e,3)),i.setAttribute(`normal`,new G(t,3)),i.setAttribute(`uv`,new G(n,2)),i.setAttribute(`color`,new G(r,3)),i}}}var cz=[5,16].flatMap(e=>[{c:e,l:4,largo:1,emX:!0},{c:e,l:9,largo:2,emX:!0},{c:e,l:15,largo:1,emX:!0},{c:e,l:18,largo:1,emX:!0}]).concat([2,18].flatMap(e=>[{c:e,l:6,largo:2,emX:!1},{c:e,l:12,largo:2,emX:!1}])),lz=(e,t)=>cz.some(n=>e>=n.c&&t>=n.l&&e<n.c+(n.emX?1:n.largo)&&t<n.l+(n.emX?n.largo:1)),uz=(e,t)=>dL(e,t)===`#`,dz=e=>TR+e*2,fz=(e,t)=>({x:dz(e)+1,z:dz(t)+1}),pz=[[1,0],[-1,0],[0,1],[0,-1]];function mz(e,t,n,r,i){let a=e/2,o=new pg;o.moveTo(-a,i),o.lineTo(-a,n);for(let e=1;e<=24;e++){let t=Math.PI*(1-e/24);o.lineTo(Math.cos(t)*a,n+Math.sin(t)*r)}return o.lineTo(a,i),o.closePath(),new w_(o,{depth:t,bevelEnabled:!1,curveSegments:1}).translate(0,0,-t/2)}function hz(e,t){let n=e.index?e.toNonIndexed():e,r=n.getAttribute(`position`).count;return n.setAttribute(`color`,new G(Array.from({length:r},()=>[t.r,t.g,t.b]).flat(),3)),n}function gz(){let e=cz.map(({c:e,l:t,largo:n,emX:r})=>{let i=mz(n*2,2,n===2?1.45:1.9,n===2?1.85:1,6.1),[a,o]=r?[dz(e)+1,dz(t)+n]:[dz(e)+n,dz(t)+1];return(r?i.rotateY(Math.PI/2):i).translate(a,0,o)}),{xs:t,z:n}=EL,r=[-10,...t.flatMap(e=>[e-.25,e+.25]),10];for(let t=0;t<r.length;t+=2){let[i,a]=[r[t],r[t+1]];e.push(mz(a-i,2,1.9,1.5,gR+.1).translate((i+a)/2,0,n))}for(let t of e)lx(t,nL);return e.map(e=>hz(e,tz))}function _z(e,t){for(let n=0;n<wR;n++)for(let r=0;r<wR;r++){if(uz(r,n))continue;let i=dL(r,n),[a,o,s,c]=[dz(r),dz(n),dz(r+1),dz(n+1)],l=fz(r,n),u=i===`T`?0:CL(l),d=ER(l)?6:gR;i!==`T`&&e.chao(a,o,s,c,u,u<0?rz:nz),d===4.2&&!lz(r,n)&&t.teto(a,o,s,c,gR,oz);for(let[t,i]of pz){let l=t>0?s:t<0?a:i>0?c:o,[f,p]=t?[o,c]:[a,s],m=dL(r+t,n+i);if(m===`#`)e.parede(-t,-i,l,f,p,u,.9,u<0?rz:tz),e.parede(-t,-i,l,f,p,.9,1.05,iz),e.parede(-t,-i,l,f,p,1.05,d,tz);else if(u<0&&m!==`T`&&CL(fz(r+t,n+i))===0){e.parede(-t,-i,l,f,p,u,0,iz);let n=(e,t,n)=>e>0?[n,n+.3]:e<0?[t-.3,t]:[t,n],[[r,d],[m,h]]=[n(t,a,s),n(i,o,c)];e.bloco(r,0,m,d,.02,h,iz)}}}}function vz(e){let{minX:t,maxX:n,minZ:r,maxZ:i,rampa:a,escada:o,topo:s}=SL,c=n-t;e.quadra([t,xL,a],[0,bL-xL,i-a],[c,0,0],az),e.chao(t,o,n,a,xL,az);let[l,u]=[(o-s)/9,-xL/9];for(let r=0;r<9;r++){let i=o-r*l;e.parede(0,1,i,t,n,xL+r*u,xL+(r+1)*u,iz),e.chao(t,i-l,n,i,xL+(r+1)*u,rz)}e.chao(t,r,n,s,0,nz),e.parede(1,0,t,r,i,xL,0,az),e.parede(-1,0,n,r,i,xL,0,az);for(let[r,a]of[[t,-2],[2,n]])e.parede(0,-1,i,r,a,bL,0,iz);for(let t of iR)e.bloco(t.minX,0,t.minZ,t.maxX,t.altura,t.maxZ,tz,iz);e.bloco(-.08,bL,i,.08,hR+.03,4,iz),e.bloco(-2,bL,i,2,hR+.03,i+.16,iz);for(let t of EL.xs)e.bloco(t-.25,0,EL.z-1,t+.25,1.95,EL.z+1,tz)}function yz(){return pL(`P`).filter(e=>!ER(e.centro)).flatMap(({centro:{x:e,z:t}})=>{let n=CL({x:e,z:t}),r=new mh(.38,.38,gR-n,24,1,!0).translate(e,(gR+n)/2,t),i=r.getAttribute(`uv`);for(let e=0;e<i.count;e++)i.setXY(e,i.getX(e)*2,i.getY(e)*(gR-n)/nL);return[hz(r,tz),hz(new mh(.44,.44,.3,24).translate(e,n+.15,t),iz),hz(new mh(.72,.4,.45,24).translate(e,gR-.22,t),tz)]})}var bz=[-1,1].flatMap(e=>[{x:e*15,z:1,altura:3.1,raio:1.9},{x:e*19.1,z:-6.9,altura:2.2,raio:1.15},{x:e*19.4,z:-4.9,altura:1.25,raio:.6},{x:e*12.6,z:-7.3,altura:1.5,raio:.7},{x:e*19.3,z:1.3,altura:1.7,raio:.85}]),xz=[...[-16,-8,0,8,16].flatMap(e=>Array.from({length:10},(e,t)=>-18+t*4).flatMap(t=>{let[n,r]=[Math.floor((e-TR)/2),Math.floor((t-.1-TR)/2)];return uz(n,r)||lz(n,r)||ER({x:e,z:t})?[]:[{x:e,z:t,tipo:e===0&&t<-8?`tanque`:`painel`}]})),...bz.filter(e=>e.raio>1).map(({x:e,z:t,raio:n})=>({x:e-Math.sign(e)*n*.45,z:t-Math.sign(t)*n*.45,tipo:`cogumelo`}))];function Sz(e,t){let n=dL(Math.floor((e-TR)/2),Math.floor((t-TR)/2));if(n===`#`)return!1;if(n!==`P`)return!0;let[r,i]=[Math.floor(e/2)*2+1,Math.floor(t/2)*2+1];return Math.hypot(e-r,t-i)>.36}function Cz(){let e=new wf,t=[];for(let e of[-1,1]){let[n,r]=e<0?[-20,-12]:[12,20];for(let[e,i]of[[n,-8],[r,-8],[r,2],[n,-8],[r,2],[n,2]])t.push(e,6,i)}e.setAttribute(`position`,new G(t,3));let n=[];for(let e=0;e<260;e++){let t=t=>{let n=Math.sin(e*91.7+t*47.3)*43758.5453;return n-Math.floor(n)};n.push((e%2?1:-1)*(12.1+t(1)*7.8),5.95-t(2)*.2,-7.9+t(3)*9.8)}let r=new wf;r.setAttribute(`position`,new G(n,3));let i=[-1,1].map(e=>{let t=new K(new ph(.9,40).rotateX(Math.PI/2),new lp({color:new W(1.1,1.25,1.3),fog:!1}));return t.position.set(e*17,5.92,-4.6),t});return[new K(e,new lp({color:`#04091a`,side:2,fog:!1})),new ih(r,new Em({color:`#cfe6ff`,size:.045,fog:!1})),...i]}var wz=12,Tz=(e,t,r)=>t?1-Math.round(Math.max(0,1-n(e,t)/wz)*(r?4:2))*.2:1;function*Ez(){let e=new U,[t,n]=[sz(),sz()];_z(t,n),yield,vz(t);let r=g9([t.geometria(),...gz(),...yz()].map(e=>{for(let t of Object.keys(e.attributes))[`position`,`normal`,`uv`,`color`].includes(t)||e.deleteAttribute(t);return e}),!1);if(!r)throw Error(`Não consegui juntar as peças da piscina.`);yield;let i=yield*fO({min:TR,lado:wR*2,porMetro:3,aberto:Sz,claraboia:[0,0,0,0]},xz,()=>.5);yield;let a=bR(rD(sL({envMapIntensity:.55}),i.luz,ez)),o=bR(rD(new _1({vertexColors:!0,roughness:.95}),i.luz,ez));Object.assign(o,{mapaDaLuz:i.luz.mapaDaLuz.value}),yield;let s=xz.filter(e=>e.tipo!==`cogumelo`),c=new ym(new dh(1.36,.05,1.36),rD(J(`#c3cfc9`,{roughness:.4}),i.luz,ez),s.length),l=new ym(new n1(1.2,1.2).rotateX(Math.PI/2),new lp,s.length),u=new xl;s.forEach((e,t)=>{c.setMatrixAt(t,u.makeTranslation(e.x,gR-.015,e.z)),l.setMatrixAt(t,u.makeTranslation(e.x,gR-.045,e.z)),l.setColorAt(t,new W(1,1,1))});let d=CR(i.luz);e.add(new K(r,a),new K(n.geometria(),o),c,l,d.grupo,...Cz());let f=new h0(`#bfe6e0`,`#6f9a98`,.7),p=new iv(`#e4fff8`,0,8,2),m=new Float32Array(xz.length).fill(1),h=new W,g=!0,_=1,v=.5,y=null;function b(e){let{modo:t,pos:n}=e.entidade;_=y?.14:t===`perseguindo`?.6:1;let r=y??(t===`ausente`||t===`vencida`?null:n);xz.forEach((n,i)=>{let a=(n.tipo===`cogumelo`?.85:n.tipo===`tanque`&&!e.resolvido?.4:1)*_*(n.tipo===`cogumelo`?1:Tz(n,r,y!==null||t===`perseguindo`)),o=a-m[i];m[i]=g||y||Math.abs(o)<.041?a:m[i]+Math.sign(o)*.04}),g=!1,y=null,i.compor(m)&&(s.forEach((e,t)=>l.setColorAt(t,h.setRGB(1.35,1.55,1.48).multiplyScalar(.03+m[t]))),l.instanceColor.needsUpdate=!0)}return{grupo:e,luzes:[f,p],luz:i.luz,agua:d,luzNoJogador:()=>v,assustar:e=>void(y={x:e.x,z:e.z}),atualizar(t,n,r,a){let{x:o,z:c}=r.jogador.pos,l=o>100;e.visible=!l,b(r),d.atualizar(t,n,r.secos,a);let u=l?1:i.luzEm(o,c);v+=(u-v)*Math.min(1,t*5),f.intensity=l?.9:.1+.55*Math.min(1,v);let[h,g]=[-1,36];s.forEach((e,t)=>{let n=(e.x-o)**2+(e.z-c)**2;n<g&&([h,g]=[t,n])});let _=s[h],y=_&&p.position.x===_.x&&p.position.z===_.z;p.intensity+=((y?2.4*m[h]:0)-p.intensity)*Math.min(1,t*6),_&&!y&&p.intensity<.05&&p.position.set(_.x,gR-.4,_.z)}}}var eB=3;function tB(){let e=fS(),{grupo:t}=e;t.visible=!1;let r=0,i=1,a=0;return{grupo:t,onda:()=>t.visible?.45+.55*r:0,atualizar(o,s,c){let u=c.entidade,d=u.modo===`vencida`,f=!t.visible;if(t.visible=u.modo!==`ausente`&&c.zona===`fora`,!t.visible)return;a=d?f?1:Math.min(1,a+o*.18):0;let p=d?{x:-3.8,z:-12.6}:u.pos,[m,h]=[p.x-t.position.x,p.z-t.position.z],g=f||!d&&n(p,t.position)>eB?1:Math.min(1,o*(d?1.2:12));t.position.set(t.position.x+m*g,bL+(xL-bL)*a,t.position.z+h*g),t.rotation.y+=l(u.yaw,t.rotation.y)*(g===1?1:Math.min(1,o*6)),t.scale.setScalar(1-.38*a);let _=u.modo===`perseguindo`;r+=((_?1:d?0:.1)-r)*Math.min(1,o*3.2),i+=((_?0:u.modo===`desconfiada`?.72:1)-i)*Math.min(1,o*(_?4.5:1.4)),e.nadar(i),e.animar(a>=1?0:s,r)},bote(t,n,r,a){i=0,lS(e,t,n,r,a)}}}var nB=Math.PI/2,rB=-Math.PI/2,iB=[{texto:`DOIS DRENOS, lá no norte: OESTE à esquerda, LESTE à direita. Abra os dois.`,pos:t(-10,13),yaw:nB,altura:1.75},{texto:`Ele é CEGO. Ele OUVE. Na água, só AGACHADO.`,pos:t(10,13),yaw:rB,altura:1.75},{texto:`Porta amarela no canto SUDOESTE. Lá não entra água. Lá ele não entra.`,pos:t(-10,19),yaw:nB,altura:1.75},{texto:`TRAVOU? Atenda o TELEFONE vermelho, na sala do sudeste.`,pos:t(10,19),yaw:rB,altura:1.75},{texto:`BOIA: pegue uma, jogue longe, espere ele ir. Atravesse pelo OUTRO lado.`,pos:t(-10,6),yaw:nB,altura:1.75},{texto:`Correu na água, ele ouve de longe. No piso seco ele não sobe.`,pos:t(10,6),yaw:rB,altura:1.75},{texto:`DRENO OESTE: siga ao norte e entre no arco à ESQUERDA.`,pos:t(-10,-7),yaw:nB,altura:1.75},{texto:`DRENO LESTE: siga ao norte e entre no arco à DIREITA.`,pos:t(10,-7),yaw:rB,altura:1.75},{texto:`Abriu este? Agora o do outro lado. O lado seco já é seguro.`,pos:t(-20,-16),yaw:nB,altura:1.75},{texto:`Com os DOIS abertos o tanque seca. A saída fica no fundo dele, ao norte.`,pos:t(20,-16),yaw:rB,altura:1.75},{texto:`O armário 11 não existe. Eu tenho a chave dele.`,pos:t(20,6),yaw:rB,altura:1.75}],aB={tamanho:[1024,512],dreno:e=>[e*384,0,384,256],saida:[768,0,256,96],fundura:[768,96,256,80],regras:[768,176,256,336],chave:[0,256,128,128],numero:e=>[128+e%10*64,256+Math.floor(e/10)*64,64,64]},oB=[1,2,3,4,5,6,7,8,9,10,12,13,14,15],sB=()=>C8(aB.tamanho[0],aB.tamanho[1],e=>{e.textAlign=`center`,e.textBaseline=`middle`,[[`OESTE`,`◀`,`#1f5f78`],[`LESTE`,`▶`,`#8a4b1f`]].forEach(([t,n,r],i)=>{let a=i*384;e.fillStyle=`#e9efe6`,e.fillRect(a,0,384,256),e.fillStyle=r,e.fillRect(a+12,12,360,232),e.fillStyle=`#f2f6ee`,e.font=`bold 62px Arial`,e.fillText(`DRENO`,a+192,62),e.font=`bold 84px Arial`,e.fillText(t,a+192,140,330),e.font=`bold 54px Arial`,e.fillText(i?`△ ${n}`:`${n} ○`,a+192,210)}),e.fillStyle=`#17603f`,e.fillRect(768,0,256,96),e.fillStyle=`#eefbea`,e.font=`bold 66px Arial`,e.fillText(`SAÍDA`,896,52,230),e.fillStyle=`#e9efe6`,e.fillRect(768,96,256,80),e.fillStyle=`#1c2a33`,e.font=`bold 40px Arial`,e.fillText(`FUNDO`,896,138,230),e.fillStyle=`#e9efe6`,e.fillRect(768,176,256,336),e.fillStyle=`#1f5f78`,e.fillRect(780,188,232,54),e.fillStyle=`#f2f6ee`,e.font=`bold 34px Arial`,e.fillText(`REGRAS`,896,217),e.fillStyle=`#1c2a33`,e.font=`bold 25px Arial`,[`1. NÃO CORRA`,`2. NÃO GRITE`,`3. NÃO MERGULHE`,`4. ELE ESTÁ`,`DESCANSANDO`].forEach((t,n)=>e.fillText(t,896,282+n*44,226)),e.fillStyle=`#d6cfae`,e.fillRect(0,256,128,128),e.fillStyle=`#7b1f1f`,e.font=`bold 84px Arial`,e.fillText(`11`,64,324),oB.forEach((t,n)=>{let[r,i]=aB.numero(n);e.fillStyle=`#dfe5dc`,e.fillRect(r,i,64,64),e.fillStyle=`#1c2a33`,e.font=`bold 40px Arial`,e.fillText(String(t),r+32,i+34)})}),cB=(e,t,n,r,i,a,o)=>uN(t,n,e,aB.tamanho).rotateY(o).translate(r,i,a);function lB(e,t){let n=EN([new a1(.27,.028,10,32),...[0,1,2].map(e=>new mh(.014,.014,.52,8).rotateZ(e*Math.PI/3)),new mh(.05,.05,.08,14).rotateX(Math.PI/2)]),r=J(`#b3241c`,{roughness:.35}),i=gL.valvulas.map(({x:i},a)=>{let o=e.em(i,-20);o.cil(.13,.13,gR,`#5f7f80`,-.5,gR/2,.2),o.cil(.13,.13,1,`#5f7f80`,0,1.2,.2,`liso`,[0,0,Math.PI/2]),o.cil(.13,.13,1.2,`#5f7f80`,.5,.6,.2);for(let[e,t]of[[-.5,.35],[-.5,2.4],[.5,.35],[-.28,1.2],[.28,1.2]])o.cil(.17,.17,.06,`#48605f`,e,t,.2,`liso`,Math.abs(e)<.4?[0,0,Math.PI/2]:void 0);o.cil(.035,.035,.3,`#8a8f86`,0,1.2,.36,`liso`,[Math.PI/2,0,0]),o.cil(.1,.1,.04,`#e9efe6`,.02,1.62,.3,`liso`,[Math.PI/2,0,0]),t.push(cB(aB.dreno(a),1.2,.8,i+.4,2.45,-19.96,0));let s=new K(n,r);return s.position.set(i,1.2,-19.48),s});t.push(cB(aB.dreno(0),.96,.64,-9.97,2.5,-10.9,Math.PI/2),cB(aB.dreno(1),.96,.64,9.97,2.5,-10.9,-Math.PI/2));let a=[-1,-1];return{volantes:i,atualizar(e,t){i.forEach((n,r)=>{let i=+!!t[r];a[r]=a[r]<0?i:a[r]+(i-a[r])*Math.min(1,e*1.6),n.rotation.z=-a[r]*Math.PI*3})}}}function uB(e,t,n){let[r,i,a]=[1.75,120,12],o=[],s=[];for(let c=0;c<=i;c++){let l=c/i,u=n*(l*r*Math.PI*2+Math.PI*.5),d=gR+.2+(hR+.16-gR)*(l-.055*Math.sin(l*Math.PI));for(let n=0;n<=a;n++){let r=n/a*Math.PI,l=.92-Math.cos(r)*.4;if(o.push(e+Math.sin(u)*l,d-Math.sin(r)*.32+.12,t+Math.cos(u)*l),c<i&&n<a){let e=c*(a+1)+n;s.push(e,e+a+1,e+1,e+1,e+a+1,e+a+2)}}}let c=new wf;return c.setAttribute(`position`,new G(o,3)),c.setIndex(s),c.computeVertexNormals(),c}function dB(){let e=[`#d9638f`,`#3d7fc4`];return wL.flatMap(({x:t,z:n},r)=>{let i=new K(new ph(1.45,32).rotateX(Math.PI/2),new lp({color:`#020505`}));return i.position.set(t,gR-.008,n),[new K(uB(t,n,r?-1:1),J(e[r],{roughness:.16,side:2})),i]})}function fB(e){let t=e.em(TL.x,TL.z),[n,r]=[`#2d5560`,`#3f727c`];t.cil(.07,.07,gR,n,0,gR/2,0);for(let e=0;e<20;e++){let i=e*.42,a=.2+e*gR/20,o=new mh(.95,.95,.04,6,1,!1,i,.46);t.peca(o,r,0,a,0);let s=i+.23;t.cil(.012,.012,.9,n,Math.sin(s)*.9,a+.45,Math.cos(s)*.9)}let i=Array.from({length:20},(e,t)=>new H(Math.sin(t*.42+.23)*.9,1.1+t*gR/20,Math.cos(t*.42+.23)*.9)).filter(e=>e.y<gR);t.peca(new o1(new Eh(i),90,.022,6),n,0,0,0);let a=new K(new ph(1.15,32).rotateX(Math.PI/2),new lp({color:`#010304`}));return a.position.set(TL.x,gR-.008,TL.z),a}function pB(){let e=P(303),t=[],n=[],r=(e,t)=>{let n=e.getAttribute(`position`),r=new Float32Array(n.count*3);for(let e=0;e<n.count;e++)t(n.getX(e),n.getY(e),n.getZ(e),e).toArray(r,e*3);return e.setAttribute(`color`,new uf(r,3)),e},[i,a,o]=[new W(`#b9c9c4`),new W(`#5a2f6b`),new W(`#d9b8d6`)];for(let{x:s,z:c,altura:l,raio:u}of bz){let d=bL,[f,p]=[(e()-.5)*.12*l,(e()-.5)*.12*l],m=u>1.5?.38:u*.2,h=new e1([[1.25,0],[.9,.12],[.72,.5],[.8,.86],[1.1,1]].map(([e,t])=>new V(e*m,t*(l-d))),20);t.push(r(h.translate(s,d,c),()=>i));let g=new e1([[1,-.02],[1.02,.03],[.94,.17],[.72,.32],[.4,.42],[0,.45]].map(([e,t])=>new V(e*u,t*u)),36),_=e()*10;t.push(r(g.translate(s+f,l,c+p),(e,t,n)=>Math.sin(e*5/u+_)*Math.sin(n*5/u-_)+Math.sin(t*11/u)*.2>.62?o:a));let v=new r1(m*.8,u*.99,72,3).rotateX(Math.PI/2);n.push(r(v.translate(s+f,l-.015,c+p),(e,t,n,r)=>{let i=Math.hypot(e-s-f,n-c-p)/u,a=r%2?1:.55;return new W(.25,1.15,1.05).multiplyScalar((1.15-i*.75)*a)}))}let s=[];for(let t=0;t<22;t++){let n=t%2?1:-1,r=new ph(.18+e()*.3,18,e()*6,5.7).rotateX(-Math.PI/2);s.push(r.translate(n*(12.5+e()*7),0,-7.5+e()*9))}let c=new wf;c.setAttribute(`position`,new G(Array.from({length:70},(t,n)=>[(n%2?1:-1)*(12.4+e()*7.2),.2+e()*2.6,-7.6+e()*9.2]).flat(),3));let l=new K(EN(s),J(`#1f5a44`,{roughness:.5,side:2}));return l.name=`regias`,[new K(EN(t),J(`#ffffff`,{vertexColors:!0,roughness:.5,side:2})),new K(EN(n),new lp({vertexColors:!0})),l,new ih(c,new Em({color:`#8dffe4`,size:.05,transparent:!0,opacity:.8,depthWrite:!1}))]}function mB(e,t){let{armarios:n,banco:r}=nR,i=(n.maxX-n.minX)/oB.length;oB.forEach((r,a)=>{let o=n.maxX-i*(a+.5),s=e.em(o,n.maxZ,Math.PI),c=a%2?`#6fa7a6`:`#c77f93`;s.caixa(i-.012,1.9,.44,c,0,.95,.22);let l=a===4||a===10;if(l?s.caixa(i-.05,1.36,.02,`#0a1213`,0,.75,.448):s.caixa(i-.05,1.78,.02,c,0,.96,.448),l&&s.caixa(.02,1.36,i-.05,c,-i/2+.03,.75,.44+i/2),!l)for(let e=0;e<4;e++)s.caixa(i*.5,.012,.012,`#233b3e`,0,1.62-e*.045,.462);l||s.bola(.018,`#c9d2ca`,i*.32,.98,.47),t.push(cB(aB.numero(a),.2,.2,o,l?1.66:1.32,n.maxZ-.462,Math.PI))});let a=e.em((r.minX+r.maxX)/2,(r.minZ+r.maxZ)/2);for(let e of[-.13,0,.13])a.caixa(r.maxX-r.minX,.045,.1,`#a8794a`,0,.43,e,`madeira`);for(let e of[-1.6,0,1.6])a.caixa(.06,.4,.34,`#48605f`,e,.2,0);a.caixa(.7,.05,.36,`#c9d6cf`,-1.1,.48,0,`estofado`,[0,.2,0]);for(let e of[-1,1])a.caixa(.075,.025,.19,`#d9638f`,.9+e*.06,.013,-.45,`liso`,[0,e*.12,0])}function hB(e){for(let t=0;t<4;t++){let n=e.em(-18.6+t*1.7,20,Math.PI);n.cil(.02,.02,1.3,`#8a9a98`,0,1.65,.06),n.cil(.02,.02,.3,`#8a9a98`,0,2.3,.2,`liso`,[Math.PI/2,0,0]),n.cil(.03,.1,.07,`#8a9a98`,0,2.27,.35);for(let e of[-1,1])n.cil(.045,.045,.04,e<0?`#a33`:`#36a`,e*.12,1.1,.05,`liso`,[Math.PI/2,0,0]);n.caixa(.03,2,.9,`#7fb0ac`,.85,1.1,.45)}}function gB(){let e=(e,t,[n,r])=>EN(Array.from({length:8},(i,a)=>{let o=new a1(e,t,12,6,Math.PI/4).rotateZ(a*Math.PI/4).rotateX(Math.PI/2),s=new W(a%2?n:r);return o.setAttribute(`color`,new G(Array.from({length:o.getAttribute(`position`).count},()=>[s.r,s.g,s.b]).flat(),3)),o})),t=[[`#d9638f`,`#efe9d8`],[`#3d7fc4`,`#efe9d8`],[`#d8a53a`,`#efe9d8`]];return new K(EN(gL.boias.flatMap(({x:n,z:r},i)=>[0,1,2,3].map(a=>e(.33,.095,t[(a+i)%3]).rotateY(a*1.3+i).translate(n+Math.sin(a*2+i)*.03,.1+a*.18,r+Math.cos(a*3)*.03)))),J(`#ffffff`,{vertexColors:!0,roughness:.24}))}function _B(){let e=new a1(.33,.095,12,40).rotateX(Math.PI/2),t=e.getAttribute(`position`),n=new Float32Array(t.count*3),[r,i]=[new W(`#e2486f`),new W(`#f6f1e2`)];for(let e=0;e<t.count;e++)(Math.floor((Math.atan2(t.getZ(e),t.getX(e))+Math.PI)/Math.PI*4)%2?r:i).toArray(n,e*3);e.setAttribute(`color`,new uf(n,3));let a=new K(e,J(`#ffffff`,{vertexColors:!0,roughness:.2}));return a.visible=!1,a}function vB(){let[e,t]=[[],[]],n=(n,r,i,a,o=1)=>{let s=new W(a),c=e=>[Math.cos(e)*n,i,-Math.sign(Math.sin(e))*Math.abs(Math.sin(e))**o*r];for(let n=0;n<40;n++){e.push(0,i,0,...c(n/40*Math.PI*2),...c((n+1)/40*Math.PI*2));for(let e=0;e<3;e++)t.push(s.r,s.g,s.b)}};n(4.6,2.9,0,`#0a2326`,1.5),n(4.3,2.6,.01,`#dfeee6`,1.5),n(2,2,.02,`#0f5a5a`),n(1.8,1.8,.03,`#2fb5a4`),n(.8,.8,.04,`#020607`),n(.22,.22,.05,`#ffffff`);let r=new wf;r.setAttribute(`position`,new G(e,3)),r.setAttribute(`color`,new G(t,3));let i=new K(r,new lp({vertexColors:!0,fog:!1}));return i.name=`olho`,i.layers.set(1),i.position.set(0,hR+.03,-12.6),i}function yB(e,t){eP(e.em(0,-20),`#7f9a96`,`#3f5c5c`);let n=new K(uN(1.2,.45,aB.saida,aB.tamanho),new lp({map:t}));return n.position.set(0,2.6,-19.96),{placa:n,atualizar(e,t){n.material.color.setScalar(t?1.6+.15*Math.sin(e*1.4):.35)}}}function*bB(e){let t=new U,n=fM(),r=sB(),i=[],a=lB(n,i),o=yB(n,r);i.push(cB(aB.regras,.9,1.18,-9.97,1.85,16.9,Math.PI/2),cB(aB.regras,.9,1.18,9.97,1.85,16.9,-Math.PI/2),...[-4,4].map(e=>cB(aB.fundura,.8,.25,e,.55,-7.91,0)));let s=fB(n);yield,mB(n,i),hB(n);let c=n.em(gL.telefone.x,12.42);tP(c,`#6d8f8c`),EP(c),eP(n.em(-20,gL.portaAmarela.z,Math.PI/2),`#d9b42c`,`#5b4124`);let{x:l,z:u}=gL.lembranca,d=n.em(l,u);d.cil(.2,.2,.05,`#a8794a`,0,.5,0,`madeira`);for(let e=0;e<3;e++)d.cil(.018,.022,.5,`#48605f`,Math.sin(e*2.1)*.13,.25,Math.cos(e*2.1)*.13);let f=new K(EN([uN(.17,.17,aB.chave,aB.tamanho).rotateX(-Math.PI/2+.25).translate(0,.56,.03)]),new _1({map:r,roughness:.5,emissive:`#ffffff`,emissiveMap:r,emissiveIntensity:.35}));f.position.set(l,0,u),yield;let{mapa:p,tamanho:m,recorte:h}=mN(iB),g=new K(EN(iB.map((e,t)=>uN(1.8,.9,h(t),m).rotateY(e.yaw).translate(e.pos.x+Math.sin(e.yaw)*.014,e.altura,e.pos.z+Math.cos(e.yaw)*.014))),new _1({map:p,transparent:!0,depthWrite:!1,roughness:.9,polygonOffset:!0,polygonOffsetFactor:-4}));yield;let _=pB(),v=_.find(e=>e.name===`regias`);yield;let y=uP();yield;let b=_B(),x=new U;x.add(n.construir(),new K(EN(i),new _1({map:r,roughness:.4})),o.placa,...a.volantes,...dB(),s,..._,gB(),b,f,g,vB()),t.add(x,y.grupo);let S=0;return{grupo:t,atualizar(e,t,n,r){let i=n.zona===`fundos`;if(x.visible=!i,y.grupo.visible=i,i)return y.atualizar(t);if(a.atualizar(e,n.secos),o.atualizar(t,n.resolvido),f.visible=!n.lembranca,v.position.y=bL+.02+(hR+.012-bL-.02)*Math.min(r[0],r[1]),b.visible=n.boia!==null,S=n.boia?S+e:0,!n.boia)return;let s=Math.max(0,1.6-S*S*6);b.position.set(n.boia.x,hR+.03+s+Math.sin(t*2.1)*.02,n.boia.z),b.rotation.set(Math.sin(t*1.7)*.07,t*.3,Math.cos(t*1.4)*.07)}}}var xB=new W(`#5f8f8b`),SB=new W(`#0c2a40`),CB=new W(`#756628`);function wB(){let e=new rd,t=(e,t,n)=>new lp({color:new W(e,t,n),side:1}),n=t(.34,.42,.4);e.add(new K(new dh(8,4,8),[n,n,t(.42,.5,.48),t(.06,.24,.24),n,n]));let r=new K(new n1(1.4,1.4).rotateX(Math.PI/2),new lp({color:new W(6,7,6.6)}));return r.position.y=1.9,e.add(r),{cena:e,forca:.6}}function*TB(e,t){let n=new rd,r=new W(`#071312`),i=new nd(`#000000`,9,42);n.background=r,n.fog=i;let a=yield*Ez();yield;let o=yield*bB(e);yield;let s=tB();yield;let c=nE(t);c.grupo.visible=!1,yield;for(let e of[o.grupo,s.grupo,c.grupo])iD(e,a.luz,ez);n.add(a.grupo,...a.luzes,o.grupo,s.grupo,c.grupo);let l=wB(),u=[{x:0,z:0,forca:0},{x:0,z:0,forca:0},{x:0,z:0,forca:0}],d=new W,f=0,p=9,m=!0;return{scene:n,reflexo:l,terceira:e=>c.grupo.visible=e,bote(e,...t){a.assustar(e.position),s.bote(e,...t)},atualizar(t,r){let{jogador:h,zona:g,boia:_}=e;s.atualizar(t,r,e),o.atualizar(t,r,e,a.agua.nivel),c.atualizar(h,t,e.medo,r),f+=(e.chaoEm(h.pos)-f)*Math.min(1,t*9),c.grupo.position.y=f;let[v,y,b]=u;Object.assign(v,s.grupo.position.clone(),{forca:e.resolvido?0:s.onda()});let x=e.naAgua&&h.movendo?h.correndo?1:h.agachado?.15:.5:0;Object.assign(y,{x:h.pos.x,z:h.pos.z,forca:y.forca+(x-y.forca)*Math.min(1,t*4)}),p=_?p+t:0,Object.assign(b,{x:_?.x??0,z:_?.z??0,forca:_&&p>.5?.25+1.2*Math.exp(-(p-.5)):0}),a.atualizar(t,r,e,u);let S=Math.min(1,a.luzNoJogador()*1.4);d.copy(g===`fundos`?CB:ER(h.pos)?SB:xB),i.color.lerp(d,m?1:Math.min(1,t*1.5)),m=!1,a.agua.corDaNevoa.copy(i.color),n.environmentIntensity=l.forca*(.12+.88*S)}}}var EB=[`OESTE`,`LESTE`],eV=[`O BANHISTA. Os olhos não servem mais. Ele ouve a água se mexer.`,`Fraqueza: fora da água ele não vai. Agachado, a água quase não faz barulho. Uma boia jogada faz muito.`,`Ritual: abra os dois drenos, oeste e leste. Sem água no tanque não há onde nadar.`],tV={chegada:`Andar 3. Água morna, azulejo e eco. Abra os dois drenos, a noroeste e a nordeste. Não corra na água.`,volta:`Ainda falta um dreno. Agache para atravessar a água em silêncio.`,boia:`Você pegou uma boia. Olhe para a água e jogue: ele vai atrás do barulho.`,jogou:`A boia bate na água. Algo vira na direção dela.`,semAgua:`Não há água nessa direção.`,dreno:e=>`Dreno ${EB[e]} aberto. A água desse lado escorre: ali ele não entra mais. Falta um.`,venceu:`O tanque esvazia. Ele se debate, encolhe e para. Atrás do tanque há uma porta.`,trancada:`O tanque está cheio. A porta fica do outro lado.`,fundos:`Sala dos Fundos. Aqui não entra água.`,salvo:`A televisão chia. Progresso salvo.`,lembranca:`Lembrança: uma chave de armário com pulseira de borracha. Número 11. O armário 11 não existe.`,dicaDisponivel:`Ao longe, um telefone vermelho toca sem parar. Canto sudeste.`,fotoDoOlho:`Na foto, o fundo do tanque tem uma pupila. Ela olha para você.`,fotoDoBanhista:`Na foto dá para ver o que a água esconde: ele sorri para o lado errado.`,legendaSurgiu:`algo pesado entra na água, longe`,legendaGrito:`a água borbulha e algo urra`,legendaDreno:`um ralo engole a água com um ronco`,legendaTelefone:`um telefone toca`,rotulos:{valvula:e=>`Abrir o dreno ${EB[e]}`,boia:`Pegar uma boia`,jogar:`Jogar a boia na água`,telefone:`Atender o telefone`,portaAmarela:`Entrar pela porta amarela`,sairFundos:`Voltar para a piscina`,tv:`Salvar na televisão`,pista:`Ler o papel`,lembranca:`Pegar a chave`,saida:`Ir para o próximo andar`}};function nV(e,t,n){return t===`fundos`?{titulo:`Sala dos Fundos`,linhas:[{texto:`Leia os três papéis na parede`},{texto:`Porta de volta`,alvo:gL.portaFundos}]}:n?{titulo:`O tanque secou`,linhas:[{texto:`Porta no fundo do tanque, ao norte`,alvo:gL.saida}]}:{titulo:`Abra os drenos sem fazer barulho`,linhas:[0,1].filter(t=>!e.valvulas.includes(t)).map(e=>({texto:`Dreno ${EB[e]}`,alvo:gL.valvulas[e]}))}}var rV=(e,t,n,r,i)=>({id:e,rotulo:t,ponto:n,raio:r,usar:i}),iV=e=>({tipo:`mensagem`,texto:e}),aV=tV.rotulos;function oV(e){if(e.zona===`fundos`)return[rV(`sairFundos`,aV.sairFundos,gL.portaFundos,1.4,()=>e.irPara(`fora`)),rV(`tv`,aV.tv,gL.tvFundos,1.3,()=>[iV(tV.salvo),{tipo:`salvar`}]),...gL.pistasFundos.map((t,n)=>rV(`pista`,aV.pista,t,1,()=>function(e,t){return e.estado.pistas=[...new Set([...e.estado.pistas,t])].sort((e,t)=>e-t),[{tipo:`pista`,indice:t},iV(eV[t]),{tipo:`salvar`}]}(e,n)))];let t=e.estado.capturas>=N.capturasParaDica,n=[rV(`telefone`,aV.telefone,gL.telefone,1.5,()=>[{tipo:`som`,nome:`telefone`,pos:gL.telefone},iV(function(e,t){return e.valvulas.length===2?`"...secou... desça no tanque... a porta... vá..."`:t?`"...jogue a boia longe... espere ele ir... atravesse agachado..."`:e.valvulas.length?`"...falta um dreno... o lado seco é seguro..."`:`"...ele não enxerga... ele escuta... ande devagar na água..."`}(e.estado,t))]),rV(`portaAmarela`,aV.portaAmarela,gL.portaAmarela,1.6,()=>e.irPara(`fundos`))];return gL.valvulas.forEach((t,r)=>{e.secos[r]||n.push(rV(`valvula`,aV.valvula(r),t,1.6,()=>e.abrir(r)))}),!e.estado.comBoia&&!e.resolvido&&gL.boias.forEach(t=>n.push(rV(`boia`,aV.boia,t,1.5,()=>e.pegarBoia()))),e.lembranca||n.push(rV(`lembranca`,aV.lembranca,gL.lembranca,1.5,()=>function(e){return e.estado.lembranca=!0,[{tipo:`som`,nome:`pegar`},iV(tV.lembranca),{tipo:`salvar`}]}(e))),e.resolvido&&n.push(rV(`saida`,aV.saida,gL.saida,1.8,()=>[{tipo:`andarConcluido`}])),n}var sV={rondando:1.3,desconfiada:2.3,perseguindo:2.9},cV=4,lV=1.5,uV=(e,t)=>t!==null&&n(e.pos,t.ponto)<=t.alcance;function dV(e,t,r){if(t.isca)return{...e,modo:`indo_casa`,alvo:t.isca,semContato:0};if(uV(e,t.passos)){let r=e.modo===`perseguindo`||n(e.pos,t.passos.ponto)<6;return{...e,modo:r?`perseguindo`:`desconfiada`,alvo:t.passos.ponto,semContato:0}}if(e.modo===`indo_casa`)return{...e,modo:`rondando`,alvo:null};if(e.modo===`rondando`)return e.alvo&&n(e.pos,e.alvo)>.6?e:{...e,alvo:ok(t.grade,t.rng)};let i=e.semContato+r;return i<cV?{...e,semContato:i}:{...e,modo:`rondando`,alvo:null,semContato:0}}function fV(e,r,i){if(e.modo===`ausente`||e.modo===`vencida`)return e;let a=dV(e,r,i);if(!a.alvo)return a;let{caminho:s,recalcularEm:c}=a;for(((c-=i)<=0||!s.length||a.modo!==e.modo)&&(s=ik(r.grade,a.pos,a.alvo)??[],c=.4);s.length>1&&n(a.pos,s[0])<.2;)s=s.slice(1);let l=s[0];if(!l)return{...a,alvo:a.modo===`rondando`?null:a.alvo,caminho:s,recalcularEm:c};let u=n(a.pos,l),d=a.modo===`perseguindo`?sV.perseguindo:a.modo===`rondando`?sV.rondando:sV.desconfiada,f=Math.min(d*r.fatorVelocidade*i,u);if(f<1e-4)return{...a,caminho:s,recalcularEm:c};let p=t((l.x-a.pos.x)/u*f,(l.z-a.pos.z)/u*f);return{...a,pos:ut(a.pos,p,M.raio,r.caixas),yaw:o(a.pos,l),caminho:s,recalcularEm:c}}var pV=(e,t,r)=>e.modo===`perseguindo`&&n(e.pos,t)<lV&&pt(e.pos,t,r),mV=pL(`P`).filter(e=>CL(e.centro)===0).map(({centro:e})=>({tipo:`quina`,pos:e,raio:.4})),hV=.7,gV={correndoNaAgua:22,andandoNaAgua:7,correndoNoSeco:9},_V=12,vV=9,yV=9,bV=1,xV=14,SV=class{rng;id=`poolroom`;tema=`poolroom`;assinatura={som:`borbulha`,legenda:`algo se mexe na água`,pausa:5};temCamera=!0;tetoBaixo=!1;jogador;entidade=cF(gL.toca);medo=0;estado;zona=`fora`;boia=null;isca=null;avisou=!1;graca=0;surgeEm=N.surgeAposSegundos;encarando=0;proximoGrito=0;nivel=null;constructor(e,t){this.rng=e,this.estado=e9(t),this.zona=this.estado.achouFundos?`fundos`:`fora`,this.jogador=o9(this.acordarEm),this.resolvido?this.entidade={...this.entidade,modo:`vencida`}:this.estado.entidadeAtiva&&this.surgir([])}get resolvido(){return this.estado.valvulas.length===2}get lembranca(){return this.estado.lembranca}get olho(){return this.estado.olho}get aSalvo(){return this.zona===`fundos`}get secos(){return this.agua().secos}get grade(){return this.agua().grade}get naAgua(){return this.zona===`fora`&&pR(this.jogador.pos,this.secos)}get acordarEm(){return this.estado.achouFundos?gL.chegadaFundos:gL.nascimento}agua(){let e=[...this.estado.valvulas].sort().join(``);if(this.nivel?.chave!==e){let t=[0,1].map(e=>this.estado.valvulas.includes(e)),n=mR(t),r=t.every(Boolean)?uR:[...uR,...dR];this.nivel={chave:e,secos:t,margens:n,agua:mO(uL,n),caixas:r,grade:mO(uL,r)}}return this.nivel}caixas(){return this.agua().caixas}chaoEm(e){return CL(e)}tetoEm(){return 4}mirar(e,t){this.jogador=s9(this.jogador,e,t)}objetivo(){return nV(this.estado,this.zona,this.resolvido)}atualizar(e,t){let r=[];if(!this.avisou){let e=this.resolvido?tV.venceu:this.estado.valvulas.length?tV.volta:tV.chegada;r.push({tipo:`mensagem`,texto:e})}this.avisou=!0,this.moverJogador(e,t),this.graca=Math.max(0,this.graca-e),!this.resolvido&&this.entidade.modo===`ausente`&&(this.surgeEm-=e)<=0&&this.surgir(r),this.isca&&(this.isca.resta-=e)<=0&&(this.isca=this.boia=null),this.moverEntidade(e,r);let i=this.entidade.modo!==`ausente`&&this.entidade.modo!==`vencida`&&!this.aSalvo;return this.medo=h(this.medo,m(i?n(this.entidade.pos,this.jogador.pos)*1.3:1/0),e),r}moverJogador(e,n){let r=this.jogador.pos,i=this.naAgua,a=c9(this.jogador,n,e,this.caixas(),this.medo);if(!i)this.jogador=a;else{let e=t(r.x+(a.pos.x-r.x)*hV,r.z+(a.pos.z-r.z)*hV);this.jogador={...a,pos:e,velocidade:a.velocidade*hV}}}passos(){let{pos:e,movendo:t,correndo:n,agachado:r}=this.jogador;return this.aSalvo||this.graca>0||!t||r?null:this.naAgua?{ponto:e,alcance:n?gV.correndoNaAgua:gV.andandoNaAgua}:n?{ponto:e,alcance:gV.correndoNoSeco}:null}surgir(e){this.entidade={...cF(gL.toca),modo:`rondando`},this.graca=N.graca,this.estado.entidadeAtiva=!0,e.push({tipo:`entidadeSurgiu`},{tipo:`legenda`,texto:tV.legendaSurgiu,pos:gL.toca})}moverEntidade(e,t){let n=this.entidade.modo;if(n===`ausente`||n===`vencida`)return;let{margens:r,agua:i}=this.agua(),a=this.estado.capturas>=N.capturasParaDica?N.fatorAposDica:1;if(this.encarando=Math.max(0,this.encarando-e),this.proximoGrito-=e,this.entidade=fV(this.entidade,{passos:this.passos(),isca:this.isca?.ponto??null,caixas:r,grade:i,rng:this.rng,fatorVelocidade:this.encarando>0?.02:a},e),n!==`perseguindo`&&this.entidade.modo===`perseguindo`&&this.proximoGrito<=0){this.encarando=bV,this.proximoGrito=xV;let{pos:e}=this.entidade;t.push({tipo:`som`,nome:`urro`,pos:e},{tipo:`legenda`,texto:tV.legendaGrito,pos:e})}!this.aSalvo&&this.graca<=0&&this.encarando<=0&&pV(this.entidade,this.jogador.pos,uR)&&this.capturar(t)}capturar(e){this.estado.capturas++,this.zona=this.estado.achouFundos?`fundos`:`fora`,this.jogador=o9(this.acordarEm),this.entidade={...cF(gL.toca),modo:`rondando`},this.graca=N.graca,this.isca=this.boia=null,this.medo=0,e.push({tipo:`capturado`},{tipo:`salvar`}),this.estado.capturas===N.capturasParaDica&&e.push({tipo:`som`,nome:`telefone`,pos:gL.telefone},{tipo:`legenda`,texto:tV.legendaTelefone},{tipo:`mensagem`,texto:tV.dicaDisponivel})}abrir(e){if(this.estado.valvulas.includes(e))return[];let t=[];this.entidade.modo===`ausente`&&this.surgir(t),this.estado.valvulas=[...this.estado.valvulas,e];let n=gL.valvulas[e];return t.push({tipo:`som`,nome:`dreno`,pos:n},{tipo:`legenda`,texto:tV.legendaDreno,pos:n}),this.resolvido?(this.isca=this.boia=null,this.entidade={...this.entidade,modo:`vencida`,alvo:null,caminho:[],pos:gL.toca},[...t,{tipo:`mensagem`,texto:tV.venceu},{tipo:`resolvido`},{tipo:`salvar`}]):(pR(this.entidade.pos,this.secos)||(this.entidade={...this.entidade,pos:gL.toca,alvo:null,caminho:[]}),this.boia&&!pR(this.boia,this.secos)&&(this.boia=null),this.isca={ponto:this.aguaMaisPerto(n),resta:vV},[...t,{tipo:`mensagem`,texto:tV.dreno(e)},{tipo:`salvar`}])}aguaMaisPerto(e){return pL(`~T`).map(e=>e.centro).filter(e=>pR(e,this.secos)).reduce((t,r)=>n(r,e)<n(t,e)?r:t,gL.toca)}pegarBoia(){return this.estado.comBoia=!0,[{tipo:`som`,nome:`pegar`},{tipo:`mensagem`,texto:tV.boia},{tipo:`salvar`}]}alvoDoArremesso(){let{pos:e,yaw:n}=this.jogador,r=s(n);for(let n=yV;n>=1.5;n-=.5){let i=t(e.x+r.x*n,e.z+r.z*n);if(pR(i,this.secos)&&pt(e,i,uR))return i}return null}jogarBoia(){let e=this.alvoDoArremesso();return e?(this.estado.comBoia=!1,this.boia=e,this.isca={ponto:e,resta:_V},[{tipo:`som`,nome:`mergulho`,pos:e},{tipo:`mensagem`,texto:tV.jogou},{tipo:`salvar`}]):[{tipo:`mensagem`,texto:tV.semAgua}]}irPara(e){let n=e===`fundos`;this.zona=e,this.estado.achouFundos||=n,n||(this.graca=N.graca);let r=n?gL.chegadaFundos:t(gL.portaAmarela.x+1.2,gL.portaAmarela.z);this.jogador={...this.jogador,pos:r,yaw:0,pitch:0};let i=[{tipo:`som`,nome:`porta`}];return n&&i.push({tipo:`mensagem`,texto:tV.fundos},{tipo:`salvar`}),i}interativoPerto(){let e=null,t=1/0;for(let r of oV(this)){let i=n(this.jogador.pos,r.ponto);i<=r.raio&&i<t&&pt(this.jogador.pos,r.ponto,uR)&&([e,t]=[r,i])}return e||!this.estado.comBoia||this.aSalvo||this.resolvido||!this.alvoDoArremesso()?e:{id:`jogar`,rotulo:tV.rotulos.jogar,ponto:this.jogador.pos,raio:1,usar:()=>this.jogarBoia()}}acaoDisponivel(){let e=this.interativoPerto();return e&&{id:e.id,rotulo:e.rotulo}}interagir(){return this.interativoPerto()?.usar()??[]}esconderijos(){return this.aSalvo?[]:mV}salvar(){return structuredClone(this.estado)}destravar(){return this.zona=`fora`,this.jogador=o9(gL.nascimento),this.graca=N.graca,[]}fotografar(){if(this.aSalvo)return{aviso:null};let{pos:e,yaw:t,pitch:r}=this.jogador,i=(n,r)=>Math.abs(l(t,o(e,n)))<r&&pt(e,n,uR);if(!this.resolvido&&r<-.35&&n(e,gL.toca)<9&&i(gL.toca,.8))return this.estado.olho=!0,{aviso:tV.fotoDoOlho};let a=this.entidade;return{aviso:a.modo!==`ausente`&&a.modo!==`vencida`&&n(e,a.pos)<20&&i(a.pos,.5)?tV.fotoDoBanhista:null}}diario(){return{pistas:eV.map((e,t)=>this.estado.pistas.includes(t)?e:null),achados:{titulo:`Drenos abertos`,frases:this.estado.valvulas.map(e=>tV.rotulos.valvula(e).replace(`Abrir o dreno`,`Dreno`)),vazio:`Nenhum ainda.`},lembranca:this.lembranca?`a chave do armário 11`:null}}alcanca(e,t){let r=ik(this.grade,e,t)?.at(-1);return r!==void 0&&n(r,t)<1}},CV=3;function wV(e){if(!(e instanceof _1))return e.uuid;let t=e=>e?`${e.source.uuid}*${e.repeat.x}*${e.repeat.y}`:`-`;return[e.color.getHexString(),e.emissive.getHexString(),e.emissiveIntensity,e.roughness,e.metalness,e.envMapIntensity,e.opacity,e.transparent,e.side,e.vertexColors,e.bumpScale,t(e.map),t(e.normalMap),t(e.bumpMap),e.customProgramCacheKey()].join(`|`)}function TV(e){e.updateMatrixWorld(!0);let t=e.matrixWorld.clone().invert(),n=new Map;e.traverse(e=>{if(!(e instanceof K)||e instanceof ym||Array.isArray(e.material))return;let t=e.geometry,r=[wV(e.material),Object.keys(t.attributes).sort().join(),t.index!==null,e.castShadow,e.receiveShadow].join(`#`),i=n.get(r);i?i.push(e):n.set(r,[e])});for(let r of n.values()){if(r.length<2)continue;let n=g9(r.map(e=>e.geometry.clone().applyMatrix4(t.clone().multiply(e.matrixWorld))),!1);if(!n)throw Error(`Não consegui juntar as peças paradas da cena.`);let i=new K(n,r[0].material);i.castShadow=r[0].castShadow,i.receiveShadow=r[0].receiveShadow,r.forEach(e=>e.removeFromParent()),e.add(i)}return e}var EV=[`umidade`,`escorrido`,`quadro`,`rachadura`],eH=null;function tH(){let e={umidade(e,t){for(let n=0;n<26;n++){let[n,r]=[t()*Math.PI*2,14+t()*34],i=t()*52,[a,o]=[128+Math.cos(n)*i*1.2,128+Math.sin(n)*i*.8],s=e.createRadialGradient(a,o,0,a,o,r);s.addColorStop(0,`rgba(150,112,62,0.10)`),s.addColorStop(.86,`rgba(132,92,46,0.17)`),s.addColorStop(1,`rgba(132,92,46,0)`),e.fillStyle=s,e.fillRect(a-r,o-r,r*2,r*2)}},escorrido(e,t){for(let n=0;n<16;n++){let n=34+t()*188,[r,i]=[2+t()*9,256*(.25+t()*t()*.7)],a=e.createLinearGradient(0,0,0,i);a.addColorStop(0,`rgba(112,80,42,0.30)`),a.addColorStop(1,`rgba(112,80,42,0)`),e.fillStyle=a,e.fillRect(n-r/2,0,r,i),e.fillRect(n-r/6,0,r/3,i*.8)}},quadro(e){e.shadowColor=`rgba(92,72,50,0.85)`,e.shadowBlur=26,e.fillStyle=`#ffffff`,e.fillRect(48,62,160,132),e.shadowBlur=0,e.fillRect(48,62,160,132),e.strokeStyle=`rgba(96,74,50,0.35)`,e.lineWidth=2,e.strokeRect(48,62,160,132),e.fillStyle=`rgba(30,24,20,0.85)`,e.fillRect(126,70,4,5),e.fillStyle=`rgba(90,60,36,0.35)`,e.fillRect(127,75,2,26)},rachadura(e,t){let n=(r,i,a,o,s)=>{let[c,l]=[r,i];e.lineWidth=s,e.beginPath(),e.moveTo(c,l);for(let r=0;r<o;r++){let r=a+(t()-.5)*1.5;if([c,l]=[c+Math.cos(r)*11,l+Math.sin(r)*11],c<10||c>246||l>246)break;e.lineTo(c,l),s>1.2&&t()<.22&&(e.stroke(),n(c,l,a+(t()<.5?.9:-.9),5,1),e.lineWidth=s,e.beginPath(),e.moveTo(c,l))}e.stroke()};e.strokeStyle=`rgba(52,40,30,0.75)`,n(76.8,8,1.2,24,2)}};return C8(512,512,t=>{t.fillStyle=`#ffffff`,t.fillRect(0,0,512,512),EV.forEach((n,r)=>{t.save(),t.beginPath(),t.rect(r%2*256+6,Math.floor(r/2)*256,244,250),t.clip(),t.translate(r%2*256,Math.floor(r/2)*256),e[n](t,P(501+r)),t.restore()})})}function nH(){let e=[],t=[],n=[];function r(r,[i,a,o],s,c,l){let u=EV.indexOf(r);for(let[r,d]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])e.push(i+s[0]*r+c[0]*d,a+s[1]*r+c[1]*d,o+s[2]*r+c[2]*d),t.push((u%2+.5+r*.49)/2,1-(Math.floor(u/2)+.5-d*.49)/2),n.push(1,1,1,l)}return{naParede(e,t,n,i,a,o=1){r(e,t,[Math.cos(n)*i/2,0,-Math.sin(n)*i/2],[0,a/2,0],o)},noChao(e,t,n,i,a=0,o=1){let[s,c]=[Math.cos(a)/2,Math.sin(a)/2];r(e,t,[s*n,0,-c*n],[-c*i,0,-s*i],o)},noTeto(e,t,n,i,a=1){r(e,t,[n/2,0,0],[0,0,i/2],a)},construir(r=rH()){let i=new wf;return i.setAttribute(`position`,new G(e,3)),i.setAttribute(`uv`,new G(t,2)),i.setAttribute(`color`,new G(n,4)),new K(i,r)}}}var rH=()=>new lp({map:eH??=tH(),vertexColors:!0,transparent:!0,blending:4,premultipliedAlpha:!0,depthWrite:!1,fog:!1,polygonOffset:!0,polygonOffsetFactor:-1}),iH=[0,0,2.85,3.85],aH=[0,-9.975,.85,5.875];function oH(){let e=`atributo`,t={papel:tD(sO(),{comodo:e,sujeira:.9}),carpete:tD(bD(`carpete`),{comodo:e,umido:.85}),forro:tD(bD(`forro`),{comodo:e,sujeira:0}),rodape:tD(bD(`madeira`,{color:`#8d7440`}),{comodo:e})},n=(e,n,r,i,a,o,s,c=iH)=>function(e,t){let n=e.geometry.getAttribute(`position`).count;return e.geometry.setAttribute(`comodo`,new G(Array.from({length:n},()=>t).flat(),4)),e}(ux(n,r,i,t[e],a,o,s,eO[e]),c),r=(e,t,r,i,a,o,s=iH)=>n(`papel`,e,t,r,i,a,o,s),i=(e,t,r,i,a=iH)=>n(`rodape`,e,.11,t,r,.055,i,a),[a,o]=[-.9,1.5],s=n(`forro`,.59,.018,.59,a,CV,o);s.geometry.translate(-a+.295,-CV,-o).rotateZ(-.17).rotateX(.03).translate(a-.295,CV-.02,o);let c=Y(.58,.004,.58,new lp({color:`#0b0905`}),a,CV-.002,o);return c.castShadow=!1,[n(`carpete`,6,.2,8,0,-.1,0),n(`carpete`,2,.2,12,0,-.1,-10,aH),n(`forro`,6,.2,8,0,CV+.1,0),n(`forro`,2,.2,12,0,CV+.1,-10,aH),r(.3,CV,8,-3,CV/2,0),r(.3,CV,8,3,CV/2,0),r(6,CV,.3,0,CV/2,4),r(2.4,CV,.3,-1.8,CV/2,-4),r(2.4,CV,.3,1.8,CV/2,-4),r(1.2,.8,.3,0,2.6,-4),r(.3,CV,11.7,-1,CV/2,-10.01,aH),r(.3,CV,11.7,1,CV/2,-10.01,aH),i(.03,7.7,-2.835,0),i(.03,7.7,2.835,0),i(5.7,.03,0,3.835),i(2.13,.03,-1.785,-3.835),i(2.13,.03,1.785,-3.835),i(.03,11.6,-.835,-10,aH),i(.03,11.6,.835,-10,aH),n(`rodape`,.12,2.32,.36,-.66,1.16,-4),n(`rodape`,.12,2.32,.36,.66,1.16,-4),n(`rodape`,1.44,.12,.36,0,2.26,-4),s,c,tO(-2.844,1.3,1),tO(2.844,-2.1,-1),nO(-2.1,2.7)]}function sH(){let e=nH(),[t,n]=[2.846,-2.846];return e.naParede(`escorrido`,[n,2.05,-1.7],Math.PI/2,1.7,1.9,.9),e.naParede(`escorrido`,[t,2.2,1.6],-Math.PI/2,1.3,1.6,.8),e.naParede(`escorrido`,[-1.9,2.3,-3.846],0,1.2,1.4,.8),e.naParede(`quadro`,[t,1.7,-.7],-Math.PI/2,1.1,.95,.75),e.naParede(`quadro`,[1.2,1.65,3.846],Math.PI,.9,1,.65),e.naParede(`rachadura`,[n,2.2,2.6],Math.PI/2,1.1,1.5,.7),e.naParede(`rachadura`,[2.1,2.3,-3.846],0,.9,1.3,.7),e.naParede(`umidade`,[-1.7,.55,3.846],Math.PI,1.9,1,1),e.naParede(`escorrido`,[-.846,2.1,-8.4],Math.PI/2,1.5,1.8,.9),e.naParede(`umidade`,[.846,.6,-11],-Math.PI/2,2,1.1,1),e.noTeto(`umidade`,[-.9,CV-.004,1.2],2.6,2.2,1),e.noTeto(`umidade`,[1.9,CV-.004,-2.6],1.7,1.9,.9),e.noChao(`umidade`,[-.9,.006,1.3],2.2,1.9,.4,.9),e.noChao(`umidade`,[0,.006,-2.7],1.5,2.8,0,.7),e.construir()}function cH(e,t){let n=new rd;n.background=new W(`#0c0a05`),n.fog=new nd(`#0c0a05`,6,22);let r=new U;r.position.set(-.6,0,-4),r.add(TV(rO(`#a0683c`)));let i=Y(2,3,.1,new lp({color:`#fff6e8`}),0,1.5,-15.9),a=TD(.9,-1.8,15,!0),o=TD(1.5,1.8,15),s=TD(-1.5,-.6,0);s.brilho(0);let c=[TD(.3,-6.6,7),TD(-.3,-12.6,7)],l=new U;l.add(...oH(),...[a,o,s,...c].map(e=>e.grupo));let u=nE(t);return u.grupo.visible=!1,n.add(TV(l),sH(),r,i,new h0(`#c9b26a`,`#d6bd78`,.9),u.grupo),{scene:n,reflexo:iO(),terceira:e=>u.grupo.visible=e,atualizar(t,n){let i=e.aberta?1.75:0;r.rotation.y+=(i-r.rotation.y)*Math.min(1,t*2.5),o.brilho(Math.sin(n*1.3)>.985?.45:1),u.atualizar(e.jogador,t,0,n)}}}var lH=`#f6f1e8`,uH=`#c9ccd6`,dH=`#22202c`,fH=[`#e86a7a`,`#5b8fd6`,`#f2c14e`,`#6fbf73`,`#a97ad0`,`#f08a4b`],pH=e=>fH[Math.floor(e()*fH.length)];function mH(e,t,n,r,i){for(let a of[-1,1])for(let o of[-1,1])e.caixa(.07,r,.07,i,a*(t/2-.08),r/2,o*(n/2-.08))}function hH(e,t,n,r,i){e.caixa(t,.08,n,i.madeira,0,r,0),mH(e,t,n,r,i.madeira)}function gH(e,t,n,r){e.cil(.05,.04,.1,lH,t,n+.05,r)}function _H(e,t,n,r){e.cil(.06,.09,.04,dH,t,n+.02,r),e.cil(.015,.015,.26,uH,t,n+.17,r),e.cil(.09,.15,.16,`#d99a55`,t,n+.36,r,`brilho`)}function vH(e,t,n,r,i,a){let o=t/i;for(let s=0;s<i;s++){let i=-t/2+o*(s+.5);e.caixa(.02,n,.01,dH,i+o/2,a+n/2,r),e.bola(.035,uH,i+o/2-.1,a+n/2,r+.02)}}function yH(e,t,n,r,i){mH(e,t,n,.12,r.madeira),e.caixa(t,.3,n,r.tecido,0,.27,0),e.caixa(t,.62,.22,r.tecido,0,.72,-n/2+.11);for(let i of[-1,1])e.caixa(.18,.34,n,r.tecido,i*(t/2-.09),.58,0);let a=(t-.36)/i;for(let o=0;o<i;o++)e.caixa(a-.04,.12,n-.28,r.detalhe,-t/2+.18+a*(o+.5),.48,.1);e.caixa(.3,.3,.1,lH,-t/2+.36,.68,-n/2+.28,`liso`,[-.25,.3,0])}var bH={sofa:(e,t,n,r)=>yH(e,t,n,r,3),mesinha:(e,t,n,r,i)=>{hH(e,t,n,.42,r),gH(e,-t/4,.46,0),e.caixa(.22,.05,.3,pH(i),t/5,.49,0,`liso`,[0,i(),0])},tv:(e,t,n,r)=>{e.caixa(t,.55,n,r.madeira,0,.275,0),vH(e,t,.45,n/2,2,.05),e.caixa(.8,.62,n*.8,`#4a423a`,0,.88,-.03),e.caixa(.56,.44,.02,`#7fa9b8`,-.07,.9,n*.38,`brilho`);for(let t of[1.02,.86])e.cil(.035,.035,.04,uH,.3,t,n*.38,`liso`,[Math.PI/2,0,0]);for(let t of[-1,1])e.cil(.008,.008,.5,uH,t*.14,1.4,0,`liso`,[0,0,-t*.55])},estante:(e,t,n,r,i)=>{let a=2.1;for(let i of[-1,1])e.caixa(.07,a,n,r.madeira,i*(t/2-.035),a/2,0);e.caixa(t,a,.04,r.madeira,0,a/2,-n/2+.02);for(let a=0;a<5;a++){let o=.04+a*.5;if(e.caixa(t,.05,n,r.madeira,0,o,0),a===4)break;for(let r=-t/2+.12;r<t/2-.14;){let t=.05+i()*.07,a=.24+i()*.18;i()>.18&&e.caixa(t,a,n*.6,pH(i),r+t/2,o+a/2+.03,.02),r+=t+.012}}},planta:(e,t,n,r,i)=>{e.cil(t*.34,t*.24,.4,`#c8724e`,0,.2,0),e.cil(.03,.04,.5,`#5d8a4a`,0,.62,0);for(let n=0;n<9;n++)e.bola(.1+i()*.08,n%2?`#4f9d5a`:`#76bd5e`,(i()-.5)*t*.7,.7+i()*.5,(i()-.5)*t*.7)},abajur:e=>{e.cil(.16,.18,.05,dH,0,.025,0),e.cil(.025,.025,1.4,uH,0,.73,0),e.cil(.14,.24,.3,`#e0a860`,0,1.55,0,`brilho`)},cama:(e,t,n,r)=>{e.caixa(t,.32,n,r.madeira,0,.16,0),e.caixa(t-.12,.22,n-.12,lH,0,.42,0),e.caixa(t-.08,.08,n*.66,r.tecido,0,.56,n*.16),e.caixa(t-.06,.09,.22,r.detalhe,0,.57,-n*.17),e.caixa(t*.6,.14,.4,lH,0,.59,-n/2+.38),e.caixa(t,1.1,.12,r.madeira,0,.55,-n/2+.06),e.bola(.13,`#b98556`,.3,.72,n*.12),e.bola(.09,`#b98556`,.3,.9,n*.12);for(let t of[-1,1])e.bola(.035,`#8a5f3c`,.3+t*.07,.98,n*.12)},criado:(e,t,n,r)=>{e.caixa(t,.6,n,r.madeira,0,.3,0),vH(e,t,.45,n/2,1,.08),_H(e,0,.6,0)},guardaroupa:(e,t,n,r)=>{e.caixa(t,2.2,n,r.madeira,0,1.1,0),e.caixa(t+.08,.1,n+.08,r.detalhe,0,2.24,0),vH(e,t,2,n/2,2,.12)},bau:(e,t,n,r)=>{e.caixa(t,.4,n,r.madeira,0,.2,0),e.cil(n/2,n/2,t,r.madeira,0,.4,0,`liso`,[0,0,Math.PI/2]);for(let r of[-t*.3,t*.3])e.caixa(.06,.42,n+.02,`#8c7a3a`,r,.21,0);e.caixa(.1,.12,.03,`#e2c04f`,0,.36,n/2)},escrivaninha:(e,t,n,r,i)=>{hH(e,t,n,.76,r),e.caixa(.34,.005,.26,lH,-.15,.805,.05,`liso`,[0,.2,0]),e.caixa(.26,.005,.34,lH,.14,.81,0,`liso`,[0,-.5,0]);for(let t=0;t<4;t++)e.cil(.014,.014,.2,pH(i),-.4+t*.05,.815,.1,`liso`,[Math.PI/2,0,t*.3]);_H(e,t/2-.22,.8,-n/4)},cadeira:(e,t,n,r)=>{mH(e,t,n,.44,r.madeira),e.caixa(t,.07,n,r.detalhe,0,.47,0);for(let i of[-1,1])e.caixa(.05,.55,.05,r.madeira,i*(t/2-.05),.78,-n/2+.04);e.caixa(t,.18,.05,r.madeira,0,.98,-n/2+.04)},bancada:(e,t,n,r)=>{e.caixa(t,.86,n-.04,r.tecido,0,.43,-.02),e.caixa(t+.02,.07,n,lH,0,.9,0),vH(e,t,.7,n/2-.04,4,.08),e.caixa(.6,.01,n*.6,`#8a93a8`,-t*.2,.94,0),e.cil(.02,.02,.24,uH,-t*.2,1.06,-n*.32),e.caixa(.04,.04,.16,uH,-t*.2,1.18,-n*.22),e.cil(.17,.15,.18,`#d8574f`,t*.27,1.03,0),e.cil(.18,.18,.02,`#b8433c`,t*.27,1.13,0)},geladeira:(e,t,n,r,i)=>{e.caixa(t,1.9,n,`#dff1ee`,0,.95,0),e.caixa(t,.02,.01,dH,0,1.3,n/2);for(let r of[1.55,.9])e.caixa(.05,.4,.05,uH,t*.3,r,n/2+.03);for(let r=0;r<6;r++)e.caixa(.08,.08,.02,pH(i),(i()-.6)*t*.6,1.4+i()*.4,n/2+.01)},mesa:(e,t,n,r,i)=>{hH(e,t,n,.76,r),e.caixa(t*.55,.008,n+.02,r.tecido,0,.806,0);for(let n of[-1,1])e.cil(.16,.13,.03,lH,n*t*.28,.82,0);e.cil(.18,.11,.1,r.detalhe,0,.86,0);for(let t=0;t<4;t++)e.bola(.07,pH(i),(i()-.5)*.18,.93,(i()-.5)*.18);gH(e,t*.1,.8,n*.35)},armario:(e,t,n,r)=>{e.caixa(t,.9,n,r.madeira,0,.45,0),vH(e,t,.75,n/2,3,.08),e.caixa(t,1.1,.05,r.madeira,0,1.5,-n/2+.03);for(let i of[1.35,1.75,2.1])e.caixa(t,.05,n*.8,r.madeira,0,i,-n*.1);for(let r of[1.45,1.85])for(let i=-t/2+.25;i<t/2-.1;i+=.35)e.cil(.13,.13,.02,lH,i,r+.04,-n*.2,`liso`,[Math.PI/2-.15,0,0])},cavalinho:(e,t,n,r)=>{for(let t of[-1,1]){e.caixa(.06,.06,.8,r.detalhe,t*.18,.07,0);for(let n of[-1,1])e.caixa(.06,.06,.26,r.detalhe,t*.18,.12,n*.48,`liso`,[-n*.4,0,0]);for(let n of[-.26,.26])e.caixa(.07,.42,.07,lH,t*.14,.32,n)}e.caixa(.34,.26,.74,lH,0,.62,0),e.caixa(.2,.42,.18,lH,0,.9,.32,`liso`,[.35,0,0]),e.caixa(.22,.2,.36,lH,0,1.12,.46),e.caixa(.08,.46,.08,`#e86a7a`,0,1.02,.24,`liso`,[.35,0,0]),e.caixa(.36,.05,.3,`#e86a7a`,0,.77,-.02),e.caixa(.08,.34,.08,`#e86a7a`,0,.55,-.42,`liso`,[-.5,0,0]);for(let t of[-1,1])e.bola(.025,dH,t*.115,1.16,.55)},blocos:(e,t,n,r,i)=>{let a=.3;for(let[r,o,s]of[[-.3,-.25,2],[.08,-.2,3],[-.1,.22,1],[.32,.25,1]])for(let c=0;c<s;c++)e.caixa(a,a,a,pH(i),r*t,a/2+c*a,o*n,`liso`,[0,i()-.5,0]);e.bola(.17,`#e86a7a`,-t*.34,.17,n*.3)},barraca:(e,t,n,r)=>{let i=t*.7;e.peca(new hh(i,1.55,4),r.tecido,0,.78,0,`liso`,[0,Math.PI/4,0]),e.peca(new hh(.28,.85,3),dH,0,.42,t*.42,`liso`,[-.42,0,0]),e.cil(.012,.012,.3,uH,0,1.68,0),e.caixa(.22,.13,.01,`#f2c14e`,.12,1.76,0)},piano:(e,t,n,r)=>{e.caixa(t,1.25,n*.6,r.madeira,0,.625,-n*.2),e.caixa(t,.12,n*.4,r.madeira,0,.72,n*.3);for(let i of[-1,1])e.caixa(.09,.66,.09,r.madeira,i*(t/2-.05),.33,n*.42);e.caixa(t-.2,.03,n*.24,lH,0,.8,n*.34);for(let r=0;r<14;r++)e.caixa(.05,.03,n*.14,dH,-t/2+.18+r*((t-.36)/13),.82,n*.29);e.caixa(.55,.36,.02,lH,0,1.06,n*.11,`liso`,[-.18,0,0]),_H(e,t*.32,1.25,-n*.2)},banco:(e,t,n,r)=>{mH(e,t,n,.44,r.madeira),e.caixa(t,.1,n,r.tecido,0,.49,0)},vitrola:(e,t,n,r)=>{hH(e,t,n,.6,r),e.caixa(t*.8,.18,n*.8,`#6b3f2c`,0,.73,0),e.cil(.22,.22,.02,dH,-.05,.83,0),e.cil(.07,.07,.025,`#e86a7a`,-.05,.835,0),e.peca(new hh(.26,.5,10,1,!0),`#d9b45a`,.16,1.14,-.08,`liso`,[Math.PI+.5,0,-.4]),e.cil(.02,.02,.24,`#d9b45a`,.2,.92,-.14)},poltrona:(e,t,n,r)=>yH(e,t,n,r,1),globo:(e,t,n,r)=>{e.cil(.2,.24,.06,r.madeira,0,.03,0),e.cil(.035,.035,.75,r.madeira,0,.42,0),e.bola(.27,`#4f86c6`,0,1.02,0);for(let[t,n,r]of[[.16,1.12,.14],[-.18,.98,.13],[.05,.86,-.2]])e.bola(.1,`#6fbf73`,t,n,r);e.peca(new a1(.31,.014,6,24),`#d9b45a`,0,1.02,0,`liso`,[0,0,.4])}},xH=3,SH=`#fdf8f2`,CH={sala:{parede:`#f0cbdc`,piso:`#b98a63`,tapete:`#b8506a`,madeira:`#8a5a3c`,tecido:`#7a5fa8`,detalhe:`#f2c14e`},quarto:{parede:`#cadcf8`,piso:`#c49a73`,tapete:`#5d6fa8`,madeira:`#9a6b45`,tecido:`#4f74c0`,detalhe:`#f08a9c`},cozinha:{parede:`#fae8a8`,piso:`#d8c4a0`,tapete:`#c96f4a`,madeira:`#a5714a`,tecido:`#63a79a`,detalhe:`#e86a5a`},brinquedos:{parede:`#d0f0c8`,piso:`#caa27c`,tapete:`#6b9fd6`,madeira:`#b5835a`,tecido:`#f08a4b`,detalhe:`#5b8fd6`},musica:{parede:`#ddc8f2`,piso:`#8f6248`,tapete:`#5a3f7a`,madeira:`#5a3a2a`,tecido:`#8c3f6b`,detalhe:`#e2c04f`},estudo:{parede:`#f6d6ae`,piso:`#9a6c4a`,tapete:`#8a3f46`,madeira:`#6b4630`,tecido:`#3f7f6a`,detalhe:`#c2503c`}};function wH({c:e,comprimento:t,espessura:n},r,i,a){let o=n/2,s=(t,n,r,s)=>{if(n-t<.01||s-r<.01)return;let[c,l]=[(t+n)/2,(r+s)/2];e.caixa(n-t,s-r,o,i,c,l,-o/2,`fachada`),e.caixa(n-t,s-r,o,a,c,l,-o*1.5,`parede`)},c=-t/2;for(let e of[...r].sort((e,t)=>e.em-t.em)){let[t,n]=[e.em-e.largura/2,e.em+e.largura/2];s(c,t,0,xH),s(t,n,0,e.base),s(t,n,e.topo,xH),c=n}s(c,t/2,0,xH)}function TH({c:e,recheio:t,espessura:n},{vao:r,venezianas:i,cortina:a,vidro:o}){let{em:s,largura:c,base:l,topo:u}=r,[d,f,p]=[(l+u)/2,u-l,n+.06],m=-n/2;for(let t of[l,u])e.caixa(c+.14,.08,p,SH,s,t,m);for(let t of[-1,1])e.caixa(.08,f,p,SH,s+t*c/2,d,m);e.caixa(.05,f,.05,SH,s,d,m),e.caixa(c,.05,.05,SH,s,d,m),o&&e.caixa(c,f,.02,`#bfe3ff`,s,d,m,`vidro`),e.caixa(c+.3,.07,.18,SH,s,l-.05,.06);for(let r of[-1,1]){let o=s+r*(c/2+.24);e.caixa(.34,f+.08,.06,i,o,d,.035);for(let t=1;t<5;t++)e.caixa(.28,.03,.02,SH,o,l+f*t/5,.075);t.caixa(.24,f+.34,.08,a,s+r*(c/2+.04),d-.06,-n-.06)}t.cil(.018,.018,c+.5,`#8a6a4a`,s,u+.14,-n-.08,`liso`,[0,0,Math.PI/2])}function EH(e,{largura:t,fundo:n,cor:r,oitao:i}){let a=2.1,o=.5,s=t/2+o,c=Math.atan(a/(t/2));for(let t of[-1,1])e.caixa(s/Math.cos(c),.14,n+o*2,r,t*s/2,5.159999999999999-s/2*Math.tan(c),0,`telha`,[0,0,-t*c]);e.caixa(.22,.14,n+o*2+.06,SH,0,5.239999999999999,0);let l=new pg;l.moveTo(-t/2,0),l.lineTo(t/2,0),l.lineTo(0,a);for(let t of[n/2-ht,-n/2])e.peca(new w_(l,{depth:ht,bevelEnabled:!1}),i,0,xH,t,`fachada`);let u=3.84;e.cil(.42,.42,.08,SH,0,u,n/2,`liso`,[Math.PI/2,0,0]),e.cil(.31,.31,.1,`#2b3358`,0,u,n/2,`liso`,[Math.PI/2,0,0]),e.caixa(.62,.05,.05,SH,0,u,n/2+.06),e.caixa(.05,.62,.05,SH,0,u,n/2+.06),e.caixa(.62,1.5,.62,`#9c6250`,t*.26,4.55,-n*.2,`casca`),e.caixa(.78,.14,.78,`#8a4436`,t*.26,5.34,-n*.2),e.caixa(t-.1,.12,n-.1,`#fffaf2`,0,3.06,0)}function eU(e,t,n,r,i){let a=n/2;for(let r of[-1,1])for(let i of[-1,1])e.caixa(.22,xH,.22,SH,r*(t-.12)/2,xH/2,i*(n-.12)/2);let o=`#8a8078`;e.caixa(t+.12,.26,.1,o,0,.13,-a-.02);for(let i of[-1,1]){e.caixa(.1,.26,n,o,i*(t/2+.02),.13,0);let s=(t-r)/2;e.caixa(s,.26,.1,o,i*(r/2+s/2),.13,a+.02),e.caixa(.1,.1,.62,SH,i*(r/2+.22),2.42,a+.24,`liso`,[-.7,0,0])}e.caixa(r+1.1,.04,1.3,`#d8b08a`,0,.02,a+.66,`piso`),e.caixa(r-.2,.02,.5,`#a5574f`,0,.05,a+.42),e.caixa(r+.9,.09,1.05,i,0,2.62,a+.46,`telha`,[.24,0,0]);let s=r/2+.3;e.caixa(.16,.22,.12,`#ffd98a`,s,1.95,a+.1,`brilho`),e.caixa(.22,.05,.18,`#3a3440`,s,2.09,a+.1)}function tU(e,t,n,r){e.caixa(1.45,.22,.26,`#9a6248`,t,.78,n);for(let i=0;i<9;i++){let a=t-.62+i*.155;e.peca(new i1(.07,7,5),`#5da85a`,a,.92,n),e.bola(.05,[`#ff7a8a`,`#ffd34e`,`#ffffff`,`#c58cf0`][Math.floor(r()*4)],a,.99+r()*.07,n+r()*.06)}}function nU(e,t){if(e.tipo===`cama`||e.tipo===`cavalinho`)return 0;if(e.tipo===`cadeira`){let n=t.find(e=>e.tipo===`mesa`||e.tipo===`escrivaninha`);if(n)return Math.round(Math.atan2(n.x-e.x,n.z-e.z)/(Math.PI/2))*(Math.PI/2)}return e.z<=-2.5?0:e.z>=2.3&&e.l>e.p?Math.PI:e.x<0?Math.PI/2:-Math.PI/2}function rU(e,t,n){let r=vt[e].filter(e=>e.altura>1.2&&Math.sign(e.x)===t&&Math.abs(e.x)>2.5);return n.find(e=>r.every(t=>Math.abs(t.z-e)>t.p/2+.75))??null}function iU(e,t,n,r,i,a){let o=i?1:-1;e.caixa(.05,.62,.82,`#8a6a3c`,t,r,n),e.caixa(.02,.5,.7,`#fbf3e2`,t+o*.03,r,n),e.caixa(.02,.2,.3,a,t+o*.042,r-.04,n),e.caixa(.02,.14,.14,`#ffd34e`,t+o*.042,r+.13,n-.18)}function aU(e,t){e.cil(.24,.24,.06,`#8a6a3c`,0,2.62,t,`liso`,[Math.PI/2,0,0]),e.cil(.2,.2,.07,SH,0,2.62,t,`liso`,[Math.PI/2,0,0]),e.caixa(.025,.14,.02,`#22202c`,0,2.68,t-.045),e.caixa(.1,.025,.02,`#22202c`,.04,2.62,t-.045)}function oU(e,t,{largura:n,fundo:r,espessura:i,vaoDaPorta:a}){let[o,s]=[n-i*2,r-i*2];for(let t of[-1,1])e.caixa(.05,.16,s,SH,t*(o/2-.025),.14,0),e.caixa(.08,.1,s,SH,t*(o/2-.04),2.95,0);e.caixa(o,.16,.05,SH,0,.14,-s/2+.025);let c=(o-a)/2-.05;for(let t of[-1,1])e.caixa(c,.16,.05,SH,t*(o-c)/2,.14,s/2-.025);for(let n of[-s/3,0,s/3])e.caixa(o,.12,.18,t.madeira,0,2.94,n,`madeira`);e.caixa(3.5,.012,2.9,t.detalhe,0,.064,.2,`estofado`),e.caixa(3.1,.014,2.5,t.tapete,0,.07,.2,`estofado`),e.caixa(1.4,.016,1.1,t.parede,0,.074,.2,`estofado`,[0,Math.PI/4,0]),e.cil(.012,.012,.42,`#3a3440`,0,2.7,0),e.cil(.1,.3,.24,`#e8b36a`,0,2.4,0,`brilho`),aU(e,s/2-.04)}function sU(e,{madeira:t,tecido:n}){let r=(e,r)=>r??(e===t?`madeira`:e===n?`estofado`:void 0);return{peca:(t,n,i,a,o,s,c)=>e.peca(t,n,i,a,o,r(n,s),c),caixa:(t,n,i,a,o,s,c,l,u)=>e.caixa(t,n,i,a,o,s,c,r(a,l),u),cil:(t,n,i,a,o,s,c,l,u)=>e.cil(t,n,i,a,o,s,c,r(a,l),u),bola:(t,n,i,a,o,s)=>e.bola(t,n,i,a,o,r(n,s))}}function cU(e,t,n,r){let i=vt[t.tema];for(let a of i){let o=nU(a,i),s=Math.abs(Math.sin(o))>.5,c=e.em(t.centro.x+a.x,t.centro.z+a.z,o,.05);bH[a.tipo](sU(c,n),s?a.p:a.l,s?a.l:a.p,n,r)}}function lU({casca:e,recheio:t},n,r,i,a){let[o,s]=[r/2,i/2],c=(n,r,i,o)=>({c:e.em(n,r,i),recheio:t.em(n,r,i),comprimento:o,espessura:a});return{frente:c(n.x,n.z+s,0,r),tras:c(n.x,n.z-s,Math.PI,r),direita:c(n.x+o,n.z,Math.PI/2,i-a*2),esquerda:c(n.x-o,n.z,-Math.PI/2,i-a*2)}}var uU={x:-30/27,z:-20/27};function dU(e,t){let[n,r]=[t.largura-t.espessura*2,t.fundo-t.espessura*2],i=nH(),[a,o,s]=[[],[],[]],c=new W(`#ffce8c`),l=(t,n)=>{for(let r of[0,1,2,0,2,3]){let[i,l,u]=t[r];a.push(e.x+i,l,e.z+u),o.push((i+u)*.6,l*.6+(i-u)*.2),s.push(c.r*n[r],c.g*n[r],c.b*n[r])}},u=([e,t,r])=>{let i=t-.095,a=(-n/2+.02-e)/uU.x,o=Math.min(i,a);return{ponto:[e+uU.x*o,t-o,r+uU.z*o],onde:o===i?`chao`:`parede`}};return{marcas:i,il:n,ip:r,facho(e,{em:t,largura:i,base:a,topo:o}){let s=(t,i)=>e===`frente`?[t,i,r/2]:[n/2,i,t],c=i/2-.05;for(let e of[t-c,t-c*.33,t+c*.33,t+c]){let[t,n]=[s(e,o),s(e,a)];l([t,n,u(n).ponto,u(t).ponto],[.13,.13,.02,.02])}let d=(a+o)/2;for(let[e,n]of[[a+.05,d-.03],[d+.03,o-.05]])for(let[r,i]of[[t-c,t-.03],[t+.03,t+c]]){let t=[s(r,e),s(i,e),s(i,n),s(r,n)].map(u);t.some(e=>e.onde!==t[0].onde)||l(t.map(e=>e.ponto),[.3,.3,.22,.22])}},construir(e,t){let n=new wf;n.setAttribute(`position`,new G(a,3)),n.setAttribute(`uv`,new G(o,2)),n.setAttribute(`color`,new G(s,3));let r=new K(n,t);return r.renderOrder=1,{sujo:i.construir(e),claro:r}},naParede(t,a,o,s,c,l,u){let d={fundo:[[e.x+o,s,e.z-r/2+.006],0],direita:[[e.x+n/2-.006,s,e.z+o],-Math.PI/2],esquerda:[[e.x-n/2+.006,s,e.z+o],Math.PI/2]};i.naParede(t,...d[a],c,l,u)},centro:e}}function fU(e,t){let{marcas:n,centro:r,il:i,ip:a}=e;for(let n of[-1,1])e.naParede(`escorrido`,`fundo`,n*(1.5+t()*1.1),2.5,1+t()*.6,.95,.5+t()*.4),e.naParede(`umidade`,`fundo`,n*(1.3+t()*1.2),.52,1.7,.75,.55+t()*.4);let o=t()<.5?-1:1;n.noTeto(`umidade`,[r.x+o*(i/2-1.1),2.994,r.z-a/2+1.1],2.2,2.1,.9),n.noChao(`umidade`,[r.x+(t()-.5)*.3,.066,r.z+a/2-.8],1.5,1.6,t(),.9),n.noChao(`umidade`,[r.x-o*(i/2-1.2),.066,r.z+a/2-1],1.8,1.5,t()*3,.6)}function pU(e,t,n,r){let i=t===1?`direita`:`esquerda`;[2.5,.8,-.9,-2.4].filter(e=>n.every(t=>t===null||Math.abs(t-e)>1.25)).slice(0,2).forEach((t,n)=>{n===0?e.naParede(`quadro`,i,t,1.8,.95,.9,.7):e.naParede(`rachadura`,i,t,2.2,1,1.5,.75)}),e.naParede(`escorrido`,i,-e.ip/2+.55+r()*.3,2.35,1,1.25,.8)}function mU(e,t){for(let n=0;n<4;n++)e.caixa(.21,.004,.29,n%3?`#e9e0c6`:`#d8c9a4`,-1.3+t()*2.6,.068+n*.002,2+t(),`liso`,[0,t()*6,0])}function hU(e,t){let n=t-ht/2;for(let r of[-1,1])e.caixa(.1,2.32,ht+.06,SH,r*.8,1.16,n),e.caixa(.05,2.27,.03,SH,r*.73,1.14,n+.085),e.caixa(.012,2.27,.03,`#4a3f38`,r*.7,1.14,n+.075),e.caixa(.16,2.4,.035,SH,r*.88,1.2,t+.03);e.caixa(gt+.1,.1,ht+.06,SH,0,2.32,n),e.caixa(gt-.1,.05,.03,SH,0,2.255,n+.085),e.caixa(gt+.42,.17,.05,SH,0,2.44,t+.035),e.caixa(gt-.1,.025,ht+.04,`#8a6a4e`,0,.072,n,`madeira`),e.caixa(.006,.16,.05,`#a8894a`,.749,1.05,n-.02)}function gU(e,t,n){let r=P(300+n),i=CH[t.tema],[a,o]=[8,mt*2],{casca:s,recheio:c}=e;for(let e of[s,c])e.dentroDe([t.centro.x,t.centro.z,4-ht,mt-ht]);let{frente:l,tras:u,direita:d,esquerda:f}=lU(e,t.centro,a,o,ht),p=s.em(t.centro.x,t.centro.z),m=c.em(t.centro.x,t.centro.z),h=dU(t.centro,{largura:a,fundo:o,espessura:ht,vaoDaPorta:gt}),g=(e,t=1.3)=>({em:e,largura:t,base:1.05,topo:2.25}),_=(e,n)=>{wH(e,n,t.cor,i.parede);for(let r of n)r.base>0&&TH(e,{vao:r,venezianas:t.telhado,cortina:i.tecido,vidro:!0})};_(l,[{em:0,largura:gt,base:0,topo:2.3},g(-2.55),g(2.55)]),_(u,[]);for(let e of[-2.55,2.55])h.facho(`frente`,g(e));for(let[e,n]of[[d,1],[f,-1]]){let o=rU(t.tema,n,[1.3,-.2,-1.5,2.1]);_(e,o===null?[]:[g(n===1?-o:o)]),n===1&&o!==null&&h.facho(`direita`,g(o));let s=rU(t.tema,n,[-1.4,1.8,.1].filter(e=>o===null||Math.abs(e-o)>1.6));s!==null&&iU(m,n*(a/2-ht-.04),s,1.85,n<0,i.detalhe),pU(h,n,[o,s],r)}fU(h,r),mU(m,r),hU(p,o/2),p.caixa(a-ht*2,.06,o-ht*2,i.piso,0,.03,0,`piso`),EH(p,{largura:a,fundo:o,cor:t.telhado,oitao:t.cor}),eU(p,a,o,gt,t.telhado);for(let e of[-2.55,2.55])tU(p,e,o/2+.15,r);oU(m,i,{largura:a,fundo:o,espessura:ht,vaoDaPorta:gt}),cU(c,t,i,r);for(let e of[-.5,.5])m.caixa(.22,.08,.02,`#f2e3a0`,e,1.93,-o/2+ht+.03,`liso`,[0,0,-e]);return h}var _U={centro:{x:12,z:-10},largura:9.3,fundo:8.3,parede:.3};function vU(e){let{centro:t,largura:n,fundo:r,parede:i}=_U,a={parede:`#ffd6e2`,piso:`#b98e72`,tapete:`#c04a62`,madeira:`#7a4a38`,tecido:`#d6537a`,detalhe:`#fff1b8`},o=`#ffc4d6`,s=`#d6537a`,c={largura:n,fundo:r,espessura:i,vaoDaPorta:2};for(let a of[e.casca,e.recheio])a.dentroDe([t.x,t.z,n/2-i,r/2-i]);let{frente:l,tras:u,direita:d,esquerda:f}=lU(e,t,n,r,i),p=e.casca.em(t.x,t.z),m=e.recheio.em(t.x,t.z),h=dU(t,c),g=P(340),_={em:0,largura:2,base:0,topo:2.3},v=e=>({em:e,largura:1.3,base:1.05,topo:2.15}),y={em:0,largura:1.7,base:.85,topo:2.05},b={em:0,largura:1.3,base:1.05,topo:2.25};wH(l,[_,v(-2.7),v(2.7)],o,a.parede),wH(u,[y],o,a.parede),wH(d,[],o,a.parede),wH(f,[b],o,a.parede);let x={venezianas:s,cortina:a.tecido,vidro:!1};for(let e of[-2.7,2.7])TH(l,{...x,vao:v(e)}),h.facho(`frente`,v(e));TH(u,{...x,vao:y}),TH(f,{...x,vao:b,vidro:!0});for(let e of[-1,1])p.caixa(.12,2.32,i+.06,SH,e,1.16,r/2-i/2);p.caixa(2.14,.12,i+.06,SH,0,2.33,r/2-i/2),EH(p,{largura:n,fundo:r,cor:s,oitao:o}),eU(p,n,r,2,s),p.caixa(n-i*2,.06,r-i*2,a.piso,0,.03,0,`piso`),oU(m,a,c),fU(h,g);let S=n/2-i-.04;iU(m,S,2.2,1.9,!1,`#5b8fd6`),iU(m,-S,-2.2,1.9,!0,`#6fbf73`),m.caixa(.26,.06,1.8,a.madeira,S-.1,2.3,-2,`madeira`);for(let e=0;e<5;e++)m.cil(.09,.07,.24,e%2?`#5b8fd6`:`#f2c14e`,S-.1,2.45,-2.7+e*.34);return h}function yU(e){let t=J(`#d9d2c0`,{emissive:`#ffc978`,emissiveIntensity:0,side:2}),n=new H(e.x+(e.x<12?-.45:.45),0,e.z+(e.z<-10?-.45:.45)),r=new U;r.position.copy(n),r.add(Y(.08,1.5,.08,J(`#5a4636`),0,.75,0),cx(new mh(.2,.34,.4,16,1,!0),t,0,1.65,0));let i=new iv(`#ffc978`,0,9,1.8);return i.position.copy(n).setY(1.7),{grupo:r,cupula:t,luz:i,lugar:i.position.clone()}}var bU=`#ff0000`,xU=`#0000ff`;function SU(){let e=fM(),t=e.em(),n=gt-.08;t.caixa(n,2.27,.062,bU,n/2,1.14,0,`madeira`);let[r,i]=[.16,.14],a=(n-r*2-i)/2,o=[[.245,.535],[.96,.72],[1.86,.275]];for(let e of[-1,1]){for(let[a,o]of[[r/2,r],[n/2,i],[n-r/2,r]])t.caixa(o,2.27,.016,bU,a,1.14,e*.038,`madeira`);for(let[i,a]of[[.125,.24],[.87,.18],[1.77,.18],[2.2,.13]])t.caixa(n-r*2,a,.014,bU,n/2,i,e*.037,`madeira`);for(let[n,s]of o)for(let o of[0,1]){let c=r+a/2+o*(a+i);t.caixa(a-.12,s-.1,.012,xU,c,n+s/2,e*.036,`madeira`)}let s=n-.09,c=[Math.PI/2,0,0];t.caixa(.055,.24,.006,`#9c7a3e`,s,1.02,e*.049),t.cil(.032,.036,.014,`#c9a354`,s,1.06,e*.056,`liso`,c),t.cil(.012,.012,.05,`#c9a354`,s,1.06,e*.08,`liso`,c),t.bola(.036,`#d8b465`,s,1.06,e*.112),t.cil(.008,.008,.008,`#120d08`,s,.965,e*.053,`liso`,c),t.caixa(.007,.022,.008,`#120d08`,s,.952,e*.053)}for(let e of[.3,1.14,1.98])t.cil(.013,.013,.11,`#a8894a`,-.006,e,-.04);return t.caixa(n-.1,.16,.004,`#8f7440`,n/2,.12,.049),e.construir()}function CU(e,t){let n=t.clone(),[r,i]=[new W(e.telhado),new W(e.cor)];return n.traverse(e=>{if(!(e instanceof K))return;let t=e.geometry,n=Float32Array.from(t.getAttribute(`color`).array),a=!1;for(let e=0;e<n.length;e+=3){let[t,o,s]=[n[e],n[e+1],n[e+2]];o>0||t+s!==1||((t===1?r:i).toArray(n,e),a=!0)}if(!a)return;let o=new wf;for(let[e,n]of Object.entries(t.attributes))o.setAttribute(e,n);o.setAttribute(`color`,new uf(n,3)),e.geometry=o}),n.position.set(e.centro.x-gt/2+.04,0,e.centro.z+mt-ht/2),n}function wU(){let e=new dh(3.4,2.4,2.3,1,1,5).translate(.2,1.275,-1.2),t=e.getAttribute(`position`),n=new W(`#2b2019`),r=new Float32Array(t.count*3);for(let e=0;e<t.count;e++){let i=Math.max(0,1+t.getZ(e)/1.1)**2;r.set([n.r*i,n.g*i,n.b*i],e*3)}e.setAttribute(`color`,new uf(r,3));let i=new K(e,new lp({vertexColors:!0,side:1,fog:!1}));return i.visible=!1,i}var TU=()=>{let e=C8(256,256,(e,t,n)=>{e.fillStyle=`#a8a8a8`,e.fillRect(0,0,t,n);let r=P(77);for(let i=0;i<260;i++){let[i,a,o]=[6+r()*(t-12),6+r()*(n-12),.6+r()*1.5];e.fillStyle=`rgba(255,255,255,${.35+r()*.65})`,e.beginPath(),e.arc(i,a,o,0,Math.PI*2),e.fill()}});return e.wrapS=e.wrapT=wi,e},EU=26,eW=42;function tW(e,t){let n=t.map(()=>new U);for(let r of e.children){let e=r.geometry.getAttribute(`position`),i=n=>{let[r,i]=[0,1/0];return t.forEach((t,a)=>{let o=Math.max(Math.abs(e.getX(n)-t.x),Math.abs(e.getZ(n)-t.z));o<i&&([r,i]=[a,o])}),r},a=0;t.forEach((t,o)=>{let[s,c]=[a,e.count];for(;s<c;){let e=s+c>>1;i(e)<=o?s=e+1:c=e}if(s>a){let e=new wf;for(let[t,n]of Object.entries(r.geometry.attributes))e.setAttribute(t,n);e.setDrawRange(a,s-a),e.boundingSphere=new gf(new H(t.x,xH/2,t.z),6.6);let i=new K(e,r.material);i.castShadow=r.castShadow,i.receiveShadow=r.receiveShadow,n[o].add(i)}a=s})}return n}function nW(e,t){let n=e.centro.z-mt+ht+.015,r=cx(new n1(1.1,.83),J(`#ffffff`,{map:ax(t)}),e.centro.x,1.55,n);r.castShadow=!1;let i=new K(new t1(.07),new lp({color:new W(2.4,1.9,.8)}));return i.position.set(e.centro.x,2.2,n+.15),{folha:r,brilho:i}}function*rW(){let e=new U,t={casca:fM(),recheio:fM()},n=[];for(let[e,r]of bt.entries())n.push(gU(t,r,e)),yield;n.push(vU(t)),yield;let r=[...bt.map(e=>e.centro),_U.centro],i=t.recheio.construir();yield;let a=tW(i,r);yield;let o=TU(),s=rH(),c=new lp({map:o,vertexColors:!0,transparent:!0,blending:2,depthWrite:!1,fog:!1,side:2,forceSinglePass:!0}),l=a.map((e,t)=>{let r=n[t].construir(s,c);return e.add(r.sujo,r.claro),r.claro});yield;let u=SU(),d=bt.map(e=>CU(e,u)),f=wU(),p=bt.map(nW);yield;let m=new U;m.position.set(11,0,-6),m.rotation.y=1.65,m.add(TV(rO(`#c2343c`,2,2.28)));let h=J(`#bfe3ff`,{emissive:`#ffc978`,emissiveIntensity:.05,transparent:!0,opacity:.4,depthWrite:!1,roughness:.04,metalness:.8,envMapIntensity:2});e.add(Y(1.65,1.15,.02,h,12,1.45,-14));for(let t of[9.3,14.7])e.add(Y(1.25,1.05,.03,h,t,1.6,-6));let g=z.interruptores.map(yU),_=new K(new n1(5,1.6),new lp({map:ix(`SAIA PELA
JANELA`),transparent:!0}));_.position.set(16.68,1.7,-10),_.rotation.y=Math.PI/2,_.layers.set(1),yield;let v=t.casca.construir();yield,e.add(v,...a,m,_,f,...d,...p.flatMap(e=>[e.folha,e.brilho]),...g.map(e=>e.grupo));let y=new U;y.add(...g.map(e=>e.luz));let b=(e,t,n)=>{e.rotation.y+=((t?1.65:0)-e.rotation.y)*Math.min(1,n*9)},x=(e,t)=>{g.forEach(({cupula:n,luz:r,lugar:i},a)=>{let o=t[a]===!0;n.emissiveIntensity=o?1.6:0;let s=a===0&&e!==void 0;r.color.set(s?`#ffd9a0`:`#ffc978`),r.distance=s?10:9,r.decay=s?1.6:1.8,r.intensity=s?7:o?9:0,s?r.position.set(e.centro.x,2.2,e.centro.z):r.position.copy(i)})};return{grupo:e,luzes:y,atualizar(e,t,n,i){b(m,n.portaAberta,e),d.forEach((t,r)=>{n.fresta?.indice===r?t.rotation.y=1.65*n.fresta.abertura:b(t,n.portas[r]===!0,e)});let s=n.fresta?bt[n.fresta.indice]:void 0;f.visible=s!==void 0,s&&f.position.set(s.centro.x,0,s.centro.z+mt-ht/2),a.forEach((e,t)=>{l[t].visible=n.fresta?.indice!==t;let[a,o]=[i.position.x-r[t].x,i.position.z-r[t].z];e.visible=Math.hypot(a,o)<(t<bt.length?EU:eW)}),p.forEach(({folha:e,brilho:r},i)=>{e.visible=a[i].visible,r.visible=e.visible&&!n.desenhos.includes(i),r.rotation.y=t*2,r.position.y=2.2+Math.sin(t*2+i)*.04}),o.offset.set(t*.004,t*.009),x(bt.find(e=>wt(e,n.jogador.pos)),n.luzes),h.emissiveIntensity=.05+n.luzes.filter(Boolean).length*.3}}}function iW(){let e=new U,t={min:[195,0,-4],max:[205,3,4]},n=ED(t),r=tD(sO(),{comodo:t,sujeira:.75}),i=(e,t,n,i)=>ux(e,3,t,r,n,1.5,i,eO.papel),a=(e,t,r,i)=>ux(e,.11,t,n.rodape,r,.075,i,eO.rodape);e.add(ux(10,.2,8,n.carpete,200,-.08,0,eO.carpete),ux(10,.2,8,n.forro,200,3.1,0,eO.forro),i(10.6,.3,200,-4.15),i(10.6,.3,200,4.15),i(.3,8,194.85,0),i(.3,8,205.15,0),a(10,.03,200,-3.985),a(4.2,.03,197.1,3.985),a(4.2,.03,202.9,3.985),a(.03,8,195.015,0),a(.03,8,204.985,0),tO(195.006,1.4,1));let o=[TD(197.7,.6,30,!1,200.1),TD(202.5,.6,0)];e.add(...o.map(e=>e.grupo));let s=new U,c=[];return e.traverse(e=>{e instanceof nv&&c.push(e,e.target)}),s.add(...c),{grupo:e,luzes:o,luz:s}}function aW(){let{grupo:e,luzes:t,luz:n}=iW(),r=nx(),{telefone:i,tv:a}=z,o=fM(),s=`#7a5638`,c=`#a5141f`,l=(e,t)=>{let n=o.em(e,t);n.caixa(.86,.045,.62,s,0,.68,0,`madeira`),n.caixa(.76,.12,.52,s,0,.6,0,`madeira`),n.caixa(.3,.075,.012,`#94704c`,0,.6,.266,`madeira`),n.bola(.016,`#c9a354`,0,.6,.285);for(let e of[-.36,.36])for(let t of[-.24,.24])n.cil(.026,.018,.56,s,e,.28,t,`madeira`);return n},u=l(i.x,i.z-.7);u.caixa(.24,.05,.22,c,0,.73,0),u.caixa(.2,.06,.15,c,0,.77,-.02,`liso`,[.35,0,0]),u.cil(.062,.066,.014,`#e8dfc8`,0,.79,.045,`liso`,[.6,0,0]),u.cil(.024,.024,.02,c,0,.793,.047,`liso`,[.6,0,0]);for(let e=0;e<10;e++)u.bola(.008,`#1c1512`,Math.sin(e*.55-2.4)*.045,.797+Math.cos(e*.55-2.4)*.026,.05-Math.cos(e*.55-2.4)*.036);u.cil(.017,.017,.2,c,0,.86,-.05,`liso`,[0,0,Math.PI/2]);for(let e of[-1,1])u.cil(.034,.028,.045,c,e*.108,.842,-.05),u.caixa(.02,.05,.03,c,e*.05,.825,-.05);for(let e=0;e<16;e++)u.bola(.009,`#6d0d14`,-.13-e*.011,.74+Math.sin(e*1.9)*.012-(e>11?(e-11)*.012:0),.03+Math.cos(e*1.9)*.012);let d=l(a.x,a.z-.7);d.caixa(.8,.6,.3,`#4a3527`,0,1.01,.08,`madeira`),d.caixa(.62,.46,.24,`#2a2420`,0,1,-.16),d.caixa(.56,.48,.03,`#191613`,-.08,1.02,.235),d.caixa(.13,.48,.02,`#8d8372`,.3,1.02,.235);for(let e of[1.18,1.07])d.cil(.034,.038,.03,`#c9c0a8`,.3,e,.255,`liso`,[Math.PI/2,0,0]);for(let e=0;e<7;e++)d.caixa(.09,.008,.01,`#2a2420`,.3,.83+e*.022,.248);for(let e of[-1,1])d.cil(.004,.006,.5,`#c9ccd6`,e*.13,1.54,.02,`liso`,[0,0,-e*.5]);e.add(o.construir());let f=new K(new i1(.85,24,16,Math.PI/2-.29,.58,Math.PI/2-.23,.46),new lp({map:r,color:new W(1.25,1.35,1.45)}));f.position.set(a.x-.08,1.02,a.z-.7+.3-.85),e.add(f),z.pistas.forEach((t,n)=>{let r=cx(new n1(.55,.7),J(`#ffffff`,{map:rx(`I`.repeat(n+1))}),t.x,1.5,-3.98);r.rotation.z=(n-1)*.07,e.add(r)});let p=z.portaFundos,m=J(`#5b4124`),h=rO(`#d9b42c`);return h.position.set(p.x-.6,0,p.z-.05),e.add(h,cx(new dh(.1,2.3,.1),m,p.x-.65,1.15,p.z-.04),cx(new dh(.1,2.3,.1),m,p.x+.65,1.15,p.z-.04),cx(new dh(1.4,.1,.1),m,p.x,2.26,p.z-.04)),TV(e),{grupo:e,luz:n,atualizar(e){t[1].brilho(Math.sin(e*.9+2)>.99?.5:1),r.offset.set(e*7.3%1,e*11.9%1)}}}var oW=.22;function sW(e,t){let n=(e+t*3.7)%(9+t);return n<oW?r(Math.abs(n-oW/2)/(oW/2),0,1):1}var cW=(e,t,n)=>r(e+(t?n/8:-n/4),0,1),lW=e=>e.filter(Boolean).length*2,uW=`
  float acaso(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ruido(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(acaso(i), acaso(i + vec2(1, 0)), f.x), mix(acaso(i + vec2(0, 1)), acaso(i + vec2(1, 1)), f.x), f.y);
  }
  float nevoa(vec2 p) {
    float soma = 0.0;
    float peso = 0.5;
    for (int i = 0; i < 5; i++) {
      soma += ruido(p) * peso;
      p = p * 2.03 + 11.7;
      peso *= 0.5;
    }
    return soma;
  }
`,dW=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;function fW(){let e=new h1({side:1,depthWrite:!1,fog:!1,uniforms:{tempo:{value:0},medo:{value:0},noite:{value:0}},vertexShader:`varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,fragmentShader:`
      uniform float tempo;
      uniform float medo;
      uniform float noite;
      varying vec3 p;
      ${uW}
      void main() {
        vec3 d = normalize(p);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 horizonte = vec3(1.05, 0.68, 0.6);
        vec3 rosa = vec3(0.86, 0.52, 0.64);
        vec3 meio = vec3(0.4, 0.5, 0.8);
        vec3 topo = vec3(0.09, 0.08, 0.34);
        vec3 cor = mix(horizonte, rosa, smoothstep(0.0, 0.14, h));
        cor = mix(cor, meio, smoothstep(0.1, 0.38, h));
        cor = mix(cor, topo, smoothstep(0.34, 0.95, h));

        // Faixas de aurora bem leves, lá no alto.
        if (h > 0.3) {
          float faixa = nevoa(vec2(atan(d.z, d.x) * 3.0, d.y * 9.0 - tempo * 0.03));
          cor += vec3(0.1, 0.35, 0.4) * smoothstep(0.55, 0.85, faixa) * smoothstep(0.3, 0.6, h) * (1.0 - smoothstep(0.7, 1.0, h));
        }

        vec2 celula = vec2(atan(d.z, d.x) * 90.0, d.y * 160.0);
        float estrela = step(0.992, acaso(floor(celula))) * smoothstep(0.35, 0.05, length(fract(celula) - 0.5));
        cor += vec3(0.8) * estrela * smoothstep(0.32, 0.62, h) * (0.6 + 0.4 * sin(tempo * 2.0 + acaso(floor(celula)) * 30.0));

        vec3 sol = normalize(vec3(25.0, 16.0, 18.0));
        float brilho = max(dot(d, sol), 0.0);
        cor += vec3(1.0, 0.72, 0.45) * (pow(brilho, 600.0) * 2.2 + pow(brilho, 12.0) * 0.28);

        // Abaixo do horizonte e no topo não há nuvem: nem calcula.
        if (h > 0.015 && h < 0.9) {
        vec2 plano = d.xz / (h + 0.16);
        float densa = nevoa(plano * 1.25 + vec2(tempo * 0.012, tempo * 0.004));
        float fina = nevoa(plano * 3.1 - vec2(tempo * 0.02, 0.0));
        float nuvem = smoothstep(0.46, 0.74, densa * 0.78 + fina * 0.22) * smoothstep(0.015, 0.14, h) * (1.0 - smoothstep(0.55, 0.9, h));
        // Volume: onde há mais nuvem na direção do sol, este ponto está na sombra dela.
        float rumoAoSol = nevoa(plano * 1.25 + normalize(sol.xz) * 0.16 + vec2(tempo * 0.012, tempo * 0.004));
        float luz = clamp(0.62 + (densa - rumoAoSol) * 3.4 + (fina - 0.5) * 0.35, 0.0, 1.0);
        vec3 sombra = mix(vec3(0.5, 0.42, 0.62), vec3(0.72, 0.5, 0.6), 1.0 - h);
        vec3 clara = vec3(1.12, 0.92, 0.88) + vec3(0.55, 0.32, 0.12) * pow(brilho, 3.0);
        cor = mix(cor, mix(sombra, clara, luz), nuvem * 0.94);
        }

        cor = mix(cor, cor * vec3(0.6, 0.3, 0.42), medo * 0.75);
        cor = mix(cor, cor * vec3(0.2, 0.09, 0.2), noite);
        gl_FragColor = vec4(cor, 1.0);
        ${dW}
      }`}),t=new K(new i1(400,32,20),e);return t.renderOrder=1,{malha:t,u:e.uniforms}}var pW=`
  uniform float tempo;
  uniform float aberto;
  uniform float pupila;
  uniform float medo;
  uniform vec2 olhar;
  varying vec2 vUv;
  ${uW}
  void main() {
    vec2 p = (vUv - 0.5) * vec2(2.8, 1.8);
    float curva = pow(max(0.0, 1.0 - p.x * p.x), 0.8);
    float cima = 0.5 * curva * aberto;
    float baixo = -0.38 * curva * aberto;
    float dentro = step(abs(p.x), 1.0) * smoothstep(baixo - 0.008, baixo + 0.008, p.y) * (1.0 - smoothstep(cima - 0.008, cima + 0.008, p.y));

    // Halo rosado em volta, respirando.
    float longe = length(p * vec2(0.8, 1.35));
    float halo = exp(-longe * longe * 2.6) * (0.55 + 0.12 * sin(tempo * 1.3));
    vec3 cor = mix(vec3(1.0, 0.55, 0.75), vec3(0.9, 0.12, 0.2), medo);
    float alfa = halo * 0.75;

    // Pálpebras e cílios.
    float borda = step(abs(p.x), 1.08);
    float palpebra = borda * smoothstep(0.2, 0.0, max(p.y - cima, 0.0)) * step(cima, p.y);
    cor = mix(cor, vec3(0.42, 0.18, 0.36), palpebra * 0.85);
    alfa = max(alfa, palpebra * 0.85 * (1.0 - smoothstep(0.9, 1.08, abs(p.x))));
    float contorno = borda * (smoothstep(0.028, 0.0, abs(p.y - cima)) + smoothstep(0.018, 0.0, abs(p.y - baixo)));
    float torto = p.x + (p.y - cima) * p.x * 0.9;
    float cilio = step(0.78, abs(sin(torto * 24.0))) * step(cima, p.y) * step(p.y, cima + 0.13 * (0.4 + curva)) * step(abs(p.x), 0.97);
    float risco = clamp(contorno + cilio, 0.0, 1.0);
    cor = mix(cor, vec3(0.12, 0.03, 0.14), risco);
    alfa = max(alfa, risco);

    if (dentro > 0.0) {
      vec3 branco = mix(vec3(1.05, 0.98, 0.92), vec3(0.85, 0.55, 0.62), smoothstep(0.35, 1.0, abs(p.x)));
      float veia = smoothstep(0.035, 0.0, abs(nevoa(p * vec2(4.0, 7.0)) - 0.5)) * smoothstep(0.3, 0.9, abs(p.x));
      branco = mix(branco, vec3(0.75, 0.16, 0.22), veia * (0.45 + 0.5 * medo));
      vec2 centro = olhar * vec2(0.2, 0.08);
      vec2 q = p - centro;
      float r = length(q);
      float angulo = atan(q.y, q.x);
      float fibra = nevoa(vec2(angulo * 9.0, r * 14.0 - tempo * 0.15));
      vec3 iris = mix(vec3(1.1, 0.72, 0.18), vec3(0.08, 0.55, 0.62), smoothstep(0.09, 0.22, r));
      iris = mix(iris, vec3(0.24, 0.12, 0.55), smoothstep(0.2, 0.34, r));
      iris = mix(iris, vec3(0.75, 0.08, 0.16), medo * 0.7);
      iris *= 0.55 + fibra * 1.0;
      iris *= 1.0 - smoothstep(0.29, 0.35, r) * 0.75;
      vec3 olho = mix(branco, iris, 1.0 - smoothstep(0.33, 0.35, r));
      float raio = mix(0.085, 0.19, pupila);
      olho = mix(olho, vec3(0.02, 0.0, 0.05), 1.0 - smoothstep(raio - 0.012, raio + 0.012, r));
      olho *= 1.0 - 0.5 * smoothstep(cima - 0.2, cima, p.y);
      olho += vec3(1.6) * (1.0 - smoothstep(0.035, 0.06, length(q - vec2(-0.11, 0.11))));
      olho += vec3(0.9) * (1.0 - smoothstep(0.014, 0.028, length(q - vec2(0.1, -0.08))));
      cor = mix(cor, olho, dentro * (1.0 - clamp(contorno, 0.0, 1.0)));
      alfa = max(alfa, dentro);
    }
    if (alfa < 0.01) discard;
    gl_FragColor = vec4(cor, alfa);
    ${dW}
  }
`;function mW(){let e=new h1({transparent:!0,depthWrite:!1,fog:!1,uniforms:{tempo:{value:0},aberto:{value:1},pupila:{value:.3},medo:{value:0},olhar:{value:new V}},vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,fragmentShader:pW});return{malha:new K(new n1(2.8,1.8),e),u:e.uniforms}}var hW=[[-.55,.52,7],[1.05,.4,6],[-1.6,.36,8],[2.2,.55,5],[-2.6,.45,6],[3.1,.3,9]];function gW(){let e=fW(),t=mW(),n=hW.map(()=>mW()),r=hW.map(()=>0),i=new U;i.add(e.malha,t.malha,...n.map(e=>e.malha));let a=new H,o=new H,s=0;return{grupo:i,reflexo(e){let t=new rd,{malha:n,u:r}=fW();r.noite.value=e,r.medo.value=e;let i=new K(new ph(390,32).rotateX(-Math.PI/2),new lp({color:e?`#05040a`:`#6f7d52`,fog:!1}));return i.position.y=-14,t.add(n,i),{cena:t,forca:e?.3:.62}},atualizar(i,c,l,{medo:u,luzes:d,noite:f}){e.malha.position.copy(l.position),e.u.tempo.value=c,e.u.medo.value=u,e.u.noite.value=f;let{x:p,z:m}=z.olho,h=Math.hypot(p-l.position.x,m-l.position.z);t.malha.position.set(p,l.position.y+Math.tan(z.olhoElevacao)*h,m),l.getWorldDirection(a),o.copy(t.malha.position).sub(l.position).normalize(),s=cW(s,a.angleTo(o)<.35,i),t.malha.lookAt(l.position),t.malha.scale.setScalar(17*(1+.65*s));let g=1-s;t.u.tempo.value=c,t.u.medo.value=u,t.u.aberto.value=sW(c,0),t.u.pupila.value=Math.min(1,.2+u+s*.35),t.u.olhar.value.set(Math.sin(c*.37)*g,Math.sin(c*.61)*g);let _=lW(d);n.forEach((e,t)=>{r[t]=r[t]+(+(t<_)-r[t])*Math.min(1,i*.9),e.malha.visible=r[t]>.02;let[n,a,o]=hW[t];e.malha.position.set(l.position.x-Math.sin(n)*Math.cos(a)*150,l.position.y+Math.sin(a)*150,l.position.z-Math.cos(n)*Math.cos(a)*150),e.malha.lookAt(l.position),e.malha.scale.setScalar(o),e.u.tempo.value=c+t,e.u.medo.value=u,e.u.aberto.value=r[t]*sW(c,t+1),e.u.pupila.value=.25+u*.6})}}}var _W=26,vW=40,yW=[2400,4500,7500,12e3],bW=`
  float vento(vec2 p, float t) { return sin(t * 1.6 + p.x * 0.55 + p.y * 0.4) * 0.6 + sin(t * 3.7 + p.x * 1.9 - p.y * 1.3) * 0.25; }
`;function xW(){let e=new Uint8Array(65536),t=e=>(e+.5)/256*vW*2-vW,n=(e,n)=>un({x:t(e),z:t(n)})?255:0,r=Uint8Array.from({length:4225},(e,t)=>n(t%65*4,Math.floor(t/65)*4));for(let t=0;t<256;t++)for(let i=0;i<256;i++){let a=Math.floor(t/4)*65+Math.floor(i/4),o=r[a],s=o===r[a+1]&&o===r[a+65]&&o===r[a+65+1];e[t*256+i]=s?o:n(i,t)}let i=new sm(e,256,256,wa);return i.magFilter=i.minFilter=ra,i.needsUpdate=!0,i}function SW(){let e=P(63),[t,n,r]=[[],[],[]];for(let i=0;i<7;i++){let[i,a,o,s]=[e()*Math.PI*2,.06+e()*.09,.03+e()*.07,.006+e()*.005],[c,l]=[(e()-.5)*.17,(e()-.5)*.17],[u,d]=[Math.cos(i),Math.sin(i)],f=t.length/3;for(let[e,r]of[[0,1],[.55,.8],[1,0]]){let i=o*e*e;for(let o of r?[-1,1]:[0]){t.push(c+u*i-d*o*s*r,a*e,l+d*i+u*o*s*r);let f=.4+e*.5;n.push(f,f,f*(1-e*.12))}}r.push(f,f+1,f+2,f+1,f+3,f+2,f+2,f+3,f+4)}let i=new wf;return i.setAttribute(`position`,new G(t,3)),i.setAttribute(`color`,new G(n,3)),i.setAttribute(`normal`,new G(t.map((e,t)=>+(t%3==1)),3)),i.setIndex(r),i}var CW=e=>e.replace(`#include <normal_fragment_begin>`,`#include <normal_fragment_begin>
normal = normalize(vNormal);
nonPerturbedNormal = normal;`);function wW(){let e={tempo:{value:0},centro:{value:new V},mascara:{value:xW()}},t=new _1({vertexColors:!0,roughness:.75,side:2,envMapIntensity:.8});t.onBeforeCompile=t=>{Object.assign(t.uniforms,e),t.vertexShader=`uniform float tempo;
uniform vec2 centro;
uniform sampler2D mascara;
${bW}
${t.vertexShader}`.replace(`#include <begin_vertex>`,`#include <begin_vertex>
        vec2 raiz = instanceMatrix[3].xz;
        vec2 lugar = mod(raiz - centro, ${_W.toFixed(1)}) - ${(_W/2).toFixed(1)};
        float longe = length(lugar) / ${(_W/2).toFixed(1)};
        lugar += centro;
        float cresce = texture2D(mascara, clamp(lugar / ${80 .toFixed(1)} + 0.5, 0.0, 1.0)).r;
        transformed *= smoothstep(0.35, 0.8, cresce) * (1.0 - smoothstep(0.72, 1.0, longe));
        vec2 salto = lugar - raiz;
        salto += vec2(0.8, 0.45) * vento(lugar, tempo) * position.y * position.y * 2.6;`).replace(`#include <project_vertex>`,`vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);
        mvPosition.xz += salto;
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`).replace(`#include <worldpos_vertex>`,`#include <worldpos_vertex>
        #if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
          worldPosition.xz += salto;
        #endif`),t.fragmentShader=CW(t.fragmentShader)};let n=yW[3],r=new ym(SW(),t,n),i=P(61),[a,o,s,c]=[new xl,new W,new Tc,new H(0,1,0)],l=[`#6f9443`,`#5b8439`,`#7f9f4a`,`#668d40`,`#8f9850`];for(let e=0;e<n;e++){let t=.7+i()*.75;s.setFromAxisAngle(c,i()*Math.PI*2),a.compose(new H(i()*_W,0,i()*_W),s,new H(t,t*(.8+i()*.5),t)),r.setMatrixAt(e,a),r.setColorAt(e,o.set(l[Math.floor(i()*l.length)]))}return r.frustumCulled=!1,r.receiveShadow=!0,r.userData.porQualidade=yW,{malha:r,atualizar(t,n){e.tempo.value=t,e.centro.value.set(n.position.x,n.position.z),r.visible=n.position.x<100}}}function TW(){let e=[],t=(e,t)=>{let n=e.index?e.toNonIndexed():e,r=new W(t),i=n.getAttribute(`position`).count;return n.setAttribute(`color`,new G(Array.from({length:i},()=>[r.r,r.g,r.b]).flat(),3)),n};e.push(t(new mh(.004,.006,.2,3,1,!0).translate(0,.1,0),`#4d7a35`));for(let n=0;n<6;n++){let r=new ph(.024,5).scale(1.5,.75,1).translate(.034,0,0).rotateX(-Math.PI/2).rotateZ(.3);e.push(t(r.rotateY(n/6*Math.PI*2).translate(0,.2,0),`#ffffff`))}e.push(t(new i1(.016,5,3).scale(1,.6,1).translate(0,.205,0),`#e8b030`));let n=g9(e);e.forEach(e=>e.dispose());let r=new ym(n,new _1({vertexColors:!0,side:2,roughness:.7}),700),i=P(64),[a,o]=[new xl,new W],s=[`#f7a9c2`,`#fbe58c`,`#ffffff`,`#cdb0f2`],c=0;for(let e=0;e<2800&&c<700;e++){let e={x:i()*78-39,z:i()*78-39};if(Math.sin(e.x*.7)*Math.sin(e.z*.6+1)<.15||!un(e))continue;let t=.7+i()*.6,n=new Tc().setFromEuler(new iu((i()-.5)*.5,i()*6.28,(i()-.5)*.5));r.setMatrixAt(c,a.compose(new H(e.x,0,e.z),n,new H(t,t,t))),r.setColorAt(c,o.set(s[Math.floor(i()*s.length)])),c++}return r.userData.porQualidade=[.4,.7,1,1].map(e=>Math.floor(c*e)),r.count=c,r.receiveShadow=!0,r}function EW(){let e=P(31),t=[[`#e8a3b8`,`#f3c3d0`,`#d98ba6`],[`#b3a0cc`,`#c9b8de`,`#a08cbc`],[`#7d9c5a`,`#93ad68`,`#6a8a4e`],[`#d99a5e`,`#e6b377`,`#c4804a`]],n=fM(),r=[],i=new H(0,0,1);for(let{x:a,z:o,tamanho:s}of pn){let c=n.em(a,o),l=e()*Math.PI*2,u=t[Math.floor(e()*t.length)],d=1.9+e()*.5;c.cil(.13*s,.23*s,d,`#b7a596`,0,d/2,0,`casca`),c.cil(.22*s,.36*s,.28,`#a39284`,0,.12,0,`casca`);let f=[];for(let t=0;t<5;t++){let n=l+t/5*Math.PI*2+e()*.7,[r,i]=[.42+e()*.35,(1.5+e()*.6)*s],a=new H(Math.cos(n)*Math.sin(r),Math.cos(r),Math.sin(n)*Math.sin(r)),o=new iu().setFromQuaternion(new Tc().setFromUnitVectors(new H(0,1,0),a)),u=a.clone().multiplyScalar(i/2);c.cil(.035*s,.09*s,i,`#a89788`,u.x,d-.1+u.y,u.z,`casca`,[o.x,o.y,o.z]);let p=a.multiplyScalar(i);f.push(new gl(p.x,d+p.y+.35*s,p.z,(.85+e()*.3)*s))}f.push(new gl(0,d+2.25*s,0,1.05*s));let p=new H(0,d+1.2*s,0);for(let t of f)for(let n=0;n<38;n++){let n=new H(e()-.5,(e()-.42)*.85,e()-.5).normalize(),c=n.clone().multiplyScalar(t.w*(.45+e()*.55)).add(new H(t.x,t.y,t.z)),l=new Tc().setFromUnitVectors(i,n.clone().add(new H(e()-.5,e()-.5,e()-.5)).normalize()).multiply(new Tc().setFromAxisAngle(i,e()*6.28)),d=(.6+e()*.35)*s,f=c.clone().sub(p).normalize().lerp(n,.45).normalize(),m=wc.clamp(c.distanceTo(new H(t.x,t.y,t.z))/t.w,.4,1),h=new W(u[Math.floor(e()*u.length)]).multiplyScalar((.6+.4*m)*(.86+.22*f.y)*(.92+e()*.16)),g=c.clone().add(new H(a,0,o));r.push({matriz:new xl().compose(g,l,new H(d,d,d)),cor:h,normal:f})}}for(let t=r.length-1;t>0;t--){let n=Math.floor(e()*(t+1));[r[t],r[n]]=[r[n],r[t]]}let a={value:0},o=new _1({map:xD(),alphaTest:.42,side:2,roughness:.85,envMapIntensity:1.1});o.onBeforeCompile=e=>{e.uniforms.tempo=a,e.vertexShader=`uniform float tempo;
attribute vec3 normalDaCopa;
${bW}
${e.vertexShader}`.replace(`#include <defaultnormal_vertex>`,`#include <defaultnormal_vertex>
transformedNormal = normalMatrix * normalDaCopa;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
transformed.xy += vec2(0.05, 0.035) * vento(instanceMatrix[3].xz + position.xy, tempo);`),e.fragmentShader=CW(e.fragmentShader).replace(`#include <alphatest_fragment>`,`#include <alphatest_fragment>
      vec3 rumo = normalize(vViewPosition);
      if (abs(dot(rumo, normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))))) < 0.22) discard;`)};let s=new ym(new n1(1,1),o,r.length),c=new Float32Array(r.length*3);r.forEach(({matriz:e,cor:t,normal:n},r)=>{s.setMatrixAt(r,e),s.setColorAt(r,t),n.toArray(c,r*3)}),s.geometry.setAttribute(`normalDaCopa`,new dm(c,3)),s.userData.porQualidade=[.55,.75,1,1].map(e=>Math.floor(r.length*e)),s.castShadow=!0,s.receiveShadow=!0,s.frustumCulled=!1;let l=new U;return l.add(n.construir(),s),{grupo:l,atualizar:e=>void(a.value=e)}}function*eG(){let e=wW();yield;let t=EW();yield;let n=new U;return n.add(e.malha,TW(),t.grupo),{grupo:n,atualizar(n,r){e.atualizar(n,r),t.atualizar(n)}}}function tG(){let e=tD(bD(`grama`,{color:`#c3d6a0`},[18,9]),{gramado:`volta`}),t=.36,n=g9(_n().map(({x:e,z:n,raio:r,altura:i},a)=>{let o=new i1(r,48,10,0,Math.PI*2,0,Math.PI*t),s=o.getAttribute(`uv`);for(let e=0;e<s.count;e++)s.setY(e,1-(1-s.getY(e))*t);let c=o.getAttribute(`position`);for(let e=0;e<c.count;e++){let[t,n,r]=[c.getX(e),c.getY(e),c.getZ(e)],i=1+.05*Math.sin(t*.31+a)*Math.cos(r*.27-a*2)+.025*Math.sin(t*.83+r*.71+a);c.setXYZ(e,t*i*1.25,n*i,r*i*1.1)}return o.computeVertexNormals(),o.translate(e,-i,n)}),!1);if(!n)throw Error(`Não consegui juntar as colinas.`);let r=cx(n,e);return r.castShadow=!1,r}function nG(e,t,n){let r=new Eh(e.map(([e,t])=>new H(e,0,t))),i=r.getLength(),a=[],o=[],s=[],c=[];for(let e=0;e<=140;e++){let n=e/140,l=r.getPointAt(n),u=r.getTangentAt(n);for(let e of[-1,1])a.push(l.x+u.z*e*(t/2),.02,l.z-u.x*e*(t/2)),o.push((e+1)/2*(t/1.6),n*i/1.6),s.push(e);e<140&&c.push(e*2,e*2+1,e*2+2,e*2+1,e*2+3,e*2+2)}let l=new wf;l.setAttribute(`position`,new G(a,3)),l.setAttribute(`uv`,new G(o,2)),l.setAttribute(`borda`,new G(s,1)),l.setIndex(c),l.computeVertexNormals();let u=new K(l,n);return u.receiveShadow=!0,u}function rG(){let e=P(83),t=[],n=.26;for(let e=-40;e<=40;e+=n)t.push([e,-40,0],[e,40,0],[-40,e,1],[40,e,1]);for(let e=28;e<40;e+=n)t.push([-3,e,1],[3,e,1]);let r=new w_(new pg([[-.045,0],[.045,0],[.045,.95],[0,1.05],[-.045,.95]].map(([e,t])=>new V(e,t))),{depth:.022,bevelEnabled:!1}).translate(0,0,.03),i=bD(`madeira`,{color:`#f3ece0`}),a=new ym(r,i,t.length),o=new xl,s=new W;t.forEach(([t,n,r],i)=>{let c=new Tc().setFromEuler(new iu(0,r?Math.PI/2:0,(e()-.5)*.035,`YXZ`));a.setMatrixAt(i,o.compose(new H(t,0,n),c,new H(1,.96+e()*.07,1))),a.setColorAt(i,s.setScalar(.84+e()*.16))}),a.castShadow=!0,a.receiveShadow=!0;let c=new U;for(let e of[.3,.78]){for(let t of[-40,40])c.add(Y(80,.075,.04,i,0,e,t),Y(.04,.075,80,i,t,e,0));for(let t of[-3,3])c.add(Y(.04,.075,11.6,i,t,e,33.8))}let l=new U;return l.add(a,TV(c)),l}function iG(){let e=new U,t=J(`#c9c9d2`,{metalness:.6,roughness:.4}),n=cx(new mh(.55,.55,.06,8),J(`#c8252c`),z.placa.x,2.2,z.placa.z);n.rotation.set(Math.PI/2,Math.PI/8,0);let r=new K(new n1(.72,.72),J(`#ffffff`,{map:tx()}));r.position.set(z.placa.x,2.2,z.placa.z+.04),e.add(Y(.09,2.2,.09,t,z.placa.x,1.1,z.placa.z),n,r);let{x:i,z:a}=z.escada,o=fM(),s=o.em(i,a),c=`#d8c4a4`;for(let e of[-.4,.4])s.caixa(.09,26,.09,c,e,13,0,`madeira`);for(let e=.4;e<26;e+=.45)s.cil(.026,.026,.8,c,0,e,0,`madeira`,[0,0,Math.PI/2]);return s.caixa(2.6,.3,2.6,`#6f5a86`,0,26.2,0,`madeira`),e.add(o.construir()),e}function*aG(){let e=new U,t=tD(bD(`grama`,{color:`#c3d6a0`},[110,110]),{gramado:`mundo`}),n=new K(new n1(260,260),t);n.rotation.x=-Math.PI/2,n.receiveShadow=!0,yield;let r=function(){let e=tD(bD(`terra`,{color:`#ecd6d2`,side:2,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2}),{umido:.4}),t=e.onBeforeCompile;return e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>
attribute float borda;
varying float vBorda;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vBorda = borda;`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vBorda;`).replace(`#include <color_fragment>`,`#include <color_fragment>
        float beira = abs(vBorda) + (dgManchas(vMundo.xz * 2.4) - 0.5) * 0.42 + (dgRuido(vMundo.xz * 17.0) - 0.5) * 0.16;
        diffuseColor.a = 1.0 - smoothstep(0.76, 0.9, beira);
        diffuseColor.rgb *= 1.0 - 0.35 * smoothstep(0.45, 0.85, beira);
        diffuseColor.rgb *= 1.0 - 0.12 * smoothstep(0.16, 0.0, abs(abs(vBorda) - 0.38));`)},e.customProgramCacheKey=()=>`terra-batida`,e}();yield;let i=gW();yield;let a=yield*eG();return yield,e.add(i.grupo,n,tG(),a.grupo,...on.map(({largura:e,pontos:t})=>nG(t.map(([e,t])=>[e,t]),e*1.3,r)),rG(),iG()),{grupo:e,reflexo:i.reflexo,atualizar(e,t,n,r){a.atualizar(t,n),i.atualizar(e,t,n,r)}}}var oG=4,sG=4,cG={l:512,a:256},lG=6,uG=.015,dG=.22,fG=`"Segoe Print", "Bradley Hand", "Chalkboard SE", "Comic Sans MS", cursive`,pG={carvao:`#1b171d`,giz:`#37356e`,tinta:`#7d1020`,papel:`#2a2430`};function mG({largura:e,altura:t},n){let r=Math.min((cG.l-12)/e,(cG.a-12)/t);return{x:n%oG*cG.l+lG,y:Math.floor(n/oG)*cG.a+lG,l:e*r,a:t*r}}function hG(e,t,n,r){let i=()=>r()*5;e.fillStyle=`#e8dcbb`,e.beginPath(),e.moveTo(i(),6+i()),e.lineTo(t-i(),6+i()),e.lineTo(t-i(),n-i()),e.lineTo(i(),n-i()),e.fill(),e.globalCompositeOperation=`source-atop`;for(let i=0;i<5;i++){let[i,a,o]=[r()*t,r()*n,20+r()*50],s=e.createRadialGradient(i,a,o*.3,i,a,o);s.addColorStop(0,`rgba(140,100,50,0.16)`),s.addColorStop(1,`rgba(140,100,50,0)`),e.fillStyle=s,e.fillRect(i-o,a-o,o*2,o*2)}e.fillStyle=`rgba(90,70,40,0.22)`,e.fillRect(t*.5,0,1.5,n),e.fillRect(0,n*.52,t,1.5),e.globalCompositeOperation=`source-over`,e.fillStyle=`rgba(214,190,120,0.9)`;for(let n of[t*.06,t*.82])e.fillRect(n,0,t*.12,13)}function gG(e,t,n,r,i,a,o){let s=(a===`papel`?t:t.toUpperCase()).split(`
`),c=t=>[...t].reduce((t,n)=>t+e.measureText(n).width,0);e.font=`bold 100px ${fG}`;let l=Math.min(i*.86/s.length/1.2,r*.92*100/Math.max(...s.map(c)));e.font=`bold ${l}px ${fG}`,e.textBaseline=`middle`,e.textAlign=`center`;let u=l*1.2;s.forEach((t,d)=>{let f=n+(r-c(t))/2,p=i/2+(d-(s.length-1)/2)*u;for(let n of t){let t=e.measureText(n).width,[r,i]=[f+t/2,p+(o()-.5)*l*.1];e.save(),e.translate(r,i),e.rotate((o()-.5)*.13);for(let t=0;t<2;t++)e.fillText(n,(o()-.5)*2,(o()-.5)*2);e.restore(),a===`tinta`&&n!==` `&&o()<.3&&_G(e,r,i+l*.25,l*(.3+o()*.7)),f+=t}})}function _G(e,t,n,r){let i=e.createLinearGradient(0,n,0,n+r);i.addColorStop(0,pG.tinta),i.addColorStop(1,`rgba(125,16,32,0)`),e.save(),e.fillStyle=i,e.fillRect(t,n,2.5,r),e.restore()}var vG={direita:0,esquerda:Math.PI,cima:-Math.PI/2};function yG(e,t,n,r,i,a){e.save(),e.translate(n,r),e.rotate(vG[t]),e.lineWidth=i*.11,e.lineCap=`round`,e.lineJoin=`round`;let o=i/2;for(let t=0;t<2;t++){let t=()=>(a()-.5)*i*.07;e.beginPath(),e.moveTo(-o+t(),t()),e.quadraticCurveTo(0,t()*3,o,0),e.moveTo(o*.3+t(),-o*.6+t()),e.lineTo(o,0),e.lineTo(o*.3+t(),o*.6+t()),e.stroke()}e.restore()}function bG(e,t,n,r,i){e.globalCompositeOperation=`destination-out`;for(let a=0;a<t*n/26;a++)e.fillStyle=`rgba(0,0,0,${i()*r})`,e.fillRect(i()*t,i()*n,1+i()*2.5,1+i()*1.5);e.globalCompositeOperation=`source-over`}function xG(e,t,n){let{x:r,y:i,l:a,a:o}=mG(t,n),s=P(500+n);e.save(),e.beginPath(),e.rect(r,i,a,o),e.clip(),e.translate(r,i),t.estilo===`papel`&&hG(e,a,o,s),e.fillStyle=e.strokeStyle=pG[t.estilo];let c=t.seta?a*dG:0;gG(e,e7[t.id],t.seta===`esquerda`?c:0,a-c,o,t.estilo,s),t.seta&&yG(e,t.seta,t.seta===`esquerda`?c/2:a-c/2,o/2,c*.74,s),t.estilo!==`papel`&&bG(e,a,o,t.estilo===`tinta`?.45:.8,s),e.restore()}function SG(){let[e,t]=[oG*cG.l,sG*cG.a],n=b7.map((n,r)=>{let{x:i,y:a,l:o,a:s}=mG(n,r),c=new n1(n.largura,n.altura),l=c.getAttribute(`uv`);for(let n=0;n<l.count;n++)l.setXY(n,(i+l.getX(n)*o)/e,1-(a+(1-l.getY(n))*s)/t);return c.translate(0,0,uG).rotateY(n.yaw).translate(n.pos.x,n.y,n.pos.z)}),r=g9(n,!1);return n.forEach(e=>e.dispose()),r}function CG(){let e=new U,t=C8(oG*cG.l,sG*cG.a,e=>b7.forEach((t,n)=>xG(e,t,n)));t.anisotropy=8;let n=new _1({map:t,roughness:1,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),r=new K(SG(),n);return r.receiveShadow=!0,e.add(r),{grupo:e,atualizar(t,n){e.visible=n.zona===`fora`}}}function wG(e){let t=bD(`madeira`,{color:`#f3ece0`}),{cadeira:n,portao:r,lembranca:i,saidaAndar:a,portaAmarelaCentro:o}=z,s=fM(),c=s.em(n.x,n.z),l=`#e9dfd0`;c.caixa(.5,.045,.48,l,0,.5,0,`madeira`);for(let e of[-.21,.21])c.caixa(.045,.5,.045,l,e,.25,-.2,`madeira`),c.caixa(.045,1.08,.045,l,e,.54,.22,`madeira`),c.cil(.012,.012,.42,l,e,.2,0,`madeira`,[Math.PI/2,0,0]);for(let e of[.72,.87,1.02])c.caixa(.4,.08,.02,l,0,e,.22,`madeira`);let u=s.em(o.x,o.z);for(let e of[-1,1])u.caixa(.14,2.4,.2,`#f3ece0`,e*.67,1.2,0,`madeira`);u.caixa(1.5,.14,.2,`#f3ece0`,0,2.33,0,`madeira`);let d=s.construir();e.add(d);let f=new U;f.position.set(n.x,.64,n.z);let p=cx(new mh(.07,.07,.08,16),J(`#222533`,{metalness:.7,roughness:.2}),0,0,.14);p.rotation.x=Math.PI/2,f.add(Y(.34,.22,.18,J(`#f4f1ea`)),Y(.34,.04,.19,J(`#e0663c`),0,-.04,0),p);let m=new U;for(let e=-2.6;e<=2.6;e+=.5)m.add(Y(.1,1.1,.1,t,e,.55,r.z));m.add(Y(5.6,.1,.08,t,0,.9,r.z)),TV(m);let h=TV(rO(`#e2bd2e`));h.position.set(o.x-.6,0,o.z);let g=Y(.34,.22,.26,J(`#ffd36e`,{emissive:`#ff9d3c`,emissiveIntensity:1.2}),i.x,.45,i.z),_=new U;return _.add(Y(1.3,2.3,.08,new lp({color:`#fff6ff`}),a.x,1.15,a.z),Y(.14,2.45,.2,t,a.x-.72,1.22,a.z),Y(.14,2.45,.2,t,a.x+.72,1.22,a.z)),TV(_),e.add(h,f,m,g,_),{assento:d,camera:f,grade:m,caixinha:g,saida:_}}function TG(e){let t=new Map;for(let n of e)n.traverse(e=>{if(!(e instanceof K)||e instanceof ym)return;let n=e.material;if(!n.isMeshStandardMaterial||!n.vertexColors)return;let r=[n.customProgramCacheKey(),n.map?.source.uuid,n.transparent,n.opacity,n.roughness,n.metalness].join(`|`),i=t.get(r);i?e.material=i:t.set(r,n)})}var EG=new H(30,27,20);function eK(e){let t=new sv(`#ffd3a0`,3.4);t.castShadow=!0,Object.assign(t.shadow.camera,{left:-24,right:24,top:24,bottom:-24,far:110}),t.shadow.bias=-4e-4,t.shadow.normalBias=.05,t.shadow.radius=3;let n=new sv(`#a9b8ff`,.25);return n.position.set(-20,18,-25),e.add(t,t.target,n,new h0(`#d6d8f4`,`#8f8068`,.5)),(e,n)=>{t.target.position.set(e,0,n),t.position.copy(t.target.position).add(EG)}}function*tK(e,t,n,r=!0){let i=new rd;i.fog=new nd(`#dcaeb4`,28,210);let a=yield*aG();yield;let o=yield*rW();yield;let s=aW();yield;let c=CG();yield;let l=r?nE(n):yT(()=>nE(n));yield;let u=rE();yield;let d=eK(i),f=wG(i);i.add(a.grupo,o.grupo,o.luzes,s.grupo,s.luz,c.grupo,l.grupo,u.grupo),l.grupo.visible=!1,yield,TG([a.grupo,o.grupo,s.grupo,f.assento]);let p=()=>{let t=e.jogador.pos.x>100;s.grupo.visible=t,a.grupo.visible=o.grupo.visible=f.assento.visible=!t};return p(),{scene:i,reflexo:a.reflexo(e.noite),terceira:e=>l.grupo.visible=e,bote:u.bote,atualizar(n,r){p(),a.atualizar(n,r,t,e),d(e.jogador.pos.x,e.jogador.pos.z),o.atualizar(n,r,e,t),s.atualizar(r),c.atualizar(r,e),l.atualizar(e.jogador,n,e.medo,r),u.atualizar(e.entidade,n,r),f.camera.visible=!e.temCamera,f.grade.visible=!e.temCamera,f.caixinha.visible=!e.lembranca,f.caixinha.rotation.y=r,f.saida.visible=e.resolvido}}}var nK=(e,t,n,r,i)=>({id:e,rotulo:t,ponto:n,raio:r,usar:i}),rK=e=>[{tipo:`mensagem`,texto:e}];function iK(e){let t=t7.rotulos;return[nK(`sairFundos`,t.sairFundos,z.portaFundos,1.4,()=>e.irPara(`fora`)),nK(`telefone`,t.telefone,z.telefone,1.3,()=>{var t=e;return[{tipo:`som`,nome:`telefone`},...rK(t.pistas.length?t.luzes.every(Boolean)?t7.dicaFinal:t7.dicaSemLuzes:t7.dicaSemPistas)]}),nK(`tv`,t.tv,z.tv,1.3,()=>[...rK(t7.salvo),{tipo:`salvar`}]),...z.pistas.map((n,r)=>nK(`pista`,t.pista,n,1,()=>function(e,t){return e.pistas.includes(t)||(e.pistas=[...e.pistas,t].sort()),[{tipo:`pista`,indice:t},...rK(T5[t]),{tipo:`salvar`}]}(e,r)))]}function aK(e){let t=t7.rotulos;return bt.flatMap((n,r)=>{let i=Et(n),a=nK(`porta`,e.portas[r]?t.fechar:t.abrir,i.porta,1.5,()=>e.alternarPortaDaCasa(r));return!e.desenhos.includes(r)&&wt(n,e.jogador.pos)?[a,nK(`desenho`,t.desenho,i.desenho,1.1,()=>e.pegarDesenho(r))]:[a]})}function oK(e){let t=t7.rotulos,n=[nK(`portaAmarela`,t.portaAmarela,z.portaAmarelaCentro,1.8,()=>e.irPara(`fundos`)),nK(`placa`,t.placa,z.placa,1.8,()=>rK(t7.placa)),nK(`escada`,t.escada,z.escada,2,()=>rK(t7.escada)),...aK(e)];if(e.temCamera||n.push(nK(`camera`,t.camera,z.cadeira,1.8,()=>function(e){return e.temCamera=!0,[{tipo:`som`,nome:`pegar`},...rK(t7.pegouCamera),{tipo:`salvar`}]}(e))),e.lembranca||n.push(nK(`lembranca`,t.lembranca,z.lembranca,1.6,()=>function(e){return e.lembranca=!0,[{tipo:`som`,nome:`pegar`},...rK(t7.lembranca),{tipo:`salvar`}]}(e))),e.resolvido)return n.push(nK(`saida`,t.saida,z.saidaAndar,1.8,()=>[{tipo:`andarConcluido`}])),n;let r=e.portaAberta?t.fechar:t.abrir;return n.push(nK(`portaCasa`,r,z.portaCasaCentro,1.8,()=>e.alternarPorta())),z.interruptores.forEach((r,i)=>{e.luzes[i]||n.push(nK(`interruptor`,t.interruptor,r,1.3,()=>e.acender(i)))}),nn(e.jogador.pos)&&n.push(nK(`janela`,t.janela,z.janelaDentro,1.2,()=>e.pularJanela())),n}function sK(e){let t=e.zona===`fora`?w7(e.jogador.pos,e.jogador.yaw):null;return t&&nK(`recado`,t7.rotulos.recado,t.pos,1/0,()=>e.lerRecado(t.id))}var cK=e=>e.zona===`fundos`?iK(e):oK(e);function lK(e,t,n){let{pos:r,yaw:i,pitch:a}=e.jogador,s=o(r,t),c=Math.cos(a)*Math.cos(n)*Math.cos(i-s)+Math.sin(a)*Math.sin(n);return Math.acos(Math.min(1,Math.max(-1,c)))}function uK(e){if(!e.temCamera||e.zona!==`fora`)return{olho:!1,escrita:!1,entidade:!1};let{pos:t}=e.jogador,r=lK(e,z.olho,z.olhoElevacao)<.35,i=t.x>z.escrita.x&&n(t,z.escrita)<9&&lK(e,z.escrita,0)<.6,a=e.entidade;return{olho:r,escrita:i,entidade:a.modo!==`ausente`&&a.modo!==`vencida`&&n(t,a.pos)<25&&lK(e,a.pos,0)<.5&&pt(t,a.pos,e.caixas())}}var dK=pn.map(({x:e,z:n,tamanho:r})=>({tipo:`quina`,pos:t(e,n),raio:.25*r})),fK=class{rng;id=`dreamcore`;tema=`dreamcore`;assinatura={som:`batidasLonge`,legenda:t7.legendaBatidas,pausa:4.5};fresta=null;jogador;entidade=cF(z.surgimentos[0]);medo=0;zona=`fora`;temCamera;luzes;pistas;lembranca;achouFundos;capturas;olho;portaAberta=!0;resolvido=!1;noite=0;portas=bt.map(()=>!1);desenhos;recados;proximaBatida=0;encarando=0;proximoGrito=0;graca=0;objetivoEm=1;surgeEm=N.surgeAposSegundos;distancia=1/0;medirEm=0;gradeEmCache=null;constructor(e,t){this.rng=e;let n=T7(t);this.temCamera=n.temCamera,this.luzes=[...n.luzes],this.pistas=[...n.pistas],this.lembranca=n.lembranca,this.achouFundos=n.achouFundos,this.capturas=n.capturas,this.olho=n.olho,this.desenhos=[...n.desenhos],this.recados=[...n.recados],this.zona=n.temCamera&&n.achouFundos?`fundos`:`fora`;let r=this.zona===`fundos`?z.chegadaFundos:n.temCamera?z.entrada:z.nascimento;this.jogador=o9(r),n.resolvido?this.manterVitoria():n.entidadeAtiva&&this.surgir([])}manterVitoria(){this.resolvido=!0,this.portaAberta=!1,this.entidade={...cF(z.centroCasa),modo:`vencida`}}get aSalvo(){return this.zona===`fundos`}get tetoBaixo(){let e=nn(this.jogador.pos)||bt.some(e=>wt(e,this.jogador.pos));return this.zona===`fundos`||e}esconderijo(){if(this.zona!==`fora`||this.graca>0)return null;if(!this.portaAberta&&nn(this.jogador.pos))return z.portaCasa;let e=bt.find((e,t)=>!this.portas[t]&&wt(e,this.jogador.pos));return e?Et(e).frente:null}dentroDeCasaFechada(e){return!this.portaAberta&&nn(e)||bt.some((t,n)=>!this.portas[n]&&wt(t,e))}destravar(){return this.zona=`fora`,this.jogador=o9(this.temCamera?z.entrada:z.nascimento),this.graca=N.graca,[]}salvar(){return{temCamera:this.temCamera,luzes:[...this.luzes],pistas:[...this.pistas],lembranca:this.lembranca,achouFundos:this.achouFundos,capturas:this.capturas,olho:this.olho,entidadeAtiva:this.entidade.modo!==`ausente`,resolvido:this.resolvido,desenhos:[...this.desenhos],recados:[...this.recados]}}caixas(){let e=[...this.temCamera?[]:[hn],...this.portaAberta?[]:[gn],...bt.filter((e,t)=>!this.portas[t]).map(St)];return e.length?[...mn,...e]:mn}get grade(){let e=`${this.temCamera}|${this.portaAberta}|${this.portas.join()}`;return this.gradeEmCache?.chave!==e&&(this.gradeEmCache={chave:e,grade:mO(en,this.caixas())}),this.gradeEmCache.grade}mirar(e,t){this.jogador=s9(this.jogador,e,t)}atualizar(e,t){let n=[];return this.jogador=c9(this.jogador,t,e,this.caixas(),this.medo),this.graca=Math.max(0,this.graca-e),this.dizerObjetivo(e,n),this.contarSurgimento(e,n),this.resolvido||this.moverEntidade(e,n),this.atualizarMedo(e),n}dizerObjetivo(e,t){this.temCamera||this.objetivoEm<=0||(this.objetivoEm-=e,this.objetivoEm<=0&&t.push({tipo:`mensagem`,texto:t7.objetivo}))}contarSurgimento(e,t){this.temCamera&&!this.resolvido&&this.entidade.modo===`ausente`&&(this.surgeEm-=e,this.surgeEm<=0&&this.surgir(t))}pontoMaisLonge(e){return z.surgimentos.reduce((t,r)=>n(r,e)>n(t,e)?r:t,z.surgimentos[0])}surgir(e){let t=this.pontoMaisLonge(this.zona===`fundos`?z.portaAmarela:this.jogador.pos);this.entidade={...cF(t),modo:`rondando`},this.graca=N.graca,e.push({tipo:`entidadeSurgiu`},{tipo:`legenda`,texto:t7.legendaSurgiu,pos:t})}contexto(){let e=this.luzes.every(Boolean)&&this.portaAberta;return{jogador:this.jogador,caixas:this.caixas(),grade:this.grade,rng:this.rng,protegido:this.zona===`fundos`||this.graca>0,isca:e?{ponto:z.centroCasa,area:tn}:null,fatorVelocidade:this.encarando>0?.02:this.capturas>=N.capturasParaDica?N.fatorAposDica:1,batida:this.esconderijo(),proibido:e=>this.dentroDeCasaFechada(e)}}moverEntidade(e,t){if(this.entidade.modo===`ausente`)return;let n=this.contexto(),r=this.entidade.modo===`perseguindo`;this.encarando=Math.max(0,this.encarando-e),this.proximoGrito-=e,this.entidade=wF(this.entidade,n,e),!r&&this.entidade.modo===`perseguindo`&&this.proximoGrito<=0&&this.gritar(t),this.zona===`fora`&&this.graca<=0&&TF(this.entidade,this.jogador.pos,n.caixas)&&this.capturar(t),this.baterNaPorta(e,t)}gritar(e){let{pos:t}=this.entidade;this.encarando=.9,this.proximoGrito=14,e.push({tipo:`som`,nome:`grito`,pos:t},{tipo:`legenda`,texto:t7.legendaGrito,pos:t})}baterNaPorta(e,t){if(!(this.entidade.modo===`batendo`&&this.entidade.paradaPor>0)){this.proximaBatida=0;return}let n=this.proximaBatida===0;if(this.proximaBatida-=e,!n&&this.proximaBatida>0)return;this.proximaBatida=2.8;let{pos:r}=this.entidade;t.push({tipo:`som`,nome:`batidas`,pos:r},{tipo:`legenda`,texto:t7.legendaNaPorta,pos:r}),n&&t.push({tipo:`mensagem`,texto:t7.estaBatendo})}alternarPortaDaCasa(e){let t=bt[e],n={tipo:`som`,nome:`porta`,pos:Et(t).porta};if(this.portas[e]){let e=this.entidade;if(e.modo!==`ausente`&&e.modo!==`vencida`&&(wt(t,e.pos)||Tt(t,e.pos)))return[{tipo:`mensagem`,texto:t7.algoSegura}];if(Tt(t,this.jogador.pos))return[{tipo:`mensagem`,texto:t7.saiaDaSoleira}]}return this.portas=this.portas.map((t,n)=>n===e?!t:t),[n]}pegarDesenho(e){if(this.desenhos.includes(e))return[];this.desenhos=[...this.desenhos,e].sort((e,t)=>e-t);let t=this.desenhos.length===bt.length,n=t7.achouDesenho(this.desenhos.length,bt.length,E5[e]);return[{tipo:`som`,nome:`pegar`},{tipo:`mensagem`,texto:t?`${n} ${t7.todosDesenhos}`:n},{tipo:`salvar`}]}lerRecado(e){let t=C7(e);return this.recados.includes(e)?[{tipo:`mensagem`,texto:`"${t}"`}]:(this.recados=b7.map(e=>e.id).filter(t=>t===e||this.recados.includes(t)),[{tipo:`mensagem`,texto:t7.achouRecado(this.recados.length,b7.length,t)},{tipo:`salvar`}])}capturar(e){this.capturas++,this.zona=this.achouFundos?`fundos`:`fora`,this.jogador=o9(this.achouFundos?z.chegadaFundos:z.entrada);let t=this.pontoMaisLonge(this.achouFundos?z.portaAmarela:z.entrada);this.entidade={...cF(t),modo:`rondando`},this.graca=N.graca,this.portaAberta=!0,this.medo=0,this.distancia=1/0,e.push({tipo:`capturado`},{tipo:`salvar`}),this.capturas===N.capturasParaDica&&e.push({tipo:`mensagem`,texto:t7.dicaDisponivel})}atualizarMedo(e){let t=!this.resolvido&&this.zona===`fora`&&this.entidade.modo!==`ausente`;if(this.medirEm-=e,!t)this.distancia=1/0;else if(this.medirEm<=0){let e=this.dentroDeCasaFechada(this.jogador.pos)?null:ik(this.grade,this.entidade.pos,this.jogador.pos);this.distancia=e?ak(this.entidade.pos,e):n(this.entidade.pos,this.jogador.pos)*1.5,this.medirEm=.25}this.medo=h(this.medo,m(this.distancia),e)}interativoPerto(){let e=null,t=1/0;for(let r of cK(this)){let i=n(this.jogador.pos,r.ponto);i<=r.raio&&i<t&&([e,t]=[r,i])}return e??sK(this)}acaoDisponivel(){let e=this.interativoPerto();return e&&{id:e.id,rotulo:e.rotulo}}interagir(){return this.interativoPerto()?.usar()??[]}acender(e){this.luzes=this.luzes.map((t,n)=>t||n===e);let t=this.luzes.filter(Boolean).length,n=[{tipo:`som`,nome:`interruptor`},{tipo:`mensagem`,texto:t===3?t7.todasAcesas:t7.luzAcesa(t)}];return t>=2&&this.entidade.modo===`ausente`&&this.surgir(n),[...n,{tipo:`salvar`}]}alternarPorta(){let e={tipo:`som`,nome:`porta`,pos:z.portaCasaCentro};return this.portaAberta?this.entidade.modo!==`ausente`&&nn(this.entidade.pos)?this.fecharComElaDentro():[this.jogador.pos,this.entidade.pos].some(e=>pK(e))?[{tipo:`mensagem`,texto:t7.vaoOcupado}]:(this.portaAberta=!1,[e]):(this.portaAberta=!0,[e])}fecharComElaDentro(){let e=nn(this.jogador.pos)||pK(this.jogador.pos);return!this.luzes.every(Boolean)||e?[{tipo:`som`,nome:`estrondo`,pos:z.portaCasaCentro},{tipo:`legenda`,texto:t7.legendaEstrondo,pos:z.portaCasaCentro},{tipo:`mensagem`,texto:e?t7.voceDentro:t7.naoPrende}]:(this.portaAberta=!1,this.resolvido=!0,this.entidade={...this.entidade,modo:`vencida`,alvo:null,caminho:[]},[{tipo:`som`,nome:`vitoria`},{tipo:`mensagem`,texto:t7.venceu},{tipo:`resolvido`},{tipo:`salvar`}])}irPara(e){this.zona=e;let n=e===`fundos`;this.achouFundos||=n,n||(this.graca=N.graca);let r=n?z.chegadaFundos:z.portaAmarela;this.jogador={...this.jogador,pos:t(r.x,r.z),yaw:n?0:Math.PI,pitch:0};let i=[{tipo:`som`,nome:`porta`}];return n&&i.push({tipo:`mensagem`,texto:t7.fundos},{tipo:`salvar`}),i}pularJanela(){return this.jogador={...this.jogador,pos:z.janelaFora,yaw:0},[{tipo:`som`,nome:`janela`}]}fotografar(){let e=uK(this);return e.olho&&(this.olho=!0),{...e,aviso:e.olho?t7.fotoDoOlho:e.escrita?t7.fotoDaEscrita:null}}diario(){return{pistas:T5.map((e,t)=>this.pistas.includes(t)?e:null),achados:{titulo:t7.tituloAchados(this.desenhos.length,bt.length,this.recados.length,b7.length),frases:[...this.desenhos.map(e=>E5[e]),...this.recados.map(C7)],vazio:t7.semAchados},lembranca:this.lembranca?`a caixinha de música`:null}}esconderijos(){if(this.zona!==`fora`)return[];let e=bt.flatMap((e,n)=>this.portas[n]||wt(e,this.jogador.pos)?[]:[{tipo:`porta`,pos:Et(e).porta,fora:t(0,1),indice:n}]);return[...dK,...e]}},pK=e=>e.x>10.65&&e.x<13.35&&Math.abs(e.z+6)<.5,mK=[R(-3.15,-4,-2.85,4),R(2.85,-4,3.15,4),R(-3,3.85,3,4.15),R(-3,-4.15,-.6,-3.85),R(.6,-4.15,3,-3.85),R(-1.15,-16,-.85,-4.15),R(.85,-16,1.15,-4.15),R(-1,-16.15,1,-15.85)],hK=R(-.6,-4.12,.6,-3.88),gK=class{jogador=o9(t(0,2.5));medo=0;porta=t(0,-4);fimDoCorredor=t(0,-14);aberta=!1;saiu=!1;caixas(){return this.aberta?mK:[...mK,hK]}mirar(e,t){this.jogador=s9(this.jogador,e,t)}atualizar(e,t){return this.jogador=c9(this.jogador,t,e,this.caixas()),this.saiu||this.jogador.pos.z>-13?[]:(this.saiu=!0,[{tipo:`entrarNoAndar`}])}acaoDisponivel(){return this.aberta||n(this.jogador.pos,this.porta)>1.8?null:{id:`porta`,rotulo:t7.rotulos.porta}}interagir(){return this.acaoDisponivel()?(this.aberta=!0,[{tipo:`som`,nome:`porta`,pos:this.porta}]):[]}},_K={*dreamcore(e,t,n){let r=new fK(P(Date.now()),n);return{sim:r,cena:yield*tK(r,e,t)}},*backroom(e,t,n){let r=new tL(P(Date.now()),n);return{sim:r,cena:yield*sF(r,t)}},*poolroom(e,t,n){let r=new SV(P(Date.now()),n);return{sim:r,cena:yield*TB(r,t)}}};function*vK(e,t,n,r){let i=_K[e];if(!i)throw Error(`Andar desconhecido: ${e}`);return{id:`andar`,...yield*i(t,n,r)}}function*yK(e,n){let r=new fK(P(1));r.temCamera=!0,r.medo=.8,r.noite=1,r.luzes=[!0,!1,!1],r.portas=r.portas.map((e,t)=>t%3==0),r.jogador=o9(t(0,8)),r.entidade={...cF(t(-3,3)),modo:`na_casa`,yaw:Math.PI};let i=yield*tK(r,e,n,!1);return function(e){e.traverse(e=>{(e instanceof h0||e instanceof sv)&&(e.intensity*=.16)}),e.fog=new nd(`#12060f`,7,75)}(i.scene),{id:`menu`,sim:r,cena:i}}var bK=(e,t)=>JSON.stringify(e.tipo===`menu`?[e.tipo]:e.tipo===`andar`?[e.tipo,e.id,e.salvo??null,t]:[e.tipo,t]),xK=[`papel`,`carpete`,`forro`,`madeira`],SK=[...xK,`grama`,`terra`,`tabuas`,`florido`,`estofado`,`ripado`,`telha`,`casca`],CK={menu:SK,salazero:xK,dreamcore:SK,backroom:[...xK,`estofado`],poolroom:[...xK,`estofado`]};function*wK(e,t,n){return e.tipo===`menu`?yield*yK(t,n):e.tipo===`salazero`?function(e){let t=new gK;return{id:`salazero`,sim:t,cena:cH(t,e)}}(n):yield*vK(e.id,t,n,e.salvo)}var TK=25e3;function EK(e,t=()=>performance.now()){let n=[],r=0,i=null,a=!1,o=!1,s=null;function c(e,n){a=!0;let r=t(),i,o=new Promise(e=>i=setTimeout(e,TK));Promise.race([e,o]).catch(()=>void 0).then(()=>{clearTimeout(i),n.espera+=t()-r,a=!1})}return{tempos:n,get pronto(){return r>=e.length},get falha(){return s},cancelar(){o=!0},avancar(l){let u=t();for(;!o&&!a&&s===null&&r<e.length;){let{nome:a,trabalho:o}=e[r];i||(i=o(),n.push({nome:a,ms:0,maior:0,espera:0}));let d=n.at(-1),f=t();try{let e=i.next();e.done?(i=null,r++):e.value&&c(e.value,d)}catch(e){s=e??Error(`Falha ao preparar o nível.`)}let p=t();if(d.ms+=p-f,d.maior=Math.max(d.maior,p-f),p-u>=l)return}}}}function eq(e,t,n){let r=null,i=null,a=[],o=[],s=CE(),c=n=>[{nome:`reflexo`,trabalho:()=>e.prepararReflexo(n.nivel.cena.scene,n.nivel.cena.reflexo)},{nome:`shaders`,trabalho:()=>e.prepararShaders(n.nivel.cena.scene,s,t)},{nome:`texturas na placa`,trabalho:()=>e.enviarTexturas(n.nivel.cena.scene,t)},{nome:`aquecimento`,trabalho:()=>e.aquecer(n.nivel.cena.scene,s)}];function l(t,n,r){let i=CK[n.tipo===`andar`?n.id:n.tipo]??[];return[{nome:`superficies`,*trabalho(){for(let e of i)yield*u(vD(e));E8()}},...n.tipo===`menu`?[]:[{nome:`traje`,trabalho:()=>u(_T())}],{nome:`cena`,*trabalho(){t.nivel=yield*wK(n,e.camera,r),yield,t.nivel.cena.atualizar(1/60,0)}},...c(t)]}function*u(e){for(;!e.next().done;)yield}function d(e){e!==i&&a.push(e)}return{planejar:function(t,n){let a=bK(t,n);if(r?.chave===a&&(r.nivel||r.preparo.falha===null))return;r?.preparo.cancelar(),r?.nivel&&d(r.nivel),r=null;let o=t.tipo===`menu`?i:null,s={chave:a,nivel:o,preparo:EK([]),sombra:e.comSombra};o||(s.preparo=EK(l(s,t,n))),r=s},descartar:d,get ocupada(){return r!==null},get trabalhando(){return r!==null&&!r.preparo.pronto&&r.preparo.falha===null},get pronto(){return r!==null&&r.nivel!==null&&(r.preparo.pronto||r.preparo.falha!==null)},get falha(){return r&&!r.nivel?r.preparo.falha:null},avancar(t){let n=a.shift();n?(e.soltarCena(n.cena.scene),dx(n.cena.scene)):r&&(function(t){t.sombra!==e.comSombra&&(t.sombra=e.comSombra,t.nivel&&(t.preparo.cancelar(),t.preparo=EK(c(t))))}(r),r.preparo.avancar(t))},tirar(){if(!r?.nivel)throw Error(`Nenhum nível preparado.`);let{chave:e,nivel:t,preparo:a}=r;return o.push({chave:e,etapas:a.tempos}),o.length>10&&o.shift(),t.id===`menu`&&n&&(i=t),r=null,t},relatorio:()=>({agora:r&&{chave:r.chave,pronto:r.preparo.pronto,falha:r.preparo.falha,etapas:r.preparo.tempos},historico:[...o]})}}function tq(e){let t=0,n=0,r=0,i=0,a=0,o=0;return(s,c)=>{let l=[];a-=c,o-=c;let u=s.jogador;return(t=u.movendo?t+c*u.velocidade:0)>1.7&&(t=0,e.passo(u.correndo,u.agachado,s.naAgua)),n-=c,s.medo>.35&&n<=0&&(e.coracao(s.medo),n=1.15-.65*s.medo),r-=c,(s.medo>.65||u.exausto)&&r<=0&&(e.respiracao(s.medo),r=1.7-.7*s.medo,s.medo>.75&&o<=0&&(l.push({tipo:`legenda`,texto:t7.legendaOfegante}),o=10)),i-=c,!Cn(s)||i>0||s.resolvido||s.entidade.modo===`ausente`||(i=s.entidade.modo===`perseguindo`?1.8:s.assinatura.pausa,s.aSalvo)||(e.tocar(s.assinatura.som,s.entidade.pos),a<=0&&(l.push({tipo:`legenda`,texto:s.assinatura.legenda,pos:s.entidade.pos}),a=6)),l}}var nq=1/60,rq={jogando:4,menu:8,parado:14,carregando:26},iq=document.querySelector(`#tela`),aq=document.querySelector(`#ui`);function oq(e){let t=document.createElement(`p`);t.textContent=e,t.style.cssText=`position:fixed;inset:0;display:grid;place-content:center;padding:2rem;text-align:center`,document.body.append(t)}!iq||!aq?oq(`A página do jogo está incompleta. Recarregue.`):document.createElement(`canvas`).getContext(`webgl2`)?(function(t,i){let a=st(function(){try{return window.localStorage}catch{return null}}()),s=a.carregarOpcoes(),c=a.carregar(),d=hx(),f=gx(s.toque,d),p=new c5(t,d,a.nivelAprendido());p.aoBaixar=e=>a.lembrarNivel(e);let m=new o8,h=new u,g=new e(h),_=new j(h),v=tq(g),y=wE(p.camera),b=r7(i),x=w5(),S=P(Date.now()+7),C=ii(8),w=`menu`,T={id:`vazio`,sim:new gK,cena:{scene:new rd,terceira:()=>{},atualizar:()=>{}}},E=eq(p,[x.malha],function(e){let t=navigator.deviceMemory??8;return!e&&t>=4}(d)),D=null,O=1,k=!1,A=!1,M=()=>T.id===`andar`&&Cn(T.sim)?T.sim:null,N=s.vista===`terceira`,te=null,ne=-1,ie=0,ae=[],oe=!1,se=0,F=0,ce=0,ue=0,de=!1,fe=0,pe=0,me=null,he=re(t,()=>w===`jogando`||w===`carregando`,()=>w===`diario`),ge=o7(i,he);function _e(){f=gx(s.toque,d),b.modoToque(f),ge.definirTamanho(s.tamanhoToque),i.classList.toggle(`modo-toque`,f),ge.mostrar(f&&w===`jogando`)}function ve(){let e=document.documentElement;if(!f||!e.requestFullscreen)return;let t=screen.orientation;e.requestFullscreen().then(()=>t?.lock?.(`landscape`)).catch(()=>void 0)}let ye=xE(i,{toque:()=>f,semSave:()=>!a.persistente,jogarArquivo(e){be(e);let t=we();t.tipo===`andar`?R(t.id,t.salvo):ct()},recomecar(e){be(e),xe(e),ct()},apagarArquivo:e=>xe(e),arquivoAtual:()=>a.arquivo,resumo:e=>a9(a.ler(e)),escolher:e=>R(e,c.andar?.id===e?c.andar.estado:void 0),retomar:()=>rt(),destravar(){gt(M()?.destravar()??[]),rt()},reiniciar:()=>R(M()?.id??`dreamcore`),sair:()=>at(),verEntidade(e){te&&T===te||(D=null,te=uE(),tt(te),ue=0,ne=-1),e!==ne&&(ce=.45),ne=e,te.mostrar(e,s.traje)},opcoes:()=>s,mudarOpcoes(e){let t=e.qualidade!==s.qualidade,n=e.traje!==s.traje;s=e,N=e.vista===`terceira`,_e(),a.gravarOpcoes(e),h.volumes(e),t&&(p.definirQualidade(e.qualidade),A=!0),n&&!D&&Te()}});function be(e){Ce(),e!==a.arquivo&&Se(),a.usarArquivo(e),c=a.carregar()}function xe(e){a.apagar(e),e===a.arquivo&&(oe=!1,c=le(),Se(),T.id===`menu`&&!D&&Te())}function Se(){ae.forEach(e=>URL.revokeObjectURL(e)),ae=[]}function I(){oe=!1,a.gravar(c)}let Ce=()=>void(oe&&I());function we(){if(c.andar&&yn(c.andar.id)?.disponivel)return{tipo:`andar`,id:c.andar.id,salvo:c.andar.estado};let e=Sn(c.concluidos);return e?{tipo:`andar`,id:e.id}:{tipo:`salazero`}}function Te(){let e=M(),t=e?.resolvido?xn(e.id):null;T.id===`menu`?E.planejar(we(),s.traje):T.id===`salazero`?E.planejar({tipo:`andar`,id:`dreamcore`},s.traje):t&&E.planejar({tipo:`andar`,id:t.id},s.traje)}function L(e,t){if(E.planejar(e,s.traje),D=t,E.pronto)return Ee();e.tipo!==`menu`&&(w=`carregando`,ye.fechar(),b.visivel(!1),b.carregando(!0),ge.mostrar(!1),!f&&!document.pointerLockElement&&he.travar())}function Ee(){let e=D;D=null,b.carregando(!1);let t=E.tirar();tt(t),t.id===`menu`?ue=0:O=0,e?.(),document.hasFocus?.()===!1&&ot(),Te()}function et(){if(E.avancar(D?rq.carregando:w===`jogando`?rq.jogando:w===`menu`?rq.menu:rq.parado),p.vigiar=!E.trabalhando,!D)!E.ocupada&&M()?.resolvido&&Te();else{if(E.pronto)return Ee();E.falha&&(console.error(`Não consegui montar o nível.`,E.falha),D=null,b.carregando(!1),w===`carregando`&&at(`Não consegui abrir este andar. Tente de novo.`))}}function tt(e){p.camera.removeFromParent(),x.malha.removeFromParent(),E.descartar(T),T=e,T.cena.scene.add(p.camera,x.malha),C=ii(e.id===`salazero`?6:14),p.usarCena(T.cena.scene,T.cena.reflexo),b.limpar(),y.desligar(),me=null,ue=1,ce=0}let nt=()=>M()?.id===`dreamcore`||!M()?`zumbido`:`silencio`;function rt(){w=`jogando`,ye.fechar(),b.visivel(!0),ge.mostrar(f),h.retomar();let e=M();_.usarTema(e&&!e.resolvido?e.tema:nt()),de=!1,he.soltarTudo(),he.consumirComandos(),he.consumirOlhar(),f||he.travar()}function it(e){w=e,ie<1||!c.andar&&!c.concluidos.length||(c={...c,tempo:(c.tempo??0)+ie},ie=0,I()),fe=performance.now(),b.visivel(!1),ge.mostrar(!1),he.soltarTudo(),he.soltarMouse(),de=!1}function at(e){it(`menu`),ie=0,D=null,T.id===`menu`?Te():L({tipo:`menu`},()=>{}),_.usarTema(`terror`),h.retomar(),ye.principal(e)}function ot(){w===`jogando`&&(it(`pausado`),h.suspender(),ye.pausa(T.id===`andar`))}function ct(){L({tipo:`salazero`},rt)}function R(e,t,n){L({tipo:`andar`,id:e,salvo:t},()=>{lt(),rt(),n&&b.mensagem(n)})}function lt(){let e=M();if(!e)return;let{id:t}=e;c={...c,andar:{id:t,estado:e.salvar()},lembrancas:e.lembranca?[...new Set([...c.lembrancas,t])]:c.lembrancas,olhos:e.olho?[...new Set([...c.olhos,t])]:c.olhos},oe||(oe=!0,`requestIdleCallback`in window?window.requestIdleCallback(Ce,{timeout:800}):setTimeout(Ce,200))}let ut=[{ate:7,longe:17,lado:.34},{ate:12,longe:10,lado:.12},{ate:15,longe:4.6,lado:.4}],dt=0;function ft(){let e=p.camera;e.position.set(1+Math.sin(F*.09)*.7,2.5+Math.sin(F*.6)*.05,22);let t=o({x:e.position.x,z:e.position.z},z.olho)+.3;e.rotation.set(.13,t,Math.sin(F*.21)*.012,`YXZ`);let{sim:n}=T,r=ut.findIndex(e=>F%15<e.ate);r!==dt&&(ce=.35),dt=r;let{longe:i,lado:a}=ut[r],s=t-a,c={x:e.position.x-Math.sin(s)*i,z:e.position.z-Math.cos(s)*i};n.entidade={...n.entidade,pos:c,yaw:o(c,{x:e.position.x,z:e.position.z})}}function pt(){let e=M();if(!e)return;lt(),c={...c,andar:null,concluidos:[...new Set([...c.concluidos,e.id])]},I();let t=xn(e.id);if(t)return R(t.id,void 0,`Andar ${bn(t.id)}. ${t.nome}.`);it(`fim`),ye.fim(`Andar ${bn(e.id)}`)}function mt(e){let t=l(o(T.sim.jogador.pos,e),T.sim.jogador.yaw);return Math.abs(t)>2.4?`atrás de você`:Math.abs(t)<.6?`à frente`:t>0?`à esquerda`:`à direita`}let ht={mensagem:e=>b.mensagem(f&&e.texto===t7.pegouCamera?t7.pegouCameraToque:e.texto),legenda:e=>b.legenda(e.pos?`${e.texto}, ${mt(e.pos)}`:e.texto),som:e=>g.tocar(e.nome,e.pos),pista:()=>{},salvar:()=>lt(),entidadeSurgiu:()=>g.tocar(M()?.assinatura.som??`batidasLonge`),capturado:()=>{g.captura(),b.mensagem(`Você acorda. Nada foi perdido.`),s.sustos&&T.cena.bote&&xt&&(me={t:0,jogador:xt}),me?b.visivel(!1):ce=1.4},resolvido:()=>_.usarTema(nt()),andarConcluido:()=>pt(),entrarNoAndar:()=>R(`dreamcore`)},gt=e=>{for(let t of e)ht[t.tipo](t)};function _t(e){let t=e?.objetivo?.()??null,{pos:r,yaw:i}=T.sim.jogador;b.objetivo(t,(t?.linhas??[]).map(({alvo:e})=>e?{giro:-l(o(r,e),i),metros:n(r,e)}:null)),b.semLuz(!!e?.noBreu&&!y.ligada())}function vt(){let e=M();if(!e?.temCamera||F<pe||me)return;pe=F+.6;let{aviso:t}=e.fotografar();m.primeiraPessoa(p.camera,e.jogador),T.cena.terceira(!1),yt(p.fotografar()),s.reduzirFlashes||b.clarao(),g.tocar(`obturador`),t&&b.mensagem(t),lt()}async function yt(e){let t=T,n=await e;if(!n||T!==t)return;let r=URL.createObjectURL(n);for(ae.push(r);ae.length>8;)URL.revokeObjectURL(ae.shift());b.polaroid(r)}function bt(e){let t=T.sim;if(w!==`carregando`){if(e===`pausa`){if(w===`jogando`)return ot();w!==`menu`&&w!==`fim`&&performance.now()-fe>300&&rt()}else{if(e===`diario`){if(w===`diario`)return rt();let e=M();return w!==`jogando`||!e?void 0:(it(`diario`),ye.diario({...e.diario(),fotos:ae,olho:e.olho}))}w===`jogando`&&(e===`interagir`&&gt(t.interagir()),e===`vista`&&(N=!N,s={...s,vista:N?`terceira`:`primeira`},a.gravarOpcoes(s)),e===`lanterna`&&y.alternar(),e===`foto`&&vt())}}}let xt=null;function St(e){if(me)return function(e){me&&(me.t+=e/1.15,he.consumirOlhar(),me.t<1||(me=null,ce=1.4,b.visivel(!0)))}(e);(function(e){let t=he.consumirOlhar(),n=he.giroPorSetas()*e*2.4,r=.0022*s.sensibilidade,i=T.sim.jogador;T.sim.mirar(i.yaw-t.x*r+n,i.pitch-t.y*r*(s.inverterY?-1:1))})(e),se=Math.min(se+e,.25);let t=T;for(;se>=nq&&w===`jogando`&&T===t&&!me;){se-=nq;let e=M();e&&(xt={...e.jogador,yaw:o(e.jogador.pos,e.entidade.pos),pitch:0}),gt(T.sim.atualizar(nq,he.intencao())),T===t&&Ct(nq)}}function Ct(e){let t=T.sim;if(!s.sustos){C={...C,vulto:null},t.fresta=null;return}let n=M(),r=n!==null&&[`perseguindo`,`batendo`,`na_casa`].includes(n.entidade.modo),i=t.medo<.35&&ce<=0&&!r,a=Si(C,{jogador:t.jogador,caixas:t.caixas(),esconderijos:t.esconderijos?.()??[],rng:S,calmo:i},e);if(C=a.estado,t.fresta=C.vulto?.fresta??null,!a.surgiu||!C.vulto)return;let{pos:o,jeito:c}=C.vulto;c!==`atras`&&(g.tocar(c===`porta`?`rangido`:`vulto`,o),b.legenda(`${c===`porta`?t7.legendaRangido:t7.legendaVulto}, ${mt(o)}`))}function wt(e){if(D&&k)return;A=!1,O=r(O+(D?e*3:-e*2),0,1);let t=T.sim,n=(T.id===`menu`?.3:t.medo)*s.psicodelia;i.classList.toggle(`calmo`,s.reduzirFlashes);let a=M(),o=4*r((n-.5)/.25,0,1);if(p.definirFov(bx(he.mirando&&a?.temCamera?s.fov*.75:s.fov+o,p.camera.aspect)),T.id===`menu`?(ft(),T.cena.terceira(!1)):te&&T===te?te.enquadrar(p.camera):(m.aplicar(p.camera,t.jogador,e,{terceira:N,caixas:t.caixas(),balanco:s.balanco,tremor:s.tremor?n:0,chao:t.chaoEm?.(t.jogador.pos)??0,tetoBaixo:!a||a.tetoBaixo,tetoEm:a?.tetoEm?e=>a.tetoEm(e):void 0}),T.cena.terceira(m.emTerceira)),me){let n=t.jogador;t.jogador=me.jogador,m.primeiraPessoa(p.camera,me.jogador),T.cena.terceira(!1),T.cena.atualizar(e,F),T.cena.bote?.(p.camera,F,me.t,s.tremor&&!s.reduzirFlashes),t.jogador=n}else T.cena.atualizar(e,F);y.atualizar(e,!!me||!!a?.noBreu,he.mirando&&!!a?.temCamera),x.atualizar(C.vulto,F,p.camera),ce=Math.max(0,ce-e),ue=Math.max(0,ue-e*1.6);let c=s.reduzirFlashes?0:Math.min(1,ue),l=Math.max(O,Math.min(1,ce+(s.reduzirFlashes?ue:0)));k=O>=1,p.desenhar({tempo:F,medo:s.reduzirFlashes?n*.5:n,escurecer:l,branco:c},e)}function Tt(e){for(let e of he.consumirComandos())bt(e);if(w===`jogando`&&(document.pointerLockElement?de=!0:de&&ot()),w===`pausado`||w===`diario`)return A&&wt(0),et();F+=e;let t=T.sim;w===`jogando`&&(ie+=e,St(e),gt(v(t,e))),h.ouvinte(T.sim.jogador.pos,T.sim.jogador.yaw),_.atualizar(T.sim.medo,s.psicodelia);let n=M(),r=T.sim.acaoDisponivel()?.rotulo??null;_t(n),b.atualizar(e,{acao:r,folego:T.sim.jogador.folego/ee.folego,mirando:he.mirando&&!!n?.temCamera}),ge.atualizar({acao:r,temCamera:!!n?.temCamera,lanterna:y.ligada(),terceira:N}),wt(e),et()}return{iniciar:function(){_e(),T.cena.scene.add(p.camera,x.malha),p.usarCena(T.cena.scene,T.cena.reflexo),p.definirQualidade(s.qualidade),at();let e=()=>{h.iniciar(s),w===`menu`&&_.usarTema(`terror`),ve()};for(let t of[`pointerup`,`keydown`])window.addEventListener(t,e,{once:!0,capture:!0});document.addEventListener(`visibilitychange`,()=>{if(!document.hidden)return void(w!==`pausado`&&h.retomar());ot(),h.suspender(),Ce()}),window.addEventListener(`resize`,()=>A=!0),window.addEventListener(`pagehide`,Ce),t.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),D=null,b.carregando(!1),it(`menu`),h.suspender(),Ce(),ye.imagemPerdida()});let n=performance.now(),r=e=>{Tt(Math.min(.1,Math.max(0,(e-n)/1e3))),n=e,requestAnimationFrame(r)};requestAnimationFrame(r)},interno:{render:p,nivel:()=>T,vulto:()=>C.vulto,estado:()=>w,preparo:()=>E.relatorio(),comando:bt,quadro:Tt,entrar:()=>at(),salaZero:ct,andar:(e=`dreamcore`,t)=>R(e,t),terceira:e=>N=e,toque:()=>f,aviso:()=>t7}}}(iq,aq).iniciar(),`serviceWorker`in navigator&&window.addEventListener(`load`,()=>{navigator.serviceWorker.register(`/Backrooms/sw.js`,{updateViaCache:`none`}).catch(()=>{})})):oq(`Seu navegador não tem WebGL 2. Atualize o Chrome, o Edge ou o Firefox para jogar Backroom.`);