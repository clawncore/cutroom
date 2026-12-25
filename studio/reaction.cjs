const {wav,rate}=require('./pack.cjs');
const sin=x=>Math.sin(2*Math.PI*x), e=Math.exp;
let seed=45,last=0;
function noise(){seed=seed*16807%2147483647;return seed/1073741824-1}
const fx={
 boom:t=>(sin(51*t+2.7*(1-e(-43*t)))+.36*sin(105*t)+noise()*.38*e(-35*t))*e(-4.9*t),
 rewind:t=>(.7*sin(105*t+390*t*t+2.8*sin(4*t))+.2*noise())*Math.pow(Math.sin(Math.PI*t/.55),2)*(t<.55),
 squeak:t=>sin(430*t+55*sin(1.8*t))*e(-6*t),
 glitch:t=>t<.31?(Math.floor(t*32)%3===1?0:.68*Math.sign(sin([194,311,93,455][Math.floor(t*32)%4]*t))+.22*noise()):0,
 tumble:t=>Math.tanh(2*sin(385*t-203*t*t+1.3*sin(6*t)))*e(-3.4*t),
 flash:t=>[0,.072,.164].reduce((v,a)=>v+(t>a?noise()*e(-70*(t-a)):0),0),
 suction:t=>{last=.82*last+.34*noise();return last*e(-78*(t-.32)**2)+.5*sin(150*t+730*t*t)*e(-160*(t-.34)**2)},
 sparkle:t=>(sin(1650*t)+.44*sin(2711*t)+.35*sin(3876*t))*e(-6*t)
};
for(const [name,fn] of Object.entries(fx))wav('assets/'+name+'.wav',rate,t=>fn(t)*Math.min(1,t*600,(1-t)*40));

