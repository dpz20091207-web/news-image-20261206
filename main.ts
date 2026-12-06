// Sunday 6 December 2026 in one picture. Hand-drawn deterministic PNG, no assets, no network.
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const W=1024,H=1024,px=new Uint8Array(W*H*3);
type C=[number,number,number];
const INK:C=[24,24,32],PAPER:C=[250,246,235],RED:C=[198,32,39],NAVY:C=[18,42,86],GOLD:C=[232,164,32],GREY:C=[96,100,110],WHITE:C=[255,255,255];
function set(x:number,y:number,c:C){x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*3;px[i]=c[0];px[i+1]=c[1];px[i+2]=c[2];}
function rect(x:number,y:number,w:number,h:number,c:C){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)set(i,j,c);}
function frame(x:number,y:number,w:number,h:number,c:C,t=2){rect(x,y,w,t,c);rect(x,y+h-t,w,t,c);rect(x,y,t,h,c);rect(x+w-t,y,t,h,c);}
function disc(cx:number,cy:number,r:number,c:C){for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++)if((x-cx)**2+(y-cy)**2<=r*r)set(x,y,c);}
function ring(cx:number,cy:number,r:number,c:C,t=3){for(let y=cy-r-t;y<=cy+r+t;y++)for(let x=cx-r-t;x<=cx+r+t;x++){const d=Math.hypot(x-cx,y-cy);if(d<=r&&d>=r-t)set(x,y,c);}}
function line(x0:number,y0:number,x1:number,y1:number,c:C,t=2){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(let a=0;a<t;a++)for(let b=0;b<t;b++)set(x+a,y+b,c);}}
function tri(x0:number,y0:number,x1:number,y1:number,x2:number,y2:number,c:C){const minx=Math.min(x0,x1,x2),maxx=Math.max(x0,x1,x2),miny=Math.min(y0,y1,y2),maxy=Math.max(y0,y1,y2);const d=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);for(let y=miny;y<=maxy;y++)for(let x=minx;x<=maxx;x++){const a=((y1-y2)*(x-x2)+(x2-x1)*(y-y2))/d,b=((y2-y0)*(x-x2)+(x0-x2)*(y-y2))/d;if(a>=0&&b>=0&&a+b<=1)set(x,y,c);}}
const F:Record<string,string[]>={A:["01110","10001","10001","11111","10001","10001","10001"],B:["11110","10001","10001","11110","10001","10001","11110"],C:["01110","10001","10000","10000","10000","10001","01110"],D:["11100","10010","10001","10001","10001","10010","11100"],E:["11111","10000","10000","11110","10000","10000","11111"],F:["11111","10000","10000","11110","10000","10000","10000"],G:["01110","10001","10000","10111","10001","10001","01111"],H:["10001","10001","10001","11111","10001","10001","10001"],I:["01110","00100","00100","00100","00100","00100","01110"],J:["00111","00010","00010","00010","00010","10010","01100"],K:["10001","10010","10100","11000","10100","10010","10001"],L:["10000","10000","10000","10000","10000","10000","11111"],M:["10001","11011","10101","10101","10001","10001","10001"],N:["10001","11001","10101","10011","10001","10001","10001"],O:["01110","10001","10001","10001","10001","10001","01110"],P:["11110","10001","10001","11110","10000","10000","10000"],Q:["01110","10001","10001","10001","10101","10010","01101"],R:["11110","10001","10001","11110","10100","10010","10001"],S:["01111","10000","10000","01110","00001","00001","11110"],T:["11111","00100","00100","00100","00100","00100","00100"],U:["10001","10001","10001","10001","10001","10001","01110"],V:["10001","10001","10001","10001","10001","01010","00100"],W:["10001","10001","10001","10101","10101","11011","10001"],X:["10001","01010","00100","00100","00100","01010","10001"],Y:["10001","10001","01010","00100","00100","00100","00100"],Z:["11111","00001","00010","00100","01000","10000","11111"],
"0":["01110","10001","10011","10101","11001","10001","01110"],"1":["00100","01100","00100","00100","00100","00100","01110"],"2":["01110","10001","00001","00110","01000","10000","11111"],"3":["11111","00010","00100","00010","00001","10001","01110"],"4":["00010","00110","01010","10010","11111","00010","00010"],"5":["11111","10000","11110","00001","00001","10001","01110"],"6":["00110","01000","10000","11110","10001","10001","01110"],"7":["11111","00001","00010","00100","01000","01000","01000"],"8":["01110","10001","10001","01110","10001","10001","01110"],"9":["01110","10001","10001","01111","00001","00010","01100"],
" ":["00000","00000","00000","00000","00000","00000","00000"],".":["00000","00000","00000","00000","00000","01100","01100"],",":["00000","00000","00000","00000","01100","00100","01000"],"-":["00000","00000","00000","01110","00000","00000","00000"],"'":["00100","00100","01000","00000","00000","00000","00000"],":":["00000","01100","01100","00000","01100","01100","00000"],"/":["00001","00010","00010","00100","01000","01000","10000"],"%":["11001","11010","00010","00100","01000","01011","10011"],"+":["00000","00100","00100","01110","00100","00100","00000"],"?":["01110","10001","00001","00110","00100","00000","00100"],"$":["00100","01111","10100","01110","00101","11110","00100"]};
function text(s:string,x:number,y:number,sc:number,c:C,bold=false){let cx=x;for(const ch of s.toUpperCase()){const g=F[ch]??F[" "];for(let r=0;r<7;r++)for(let col=0;col<5;col++)if(g[r][col]==="1"){rect(cx+col*sc,y+r*sc,sc,sc,c);if(bold)rect(cx+col*sc+1,y+r*sc,sc,sc,c);}cx+=6*sc;}return cx-x;}
function tw(s:string,sc:number){return s.length*6*sc-sc;}
function center(s:string,y:number,sc:number,c:C,bold=false){text(s,(W-tw(s,sc))/2,y,sc,c,bold);}
function wrap(s:string,x:number,y:number,maxw:number,sc:number,c:C,lh:number,bold=false,maxLines=99){const words=s.toUpperCase().split(" ");let lineS="",lines=0;for(const w of words){const t=lineS?lineS+" "+w:w;if(tw(t,sc)>maxw&&lineS){text(lineS,x,y,sc,c,bold);y+=lh;lines++;if(lines>=maxLines)return y;lineS=w;}else lineS=t;}if(lineS&&lines<maxLines){text(lineS,x,y,sc,c,bold);y+=lh;}return y;}
rect(0,0,W,H,PAPER);rect(0,0,W,10,RED);
center("THE WORLD IN ONE DAY",22,5,INK,true);
center("SUNDAY 6 DECEMBER 2026",66,3,RED,true);
rect(24,94,976,3,INK);rect(24,100,976,1,INK);
center("35 STORIES - 26 TUNNEL DEAD - 8 MINE DEAD - -6,000 US JOBS - NVIDIA -7.8%",108,2,NAVY,true);
type Hero={tag:string;head:string;body:string;bg:C;draw:(x:number,y:number)=>void};
const heroes:Hero[]=[
{tag:"UNITED STATES",head:"FORT HOOD SHOOTER EXECUTED",body:"Firing squad in Texas. First US military execution since 1961.",bg:[38,52,96],draw:(x,y)=>{rect(x+30,y+58,220,8,WHITE);for(let i=0;i<5;i++)rect(x+42+i*46,y+66,12,52,WHITE);rect(x+30,y+118,220,8,WHITE);tri(x+140,y+18,x+30,y+58,x+250,y+58,GOLD);disc(x+140,y+42,9,RED);}},
{tag:"PAKISTAN",head:"8 KILLED AT REKO DIQ MINE",body:"Three foreigners among dead; all gunmen killed, army says.",bg:[122,72,28],draw:(x,y)=>{tri(x+20,y+126,x+110,y+30,x+200,y+126,[70,44,20]);tri(x+130,y+126,x+210,y+52,x+272,y+126,[92,58,26]);disc(x+238,y+34,16,GOLD);line(x+96,y+96,x+150,y+60,WHITE,5);line(x+150,y+60,x+132,y+52,WHITE,5);line(x+150,y+60,x+158,y+44,WHITE,5);}},
{tag:"CHINA",head:"TUNNEL FIRE KILLS 26",body:"Truck blaze in Fujian tunnel. Cause not yet known.",bg:[52,52,60],draw:(x,y)=>{rect(x+40,y+30,200,96,[30,30,36]);for(let r=0;r<48;r++){const wdt=Math.round(100*Math.sqrt(1-(r/48)**2));rect(x+140-wdt,y+78-r,wdt*2,1,[16,16,20]);}rect(x+60,y+78,160,48,[16,16,20]);for(let i=0;i<7;i++){const fx=x+82+i*20;tri(fx,y+124,fx+9,y+78-(i%3)*12,fx+18,y+124,i%2?GOLD:RED);}rect(x+40,y+124,200,4,WHITE);}}];
heroes.forEach((h,i)=>{const x=24+i*330,y=132;frame(x,y,316,252,INK,2);rect(x+2,y+2,312,140,h.bg);h.draw(x+18,y+6);rect(x+10,y+112,tw(h.tag,2)+16,22,RED);text(h.tag,x+18,y+116,2,WHITE,true);wrap(h.head,x+12,y+148,292,3,INK,24,true,2);wrap(h.body,x+12,y+198,292,2,GREY,15,false,3);});
type Card={tag:string;head:string;bg:C;icon:string};
const cards:Card[]=[
{tag:"YEMEN/SAUDI",head:"HOUTHIS THREATEN RIYADH; COALITION HITS BACK",bg:[150,40,40],icon:"burst"},
{tag:"UK/RUSSIA",head:"MI6: 600K RUSSIAN TROOPS KILLED",bg:[30,70,120],icon:"shield"},
{tag:"MARKETS",head:"NVIDIA -7.8%, NASDAQ -2.4%",bg:[20,110,70],icon:"down"},
{tag:"US ECONOMY",head:"6,000 JOBS LOST, RATE 4.0%",bg:[90,90,160],icon:"down"},
{tag:"HORMUZ",head:"F-16 DOWN, PILOT SAVED",bg:[30,120,160],icon:"plane"},
{tag:"WASHINGTON",head:"BOLTON JAILED 6 MONTHS",bg:[80,60,120],icon:"scales"},
{tag:"WHITE HOUSE",head:"WALTZ PRESS SECRETARY",bg:[40,80,140],icon:"mic"},
{tag:"NEW YORK",head:"MANGIONE ASKS MAX 25 YEARS",bg:[110,70,40],icon:"scales"},
{tag:"CUBA",head:"LEAFLETS OVER HAVANA",bg:[0,140,140],icon:"plane"},
{tag:"LEBANON",head:"HEZBOLLAH POLITICAL MOVE",bg:[160,120,20],icon:"flag"},
{tag:"GREECE",head:"TAX SITE HIT BY HACKERS",bg:[60,60,140],icon:"shield"},
{tag:"CALIFORNIA",head:"FOREST NAMED JOHN WAYNE",bg:[40,120,60],icon:"tree"},
{tag:"CHINA/SPACE",head:"SATELLITE INTERCEPT TEST",bg:[24,24,80],icon:"sat"},
{tag:"FOOTBALL",head:"MAN UTD 3-1 COVENTRY",bg:[180,30,40],icon:"ball"},
{tag:"FOOTBALL",head:"CHELSEA THRASH LIVERPOOL 3-0",bg:[20,60,180],icon:"ball"},
{tag:"FORMULA 1",head:"HADJAR MAIDEN F1 POLE",bg:[200,90,20],icon:"car"},
{tag:"WOMEN'S WC",head:"GHANA, S AFRICA NEAR WC",bg:[20,140,90],icon:"ball"},
{tag:"SCOTLAND",head:"CELTIC TOP, FORREST GOAL",bg:[20,150,70],icon:"ball"}];
function icon(kind:string,cx:number,cy:number){const c=WHITE;
 if(kind==="down"){line(cx-26,cy-16,cx-6,cy+2,c,4);line(cx-6,cy+2,cx+8,cy-6,c,4);line(cx+8,cy-6,cx+26,cy+16,c,4);tri(cx+26,cy+22,cx+14,cy+8,cx+28,cy+6,c);}
 else if(kind==="plane"){tri(cx-30,cy+14,cx+30,cy-14,cx+6,cy+16,c);tri(cx-6,cy+4,cx-22,cy+20,cx+10,cy+14,GOLD);}
 else if(kind==="scales"){line(cx,cy-24,cx,cy+18,c,4);line(cx-26,cy-16,cx+26,cy-16,c,4);tri(cx-26,cy-16,cx-38,cy+6,cx-14,cy+6,c);tri(cx+26,cy-16,cx+14,cy+6,cx+38,cy+6,c);rect(cx-16,cy+20,32,5,c);}
 else if(kind==="mic"){disc(cx,cy-12,11,c);line(cx,cy-2,cx,cy+16,c,5);ring(cx,cy-6,20,c,3);rect(cx-14,cy+18,28,5,c);}
 else if(kind==="flag"){line(cx-18,cy-24,cx-18,cy+24,c,4);tri(cx-18,cy-24,cx+28,cy-12,cx-18,cy,c);}
 else if(kind==="shield"){tri(cx-20,cy-22,cx+20,cy-22,cx,cy+26,c);disc(cx,cy-4,7,GOLD);}
 else if(kind==="tree"){tri(cx,cy-28,cx-22,cy+8,cx+22,cy+8,c);rect(cx-4,cy+8,8,18,[120,80,40]);}
 else if(kind==="sat"){rect(cx-10,cy-10,20,20,c);rect(cx-38,cy-6,24,12,[90,160,255]);rect(cx+14,cy-6,24,12,[90,160,255]);line(cx,cy+10,cx+16,cy+26,GOLD,3);}
 else if(kind==="ball"){disc(cx,cy,24,c);disc(cx,cy,8,INK);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;disc(cx+Math.cos(a)*17,cy+Math.sin(a)*17,5,INK);}}
 else if(kind==="car"){rect(cx-34,cy+2,68,12,c);tri(cx-16,cy+2,cx-4,cy-14,cx+18,cy+2,c);disc(cx-20,cy+16,9,INK);disc(cx+22,cy+16,9,INK);rect(cx+24,cy-16,14,6,GOLD);}
 else{for(let i=0;i<8;i++){const a=i/8*Math.PI*2;line(cx,cy,cx+Math.cos(a)*28,cy+Math.sin(a)*28,GOLD,4);}disc(cx,cy,8,c);}}
cards.forEach((cd,i)=>{const col=i%6,row=(i/6)|0,x=24+col*164,y=398+row*138;frame(x,y,156,130,INK,1);rect(x+1,y+1,154,58,cd.bg);icon(cd.icon,x+78,y+30);text(cd.tag,x+8,y+64,1,RED,true);wrap(cd.head,x+8,y+78,142,2,INK,16,true,3);});
const my=822;frame(24,my,470,178,INK,2);rect(26,my+2,466,174,[196,222,238]);
const land:C=[120,176,110];
const blob=(pts:number[][])=>{for(let i=1;i<pts.length-1;i++)tri(pts[0][0],pts[0][1],pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],land);};
blob([[60,my+34],[150,my+22],[196,my+44],[176,my+82],[128,my+96],[92,my+78],[58,my+60]]);
blob([[140,my+104],[176,my+100],[190,my+132],[164,my+164],[146,my+140]]);
blob([[238,my+36],[292,my+26],[318,my+48],[292,my+66],[252,my+62]]);
blob([[252,my+74],[312,my+70],[330,my+108],[300,my+150],[268,my+128],[248,my+100]]);
blob([[320,my+34],[430,my+24],[468,my+52],[440,my+92],[384,my+104],[336,my+78]]);
blob([[408,my+122],[462,my+118],[472,my+146],[424,my+154]]);
const pins:[number,number][]=[[118,my+58],[160,my+126],[272,my+44],[288,my+104],[356,my+66],[428,my+58],[440,my+134],[330,my+84]];
for(const [x,y] of pins){disc(x,y,6,RED);disc(x,y,2,WHITE);}
text("WHERE IT HAPPENED",36,my+150,2,NAVY,true);
const also=["IRAN-WAR LEVERAGE BID","CHINA WORRIES GROW","BAYERN TOP, 1-0 WIN","UK QUANTUM DEAL","FEI CHIEF IBANEZ","N CYPRUS VOTES","GAMBIA VOTES TODAY","GIRL, 11, DIES AT SEA","ROYAL XMAS CARD OUT","YOUTUBE CUTS AI PAY","BITCOIN NEAR $51K","OPENAI BELOW TARGET?","PRYLUKY POWER CUT","FIREFIGHTER SAVES 11"];
text("ALSO ON SUNDAY",514,my+2,2,RED,true);
also.forEach((s,i)=>{const col=i<7?0:1,row=i%7,x=514+col*258,y=my+24+row*21;disc(x+4,y+6,3,RED);wrap(s,x+14,y,238,2,INK,15,false,1);});
rect(0,H-8,W,8,RED);
const crcTable=new Int32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;crcTable[n]=c;}
function crc(buf:Buffer){let c=0xffffffff;for(const b of buf)c=crcTable[(c^b)&0xff]^(c>>>8);return (c^0xffffffff)>>>0;}
function chunk(type:string,data:Buffer){const len=Buffer.alloc(4);len.writeUInt32BE(data.length);const body=Buffer.concat([Buffer.from(type),data]);const cc=Buffer.alloc(4);cc.writeUInt32BE(crc(body));return Buffer.concat([len,body,cc]);}
const raw=Buffer.alloc(H*(1+W*3));for(let y=0;y<H;y++){raw[y*(1+W*3)]=0;Buffer.from(px.buffer,y*W*3,W*3).copy(raw,y*(1+W*3)+1);}
const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(W,0);ihdr.writeUInt32BE(H,4);ihdr[8]=8;ihdr[9]=2;
const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",ihdr),chunk("IDAT",deflateSync(raw,{level:9})),chunk("IEND",Buffer.alloc(0))]);
const out=process.env.MAKEFUN_OUTPUT_DIR??"/output";mkdirSync(out,{recursive:true});writeFileSync(join(out,"entry.png"),png);
console.log("entry.png",png.length,"bytes");
