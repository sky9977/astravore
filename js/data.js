/* ===== MOCK DATA / API LAYER (swap with real APIs) ===== */
let USER='Shivam Kumar';const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const CARDS=[
{id:'amex',k:'amex',n:'amex',brand:'AMERICAN EXPRESS',tier:'Platinum Travel',num:'3782 822463 10005',exp:'09/29',cid:'4821',r:{flight:5,hotel:5,shop:2,dine:3,fuel:1},bal:42300,lim:300000,due:'12 Oct'},
{id:'inf',k:'inf',n:'visa',brand:'HDFC BANK',tier:'Infinia Metal',num:'4147 2020 8841 9007',exp:'03/30',cid:'512',r:{flight:3,hotel:3,shop:5,dine:5,fuel:1},bal:81250,lim:800000,due:'18 Oct'},
{id:'vis',k:'vis',n:'visa',brand:'SBI CARD',tier:'Elite Visa Signature',num:'4896 5512 3340 7781',exp:'11/28',cid:'903',r:{flight:2,hotel:2,shop:2,dine:5,fuel:6},bal:15600,lim:200000,due:'25 Oct'},
{id:'ico',k:'ico',n:'mc',brand:'ICICI BANK',tier:'Emeralde Private Metal',num:'5241 8870 1226 4410',exp:'06/28',cid:'377',r:{flight:1,hotel:1,shop:6,dine:2,fuel:2},bal:9400,lim:150000,due:'02 Nov'}];
const FLIGHTS=[['IndiGo 6E-2041','BLR','DEL','06:10','08:55','2h 45m',5499],['Air India AI-502','BLR','DEL','09:30','12:20','2h 50m',6120],['Vistara UK-814','BLR','DEL','14:45','17:30','2h 45m',6890],['Akasa QP-1371','BLR','DEL','21:15','00:00','2h 45m',4999]];
const HOTELS=[['The Oberoi Gurgaon','Delhi NCR',18500,4.9],['Taj Lake Palace','Udaipur',42000,5],['ITC Gardenia','Bengaluru',12400,4.8],['Leela Palace','Mumbai',24900,4.9]];
const PLAT=['Amazon','Flipkart','Myntra','Ajio','Nykaa','Nike','Puma','Adidas','Blinkit','Zepto','MakeMyTrip','BookMyShow','District','Swiggy','Zomato'];
const OFFERS={Amazon:['Extra 10% off','AMZ10','₹750 voucher'],Flipkart:['₹500 off ₹3k','FKBIG','5% SuperCoins'],Myntra:['Flat 20% off','MYN20','₹400 gift card'],Ajio:['Min 40% off','AJIO40','₹300 voucher'],Nykaa:['15% off beauty','NYK15','Free gift'],Nike:['Member 10%','NIKE10','—'],Puma:['Flat 25%','PUMA25','—'],Adidas:['Extra 15%','ADI15','—'],Blinkit:['₹100 off','BLK100','—'],Zepto:['Free delivery','ZEP0','—'],MakeMyTrip:['₹1,200 off','MMTFLY','₹500 voucher'],BookMyShow:['Buy 1 Get 1','BMS1','—'],District:['20% off dining','DST20','—'],Swiggy:['60% up to ₹120','SWG60','—'],Zomato:['50% up to ₹100','ZOM50','—']};
let S={tx:[['Swiggy','Dining',-642,'Today'],['Amazon','Shopping',-3299,'Yesterday'],['Uber','Travel',-420,'Oct 4'],['Salary','Income',120000,'Oct 1'],['Zomato','Dining',-880,'Oct 3']],
trips:[{id:'SW8K21',t:'flight',n:'IndiGo 6E-2041 · BLR → DEL',d:'15 Oct, 06:10',p:5499,st:'Confirmed'}],
notes:[['Price drop','BLR→GOA fell to ₹3,200',1],['Due date','Amex bill ₹42,300 due 12 Oct',1],['Offer','Extra 5% on HDFC Infinia at Myntra',0],['Booking','Check-in opens for SW8K21',0]],saved:48620,dark:0,tg:{push:1,email:0,bio:1,twofa:1},kyc:0,pin:0};
const best=(cat,amt)=>CARDS.map(c=>({c,cb:Math.round(amt*c.r[cat]/100)})).sort((a,b)=>b.cb-a.cb)[0];
const inr=n=>'₹'+Math.abs(n).toLocaleString('en-IN');

/* ===== LOCATIONS: airports (AP) + hotels (HD/HT) ===== */
const AP=`BLR,Bengaluru,Kempegowda International,India,12.95,77.67
DEL,Delhi,Indira Gandhi International,India,28.56,77.10
BOM,Mumbai,Chhatrapati Shivaji Maharaj International,India,19.09,72.87
MAA,Chennai,Chennai International,India,12.99,80.17
HYD,Hyderabad,Rajiv Gandhi International,India,17.24,78.43
CCU,Kolkata,Netaji Subhas Chandra Bose International,India,22.65,88.45
GOI,Goa,Dabolim Airport,India,15.38,73.83
PNQ,Pune,Pune Airport,India,18.58,73.92
AMD,Ahmedabad,Sardar Vallabhbhai Patel International,India,23.07,72.63
COK,Kochi,Cochin International,India,10.15,76.40
JAI,Jaipur,Jaipur International,India,26.82,75.81
LKO,Lucknow,Chaudhary Charan Singh International,India,26.76,80.88
IXC,Chandigarh,Chandigarh International,India,30.67,76.79
SXR,Srinagar,Sheikh ul-Alam International,India,33.99,74.77
GAU,Guwahati,Lokpriya Gopinath Bordoloi International,India,26.11,91.59
TRV,Thiruvananthapuram,Trivandrum International,India,8.48,76.92
VNS,Varanasi,Lal Bahadur Shastri International,India,25.45,82.86
IXL,Leh,Kushok Bakula Rimpochee Airport,India,34.14,77.55
ATQ,Amritsar,Sri Guru Ram Dass Jee International,India,31.71,74.80
BBI,Bhubaneswar,Biju Patnaik International,India,20.24,85.82
PAT,Patna,Jay Prakash Narayan International,India,25.59,85.09
IDR,Indore,Devi Ahilya Bai Holkar Airport,India,22.72,75.80
NAG,Nagpur,Dr. Babasaheb Ambedkar International,India,21.09,79.05
UDR,Udaipur,Maharana Pratap Airport,India,24.62,73.90
DXB,Dubai,Dubai International,UAE,25.25,55.36
AUH,Abu Dhabi,Zayed International,UAE,24.43,54.65
DOH,Doha,Hamad International,Qatar,25.27,51.61
JED,Jeddah,King Abdulaziz International,Saudi Arabia,21.68,39.16
IST,Istanbul,Istanbul Airport,Türkiye,41.26,28.74
SIN,Singapore,Changi Airport,Singapore,1.36,103.99
BKK,Bangkok,Suvarnabhumi Airport,Thailand,13.69,100.75
KUL,Kuala Lumpur,Kuala Lumpur International,Malaysia,2.75,101.71
DPS,Bali,Ngurah Rai International,Indonesia,-8.75,115.17
HKG,Hong Kong,Hong Kong International,Hong Kong,22.31,113.91
NRT,Tokyo,Narita International,Japan,35.77,140.39
ICN,Seoul,Incheon International,South Korea,37.46,126.44
SYD,Sydney,Kingsford Smith Airport,Australia,-33.94,151.18
MEL,Melbourne,Tullamarine Airport,Australia,-37.67,144.84
LHR,London,Heathrow Airport,United Kingdom,51.47,-0.45
CDG,Paris,Charles de Gaulle Airport,France,49.01,2.55
FRA,Frankfurt,Frankfurt Airport,Germany,50.04,8.56
AMS,Amsterdam,Schiphol Airport,Netherlands,52.31,4.77
ZRH,Zurich,Zurich Airport,Switzerland,47.46,8.55
FCO,Rome,Leonardo da Vinci–Fiumicino,Italy,41.80,12.25
JFK,New York,John F. Kennedy International,USA,40.64,-73.78
SFO,San Francisco,San Francisco International,USA,37.62,-122.38
LAX,Los Angeles,Los Angeles International,USA,33.94,-118.41
YYZ,Toronto,Pearson International,Canada,43.68,-79.63
MLE,Malé,Velana International,Maldives,4.19,73.53
CMB,Colombo,Bandaranaike International,Sri Lanka,7.18,79.88
KTM,Kathmandu,Tribhuvan International,Nepal,27.70,85.36
DAC,Dhaka,Hazrat Shahjalal International,Bangladesh,23.84,90.40`.split('\n').map(l=>{const a=l.split(',');return{c:a[0],city:a[1],n:a[2],co:a[3],la:+a[4],lo:+a[5]}});
const HD=`India|Delhi|New Delhi|The Oberoi New Delhi~Dr Zakir Husain Marg~23500~4.9~28.6007~77.2400;The Taj Mahal Hotel~Man Singh Road~21000~4.8~28.6015~77.2185;ITC Maurya~Sardar Patel Marg~17500~4.8~28.5972~77.1744
India|Haryana|Gurugram|The Oberoi Gurgaon~Sector 26~16500~4.8~28.4733~77.0903;Leela Ambience Gurugram~Ambience Island~11800~4.6~28.5050~77.0970
India|Maharashtra|Mumbai|The Taj Mahal Palace~Colaba~28000~4.9~18.9220~72.8332;The Oberoi Mumbai~Nariman Point~26000~4.9~18.9272~72.8205;JW Marriott Juhu~Juhu~16500~4.7~19.1010~72.8267
India|Maharashtra|Pune|JW Marriott Pune~Senapati Bapat Rd~9800~4.7~18.5345~73.8308;Conrad Pune~Mangaldas Rd~9200~4.7~18.5321~73.8814
India|Karnataka|Bengaluru|ITC Gardenia~Residency Rd~12400~4.8~12.9686~77.5962;The Leela Palace~Old Airport Rd~15800~4.9~12.9606~77.6483;Taj West End~Race Course Rd~14500~4.8~12.9840~77.5800
India|Rajasthan|Udaipur|Taj Lake Palace~Lake Pichola~42000~5.0~24.5754~73.6807;The Oberoi Udaivilas~Haridasji Ki Magri~48000~5.0~24.5644~73.6757
India|Rajasthan|Jaipur|Rambagh Palace~Bhawani Singh Rd~38000~4.9~26.8970~75.8070;Taj Jai Mahal Palace~Jacob Rd~18000~4.7~26.9011~75.8170
India|Goa|North Goa|Taj Fort Aguada~Sinquerim~21000~4.8~15.4989~73.7740;W Goa~Vagator~24000~4.7~15.5990~73.7440
India|Kerala|Kochi|Taj Malabar~Willingdon Island~11500~4.7~9.9660~76.2680;Grand Hyatt Kochi Bolgatty~Bolgatty Island~10500~4.7~9.9850~76.2750
India|Tamil Nadu|Chennai|ITC Grand Chola~Guindy~14200~4.8~13.0100~80.2210;Taj Coromandel~Nungambakkam~11800~4.7~13.0600~80.2520
India|Telangana|Hyderabad|Taj Falaknuma Palace~Engine Bowli~38000~5.0~17.3310~78.4670;ITC Kakatiya~Begumpet~9800~4.6~17.4300~78.4580
India|West Bengal|Kolkata|The Oberoi Grand~Chowringhee~11500~4.7~22.5600~88.3510;ITC Sonar~EM Bypass~9800~4.6~22.5390~88.3970
India|Himachal Pradesh|Shimla|Wildflower Hall~Mashobra~33000~4.9~31.1190~77.2300;The Oberoi Cecil~Chaura Maidan~14000~4.6~31.1030~77.1730
India|Uttar Pradesh|Agra|Oberoi Amarvilas~Taj East Gate~55000~5.0~27.1620~78.0420;ITC Mughal~Taj Ganj~11000~4.6~27.1900~78.0200
India|Jammu & Kashmir|Srinagar|Taj Dal View~Brein~16500~4.7~34.0980~74.8860;Hotel Lalit Grand Palace~Gupkar Rd~12000~4.6~34.1010~74.8590
UAE|Dubai|Dubai|Burj Al Arab~Jumeirah~95000~4.9~25.1412~55.1853;Atlantis The Palm~Palm Jumeirah~32000~4.7~25.1304~55.1171;Armani Hotel Dubai~Downtown~45000~4.8~25.1972~55.2744
Singapore|Singapore|Singapore|Marina Bay Sands~Marina Bay~38000~4.7~1.2834~103.8607;Raffles Singapore~Beach Rd~62000~4.9~1.2949~103.8546
Thailand|Bangkok|Bangkok|Mandarin Oriental~Riverside~28000~4.9~13.7236~100.5139;Siam Kempinski~Siam~18000~4.8~13.7468~100.5350
Maldives|Kaafu Atoll|Malé|One&Only Reethi Rah~North Malé Atoll~110000~4.9~4.5100~73.4250;Four Seasons Kuda Huraa~North Malé Atoll~98000~4.9~4.3070~73.5970
United Kingdom|England|London|The Savoy~Strand~52000~4.8~51.5101~-0.1204;Claridge's~Mayfair~58000~4.9~51.5127~-0.1478
France|Île-de-France|Paris|Ritz Paris~Place Vendôme~95000~4.9~48.8680~2.3290;Le Meurice~Rue de Rivoli~78000~4.9~48.8650~2.3280
USA|New York|New York City|The Plaza~Fifth Avenue~60000~4.7~40.7645~-73.9744;The St. Regis New York~East 55th St~64000~4.8~40.7616~-73.9744
Japan|Tokyo|Tokyo|Aman Tokyo~Otemachi~85000~4.9~35.6850~139.7650;Park Hyatt Tokyo~Shinjuku~52000~4.8~35.6858~139.6915
Australia|New South Wales|Sydney|Park Hyatt Sydney~The Rocks~50000~4.8~-33.8560~151.2100;Shangri-La Sydney~The Rocks~34000~4.7~-33.8600~151.2050
Indonesia|Bali|Ubud|Four Seasons Sayan~Sayan~46000~4.9~-8.5040~115.2400;Amandari~Kedewatan~58000~4.9~-8.5010~115.2400
Nepal|Bagmati|Kathmandu|Dwarika's Hotel~Battisputali~18000~4.8~27.7080~85.3430;Hotel Yak & Yeti~Durbar Marg~9000~4.5~27.7120~85.3170`;
const HT={};HD.split('\n').forEach(l=>{const[c,st,t,h]=l.split('|');((HT[c]=HT[c]||{})[st]=HT[c][st]||{})[t]=h.split(';').map(x=>{const f=x.split('~');return{n:f[0],a:f[1],p:+f[2],r:f[3],la:+f[4],lo:+f[5]}})});
const BOLT='<svg viewBox="5 1 14 22" preserveAspectRatio="none" width="14" height="16"><path d="M13.9 1.6 5.5 13.6a.7.7 0 0 0 .6 1.1h4.2l-1 7.7a.7.7 0 0 0 1.25.55l8.3-12.1a.7.7 0 0 0-.6-1.1h-4.2l1-7.7a.7.7 0 0 0-1.25-.55Z" fill="rgba(255,255,255,.35)" stroke="rgba(255,255,255,.85)" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const CRE=[['Best card','every time','Amex +5% on flights',0],['Flights','5% back','BLR → DXB from ₹14k',1],['Hotels','3x points','Taj · Oberoi · ITC',0],['Shop','everywhere','Myntra · Nykaa · Zepto',1],['Live','cashback','+₹1,240 this week',0],['Credit','score 782','Excellent · +14',1],['EMI','tracker','3 plans · ₹45.8k/mo',0],['Lounge','access','Delhi · Mumbai · Dubai',1],['UPI','+ cards','Pay the smart way',0],['Rewards','unlocked','18,450 points',1]];
const rcHTML=([a,b,t,l])=>`<div class="rf" style="background:${l?'linear-gradient(165deg,#f7f7f9,#cfcfd6 70%,#e9e9ee)':'linear-gradient(165deg,#22222a,#0a0a0d 60%,#18181d)'};color:${l?'#0b0b0f':'#fff'}"><div class="mcd ${l?'dk':''}" style="left:34px;top:46px;opacity:.5;transform:rotate(10deg)"></div><div class="mcd ${l?'dk':''}"></div><div class="rt">${a}<br>${b}</div><div class="rs">${t}</div><div class="rp">swipit</div></div><div class="edge"></div>`;
const GCS={a:`<div class="gk">Best card · Myntra</div><div class="row" style="flex-wrap:nowrap;margin-top:8px"><div class="mcd" style="position:relative;left:0;top:0;width:78px;height:49px;flex:none;transform:rotate(-6deg)"></div><div><div class="gk">Cashback</div><div class="gv" style="color:#7ee2a8">+₹250</div></div></div><div class="bar" style="margin-top:10px"><i style="width:72%;background:#fff"></i></div>`,
b:`<div class="gk">Boarding pass · 6E 2041</div><div class="gv" style="font-size:22px">BLR ✈ DXB</div><div class="gk" style="margin-top:4px">06:10 · Gate A12 · Seat 4A</div><div class="bc"></div>`,
c:`<div class="gk">Saved this year</div><div class="gv">₹48,620</div><svg viewBox="0 0 160 40" width="100%" style="margin-top:6px"><path d="M0 34C20 30 30 12 52 18S88 34 108 14 140 6 160 4" fill="none" stroke="#7ee2a8" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="260" stroke-dashoffset="260"><animate attributeName="stroke-dashoffset" from="260" to="0" dur="2s" fill="freeze"/></path></svg>`,
d:`<div class="row" style="flex-wrap:nowrap"><svg width="54" height="54" viewBox="0 0 40 40" style="transform:rotate(-90deg);flex:none"><circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="4"/><circle cx="20" cy="20" r="16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="87 100"/></svg><div><div class="gk">Credit score</div><div class="gv">782</div></div></div><div class="gk" style="margin-top:8px">Excellent · +14 this month</div>`};
const gc=(k,r)=>`<div class="gc ${r||''}" style="animation-duration:${8+(k.charCodeAt(0)%4)}s;animation-delay:-${k.charCodeAt(0)%5}s"><div class="gl0"></div><div class="gcx">${GCS[k]}</div></div>`;
const HERO=()=>`<section class="h3" id="h3"><div class="bg3"></div><div class="stars" id="stA"></div><div class="stars" id="stB"></div>
<div class="gw" style="left:calc(var(--k)*20px);top:calc(var(--k)*120px)">${gc('a')}</div><div class="gw" style="left:calc(var(--k)*74px);top:calc(var(--k)*320px)">${gc('b')}</div>
<div class="gw r" style="right:calc(var(--k)*20px);top:calc(var(--k)*140px)">${gc('c','r')}</div><div class="gw r" style="right:calc(var(--k)*70px);top:calc(var(--k)*330px)">${gc('d','r')}</div>
<div class="hc"><div class="bdg in1" style="animation-delay:.2s"><i>${BOLT}</i><b>4 cards linked in 30 seconds</b></div>
<div class="hh1 in1" style="top:150px;animation-delay:.35s">Every swipe,</div><div class="hh1 in1" style="top:207px;animation-delay:.45s">smarter.</div>
<div class="hs in1" style="top:286px;animation-delay:.65s"><b>Best card, coupon &amp; cashback</b> on every purchase.<br>Flights, hotels and shopping — <b>one app</b>.</div>
<a class="gb in1" style="left:506px;top:349px;width:160px;height:54.5px;font-size:17px;animation-delay:.8s" onclick="go('signup')"><span>Get started</span></a>
<div class="hring" id="hring"></div>
<div class="hbr in1" style="animation-delay:.9s"><div class="hbar"><span class="hd"><i style="background:#ee5c62"></i><i style="background:#f6b719"></i><i style="background:#12c02f"></i></span><span class="hom">🔍 swipit.in/home</span></div><div class="hpg"><div class="t"><b style="letter-spacing:.2em">SWIPIT</b><span>Good evening, ${USER}</span></div><div class="st"><div>Total savings<b>₹48,620</b></div><div>Credit score<b>782</b></div><div>Due soon<b>₹42,300</b></div><div>Rewards<b>18,450</b></div></div><div class="mr"><i></i><i></i><i></i><i></i></div><div style="margin-top:10px"><div class="ln"><span>Myntra · HDFC Infinia</span><b>+₹250</b></div><div class="ln"><span>Zomato · SBI Elite</span><b>+₹44</b></div><div class="ln"><span>MakeMyTrip · Amex</span><b>+₹610</b></div></div></div></div></div></section>`;
function ringI(el){const N=37,R=891,st=360/N,cs=[];for(let i=0;i<N;i++){const d=document.createElement('div');d.className='rc';d.innerHTML=rcHTML(CRE[i%CRE.length]);el.appendChild(d);cs.push(d)}
let ph=-2,last=performance.now();const red=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ring: cards on a cylinder (R=891), camera at centre; cull beyond 42deg */
const draw=()=>cs.forEach((d,i)=>{const a=((i*st+ph)%360+540)%360-180;if(Math.abs(a)>42){d.style.visibility='hidden';return}d.style.visibility='visible';const r=a*Math.PI/180,c=Math.cos(r);d.style.transform=`translate3d(${R*Math.sin(r)}px,0,${R*(1-c)}px) rotateY(${-a}deg)`;d.style.filter=`brightness(${.84+.5*(1/c-1)})`});
(function t(n){if(!document.body.contains(el))return;const dt=Math.min((n-last)/1000,.1);last=n;if(!red)ph-=1.9*dt;draw();requestAnimationFrame(t)})(last)}
function HL3(){const h=$('#h3');if(!h)return;const vw=innerWidth,H=h.clientHeight,W=vw>1000?1172:vw>700?980:560,k=Math.min(vw/W,H/560);h.style.setProperty('--k',k);h.style.setProperty('--fill',Math.max(0,H/k-657)+'px')}
function stars(){const g=(n,b,lo,hi)=>Array.from({length:n},()=>`${(Math.random()*100).toFixed(1)}vw ${(Math.random()*100).toFixed(1)}vh ${b}px 0 rgba(255,255,255,${(lo+Math.random()*(hi-lo)).toFixed(2)})`).join(',');$('#stA').style.boxShadow=g(150,0,.05,.3);$('#stB').style.boxShadow=g(18,1.2,.35,.7)}
/* ===== LOGIN / SIGN UP ===== */
let LG={m:1};
const loginHTML=m=>{LG.m=m;const s2=m==2;return `<div class="w"><div class="lg"><div class="lgl"><div class="stars" id="stA"></div><div class="stars" id="stB"></div><div style="position:relative;z-index:2"><div class="logo" style="margin:0">${LOGO}<span>Swipit</span></div><h2 style="margin-top:22px;font-size:clamp(28px,4vw,44px)">Every swipe,<br>smarter.</h2></div><div class="lgv" style="position:relative;height:290px;z-index:2">${card3(CARDS[0])}<div class="gx" style="left:-6px;top:6px;transform:scale(.8);transform-origin:0 0">${gc('a')}</div><div class="gx" style="right:-6px;top:150px;transform:scale(.8);transform-origin:100% 0">${gc('c','r')}</div></div><p style="position:relative;z-index:2;font-size:12px;opacity:.6">Tokenised cards · RBI-compliant payments · DPDP consent</p></div>
<div class="lgr"><div class="seg" id="lgm" style="align-self:flex-start"><button class="${s2?'':'on'}" data-v="1">Log in</button><button class="${s2?'on':''}" data-v="2">Sign up</button></div>
<h3 id="lgh" style="font-size:28px;margin:18px 0 4px">${s2?'Create your account':'Welcome back'}</h3><p class="mut" style="margin-bottom:6px">Link your cards and start saving on every swipe.</p>
<div id="nmw" style="display:${s2?'block':'none'}"><label>Full name</label><input id="ln" value="Shivam Kumar" autocomplete="name"></div>
<label>Email or mobile</label><input id="le" placeholder="you@email.com or 10-digit mobile" autocomplete="username">
<label>Password</label><div class="pw"><input id="lp" type="password" oninput="pwS()" autocomplete="current-password"><button type="button" onclick="const p=$('#lp');p.type=p.type=='password'?'text':'password';this.textContent=p.type=='password'?'Show':'Hide'">Show</button></div>
<div id="stw" style="display:${s2?'block':'none'}"><div class="bar" style="margin-top:8px"><i id="sb"></i></div><div class="mut" id="sl" style="font-size:11px;margin-top:4px">Use 8+ characters with numbers and symbols</div></div>
<label id="tw" style="display:${s2?'flex':'none'};gap:8px;align-items:center;margin-top:12px;font-size:12px"><input type="checkbox" id="lt" style="width:auto"> I accept the Terms &amp; Privacy Policy</label>
<div id="lerr" style="color:var(--red);font-size:13px;min-height:22px;margin-top:8px"></div>
<button class="btn" id="lb" style="width:100%" onclick="lgSub()">${s2?'Create account':'Log in'}</button>
<div class="row" style="margin-top:12px"><button class="btn g" style="flex:1" onclick="lgOK('Google')">Google</button><button class="btn g" style="flex:1" onclick="lgOK('Apple')">Apple</button></div>
<p class="mut" style="font-size:11px;margin-top:14px">Demo only: no real account is created.</p></div></div></div>`};
function lgM(v){const s2=v=='2';LG.m=+v;$('#nmw').style.display=s2?'block':'none';$('#stw').style.display=s2?'block':'none';$('#tw').style.display=s2?'flex':'none';$('#lgh').textContent=s2?'Create your account':'Welcome back';$('#lb').textContent=s2?'Create account':'Log in';$('#lerr').textContent=''}
function pwS(){const p=$('#lp').value;let n=(p.length>=8)+(/[A-Z]/.test(p))+(/\d/.test(p))+(/[^\w\s]/.test(p));if($('#sb')){$('#sb').style.width=n*25+'%';$('#sb').style.background=['var(--red)','var(--red)','var(--amb)','var(--mint)','var(--mint)'][n];$('#sl').textContent=['Weak','Weak','Okay','Strong','Excellent'][n]}}
function lgSub(){const m=LG.m,n=$('#ln').value.trim(),e=$('#le').value.trim(),p=$('#lp').value;let er='';if(m==2&&n.length<2)er='Enter your full name';else if(!/^\S+@\S+\.\S+$/.test(e)&&!/^[6-9]\d{9}$/.test(e))er='Enter a valid email or 10-digit mobile number';else if(p.length<(m==2?8:6))er='Password must be at least '+(m==2?8:6)+' characters';else if(m==2&&!$('#lt').checked)er='Please accept the Terms to continue';$('#lerr').textContent=er;if(er)return;const b=$('#lb');b.disabled=1;b.textContent='Securing…';setTimeout(()=>lgOK(null,m==2?n:''),900)}
function lgOK(src,n){S.auth=1;if(n)USER=n;navAuth();toast('Welcome, '+USER+(src?' · via '+src:''));confetti();go('home')}
function navAuth(){const n=$('#nl');if(!n)return;n.textContent=S.auth?USER.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase():'Sign in';n.onclick=()=>go(S.auth?'profile':'login')}
function authGo(){go(S.auth?'profile':'login')}
let HS='r',SK=0;
