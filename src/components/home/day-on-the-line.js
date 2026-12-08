// @ts-nocheck
// Homepage scroll story: one example working day on a contractor's phone.
// Scrolling is the clock (6 AM to midnight). The street is drawn in SVG and
// lit from the sun's position; four made-up calls ring in and the AI takes
// each one. Runs only when DayOnTheLine.astro turned the story on (dl-on),
// which it never does for reduced motion; otherwise the static hero shows.
if(document.documentElement.classList.contains('dl-on')&&document.getElementById('dl-stage')){
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const fmt=h=>{const m=Math.round(h*60)%1440,hh=Math.floor(m/60),mm=m%60;return [(hh%12||12)+':'+String(mm).padStart(2,'0'),hh<12?'AM':'PM']};
/* the same four moments every day; each trade fills them with its own calls */
const TIMES=[7+12/60,11+40/60,18+55/60,23+20/60];
const NUMS=["(555) 555-0142","(555) 555-0178","(555) 555-0119","(555) 555-0163"];
const CAPS=[["On the highway to the first job.","Both hands on the wheel. The phone buzzes in the cup holder."],["","By the time you're free, they've called someone else."],["Dinner with your family.","The phone stays face down on the counter."],["Asleep. A storm rolls through.","The calls that can't wait come at the worst times."]];
const AFTER=["It's on your calendar before you reach the job site.","You read the summary on your lunch break.","You see it after the kids are in bed.",""];
const WHO=[["Dana","Maple Street"],["Marcus","Oak Lane"],["Priya","Birch Court"],["Tom","Hillside Drive"]];
/* call: [service, when, result, booked?, lines (caller first, then alternating)] */
const TRADES={
"pressure-washing":{name:"Pressure washing",who:"a pressure washer's",c2:"Washing a driveway. Wand in both hands.",calls:[
["Gutter cleaning","Thu 8:00 AM","Booked: Thu 8:00 AM estimate",1,["Hi, do you clean gutters too, or just driveways?","Both. I'm the AI receptionist, and I can book you in. What's your name and street?","Dana, on Maple Street.","Thanks, Dana. Does Thursday at 8 AM work?","Perfect."]],
["House wash","Fri 10:00 AM","Booked: Fri 10:00 AM estimate",1,["How much to wash a two-story house?","It depends on the size and siding, so the estimate is free. I'm the AI receptionist. Your name and street?","Marcus, on Oak Lane.","Thanks, Marcus. Friday at 10 AM?","Yes, that works."]],
["Deck and patio","Sat 9:30 AM","Booked: Sat 9:30 AM estimate",1,["Can you do our deck and patio before a party next weekend?","We can. I'm the AI receptionist. What's your name and street?","Priya, on Birch Court.","Thanks, Priya. Saturday at 9:30 AM for the estimate?","Saturday works."]],
["Storm cleanup","Fri 8:00 AM","Booked: Fri 8:00 AM rush job",1,["The storm blew mud all over our siding, and we have a party Saturday.","That's fixable. I'm the AI receptionist. What's your name and street?","Tom, on Hillside Drive.","Thanks, Tom. I've marked it as a rush. Friday at 8 AM?","Yes, please."]]]},
"hvac":{name:"HVAC",who:"an HVAC tech's",c2:"In an attic on a service call.",calls:[
["Furnace tune-up","Thu 8:00 AM","Booked: Thu 8:00 AM tune-up",1,["Can someone tune up my furnace before it gets cold?","Yes. I'm the AI receptionist, and I can book it now. What's your name and street?","Dana, on Maple Street.","Thanks, Dana. Thursday at 8 AM?","Perfect."]],
["AC repair","Fri 10:00 AM","Booked: Fri 10:00 AM service call",1,["Our AC is running but blowing warm air.","Sorry about that. I'm the AI receptionist. Can I get your name and street?","Marcus, on Oak Lane.","Thanks, Marcus. Can a tech come Friday at 10 AM?","Yes, I'll be home."]],
["Furnace replacement","Sat 9:30 AM","Booked: Sat 9:30 AM estimate",1,["What does it cost to replace an old furnace?","It depends on the house, so the estimate is free. I'm the AI receptionist. Your name and street?","Priya, on Birch Court.","Thanks, Priya. Saturday at 9:30 AM?","Saturday works."]],
["No heat","Urgent","Owner alerted at 11:21 PM",0,["The power came back after the storm and our furnace won't start.","I'm the AI receptionist. Do you smell gas, and is anyone at risk from the cold?","No gas smell. Two kids, and it's getting cold. This is Tom, on Hillside Drive.","Okay, Tom. I've sent this to the owner as urgent. They have your number."]]]},
"plumbing":{name:"Plumbing",who:"a plumber's",c2:"Under a sink, elbow-deep.",calls:[
["Water heater check","Thu 8:00 AM","Booked: Thu 8:00 AM visit",1,["Our water heater is making a banging noise.","That's worth a look. I'm the AI receptionist. What's your name and street?","Dana, on Maple Street.","Thanks, Dana. Thursday at 8 AM?","Perfect."]],
["Slow drain","Fri 10:00 AM","Booked: Fri 10:00 AM visit",1,["Our kitchen drain keeps backing up.","Sorry to hear it. I'm the AI receptionist. Is water overflowing right now?","No, it's just slow. I'm Marcus, on Oak Lane.","Got it, Marcus. Friday at 10 AM?","Yes, that works."]],
["Bathroom remodel","Sat 9:30 AM","Booked: Sat 9:30 AM estimate",1,["Can I get a quote to redo a bathroom?","Yes, and the estimate is free. I'm the AI receptionist. Your name and street?","Priya, on Birch Court.","Thanks, Priya. Saturday at 9:30 AM?","Saturday works."]],
["Flooding basement","Urgent","Owner alerted at 11:21 PM",0,["Our sump pump stopped in the storm and the basement is flooding.","I'm the AI receptionist. Is the water near any outlets or the furnace?","Not yet. This is Tom, on Hillside Drive.","Okay, Tom. Stay clear of the water. I've sent this to the owner as urgent."]]]},
"landscaping":{name:"Landscaping",who:"a landscaper's",c2:"On a mower, ear protection on.",calls:[
["Spring cleanup","Thu 8:00 AM","Booked: Thu 8:00 AM visit",1,["Do you do spring cleanups?","We do. I'm the AI receptionist, and I can book a visit. Your name and street?","Dana, on Maple Street.","Thanks, Dana. Thursday at 8 AM?","Perfect."]],
["Weekly mowing","Fri 10:00 AM","Booked: Fri 10:00 AM walkthrough",1,["We want weekly mowing for the season.","We can do that. I'm the AI receptionist. What's your name and street?","Marcus, on Oak Lane.","Thanks, Marcus. Can someone see the yard Friday at 10 AM?","Yes."]],
["New sod","Sat 9:30 AM","Booked: Sat 9:30 AM estimate",1,["How much for new sod in the backyard?","It depends on the size, so the estimate is free. I'm the AI receptionist. Your name and street?","Priya, on Birch Court.","Thanks, Priya. Saturday at 9:30 AM?","Saturday works."]],
["Fallen tree limb","Urgent","Owner alerted at 11:21 PM",0,["A big limb came down across our driveway in the storm.","I'm the AI receptionist. Is anyone hurt, and is it touching power lines?","No lines. We just can't get the car out. This is Tom, on Hillside Drive.","Okay, Tom. I've sent this to the owner as urgent. Expect a call first thing."]]]},
"roofing":{name:"Roofing",who:"a roofer's",c2:"Two stories up. Phone in your pocket.",calls:[
["Roof inspection","Thu 8:00 AM","Booked: Thu 8:00 AM inspection",1,["Hi, do you do roof inspections? We're selling the house.","We do. I'm the AI receptionist, and I can book that now. What's your name and street?","Dana, on Maple Street.","Thanks, Dana. Does Thursday at 8 AM work?","Perfect."]],
["Roof leak repair","Fri 10:00 AM","Booked: Fri 10:00 AM repair visit",1,["We've got a leak over the kitchen.","Sorry to hear that. I'm the AI receptionist. Is water coming in right now?","Just a drip, into a bucket. I'm Marcus, on Oak Lane.","Got it, Marcus. Can someone be home Friday at 10 AM?","Yes, I'll be here."]],
["Roof replacement","Sat 9:30 AM","Booked: Sat 9:30 AM estimate",1,["How much to replace the roof on a ranch house?","It depends on size and materials, so the estimate is free. I'm the AI receptionist. Your name and street?","Priya, on Birch Court.","Thanks, Priya. Saturday at 9:30 AM?","Saturday works."]],
["Storm damage","Urgent","Owner alerted at 11:21 PM",0,["A branch came down on our roof in the storm.","I'm the AI receptionist. Is anyone hurt, and is water getting inside?","No, we're fine. Just a drip. This is Tom, on Hillside Drive.","Okay, Tom. I've sent this to the owner as urgent. Expect a call first thing."]]]},
"auto-detailing":{name:"Auto detailing",who:"a detailer's",c2:"Hands on a vehicle, mid-polish.",calls:[
["Interior detail","Thu 8:00 AM","Booked: Thu 8:00 AM detail",1,["Do you do interior detailing for minivans?","We do. I'm the AI receptionist, and I can book you in. Your name and street?","Dana, on Maple Street.","Thanks, Dana. Thursday at 8 AM?","Perfect."]],
["Ceramic coating","Fri 10:00 AM","Booked: Fri 10:00 AM inspection",1,["How much for ceramic coating on a pickup?","It depends on the paint, so the owner confirms after a look. I'm the AI receptionist. Your name and street?","Marcus, on Oak Lane.","Thanks, Marcus. Friday at 10 AM?","Yes."]],
["Sale-ready detail","Sat 9:30 AM","Booked: Sat 9:30 AM detail",1,["Can you clean up a car I'm selling this weekend?","We can. I'm the AI receptionist. What's your name and street?","Priya, on Birch Court.","Thanks, Priya. Saturday at 9:30 AM?","Saturday works."]],
["Storm cleanup","Fri 4:00 PM","Booked: Fri 4:00 PM rush detail",1,["The storm covered my car in sap and leaves, and I have a wedding Saturday.","We can fix that. I'm the AI receptionist. Your name and street?","Tom, on Hillside Drive.","Thanks, Tom. I've marked it as a rush. Friday at 4 PM?","Yes, please."]]]},
"snow-removal":{name:"Snow removal",who:"a plow driver's",c2:"Clearing a parking lot, blade down.",calls:[
["Seasonal plowing","Thu 8:00 AM","Booked: Thu 8:00 AM walkthrough",1,["Do you do seasonal driveway plowing?","We do. I'm the AI receptionist, and I can book a walkthrough. What's your name and street?","Dana, on Maple Street.","Thanks, Dana. Does Thursday at 8 AM work?","Perfect."]],
["Commercial lot","Fri 10:00 AM","Booked: Fri 10:00 AM estimate",1,["We need our office lot plowed and salted this winter.","We can quote that. I'm the AI receptionist. What's your name and street?","Marcus, on Oak Lane.","Thanks, Marcus. Can someone see the lot Friday at 10 AM?","Yes, that works."]],
["Roof snow removal","Sat 9:30 AM","Booked: Sat 9:30 AM estimate",1,["Snow is piling up on our roof. Do you clear that?","We do, and the estimate is free. I'm the AI receptionist. Your name and street?","Priya, on Birch Court.","Thanks, Priya. Saturday at 9:30 AM?","Saturday works."]],
["Snowed in","Urgent","Owner alerted at 11:21 PM",0,["The storm buried our driveway, and I have to leave for a 5 AM shift.","I'm the AI receptionist. I can flag it for the morning. What's your name and street?","Tom, on Hillside Drive.","Okay, Tom. I've sent this to the owner as urgent, with your 5 AM time."]]]},
"electrical":{name:"Electrical",who:"an electrician's",c2:"Up a ladder, hands full of wire.",calls:[
["Panel upgrade","Thu 8:00 AM","Booked: Thu 8:00 AM estimate",1,["We need a bigger panel for an EV charger.","We can quote that. I'm the AI receptionist. What's your name and street?","Dana, on Maple Street.","Thanks, Dana. Thursday at 8 AM?","Perfect."]],
["Dead outlets","Fri 10:00 AM","Booked: Fri 10:00 AM service call",1,["Half the outlets in our kitchen stopped working.","Sorry about that. I'm the AI receptionist. Do you smell burning or see scorch marks?","No, they're just dead. I'm Marcus, on Oak Lane.","Got it, Marcus. Can an electrician come Friday at 10 AM?","Yes, I'll be home."]],
["Lighting install","Sat 9:30 AM","Booked: Sat 9:30 AM estimate",1,["How much to put recessed lights in a living room?","It depends on the room, so the estimate is free. I'm the AI receptionist. Your name and street?","Priya, on Birch Court.","Thanks, Priya. Saturday at 9:30 AM?","Saturday works."]],
["Power out","Urgent","Owner alerted at 11:21 PM",0,["The storm knocked out half our power, and the breaker won't reset.","I'm the AI receptionist. Do you see sparks, smoke or a downed line? If you do, get out and call 911.","No, nothing like that. This is Tom, on Hillside Drive.","Okay, Tom. Leave the breaker off. I've sent this to the owner as urgent."]]]},
"garage-doors":{name:"Garage door",who:"a garage door tech's",c2:"Under a door, mid-install.",calls:[
["New opener","Thu 8:00 AM","Booked: Thu 8:00 AM install",1,["Can you put in a quieter garage door opener?","We can. I'm the AI receptionist, and I can book it now. Your name and street?","Dana, on Maple Street.","Thanks, Dana. Thursday at 8 AM?","Perfect."]],
["Broken spring","Fri 10:00 AM","Booked: Fri 10:00 AM repair",1,["Our garage door won't open, and there was a loud bang.","That sounds like a spring. Please don't try to lift it. I'm the AI receptionist. Your name and street?","Marcus, on Oak Lane.","Thanks, Marcus. Friday at 10 AM?","Yes, that works."]],
["New garage door","Sat 9:30 AM","Booked: Sat 9:30 AM estimate",1,["How much for a new insulated two-car door?","It depends on the style, so the estimate is free. I'm the AI receptionist. Your name and street?","Priya, on Birch Court.","Thanks, Priya. Saturday at 9:30 AM?","Saturday works."]],
["Door off its track","Urgent","Owner alerted at 11:21 PM",0,["The storm knocked our garage door off its track, and it's stuck open.","I'm the AI receptionist. Please stay clear of the door. Is anyone hurt?","No, but the house is wide open. This is Tom, on Hillside Drive.","Okay, Tom. I've sent this to the owner as urgent. Expect a call first thing."]]]},
"tree-service":{name:"Tree service",who:"a tree crew's",c2:"Up in the bucket, saw running.",calls:[
["Tree trimming","Thu 8:00 AM","Booked: Thu 8:00 AM estimate",1,["Our maple hangs over the roof. Can you trim it back?","We can, and the estimate is free. I'm the AI receptionist. Your name and street?","Dana, on Maple Street.","Thanks, Dana. Thursday at 8 AM?","Perfect."]],
["Tree removal","Fri 10:00 AM","Booked: Fri 10:00 AM estimate",1,["How much to take down a dead oak in the backyard?","It depends on the size and access, so someone looks first. I'm the AI receptionist. Your name and street?","Marcus, on Oak Lane.","Thanks, Marcus. Friday at 10 AM?","Yes."]],
["Stump grinding","Sat 9:30 AM","Booked: Sat 9:30 AM estimate",1,["Do you grind stumps? We have three.","We do. I'm the AI receptionist. What's your name and street?","Priya, on Birch Court.","Thanks, Priya. Saturday at 9:30 AM?","Saturday works."]],
["Tree on the garage","Urgent","Owner alerted at 11:21 PM",0,["A tree just came down on our garage in the storm.","I'm the AI receptionist. Is anyone hurt, and is it touching power lines? If it is, stay away and call the power company.","No lines, nobody hurt. This is Tom, on Hillside Drive.","Okay, Tom. Stay out of the garage. I've sent this to the owner as urgent."]]]},
"water-damage":{name:"Water damage",who:"a restoration crew's",c2:"Pulling wet carpet in a basement.",calls:[
["Musty basement","Thu 8:00 AM","Booked: Thu 8:00 AM inspection",1,["Our basement smells musty since the last big rain.","That's worth checking. I'm the AI receptionist. What's your name and street?","Dana, on Maple Street.","Thanks, Dana. Thursday at 8 AM?","Perfect."]],
["Ceiling stain","Fri 10:00 AM","Booked: Fri 10:00 AM inspection",1,["A brown stain is spreading on the ceiling under our bathroom.","Sorry to hear it. I'm the AI receptionist. Is it dripping right now?","No, just the stain. I'm Marcus, on Oak Lane.","Got it, Marcus. Friday at 10 AM?","Yes, I'll be home."]],
["Insurance question","Sat 9:30 AM","Booked: Sat 9:30 AM inspection",1,["Do you work with insurance on water damage?","The owner can go over that at the inspection. I'm the AI receptionist. Your name and street?","Priya, on Birch Court.","Thanks, Priya. Saturday at 9:30 AM?","Saturday works."]],
["Flooded basement","Urgent","Owner alerted at 11:21 PM",0,["Our basement is flooding from the storm. There's water everywhere.","I'm the AI receptionist. Is the water near outlets or the furnace? If it is, stay out of it.","We're upstairs. This is Tom, on Hillside Drive.","Okay, Tom. Stay upstairs. I've sent this to the owner as urgent."]]]}
};
const WORDS=["Zero","One","Two","Three","Four"];
let CALLS=[],OUTRO='';
function build(key){
 const T=TRADES[key];
 CALLS=T.calls.map(([s,w,r,ok,lines],i)=>({h:TIMES[i],num:NUMS[i],cap:CAPS[i][0]||T.c2,p:CAPS[i][1],after:AFTER[i],res:r,ok:!!ok,
  lines:lines.map((t,k)=>[k%2?'a':'c',t]),lead:[["Service",s],["Name",WHO[i][0]],["Address",WHO[i][1]],["When",w]],fill:[1,3,3,lines.length]}));
 const b=CALLS.filter(c=>c.ok).length;
 OUTRO=WORDS[CALLS.length]+" calls. Zero voicemails. "+WORDS[b]+(b==1?" job":" jobs")+" on the calendar.";
 $('#dl-tx').innerHTML=CALLS.map(c=>'<div><p class="dl-txh">'+fmt(c.h).join(' ')+': '+esc(c.lead[0][1])+'</p>'+c.lines.map(([w,t])=>'<p><b>'+(w=='a'?'AI':'Caller')+':</b> '+esc(t)+'</p>').join('')+'<p><b>Result:</b> '+esc(c.res)+'</p></div>').join('');
 $('#dl-txs').textContent='Read the four example '+(T.name===T.name.toUpperCase()?T.name:T.name.toLowerCase())+' calls as text';
}
const DUR=3/60;
/* segments: the clock races between calls and slows to a crawl during each one */
const SEG=[];let U=0;
const add=(len,h0,h1,c,after)=>{SEG.push({u0:U,u1:U+len,h0,h1,c,after});U+=len};
add(.8,6,TIMES[0],-1,-1);
TIMES.forEach((h,i)=>{add(1.5,h,h+DUR,i,-1);const n=TIMES[i+1];add(n?1:.8,h+DUR,n||24,-1,i)});
const stage=$('#dl-stage'),pin=$('#dl-pin');
stage.style.setProperty('--units',U);
/* sky keys: hour, sky top, sky low, far hills, houses, near house, ground, window glow, stars */
const K=[[6,'#1a2550','#f0a47a','#363f63','#272e4d','#181d36','#121629',.55,.35],[7.5,'#5a8fd0','#f7cfa2','#7690b3','#55688a','#323f58','#232c3d',.1,0],[9,'#78b2ea','#d6ecfb','#93b1cf','#6d84a2','#3d4c66','#293445',0,0],[13,'#6fb0ea','#cfe8fa','#96b4d2','#6f87a5','#3c4d66','#2a3647',0,0],[16.5,'#7aa9dc','#f5dcae','#8ea3c0','#66779a','#38435e','#272f42',0,0],[18.3,'#2f3f73','#f08c5c','#4f5675','#383f5e','#22283f','#181c2d',.6,.05],[19.6,'#16214a','#3f4d78','#29325c','#1d2546','#121831','#0e1225',.95,.4],[21,'#0d1636','#28345f','#202a52','#171f40','#0e142b','#0a0e20',1,.85],[24,'#060b1d','#162046','#18204a','#10173a','#0a0f26','#070a1a',.4,1]];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const KR=K.map(k=>k.map((v,i)=>i>0&&i<7?rgb(v):v));
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const css=a=>'rgb('+a.join(',')+')';
const lum=a=>{const c=a.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
let seed=7,st='';const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
for(let i=0;i<90;i++)st+='<circle cx="'+(rnd()*1600).toFixed(0)+'" cy="'+(rnd()*430).toFixed(0)+'" r="'+(rnd()*1.6+.6).toFixed(1)+'" opacity="'+(rnd()*.6+.4).toFixed(2)+'"/>';
$('#dl-stars').innerHTML=st;
/* the street through the day: every window on its own clock, a truck, a worker, clouds, birds, a shooting star */
const WIN=[...document.querySelectorAll('.dl-scene use')].filter(u=>u.getAttribute('href')=='#dl-win').map(el=>{const near=!!el.closest('#dl-Ln');return{el,m:rnd()<.5?1:0,wake:6.2+rnd()*1.1,dusk:(near?17.9:18.3)+rnd()*(near?.6:1.2),bed:near?22.3+rnd()*.6:22.6+rnd()*2.6,dead:!near&&rnd()<.12}});
const CLD=[...document.querySelectorAll('#dl-clouds use')].map((el,i)=>({el,x:[140,760,1260][i],y:[170,120,215][i],v:[46,30,38][i],s:[1,.8,1.15][i]}));
let tl='M-60 900V704';for(let x=-60;x<1780;){const w=12+rnd()*20,y=698-rnd()*8;tl+='Q'+(x+w/2).toFixed(0)+' '+(y-30-rnd()*50).toFixed(0)+' '+(x+=w).toFixed(0)+' '+y.toFixed(0)}
$('#dl-treeline').setAttribute('d',tl+'V900Z');
const truck=$('#dl-truck'),spins=[...pin.querySelectorAll('.spin')],wk=$('#dl-wk'),birds=$('#dl-birds'),shoot=$('#dl-shoot');
const lerp2=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const pos=h=>((h-6)/18*100).toFixed(2)+'%';
const HRS=[[6,'6 AM'],[9,'9 AM'],[12,'Noon'],[15,'3 PM'],[18,'6 PM'],[21,'9 PM'],[24,'Midnight']];
$('#dl-rail').insertAdjacentHTML('beforeend',HRS.map(([h,l],i)=>'<span class="hr'+(i%2?' odd':'')+(h==24?' end':'')+'" style="left:'+pos(h)+'">'+l+'</span>').join('')+TIMES.map((h,i)=>'<button class="tick" data-i="'+i+'" style="left:'+pos(h)+'" aria-label="Jump to the '+fmt(h).join(' ')+' call"></button>').join(''));
const ticks=[...pin.querySelectorAll('.tick')];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* layout is read once and on resize, never inside the animation frame */
const G={};
const measure=()=>{G.pin=parseFloat(getComputedStyle(pin).top)||0;G.top=stage.getBoundingClientRect().top+scrollY-G.pin;G.span=Math.max(1,stage.offsetHeight-pin.offsetHeight);G.narrow=innerWidth<760};
measure();
ticks.forEach(b=>b.addEventListener('click',()=>{const s=SEG.find(s=>s.c==+b.dataset.i);scrollTo({top:G.top+(s.u0+.06*(s.u1-s.u0))/U*G.span,behavior:reduce?'auto':'smooth'})}));
/* phone */
const pb=$('#dl-pb'),pp=$('#dl-pp');let pkey='';
function phone(s,lp,hr){
 const t=fmt(hr)[0];$('#dl-ptime').textContent=t;
 let key,html,ring=false;
 if(s.c<0){
  const done=CALLS.filter(c=>hr>=c.h+DUR);key='i'+done.length;
  const landed=pkey[0]=='i'&&+pkey.slice(1)==done.length-1;
  if(key!=pkey)html='<div class="lock"><div class="lt" id="dl-lt"></div><div class="ld">Tuesday</div></div><div class="notes">'+(done.length?done.slice().reverse().map((c,k)=>'<div class="note'+(k==0&&landed?' new':'')+'"><b>'+esc(c.res)+'</b><span>'+esc(c.lead[0][1])+' for '+esc(c.lead[1][1])+', '+esc(c.lead[2][1])+'</span></div>').join(''):'<p class="empty">No calls yet today.</p>')+'</div>';
 }else{
  const c=CALLS[s.c];
  if(lp<.14){ring=true;key='r'+s.c;if(key!=pkey)html='<div class="incoming"><p class="rl">Incoming call</p><div class="av"><i></i><i></i><svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="15" r="9" fill="#c9ced4"/><path d="M5 42c2-10 9-15 17-15s15 5 17 15z" fill="#c9ced4"/></svg></div><p class="num">'+esc(c.num)+'</p><p class="rs">You can\'t pick up. The AI will.</p><div class="btns"><span>Decline</span><span>Accept</span></div></div>'}
  else{
   const x=(lp-.14)/.66*c.lines.length,n=Math.min(c.lines.length,1+Math.floor(x));
   const typing=n<c.lines.length&&c.lines[n][0]=='a'&&x-Math.floor(x)>.5;
   const f=c.fill.filter(v=>v<=n).length,res=lp>=.84;
   key='c'+s.c+'-'+n+'-'+typing+'-'+f+'-'+res;
   if(key!=pkey){const fresh=!pkey.startsWith('c'+s.c+'-'+n+'-');
    const prevF=pkey.startsWith('c'+s.c+'-')?+pkey.split('-')[3]:pkey=='r'+s.c?0:f;
    html='<div class="ch"><span class="vb" aria-hidden="true"><i></i><i></i><i></i><i></i></span><b>AI receptionist on the line</b><span id="dl-tm"></span></div><div class="chat">'+c.lines.slice(0,n).map(([w,t],k)=>'<p class="bub '+w+(k==n-1&&fresh?' new':'')+'">'+(w=='a'?'<small>AI receptionist</small>':'')+esc(t)+'</p>').join('')+(typing?'<p class="bub a new"><small>AI receptionist</small><span class="dots"><i></i><i></i><i></i></span></p>':'')+'</div><div class="lead"><p class="lh">New lead</p>'+c.lead.map(([l,v],k)=>'<div class="row"><span>'+l+'</span>'+(k<f?'<b'+(k>=prevF?' class="fin"':'')+'>'+esc(v)+'</b>':'<i></i>')+'</div>').join('')+(res?'<p class="stamp'+(c.ok?'':' urg')+'">'+esc(c.res)+'</p>':'')+'</div>'}
  }
 }
 if(html!==undefined){pb.innerHTML=html;pkey=key}
 pp.classList.toggle('buzz',ring&&!reduce);
 const lt=$('#dl-lt');if(lt)lt.textContent=t;
 const tm=$('#dl-tm');if(tm){const sec=Math.round(cl((lp-.14)/.86)*84);tm.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
}
/* render one moment of the day */
const sun=$('#dl-sun'),glow=$('#dl-glow'),moon=$('#dl-moon'),clk=$('#dl-clk'),intro=$('#dl-intro'),capw=$('#dl-capw'),cap=$('#dl-cap'),capp=$('#dl-capp'),capcta=$('#dl-capcta'),fill=$('#dl-fill'),tally=$('#dl-tally');
const Lf=$('#dl-Lf'),Lm=$('#dl-Lm'),Ln=$('#dl-Ln'),rays=$('#dl-rays'),shH=$('#dl-shH');
let lastCap='',lastClk='';
function render(u){
 const s=SEG.find(s=>u<=s.u1)||SEG[SEG.length-1];
 const lp=cl((u-s.u0)/(s.u1-s.u0)),hr=s.h0+(s.h1-s.h0)*lp;
 let j=0;while(j<K.length-2&&hr>K[j+1][0])j++;
 const a=KR[j],b=KR[j+1],t=cl((hr-a[0])/(b[0]-a[0])),C=[];
 for(let i=1;i<7;i++)C[i]=mix(a[i],b[i],t);
 const rain=cl((hr-22.9)/.3),dark=1-cl(lum(C[1])*2.2);
 const s1=mix(C[1],[10,14,24],rain*.5),s2=mix(C[2],[22,28,44],rain*.6);
 const flash=s.c==3?Math.max(0,1-Math.abs(lp-.05)/.035,1-Math.abs(lp-.5)/.03)*.55:0;
 const P=pin.style;
 P.setProperty('--s1',css(s1));P.setProperty('--s2',css(s2));P.setProperty('--far',css(mix(C[3],s2,.25)));P.setProperty('--far2',css(mix(mix(C[3],C[4],.4),s2,.2)));P.setProperty('--mid',css(mix(C[4],s2,.1)));P.setProperty('--near',css(C[5]));
 P.setProperty('--wd',css(mix(C[5],[8,12,22],.45)));P.setProperty('--lad',css(mix(C[5],[230,234,242],.35)));
 /* materials shift with the light: trim, glass, lawn, sidewalk, road, bushes, trees, poles */
 const V=(k,v)=>P.setProperty(k,v);
 V('--trim',css(mix(C[5],[226,230,238],.26*(1-dark*.7))));V('--fascia',css(mix(C[5],[8,10,18],.38)));V('--found',css(mix(C[5],[0,0,0],.32)));V('--door',css(mix(C[5],[11,31,58],.55)));
 V('--lawn',css(mix(C[6],[58,92,60],.42*(1-dark*.75))));V('--walk',css(mix(C[6],[206,210,220],.3*(1-dark*.6))));V('--road',css(mix(C[6],[0,0,0],.12)));
 V('--bush',css(mix(C[6],[40,72,50],.5*(1-dark*.6))));V('--tree',css(mix(C[4],[30,52,42],.3*(1-dark*.5))));V('--pole',css(mix(C[4],[6,8,14],.35)));V('--glass',((1-dark)*.2).toFixed(3));
 P.setProperty('--gl',(a[7]+(b[7]-a[7])*t).toFixed(3));P.setProperty('--st',((a[8]+(b[8]-a[8])*t)*(1-rain)).toFixed(3));
 P.setProperty('--rn',rain.toFixed(3));P.setProperty('--fl',flash.toFixed(3));P.setProperty('--dk',(dark*.75).toFixed(3));
 P.setProperty('--wk',(cl((hr-7.65)*12)*cl((17.5-hr)*12)).toFixed(3));
 pin.classList.toggle('storm',rain>0);
 pin.style.setProperty('--tx',lum(mix(s1,s2,.3))>.3?'#0b1f3a':'#ffffff');
 /* a slow camera drift: far layers move less than near ones (off for reduced motion) */
 const dp=reduce?0:u/U*(G.narrow?.5:1);
 Lf.setAttribute('transform','translate('+(-40*dp).toFixed(1)+' 0)');Lm.setAttribute('transform','translate('+(-90*dp).toFixed(1)+' 0)');Ln.setAttribute('transform','translate('+(-150*dp).toFixed(1)+' 0)');
 /* on phones the caption fills the top of the sky, so the sun rides lower */
 const ts=(hr-6)/13.6,up=ts>0&&ts<1,el=up?Math.sin(Math.PI*ts):0;
 if(ts<=1){const x=150+1300*ts,y=760-(G.narrow?420:560)*Math.sin(Math.PI*ts);sun.setAttribute('cx',x);sun.setAttribute('cy',y);glow.setAttribute('cx',x);glow.setAttribute('cy',y);glow.setAttribute('r',(190+170*(1-el)).toFixed(0));rays.setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+(hr*2.5).toFixed(1)+')')}
 sun.style.opacity=glow.style.opacity=ts<=1?1:0;
 const m=cl((hr-19.2)/4.8);
 moon.setAttribute('transform','translate('+(1420-760*m)+' '+(700-520*Math.sin(Math.PI/2*Math.min(1,m*1.2)))+')');
 moon.style.opacity=cl((hr-19.2)*1.5)*(1-rain*.85);
 /* light: a low sun throws long shadows and warm rims on the edges that face it; the moon takes over at night */
 const sunL=up?(.35+.65*(1-el))*cl(ts*20)*cl((1-ts)*20)*(1-rain):0,moL=.3*cl((hr-19.2)*1.5)*(1-rain*.85),bySun=sunL>=moL;
 const Lt=Math.max(sunL,moL),side=bySun?cl(1-2*ts,-1,1):cl((800-(1420-760*m))/700,-1,1);
 const rc=bySun?mix([255,246,226],[255,182,108],(1-el)**1.5):[196,210,244],sl=Lt*cl(-side);
 V('--rimc',css(rc));V('--rimL',(Lt*cl(.25+side*1.2)).toFixed(3));V('--rimR',(Lt*cl(.25-side*1.2)).toFixed(3));V('--rimT',(Lt*.5).toFixed(3));V('--rimA',(Lt*.85).toFixed(3));V('--tdx',(side*6).toFixed(1)+'px');
 V('--side',css(mix(mix(C[5],[0,0,0],.3),rc,.22*sl)));V('--roofp',css(mix(mix(C[5],[0,0,0],.18),rc,.14*sl+.05*el*(1-rain))));
 const shL=14+46*(1-el),shx=side*shL*1.8;
 shH.setAttribute('d','M600 780L1080 776L'+(1080+shx).toFixed(1)+' '+(776+shL).toFixed(1)+'L'+(600+shx).toFixed(1)+' '+(780+shL).toFixed(1)+'Z');
 V('--sho',(up?(.3+.25*el)*cl(ts*20)*cl((1-ts)*20)*(1-rain):0).toFixed(3));V('--sho2',(.55*(1-dark*.4)).toFixed(3));
 V('--ray',(up?cl((1-el)*1.6-.35)*cl((1-ts)*10)*(1-rain):0).toFixed(3));V('--mist',(up?.25+.4*(1-el):.45).toFixed(3));
 V('--cc',css(mix(mix([255,255,255],[255,214,192],(1-el)**2),s2,.32)));
 V('--pl',Math.max(cl((6.7-hr)/.2),cl((hr-18.2)/.3)*cl((22.9-hr)/.2)).toFixed(3));
 /* the truck drives in at dawn with its lights on, wheels turning with the distance */
 const drive=cl((hr-6.2)/1.35),tx=-780*(1-drive)**3;
 truck.setAttribute('transform','translate('+tx.toFixed(1)+' 0)');
 spins.forEach(w=>w.setAttribute('transform','rotate('+(tx/21*57.3).toFixed(1)+')'));
 P.setProperty('--hl',(cl(dark*1.5)*cl((1-drive)*6)).toFixed(3));
 /* the worker climbs the ladder onto the roof in the morning and back down at five */
 const pr=Math.min(cl((hr-7.7)/.5),cl((17.45-hr)/.5)),wp=pr<.7?lerp2([552,782],[612,525],pr/.7):lerp2([612,525],[700,466],(pr-.7)/.3);
 wk.setAttribute('transform','translate('+wp[0].toFixed(1)+' '+wp[1].toFixed(1)+')');
 /* daytime clouds drift with the hours; birds cross in the morning; a shooting star after nine */
 P.setProperty('--cd',(cl((hr-6.8)*1.5)*cl((19.2-hr)*1.5)*(1-rain)).toFixed(3));
 CLD.forEach(c=>c.el.setAttribute('transform','translate('+(((c.x+(hr-6)*c.v)%1900)-150).toFixed(1)+' '+c.y+') scale('+c.s+')'));
 const bt=(hr-6.3)/2.3,bo=bt>0&&bt<1;
 birds.setAttribute('opacity',bo?Math.min(1,bt*12,(1-bt)*12).toFixed(2):0);
 if(bo)birds.setAttribute('transform','translate('+(-120+1850*bt).toFixed(1)+' '+(330-170*bt).toFixed(1)+')');
 const sh=(hr-21)/.8,so=sh>0&&sh<1;
 shoot.setAttribute('opacity',so?(Math.sin(Math.PI*sh)*(1-rain)).toFixed(2):0);
 if(so)shoot.setAttribute('transform','translate('+(1250-650*sh).toFixed(1)+' '+(90+160*sh).toFixed(1)+')');
 /* windows go dark at sunrise and light one by one at dusk; the family's house goes dark before the storm */
 WIN.forEach(w=>w.el.style.setProperty('--gl',w.dead?0:Math.max(w.m*cl((w.wake-hr)/.15),cl((hr-w.dusk)/.2)*cl((w.bed-hr)/.2)).toFixed(2)));
 const f=fmt(hr);if(f[0]+f[1]!=lastClk){clk.innerHTML=f[0]+'<small>'+f[1]+'</small>';lastClk=f[0]+f[1]}
 let cp=null;
 if(s.c>=0)cp=[CALLS[s.c].cap,CALLS[s.c].p];
 else if(s.after>=0)cp=s.after==CALLS.length-1?[OUTRO,'Every one answered, every one written down.']:[CALLS[s.after].after,CALLS[s.after].res+'.'];
 intro.hidden=!!cp;capw.hidden=!cp;tally.hidden=!cp;pin.classList.toggle('intro',!cp);
 /* the day ends on the ask: the buttons come back with the final tally */
 capcta.hidden=!(s.c<0&&s.after==CALLS.length-1);
 if(cp&&cp[0]+cp[1]!=lastCap){cap.textContent=cp[0];capp.textContent=cp[1];lastCap=cp[0]+cp[1]}
 $('#dl-ta').textContent=CALLS.filter(c=>hr>=c.h).length;$('#dl-tb').textContent=CALLS.filter(c=>c.ok&&hr>=c.h+DUR*.85).length;
 fill.style.width=pos(hr);
 ticks.forEach((b,i)=>b.classList.toggle('done',hr>=TIMES[i]+DUR*.85));
 phone(s,lp,hr);
}
/* the scene glides toward the scroll position instead of jumping with each wheel notch */
let cu=-1,raf=0;
const target=()=>cl((scrollY-G.top)/G.span)*U;
function loop(){
 raf=0;const tu=target();
 if(cu<0||reduce||Math.abs(tu-cu)<.002)cu=tu;else cu+=(tu-cu)*.14;
 render(cu);
 if(cu!==tu)raf=requestAnimationFrame(loop);
}
const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};
addEventListener('scroll',kick,{passive:true});
addEventListener('resize',()=>{measure();lastCap='';kick()});
/* trade picker: one inline dropdown (A to Z), remembered, and reachable by #roofing style links */
const tsel=$('#dl-tsel');
tsel.innerHTML=Object.entries(TRADES).sort((a,b)=>a[1].name.localeCompare(b[1].name)).map(([k,v])=>'<option value="'+k+'">'+esc(v.name)+'</option>').join('');
function pick(k,save){
 if(!TRADES[k])return;build(k);pkey='';lastCap='';$('#dl-who').textContent=TRADES[k].who;tsel.value=k;
 if(save){try{localStorage.setItem('ojTrade',k)}catch(e){}try{history.replaceState(null,'','#'+k)}catch(e){}}
 if(cu>=0)render(cu);
}
tsel.addEventListener('change',()=>pick(tsel.value,true));
addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(TRADES[k])pick(k,false)});
let start='roofing';try{start=localStorage.getItem('ojTrade')||start}catch(e){}
const hk=location.hash.slice(1);if(TRADES[hk])start=hk;
pick(TRADES[start]?start:'roofing',false);
kick();
}
