const $ = id => document.getElementById(id);
const canvas = $("scene"), ctx = canvas.getContext("2d");
const W = 1280, H = 720, G = 540, TOTAL = 73;

// month, age, subtitle, start, skyTop, skyBottom, weather, city, tree, coat
const CH = [
 ["January",5,"Where it all began",3.5,"#2b3954","#6b7e99","snow",0,"bare","#2e5cb8"],
 ["February",7,"Small steps, big wonder",9.5,"#4a4368","#9f87a8","none",0,"bare","#2e5cb8"],
 ["March",9,"Learning to bloom",13.5,"#5d86a8","#bfd6e3","petals",0,"sakura","#f5f7fc"],
 ["April",11,"Curious about everything",19.5,"#5989b5","#c8dfec","petals",.15,"sakura","#f5f7fc"],
 ["May",13,"Finding your own voice",23.5,"#2c5d7a","#78a9b8","sparkles",.25,"green","#ffffff"],
 ["June",15,"Bright days, bigger dreams",29.5,"#264b6e","#6d98b8","sparkles",.35,"green","#26365e"],
 ["July",17,"Strong through the storms",33.5,"#242d3d","#49576b","rain",.45,"green","#38354a"],
 ["August",19,"A new world opens",39.5,"#364d6b","#86a3bd","none",.85,"green","#e89f71"],
 ["September",21,"Becoming you",43.5,"#585c7a","#b89b8e","leaves",1,"autumn","#488b78"],
 ["October",23,"Look how far you came",49.5,"#43385c","#9c6d73","leaves",1,"autumn","#1c1f2e"],
 ["November",25,"Standing on your own",53.5,"#2c2b4a","#765d78","leaves",1,"autumn","#c39a6b"],
 ["December",27,"Graceful. Grown. Glowing.",59.5,"#121a33","#2b3d66","snow",1,"bare","#9e1f36"]
].map(([month,age,sub,start,top,bot,weather,city,tree,coat]) => ({month,age,sub,start,top,bot,weather,city,tree,coat}));

const rnd = (a,b) => a + Math.random()*(b-a);
const parts = Array.from({length:130}, () => ({x:rnd(0,W), y:rnd(0,G), r:rnd(1.5,4.5), v:rnd(1.2,3.7), a:rnd(0,6.28)}));
const stars = Array.from({length:75}, () => ({x:rnd(0,W), y:rnd(0,G*.7), r:rnd(.7,2.4), p:rnd(0,6.28)}));
let fw = [], nextFw = 0, time = 0, playing = true, speed = 1, last = performance.now();

const circle = (x,y,r,c) => { ctx.fillStyle=c; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill(); };
const line = (x1,y1,x2,y2,c,w) => { ctx.strokeStyle=c; ctx.lineWidth=w; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); };
const glow = (x,y,r,c) => { const g=ctx.createRadialGradient(x,y,2,x,y,r); g.addColorStop(0,c); g.addColorStop(1,"rgba(255,225,160,0)"); circle(x,y,r,g); };
const mix = (a,b,t) => "#" + [1,3,5].map(i => { const p=parseInt(a.substr(i,2),16), q=parseInt(b.substr(i,2),16); return Math.round(p+(q-p)*t).toString(16).padStart(2,"0"); }).join("");
const index = () => Math.max(0, CH.findLastIndex(c => time >= c.start));

function scene(i) {
  const c = CH[i], n = CH[i+1] || c, end = CH[i+1]?.start ?? TOTAL;
  const m = Math.max(0, Math.min(1, (time-end+1.2)/1.2));
  const sky = ctx.createLinearGradient(0,0,0,G);
  sky.addColorStop(0, mix(c.top,n.top,m)); sky.addColorStop(1, mix(c.bot,n.bot,m));
  ctx.fillStyle = sky; ctx.fillRect(0,0,W,H);
  for (const s of stars) circle(s.x,s.y,s.r,`rgba(255,255,255,${(i===11?.9:.3)*(.5+.5*Math.sin(time*2.4+s.p))})`);
  const ox = (time*18)%(W+260)-130;
  glow(ox,145,190,"rgba(255,244,214,.95)");
  ctx.fillStyle="rgba(255,255,255,.22)";
  for (let k=0;k<6;k++) { const x=((k*270-time*22)%(W+240)+W+240)%(W+240)-120; ctx.beginPath(); ctx.ellipse(x,105+(k%3)*48,78,18,0,0,7); ctx.fill(); }
  ctx.fillStyle="rgba(44,52,78,.55)"; ctx.beginPath(); ctx.moveTo(0,G);
  for (let x=0;x<=W;x+=40) ctx.lineTo(x, G-85-Math.sin((x+time*14)*.008)*28);
  ctx.lineTo(W,G); ctx.fill();

  ctx.globalAlpha = (c.city+(n.city-c.city)*m)*.75;
  const scroll = time*28;
  for (let k=Math.floor(scroll/64); k*64-scroll<W; k++) {
    const x=k*64-scroll, h=110+Math.abs(Math.sin(k*1.9))*165;
    ctx.fillStyle="#252f4a"; ctx.fillRect(x,G-h,52,h);
    ctx.fillStyle = i===11 ? "#ffdf82" : "#8791aa";
    for (let row=0; row<(h-40)/24; row++) for (let col=0;col<3;col++)
      if ((k+row*2+col)%3) ctx.fillRect(x+8+col*14, G-h+16+row*24, 7, 10);
  }
  ctx.globalAlpha = 1;

  for (let x=-(time*70%190); x<W+190; x+=190) {
    line(x,G-12,x,G-84,"#3a2d29",8);
    if (c.tree==="bare") for (const d of [-30,-12,14,30]) line(x,G-64,x+d,G-104,"#3a2d29",4);
    else for (const [dx,dy,r] of [[0,-98,42],[-26,-86,28],[26,-86,28]])
      circle(x+dx,G+dy,r,{sakura:"#f6a5c0",autumn:"#d97a38",green:"#3f7d58"}[c.tree]);
  }
  ctx.fillStyle = c.weather==="snow" ? "#c9d5e3" : "#445448"; ctx.fillRect(0,G,W,H-G);
  ctx.fillStyle="#6c6966"; ctx.fillRect(0,G+26,W,64);
  for (let x=-(time*115%320); x<W+320; x+=320) { line(x,G+26,x,G-125,"#222530",5); glow(x,G-130,62,"rgba(255,226,145,.95)"); }
}

// Height, arms and school backpack change with age
function walker(c) {
  const x=W*.43, s=Math.sin(time*6.5), k=Math.min(1,.62+(c.age-5)*.032);
  ctx.save(); ctx.translate(x, G+60-Math.abs(Math.cos(time*6.5))*5); ctx.scale(k,k);
  line(0,-62,s*24,0,"#202433",10); line(0,-62,-s*24,0,"#31384d",10);
  line(0,-108,-s*22,-66,c.coat,9);
  if (c.age<=17) { ctx.fillStyle="#b5443c"; ctx.fillRect(-32,-114,16,38); }
  ctx.fillStyle=c.coat; ctx.beginPath(); ctx.roundRect(-20,-122,42,68,14); ctx.fill();
  line(0,-108,s*22,-66,c.coat,9);
  circle(4,-142,17,"#e0a987");
  ctx.fillStyle="#2b1c17"; ctx.beginPath(); ctx.arc(0,-145,18,2,6.4); ctx.fill();
  if (c.age===23) { ctx.fillStyle="#171924"; ctx.fillRect(-24,-166,56,8); }
  ctx.restore();
}

// step = elapsed animation time in 60fps frames; 0 while paused
function weather(type, step) {
  if (type==="none") return;
  for (const p of parts) {
    const rain=type==="rain", leaf=type==="petals"||type==="leaves";
    p.x -= (rain?3.2:.8)*step; p.y += (rain?14:p.v*.7)*step; p.a += .03*step;
    if (rain) line(p.x,p.y,p.x-4,p.y+18,"rgba(195,222,255,.55)",1.4);
    else if (leaf) { ctx.fillStyle = type==="petals"?"#ffc2d6":"#d6682b"; ctx.beginPath(); ctx.ellipse(p.x,p.y,p.r*2,p.r,p.a,0,7); ctx.fill(); }
    else circle(p.x+Math.sin(p.a)*8,p.y,p.r*.75, type==="snow"?"#fff":"#fff0b4");
    if (p.y>G+20 || p.x<-20) { p.x=rnd(0,W+120); p.y=-15; }
  }
}

function fireworks(step) {
  if (time>=59.5 && step && time>=nextFw) {
    const x=rnd(360,1150), y=rnd(100,300), color=["#ffd37a","#ff7eb6","#7ce8ff","#b892ff"][Math.floor(rnd(0,4))];
    for (let i=0;i<42;i++) { const a=i*6.283/42, v=rnd(1.6,5.4); fw.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,color}); }
    nextFw = time+.65;
  }
  for (const f of fw) {
    f.x+=f.vx*step; f.y+=f.vy*step; f.vy+=.04*step; f.life-=.017*step;
    ctx.globalAlpha=Math.max(0,f.life); circle(f.x,f.y,2.8,f.color);
  }
  ctx.globalAlpha=1; fw = fw.filter(f => f.life>0);
}

const dotX = i => W/2 + (i-5.5)*26;
function text(s,x,y,size,style="italic") { ctx.font=`${style} ${size}px Georgia, serif`; ctx.fillText(s,x,y); }

function overlay(i) {
  ctx.fillStyle="#fff9ec"; ctx.shadowColor="rgba(0,0,0,.5)"; ctx.shadowBlur=12;
  if (time<3.5) {
    ctx.textAlign="center"; ctx.globalAlpha=Math.min(1,.2+time,(3.5-time)/.8);
    text("For you",W/2,348,76);
    text("twelve months, twenty-seven years, one beautiful walk",W/2,402,26);
  } else {
    ctx.textAlign="right";
    if (time>=66) {
      text("Happy New Year 2027",W-72,360,62,"bold");
      text("Every step made you who you are.",W-72,405,26);
      text("Here's to all the ones ahead.",W-72,440,26);
    } else {
      const c=CH[i];
      text(c.month,W-82,165,66); text(`Age ${c.age}`,W-82,204,24,""); text(c.sub,W-82,244,28);
    }
  }
  ctx.globalAlpha=1; ctx.shadowBlur=0;
  CH.forEach((_,k) => circle(dotX(k),H-36,k===i?7:4.5,k===i?"#ffd37a":"#aab"));
}

function reset(t=0) { time=t; fw=[]; nextFw=t; }

$("playBtn").onclick = e => { playing=!playing; e.target.textContent=playing?"Pause":"Play"; };
$("restartBtn").onclick = () => reset();
$("speedBtn").onclick = e => { speed = speed===1?1.5:speed===1.5?2:1; e.target.textContent=speed+"x"; };
canvas.onclick = e => {
  const r=canvas.getBoundingClientRect(), x=(e.clientX-r.left)*W/r.width, y=(e.clientY-r.top)*H/r.height;
  const k=CH.findIndex((_,i) => Math.abs(x-dotX(i))<13 && Math.abs(y-(H-36))<20);
  if (k>=0) reset(CH[k].start);
};

let rec;
$("recordBtn").onclick = e => {
  if (rec?.state==="recording") { rec.stop(); e.target.textContent="Record"; return; }
  const type = window.MediaRecorder && ["video/mp4","video/webm"].find(t => MediaRecorder.isTypeSupported(t));
  if (!type || !canvas.captureStream) { e.target.textContent="Recording not supported"; return; }
  const chunks=[];
  rec = new MediaRecorder(canvas.captureStream(30), {mimeType:type});
  rec.ondataavailable = ev => chunks.push(ev.data);
  rec.onstop = () => {
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob(chunks,{type}));
    a.download="newyear2027."+type.split("/")[1]; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  rec.start(); e.target.textContent="Stop recording";
};

const clock = s => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(Math.floor(s%60)).padStart(2,"0")}`;
function frame(now) {
  const dt = playing ? Math.max(0, Math.min(.05,(now-last)/1000))*speed : 0;
  last = now; time += dt;
  if (time>=TOTAL) reset();
  const i=index();
  scene(i); walker(CH[i]); weather(CH[i].weather, dt*60); fireworks(dt*60); overlay(i);
  $("timeLabel").textContent = `${clock(time)} / ${clock(TOTAL)}`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
