const {Resvg}=require('@resvg/resvg-js'),fs=require('fs');
const sizes=[16,32,48,128,256],icons=sizes.map(n=>new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="'+n+'" height="'+n+'" viewBox="0 0 128 128"><rect width="128" height="128" rx="28" fill="#15191c"/><path d="M36 29H57L38 99H17ZM68 29H89L70 99H49Z" fill="#c8fa75"/><path d="M92 50L115 65L84 82Z" fill="#f8fcf1"/></svg>').render().asPng());
let h=Buffer.alloc(6+16*sizes.length);h.writeUInt16LE(1,2);h.writeUInt16LE(sizes.length,4);let off=h.length;
icons.forEach((data,i)=>{let p=6+16*i;h[p]=h[p+1]=sizes[i]%256;h.writeUInt16LE(1,p+4);h.writeUInt16LE(32,p+6);h.writeUInt32LE(data.length,p+8);h.writeUInt32LE(off,p+12);off+=data.length});
fs.writeFileSync(__dirname+'/build/Cutroom.ico',Buffer.concat([h,...icons]));
