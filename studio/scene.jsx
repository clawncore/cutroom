import Pop from './pop';
import React from 'react';
import {Sequence,AbsoluteFill,Composition,registerRoot,useCurrentFrame,OffthreadVideo,staticFile,interpolate} from 'remotion';
function Film({protect,words,style,fit,accent,cards,captions,frames}){
 const f=useCurrentFrame(), t=f/25;
 const ease=(s,d=8)=>interpolate(f,[s,s+d],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:x=>1-(1-x)**3});
 const slide=s=>({opacity:ease(s),transform:'translateY('+(1-ease(s))*55+'px)'});
 const i=words.findIndex(w=>w.b>t&&w.a<=t+.05);
 const group=words.slice(Math.max(0,i-i%4),Math.max(0,i-i%4)+4);
 const card=cards.find(c=>t>=c.at&&t<c.at+2.25);
 const dark=style==='Noir', ink=dark?'white':'#181a20';
 const start=card?Math.round(card.at*25):0;
 const num=card?.text.match(/\d[\d,]*/)?.[0];
 return <AbsoluteFill style={{background:'#101014',fontFamily:'Arial',color:'white',overflow:'hidden'}}>
 <OffthreadVideo muted src={staticFile('clip.mp4')} style={{width:'100%',height:'100%',objectFit:fit,transform:!protect&&fit==='cover'?'scale('+(1+.045*ease(0,frames))+')':'none'}}/>
 {!protect&&fit==='contain'&&<div style={{position:'absolute',left:70,top:315,right:70,font:'italic 105px Georgia',color:dark?accent:'#a9c3ff',textAlign:'center',...slide(0)}}>{words.slice(0,5).map(w=>w.text).join(' ')}</div>}
 {card&&<AbsoluteFill style={{background:dark?'#17171b':'radial-gradient(white,#dfdeda)',padding:'508px 95px',color:ink,opacity:ease(start,4)*(1-ease(start+50,6))}}>
 <div style={{fontSize:56,...slide(start)}}>{card.lead}</div>
 <div style={{font:'italic '+Math.min(153,1470/Math.max(1,...card.text.split(' ').map(x=>x.length)))+'px/1.07 Georgia',color:accent,...slide(start+3)}}>{card.text}</div>
 {card.type==='list'?card.items.map((x,j)=><div key={j} style={{...slide(start+7+j*6),background:dark?'#303037':'white',borderRadius:22,marginTop:22,padding:32,fontSize:46,boxShadow:'0 12px 26px #0001'}}><span style={{color:accent}}>✓　</span>{x}</div>):
 <svg width="880" height="330" style={{marginTop:55,overflow:'visible'}}>
 {card.type==='network'?[0,1,2,3,4,5].map(j=>{let x=440+355*Math.cos(j*Math.PI/3),y=160+160*Math.sin(j*Math.PI/3);return <g key={j} opacity={ease(start+7+j*3)}><line x1="440" y1="160" x2={x} y2={y} stroke={accent} strokeWidth="4"/><circle cx={x} cy={y} r="25" fill={ink}/><circle cx="440" cy="160" r="46" fill={accent}/></g>}):
 num?Array.from({length:40},(_,j)=><circle key={j} cx={50+j%10*85} cy={30+Math.floor(j/10)*75} r={24*ease(start+6+j*.7)} fill={accent}/>):<path d="M440 160 C-60 -340 -60 660 440 160 S940 660 440 160" stroke={accent} fill="none" strokeWidth="19" pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease(start+5,30)}/>}
 </svg>}
 </AbsoluteFill>}
 {captions&&i>=0&&<div style={{position:'absolute',bottom:312,left:50,right:50,textAlign:'center',fontSize:67,fontWeight:700,lineHeight:1.45,overflowWrap:'anywhere'}}>{group.map((w,j)=><span key={j} style={{display:'inline-block',background:j===i%4?accent:'#101014ed',color:j===i%4&&dark?'black':'white',padding:'0 14px',borderRadius:12,margin:3}}>{w.text}</span>)}</div>}
 </AbsoluteFill>
}
import Director from './director.js';
import Stories from './stories.js';
function Directed({words,fit,filter,assetLayout}){
 const filterCss=Director.filters.find(x=>x.id===filter)?.css||'none',assetStyle=Director.assetLayouts.find(x=>x.id===assetLayout)?.style||Director.assetLayouts[0].style;
 const t=useCurrentFrame()/25;
 return <AbsoluteFill style={{background:'#101114'}}>
 <OffthreadVideo muted src={staticFile('clip.mp4')} style={{width:'100%',height:'100%',objectFit:fit,filter:filterCss}}/>
 {words.map((w,i)=>{if(!w.kind.startsWith('lib-')||words[i-1]?.scene===w.scene)return null;
 const from=Math.max(0,Math.round(w.a*25)),end=words.filter(x=>x.scene===w.scene).at(-1).b;
 return <Sequence key={i} from={from} durationInFrames={Math.max(1,Math.ceil(end*25)-from)}><OffthreadVideo muted src={staticFile(w.kind+'.mp4')} style={{position:'absolute',...assetStyle,filter:filterCss}}/></Sequence>})}
 <AbsoluteFill dangerouslySetInnerHTML={{__html:Director.svg(words,t,Stories)}}/>
 </AbsoluteFill>
}
const Template=p=>p.style==='Director'?<Directed {...p}/>:p.dynamic?<Pop {...p}/>:<Film {...p}/>;
registerRoot(()=> <Composition id="Reel" component={Template} width={1080} height={1920} fps={25} durationInFrames={100} calculateMetadata={({props})=>({durationInFrames:props.frames})}/>);

