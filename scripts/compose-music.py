#!/usr/bin/env python3
"""Original, deterministic chamber-fantasy RPG score. Requires numpy, scipy,
libfluidsynth, ffmpeg and TimGM6mb.sf2; no hosted music-generation API.
The handwritten motifs and arrangement below are the editable source score.
"""
from pathlib import Path
import ctypes as C,json,math,subprocess,hashlib,argparse
import numpy as np
from scipy.io.wavfile import write
ROOT=Path(__file__).resolve().parent.parent
parser=argparse.ArgumentParser();parser.add_argument('--compact',action='store_true');args=parser.parse_args();COMPACT=args.compact
OUT=ROOT/('assets/audio' if COMPACT else 'assets/music');OUT.mkdir(exist_ok=True)
TMP=Path('/tmp/climate-town-music');TMP.mkdir(exist_ok=True)
SR=32000;BARS=16 if COMPACT else 32
lib=C.CDLL('libfluidsynth.so.3')
def bind(name,args,result=C.c_int):
 fn=getattr(lib,name);fn.argtypes=args;fn.restype=result;return fn
ptr=C.c_void_p;I=C.c_int;F=C.c_float
settings_new=bind('new_fluid_settings',[],ptr);num=bind('fluid_settings_setnum',[ptr,C.c_char_p,C.c_double]);integer=bind('fluid_settings_setint',[ptr,C.c_char_p,I]);new=bind('new_fluid_synth',[ptr],ptr);load=bind('fluid_synth_sfload',[ptr,C.c_char_p,I]);program=bind('fluid_synth_program_change',[ptr,I,I]);cc=bind('fluid_synth_cc',[ptr,I,I,I]);on=bind('fluid_synth_noteon',[ptr,I,I,I]);off=bind('fluid_synth_noteoff',[ptr,I,I]);render=bind('fluid_synth_write_float',[ptr,I,ptr,I,I,ptr,I,I]);delete=bind('delete_fluid_synth',[ptr],None);delsettings=bind('delete_fluid_settings',[ptr],None)
SF=ROOT/'assets/music/source/TimGM6mb.sf2'
if not SF.exists():SF=Path('/usr/share/sounds/sf2/TimGM6mb.sf2')
# Scale degrees span two octaves. Every theme has its own eight-bar phrase.
THEMES={
 'title':[[4,1,2,4,5],[6,5,4,2],[3,4,6,5],[2,1,0],[1,4,5,6],[8,6,5,4],[3,2,4,1],[2,1,0]],
 'sun':[[2,4,5,4,2],[1,2,4,1],[0,2,3,4],[5,4,2],[4,5,8,6,5],[4,2,1,2],[3,4,2,1],[2,1,0]],
 'cold':[[4,5,4,1],[2,4,2],[0,1,3,2],[1,0,-1],[2,4,6,5],[4,2,1],[3,2,1,4],[1,0]],
 'drought':[[0,2,4,3],[2,1,0],[3,4,6,4],[2,1],[4,5,4,2],[1,2,0],[3,2,1],[2,0]],
 'flood':[[4,2,1,2,4],[5,4,2,1],[3,4,6,5],[4,2,1],[5,6,8,6,5],[4,5,2,4],[3,2,4,1],[2,1,0]],
 'snow':[[4,8,6,5],[4,5,2],[3,6,5,3],[2,1],[2,4,5,8],[6,5,4],[3,2,4,1],[2,0]],
 'battle':[[0,2,4,5,4,2],[1,4,5,6,5],[3,4,6,5,3],[4,2,1,2],[4,5,8,7,6,5],[4,5,6,4,2],[3,4,2,4,1],[2,1,0]],
 'boss':[[0,4,3,2,1],[0,2,4,6],[3,4,6,5,4],[2,1,0,-1],[4,5,6,8,6,5],[4,3,2,4],[3,4,2,1],[2,1,0]],
 'study':[[4,2],[1],[3,4],[2],[2,4],[5,4],[3,1],[0]],
 'curse':[[4,3,1],[2,0],[3,2,-1],[0],[4,5,3],[2,1],[3,1,-1],[0]],
 'runner':[[0,2,4,5,4,2],[1,2,4,5],[3,4,6,5,4],[2,1,4],[4,5,8,6,5,4],[2,4,5,2],[3,4,2,4,1],[2,1,0]],
 'finale':[[0,2,4,5,4],[6,5,4,2],[3,4,6,5],[2,4,1],[4,5,8,6,5],[4,6,5,4],[3,2,4,1],[2,1,0]]
}
# GM program numbers, zero based: flute, oboe, clarinet, harp, guitar,
# celesta, pizzicato strings and a warm string bed.
TRACKS=[]
def track(id,title,theme,root,mode,bpm,lead,arp,pad=48,bass=32,rhythm='calm',bright=False):
 TRACKS.append(dict(id=id,title=title,theme=theme,root=root,mode=mode,bpm=bpm,lead=lead,arp=arp,pad=pad,bass=bass,rhythm=rhythm,bright=bright))
track('title','다섯 마을의 약속','title',67,'major',84,73,46)
for args in [
 ('sun','그늘을 찾아 걷는 길',67,'major',90,73,24),
 ('cold','얼어붙은 장터',62,'minor',76,71,8),
 ('drought','메마른 우물 곁에서',64,'minor',80,68,24),
 ('flood','높은 둑길을 따라서',64,'minor',94,73,46),
 ('snow','눈 속의 작은 등불',60,'major',74,71,8)]:
 id,title,root,mode,bpm,lead,arp=args;track(id,title,id,root,mode,bpm,lead,arp)
 track(id+'-restored',{'sun':'햇살이 머무는 광장','cold':'온기를 되찾은 장터','drought':'다시 흐르는 물길','flood':'제자리로 돌아온 강','snow':'다시 이어진 발자국'}[id],id,root,'major',bpm+6,lead,arp,bright=True)
track('battle','포탈 너머의 모험','battle',62,'minor',112,73,45,48,32,'battle')
track('boss','수호석을 되찾는 용기','boss',62,'minor',120,60,45,48,42,'boss')
track('study','기록을 읽는 작은 서재','study',65,'major',72,11,46,89,32,'study')
track('curse','별빛을 가린 저주','curse',62,'minor',68,71,0,48,42,'study')
track('runner','안전한 길을 찾아서','runner',64,'minor',120,73,45,48,32,'runner')
track('finale','이어지는 빛과 우리의 내일','finale',67,'major',90,73,46,48,32,'finale',True)

def make_events(t):
 scale=[0,2,4,5,7,9,11] if t['mode']=='major' else [0,2,3,5,7,8,10]
 def degree(d,base=None):return (t['root'] if base is None else base)+12*(d//7)+scale[d%7]
 events=[];rng=np.random.default_rng(int.from_bytes(hashlib.sha256(t['id'].encode()).digest()[:4],'little'))
 def note(ch,p,start,dur,vel):
  if not 0<=p<=127:return
  vel=int(np.clip(vel,18,110));start=max(0,start)
  events.extend([(start,1,ch,int(p),vel),(start+dur,0,ch,int(p),0)])
 # I–vi–IV–V, then ii–IV–I–V; the latter two phrases resolve into the loop.
 progress=[0,5,3,4,1,3,0,4,0,5,3,4,1,3,4,0]
 fast=t['rhythm'] in ('battle','boss','runner')
 for bar in range(BARS):
  beat=bar*4;chord=progress[bar%16];voicing=[degree(chord+k,t['root']-12) for k in (0,2,4)]
  for j,p in enumerate(voicing):note(2,p,beat+j*.028,3.75,33+(6 if t['bright'] else 0)+(5 if fast else 0))
  bass=degree(chord,t['root']-24)
  for pos,dur in ([(0,1.75),(2,1.7)] if not fast else [(0,.8),(1,.75),(2,.8),(3,.75)]):note(3,bass+(7 if pos==3 else 0),beat+pos,dur,51 if fast else 43)
  # Rolled eighth notes, a gentler half-density figure while reading.
  pattern=[0,2,4,2,0,2,4,6] if not fast else [0,4,2,4,0,4,2,6]
  for j,offset in enumerate(pattern):
   if t['rhythm']=='study' and j%2:continue
   if not t['bright'] and t['theme'] in ('cold','drought') and j in (3,7):continue
   p=degree(chord+offset,t['root']-12);note(1,p,beat+j*.5+.022, .39 if fast else .72,41+(j%3==0)*5+(6 if t['bright'] else 0))
  phrase=THEMES[t['theme']][bar%8]
  # Third phrase is a contrasting answer; final phrase returns to the opening.
  phrase=list(phrase)
  if (8<=bar<16 if COMPACT else 16<=bar<24):phrase=[d+2 if d<6 else d-2 for d in phrase]
  if bar%8==7:phrase[-1]=0 if bar%16==15 else 1
  n=len(phrase);rhythms={1:[0],2:[0,2.25],3:[0,1.5,2.5],4:[0,1,2,3],5:[0,.75,1.5,2.5,3.25],6:[0,.5,1.25,2,2.75,3.25]};positions=rhythms[n]
  for j,d in enumerate(phrase):
   start=positions[j];end=positions[j+1] if j+1<n else 3.85
   if t['rhythm']=='study' and bar%2:continue
   gate=.76 if fast else .90
   velocity=(62 if fast else 57)+(5 if t['bright'] else 0)+int(rng.integers(-4,5))
   note(0,degree(d),beat+start+.015,(end-start)*gate,velocity)
   # Sparse answering flute/horn, only in the last two phrases.
   if bar>=(8 if COMPACT else 16) and j==n-1 and t['rhythm'] not in ('study',):note(4,degree(d-2),beat+start+.04,(end-start)*.78,35)
  if fast or t['rhythm']=='finale' or t['bright']:
   for pos in (0,2):note(9,36,beat+pos,.12,38 if fast else 22)
   if fast:
    for pos in (1,3):note(9,37 if t['rhythm']=='runner' else 38,beat+pos,.1,32)
    for pos in np.arange(0,4,.5):note(9,42,beat+float(pos),.08,23 if pos%1 else 29)
   elif t['bright'] and bar%2==0:note(9,54,beat+3,.08,22)
  if t['rhythm']=='boss' and bar%4==0:note(5,38,beat,1.4,46)
 return sorted(events,key=lambda e:(e[0],e[1])),BARS*4

def perform(t):
 st=settings_new();num(st,b'synth.sample-rate',SR);num(st,b'synth.gain',.55);num(st,b'synth.reverb.room-size',.66);num(st,b'synth.reverb.damp',.48);num(st,b'synth.reverb.level',.24);integer(st,b'synth.chorus.active',0);integer(st,b'synth.polyphony',192)
 synth=new(st);assert load(synth,str(SF).encode(),1)>=0
 for ch,prg in enumerate([t['lead'],t['arp'],t['pad'],t['bass'],60 if t['rhythm']=='finale' else 73,47]):
  program(synth,ch,prg);cc(synth,ch,10,[58,83,62,64,40,68][ch]);cc(synth,ch,91,[30,25,48,12,25,20][ch]);cc(synth,ch,7,[88,70,54,72,60,65][ch])
 seconds_per_beat=60/t['bpm'];ev,beats=make_events(t);length=round(beats*seconds_per_beat*SR)
 # Render one full lead-in cycle so reverb/released notes wrap into the start.
 ev=[(round((e[0]+cycle*beats)*seconds_per_beat*SR),*e[1:]) for cycle in range(2) for e in ev]
 ev.sort(key=lambda e:(e[0],e[1]));total=length*2;pcm=np.empty((total,2),dtype=np.float32);at=0
 def block(n):
  nonlocal at
  while n:
   count=min(4096,n);left=np.empty(count,np.float32);right=np.empty(count,np.float32)
   render(synth,count,left.ctypes.data,0,1,right.ctypes.data,0,1);pcm[at:at+count,0]=left;pcm[at:at+count,1]=right;at+=count;n-=count
 for frame,kind,ch,p,vel in ev:
  frame=min(frame,total)
  if frame>at:block(frame-at)
  if frame>=total:break
  (on(synth,ch,p,vel) if kind else off(synth,ch,p))
 if at<total:block(total-at)
 delete(synth);delsettings(st)
 clip=pcm[length:];clip-=clip.mean(axis=0)
 rms=float(np.sqrt(np.mean(clip**2)));gain=min(10**(-21/20)/max(rms,1e-6),.76/max(float(np.max(np.abs(clip))),1e-6));clip*=gain
 # A 3 ms source seam blend; the player also feathers decoded MP3 loop edges.
 seam=96;ramp=np.linspace(0,1,seam);head=clip[:seam].copy();tail=clip[-seam:].copy();common=(head+tail)/2
 clip[:seam]=head*ramp[:,None]+common*(1-ramp[:,None]);clip[-seam:]=tail*(1-ramp[:,None])+common*ramp[:,None]
 wav=TMP/(t['id']+'.wav');write(wav,SR,np.int16(np.clip(clip,-1,1)*32767))
 extension='.m4a' if COMPACT else '.mp3';output=OUT/(t['id']+extension);codec=['-codec:a','aac','-b:a','64k','-movflags','+faststart'] if COMPACT else ['-codec:a','libmp3lame','-q:a','4'];subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),*codec,'-metadata','title='+t['title'],'-metadata','artist=Five Villages Guardians Original Score','-metadata','comment=Original handwritten score; rendered with TimGM6mb instruments',str(output)],check=True)
 report={**t,'file':t['id']+extension,'duration':length/SR,'bars':BARS,'sampleRate':SR,'peak':float(np.max(np.abs(clip))),'rms':float(np.sqrt(np.mean(clip**2))),'bytes':output.stat().st_size}
 print(json.dumps({k:report[k] for k in ['id','duration','peak','rms','bytes']},ensure_ascii=False),flush=True);return report
if __name__=='__main__':
 reports=[perform(t) for t in TRACKS];(OUT/'score.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2)+'\n')
