// 雪落杉梢 · Snowlights in the Fir — original miniature for orchestra, 6/8.
// One unit is an eighth note. A row is a bar; suffix :n gives duration in units.
const pitch=s=>{const m=/^([A-G])([#b]?)(\d)$/.exec(s);if(!m)throw Error('Invalid pitch '+s);return 12*(1+Number(m[3]))+({C:0,D:2,E:4,F:5,G:7,A:9,B:11})[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)};
// Four-part inner voicings above a separately moving bass. D major, with a
// detour through the relative minor and a subdominant episode before the reprise.
const harmony={
 D:'D2 A2 F#3 A3 D4',D9:'D2 A2 F#3 A3 E4',Df:'F#2 D3 A3 D4 F#4',Da:'A2 D3 F#3 A3 D4',
 G:'G2 D3 G3 B3 D4',G9:'G2 D3 A3 B3 F#4',Gb:'B2 D3 G3 B3 D4',Gd:'D2 B2 G3 B3 D4',
 A:'A2 E3 A3 C#4 E4',A7:'A2 E3 G3 C#4 E4',Ac:'C#2 A2 E3 A3 C#4',As:'A2 E3 G3 B3 D4',
 B:'B1 F#2 D3 F#3 B3',B7:'B1 F#2 D3 A3 B3',Bd:'D2 B2 F#3 A3 D4',
 E:'E2 B2 G3 B3 E4',E7:'E2 B2 G3 B3 D4',Eg:'G2 B2 E3 G3 B3',
 F:'F#2 C#3 F#3 A3 E4',Fs:'F#2 C#3 E3 A#3 C#4',Fa:'A#2 C#3 F#3 A#3 E4',
 D7:'D2 A2 F#3 C4 D4',C:'C2 G2 E3 G3 D4',Am:'A2 E3 G3 C4 E4',
 Gm:'G2 D3 G3 Bb3 D4',BmF:'F#2 B2 D3 F#3 B3',Es:'E2 B2 G#3 B3 D4',
 D6:'D2 A2 F#3 B3 D4',A6:'A2 E3 F#3 C#4 E4'
};
const bars=[
 'D9 Gd B7 As Df G9 E7 A',
 'D Ac B7 G Df E7 As A7',
 'D9 G9 F B7 Eg Da A7 D',
 'B BmF G9 Df E Bd Fa Fs',
 'G D7 G9 Am C Gb Es A7',
 'D9 Ac B G9 Df E7 As A',
 'Gb A6 F B7 G9 Gm Da A7',
 'D Df G Gm D9 Gd Da D6'
].join(' ').split(' ').map(k=>harmony[k].split(' ').map(pitch));
const tempo=[
 68,70,70,68,72,74,72,66, 75,76,76,75,77,77,73,70,
 77,78,80,78,76,77,74,70, 70,72,73,74,75,73,72,68,
 75,76,78,79,80,81,80,78, 82,83,84,83,85,86,84,80,
 83,84,84,82,78,75,72,68, 72,73,72,69,67,64,59,54
];
const dynamics=[
 .45,.45,.47,.49,.53,.56,.54,.51, .62,.63,.65,.67,.68,.69,.67,.6,
 .69,.71,.74,.76,.72,.71,.66,.54, .57,.56,.59,.61,.62,.62,.64,.62,
 .65,.66,.69,.7,.73,.77,.8,.81, .84,.87,.89,.88,.92,.95,.98,.94,
 .92,.96,1,.95,.89,.78,.73,.7, .65,.61,.58,.52,.47,.43,.38,.34
];
// The opening upward sixth and the falling reply keep returning in new colours.
const first=[
 'F#5:2 D6 A5:2 E5','B5:3 A5:2 F#5','D5:2 A5 F#5 D5 B4','E5:3 D5:2 -',
 'A4 D5:2 F#5 A5:2','B5:2 F#5 D5:2 A4','G4 B4 D5 G5:2 F#5','E5:4 - A4'
];
const phraseA=[
 'F#4:2 D5 A4:2 E4','E4:2 A4 C#5:2 B4','A4 F#4:2 D4 F#4 B4','D5:3 B4:2 A4',
 'F#4:2 A4 E5 D5 A4','G4:2 B4 F#5:2 E5','D5:3 B4:2 G4','C#5:4 A4 E5',
 'F#5:3 E5 D5:2','B4:2 D5 A5:2 F#5','E5:2 C#5 A4:2 E4','F#4 A4 B4 D5:2 F#5',
 'G5:2 F#5 E5:2 B4','A4:2 D5 F#5 E5 D5','C#5:2 E5 G5:2 C#5','D5:5 -'
];
const night=[
 'F#4:3 B4:2 C#5','D5:2 A4 F#4:2 D4','B3:2 D4 F#4 A4 B4','A4:4 F#4 E4',
 'G4:2 E4 B3:2 G3','D4:2 F#4 A4:2 F#4','C#4:3 E4:2 A#3','C#4 E4 F#4 A#4:2 -',
 'B4:2 G4 D5:2 B4','C5 A4:2 F#4 A4 C5','B4:3 A4 G4 F#4','E4:2 G4 C5:2 E5',
 'G5:3 E5 D5 C5','D5:2 B4 G4:2 D4','G#4 B4 D5 F#5:2 E5','C#5:3 E5:2 A5'
];
const tutti=[
 'F#5:2 D6 A5:2 E5','E5 A5:2 C#6:2 B5','A5 F#5:2 D5 F#5 B5','D6:3 B5:2 A5',
 'F#5 A5 D6 E6:2 D6','B5:2 G5 E5 F#5 G5','A5:2 B5 D6:2 B5','C#6:4 A5 E5',
 'D5:2 B5 G5:2 D5','C#5:2 E5 F#5 A5:2','C#6:3 A5 F#5 E5','D5 F#5 B5 D6:2 C#6',
 'B5:2 F#5 G5 A5 B5','Bb5:3 G5:2 D5','A5:2 F#5 E5:2 D5','C#5:3 G5 E5 C#5'
];
const closing=[
 'D5:3 F#5:2 A5','D6:2 A5 F#5:2 D5','B4:2 D5 G5:2 D5','Bb4:3 A4 G4:2',
 'F#4:2 D5 A4:2 E4','G4:2 B4 D5:3','A4:3 F#4 E4:2','D4:5 -'
];
export function score(){
 let z=13927;const rand=()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296};
 const notes=[],at=[0];for(const bpm of tempo)at.push(at.at(-1)+120/bpm);
 const time=(b,u)=>at[b]+u*20/tempo[b];
 function note(voice,b,u,len,midi,gain=1,shift=0){
  const start=time(b,u);const jitter=(u===0?0.012:0.021)*rand();
  notes.push({voice,time:start+(notes.length?jitter:0),duration:len*20/tempo[b],midi:typeof midi==='number'?midi:pitch(midi),level:Math.min(1,gain*dynamics[b]*(.925+.115*rand())),detune:(rand()-.5)*3+shift});
 }
 function sing(voice,bar,lines,gain=1,interval=0,legato=.99){
  lines.forEach((line,k)=>{let u=0;const b=bar+k;for(const token of line.split(' ')){
   const [symbol,beats='1']=token.split(':'),n=Number(beats);
   if(symbol!=='-')note(voice,b,u,n*legato,pitch(symbol)+interval,gain*(u===0?1:u===3?.955:.88));u+=n;
  }if(u!==6)throw Error('Bar '+(b+1)+' '+voice+': '+u+' eighths');});
 }
 sing('celesta',0,first,1.50);sing('violin',8,phraseA,1.03);sing('clarinet',24,night.slice(0,8),1.09);
 sing('violin',32,night.slice(8),1.03);sing('violin',40,tutti,.94);sing('violin',56,closing.slice(0,4),.98);
 sing('celesta',60,closing.slice(4),1.64,12);
 // A second, independently phrased melody passes from the lower strings to the winds.
 sing('cello',4,['D3:4 E3 F#3','G3:3 D3:3','E3:2 G3 B3:2 A3','A3:3 E3:2 -'],.81);
 sing('flute',9,['-:3 E5:2 C#5','D5:3 F#5:2 E5','-:2 G5 F#5 E5 D5','C#5 D5:2 A4:2 -','-:3 B4 D5 G5','F#5:2 E5 D5:2 B4','A4:4 -:2'],.76);
 sing('clarinet',16,['-:2 A4 F#4:2 E4','D4:3 G4:2 A4','C#5:2 A4 E4:3','-:2 D4 F#4 A4:2','B4:3 G4:2 E4','F#4:3 A4:3','G4:2 E4 C#4:3','D4:4 -:2'],.76);
 sing('flute',24,['-:4 B4 C#5','D5:4 -:2','-:3 F#5 E5 D5','A4:3 D5:2 -','-:2 B4 G5:2 F#5','E5 D5:2 -:3','-:2 C#5 F#5:3','E5:2 C#5 -:3'],.67);
 sing('cello',32,['G3:3 F#3 E3 D3','A2:3 D3:2 F#3','G3:4 B3 A3','C4:3 B3:2 A3','G3:2 E3 D3:2 C3','D3 G3:2 B3:3','B3:2 G#3 E3:2 B2','A2:4 E3 A3'],.88);
 sing('flute',40,['-:3 D5 E5 F#5','A5:3 E5:2 C#5','D5:3 F#5:2 D5','B4:2 D5 F#5 G5:2','A5:4 F#5 E5','G5:3 B5:2 G5','F#5 E5 D5 G5:2 E5','A5:3 - E5 C#5',
  'B4 D5 G5 B5:2 A5','F#5:3 E5:2 A4','A4:2 E5 C#5:2 F#5','B4:3 F#5:3','D5 E5 F#5 B4:3','G4:2 D5 Bb4:2 G4','F#4 A4:2 D5:3','E5:4 -:2'],.83);
 sing('horn',40,['D4:4 E4:2','A3:3 C#4:3','F#3:2 B3 D4:3','G3:3 A3:2 B3','D4:3 A3:3','E4:2 D4 B3:3','G3:3 B3 D4 E4','C#4:5 -',
  'D4:2 G3 B3:3','A3:3 C#4:3','E4:3 C#4:2 A3','F#3:2 B3 D4:3','D4:2 B3 G3:3','D4:3 Bb3:3','A3:4 F#3:2','E3:3 G3:2 A3'],.95);
 sing('clarinet',48,['G4:3 B4:3','-:2 C#5 A4:3','F#4:2 A4 C#5:2 A4','B4:2 A4 F#4:2 D4','G4:3 A4:2 B4','Bb4:2 G4 D4:3','F#4:3 A4:3','G4:2 E4 C#4:3'],.70);
 sing('celesta',56,['-:2 A5 D6:2 -','F#5:2 - A5:2 -','- B5:2 D6:2 -','G5:3 D5:2 -'],.89);
 // Divisi strings & harp: offset their entrances instead of striking block chords.
 for(let b=0;b<64;b++){
  const [low,ten,alt,mid,high]=bars[b],full=b>=40&&b<56,quiet=b<8||b>=56;
  if(b>=2&&b<=62){
   if(!(b>=4&&b<8||b>=32&&b<40))note('cello',b,0,full?3.04:5.88,ten,.77);
   if(full)note('cello',b,3,2.94,b%2?low+12:alt,.66);
   if(b>=3)note('viola',b,0,5.95,alt,quiet?.52:.69);
   if(b>=5&&b<61)note('seconds',b,.04,5.91,mid,full?.7:.57);
   if(b>=12&&b<56){note('bass',b,0,full?2.8:5.26,low,full?.76:.60);if(full)note('bass',b,3,2.65,low,.53);}
   if((b>=18&&b<=22)||(b>=34&&b<40))note('horn',b,.16,5.35,alt,.58);
   if(b>=24&&b<32)note('violin',b,.16,5.52,high+12,.38);
  }
  const arp=[low+12,ten,alt,mid,high,alt+12,mid+12].sort((a,b)=>a-b);
  const pat=[[0,1,3,4,5,3],[0,2,3,5,4,2],[0,1,2,4,3,5],[0,2,4,5,3,2]][b%4];
  for(let k=0;k<6;k++){
   if((b===0&&k<2)||(b<4&&k%2)||(b>=60&&k%2===1)||(b===63&&k>0))continue;
   note('harp',b,k,2.2,arp[pat[k]],(k===0||k===3?.9:.59)*(quiet?1.14:1));
  }
  if(b===0)note('harp',0,.09,4.7,'D3',1.27);
  if(b>=8&&b<56&&b%4!==3){
   note('pizz',b,0,.86,low+12,.64);note('pizz',b,3,.8,ten,.49);
   if(full){note('pizz',b,2,.7,mid,.34);note('pizz',b,5,.69,alt,.4);}
  }
  if((b>=8&&b<23)||(b>=34&&b<56)){
   note('sleigh',b,0,.56,84,full?.62:.43);note('sleigh',b,3,.52,84,full?.56:.35);
   if(full||b%4===2){note('sleigh',b,2,.34,85,.3);note('sleigh',b,5,.37,83,.34);}
  }
  if((b>=8&&b<24&&b%2===0)||full){
   note('celesta',b,3,1.55,high+12,full?.66:.69);if(b%2===0)note('celesta',b,5,1.25,mid+12,.47);
  }
  if([8,16,24,32,40,44,48,52,56,60].includes(b))note('chime',b,.04,4,high+24,.63);
  if([16,24,32,40,42,44,46,48,50,52,54,55,56].includes(b))note('timpani',b,0,3,low<34?low+12:low,.72);
  if([15,31,39,47,55].includes(b))note('cymbal',b,.05,5.95,70,b===39?.84:.51);
  if([39,47,55].includes(b))for(let k=0;k<6;k++)note('timpani',b,3+k/2,.7,45,.22+.077*k);
 }
 note('harp',63,0,4,'D3',1.4);note('harp',63,.15,4,'A3',1.1);note('celesta',63,.33,3,'F#5',.96);note('chime',63,.66,2,'A6',.67);
 return {notes:notes.sort((a,b)=>a.time-b.time),length:at[64],intro:at[6]};
}
