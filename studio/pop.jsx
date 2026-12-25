import React from 'react';
import {AbsoluteFill,Img,staticFile,useCurrentFrame} from 'remotion';
import {Banknote,AlarmClock,Search,Lightbulb,FilePenLine,TriangleAlert,Rocket,FolderOpen} from 'lucide-react';
import '@fontsource/anton/latin-400.css';
const icons={cash:Banknote,error:TriangleAlert,search:Search,clock:AlarmClock,idea:Lightbulb,write:FilePenLine,go:Rocket,pile:FolderOpen};
const pop=t=>t<0?0:1-Math.exp(-12*t)*Math.cos(t*18);
export default function Pop({protect,cues,phrases,graphics,fit,captions,style}){
 const f=useCurrentFrame(),t=f/25,c=cues.filter(x=>x.at<=t).at(-1),age=t-(c?.at??0),kind=c?.kind,Icon=icons[kind];
 const comic=style==='Punch',tone=kind==='error'&&age<1?'#ff6954':comic?'#e4ff43':'#74efff';
 const p=phrases.findLast(x=>x[0].a<=t+.04),idx=phrases.indexOf(p);
 const zoom=protect?1:1+.055*(1-Math.cos(t*2.8))+(c ? .12*Math.exp(-age*4):0);
 const shake=!protect&&kind==='error'?Math.sin(age*78)*26*Math.exp(-age*9):0;
 const show=graphics&&Icon&&age<1.2;
 return <AbsoluteFill style={{overflow:'hidden',background:'#151320',fontFamily:'Anton',color:'white'}}>
 <Img src={staticFile('v'+f+'.jpg')} style={{width:'100%',height:'100%',objectFit:fit,transform:'translateX('+shake+'px) scale('+zoom+')',filter:comic&&kind==='error'&&age<.35?'grayscale(1) contrast(1.2)':'contrast(1.04)'}}/>
 <AbsoluteFill style={{background:'linear-gradient(transparent 40%,rgba(8,5,14,.55) 76%,rgba(8,5,14,.83))'}}/>
 {graphics&&kind==='pile'&&age<1.75&&Array.from({length:9},(_,i)=>{
 const a=age-i*.105;if(a<0)return null;
 return <div key={i} style={{position:'absolute',top:1120-(i%4)*135,left:i%2?720:-50,width:393,height:466,padding:38,background:'white',color:'#191821',border:'7px solid #191821',borderRadius:19,transform:'translateY('+(520*(1-pop(a))+Math.max(0,age-1.35)*2100)+'px) rotate('+((i%2?-1:1)*(8+5*(i%4)))+'deg)',boxShadow:'0 18px 0 #1118'}}><div style={{fontSize:56}}>PDF　0{i+1}</div>{[1,2,3,4,5].map(j=><div key={j} style={{height:15,width:j===5?'60%':'100%',background:j===2?tone:'#ccc',marginTop:28}}/>)}</div>})}
 {show&&<div style={{position:'absolute',top:kind==='pile'?752:810,left:kind==='pile'?435:(cues.indexOf(c)%2?114:700),transform:'rotate('+(-13+16*Math.sin(age*5))+'deg) scale('+pop(age)*Math.min(1,(1.2-age)*5)+')',background:tone,color:'#101018',borderRadius:52,padding:26,border:'9px solid black',boxShadow:'10px 14px white'}}><Icon size={143} strokeWidth={2.5}/></div>}
 {captions&&p&&t<p.at(-1).b+.32&&<div style={{position:'absolute',top:1090,left:40,right:40,textAlign:'center',transform:'rotate('+(comic?(idx%2?-3:2):0)+'deg) scale('+(.8+.2*pop(t-p[0].a+.04))+')',fontSize:106,lineHeight:1.14}}>
 {p.map((w,j)=>{const a=t-w.a,active=a>=-.04&&(!p[j+1]||t<p[j+1].a-.04);return <span key={j} style={{display:'inline-block',fontSize:Math.min(active?150:96,1420/w.text.length),margin:'5px 12px',textTransform:'uppercase',color:active?tone:'white',WebkitTextStroke:'15px #101017',paintOrder:'stroke fill',textShadow:'0 14px 0 #101017',transform:'scale('+(active?.78+.22*pop(a+.06):1)+')',opacity:a<-.04?.84:1}}>{w.text}</span>})}
 </div>}
 </AbsoluteFill>
}
