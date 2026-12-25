const fs=require('fs'),{Resvg}=require('@resvg/resvg-js');
const icons=fs.readdirSync('assets/icons').filter(f=>f.endsWith('.svg')).map(f=>f.slice(0,-4));
const rules=[
 ['Coins','expensive,price,profit,money,budget,cost'],
 ['TriangleAlert','mistakes,mistake,error,problem,risk'],
 ['GraduationCap','researcher,student,academic,university'],
 ['Search','research,study,find,search,discover'],
 ['FolderOpen','gather,everything,files,collect'],
 ['FilePenLine','drafting,draft,writing,write,paper'],
 ['Timer','time,late,hours,waiting'],
 ['Rocket','start,launch,begin,growth'],
 ['Lightbulb','idea,ideas,think,solution'],
 ['Users','people,team,employees,community'],
 ['Briefcase','business,founder,company,owner'],
 ['Brain','brain,brains,knowledge,learn'],
 ['Laptop','computer,technology,software,ai'],
 ['Target','goals,target,goal,focus']
].map(([icon,keys])=>({icon,keys}));
function cues(words,len,settings){
 const rows=(Array.isArray(settings)?settings:rules).slice(0,80).filter(x=>icons.includes(x.icon)).flatMap(x=>String(x.keys).toLowerCase().split(',').map(k=>({icon:x.icon,phrase:k.trim()}))).filter(x=>x.phrase);
 const norm=words.map(w=>w.text.toLowerCase().replace(/[^a-z0-9']/g,''));
 const out=[];
 for(let i=0;i<norm.length;i++){
 const at=words[i].a;if(at<0||at>len-.25||at-(out.at(-1)?.at??-5)<1.36)continue;
 const r=rows.find(r=>r.phrase.split(/\s+/).every((v,k)=>norm[i+k]===v));
 if(!r||out.some(x=>x.icon===r.icon&&at-x.at<4))continue;
 out.push({...r,at,end:Math.min(len,at+1.14)});if(out.length===48)break
 }
 return out
}
function svg(icon,theme){
 if(!icons.includes(icon))throw Error('Unknown icon');
 const body=fs.readFileSync('assets/icons/'+icon+'.svg','utf8').replace(/^<svg[^>]*>|<\/svg>\s*$/g,'');
 const dark=theme==='Ink',round=theme==='Halo';
 const bg=dark?'#18191e':round?'#ccff78':'#fffaf1',ink=dark?'#a8daff':'#18191e';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="256" height="256"><rect x="8" y="12" width="112" height="112" rx="'+(round?56:31)+'" fill="#000" opacity=".38"/><rect x="7" y="5" width="112" height="112" rx="'+(round?56:31)+'" fill="'+bg+'" stroke="'+(dark?'#acd7fc':'#18191e')+'" stroke-width="3"/><g transform="translate(30 28) scale(2.75)" fill="none" stroke="'+ink+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+body+'</g></svg>'
}
function overlay(dir,events,o,args,filters,n){
 const scale=o.hd?2:1,size=78*scale;
 let prev='0:v';
 for(const [i,c] of events.entries()){
 if(c.kind){
 const prefix=dir+'/story'+i+'-',w=400*scale;
 for(let frame=0;frame<59;frame++){
 const file=prefix+frame+'.png';
 const markup=require('./stories.js').svg(c.kind,frame/25);
 fs.writeFileSync(file,new Resvg(markup,{fitTo:{mode:'width',value:w}}).render().asPng())
 }
 args.push('-framerate','25','-i',prefix+'%d.png');
 filters.push('['+(n+i)+':v]setpts=PTS-STARTPTS+'+c.at+'/TB[story'+i+']');
 filters.push('['+prev+'][story'+i+']overlay=x=(W-w)/2:y=H*0.48:enable=\'between(t,'+c.at+','+c.end+')\'[badge'+i+']');
 prev='badge'+i;continue
 }
 const file=dir+'/art'+i+'.png';
 fs.writeFileSync(file,new Resvg(svg(c.icon,o.theme),{fitTo:{mode:'width',value:size}}).render().asPng());
 args.push('-i',file);
 const right=o.side==='right'||(o.side!=='left'&&i%2===1),x=right?'W-w-'+32*scale:String(32*scale);
 const pos='H*0.46+36*'+scale+'*pow(max(0,1-(t-'+c.at+')/0.19),2)';
 filters.push('['+prev+']['+(n+i)+":v]overlay=x="+x+":y='"+pos+"':enable='between(t,"+c.at+','+c.end+")'[badge"+i+']');prev='badge'+i
 }
 return prev
}
module.exports={icons,rules,svg,cues,overlay};
