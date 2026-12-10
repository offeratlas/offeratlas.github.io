// Stacked dot plot: one dot per report, piled up from the bottom like bars.
// Dots are as big as they can be (13px) and shrink only when a program would get too tall, never below 10px so each one is still easy to click.
export const DOT_MAX=13,DOT_MIN=10,DOT_CAP=300;
export function dotSize(records,min,max,width,cap=DOT_CAP){
 let best=DOT_MIN,low=Infinity;
 for(let d=DOT_MAX;d>=DOT_MIN;d-=.5){const h=tallest(records,min,max,width,d)*(d+1);if(h<=cap)return d;if(h<low){low=h;best=d;}}
 return best;
}
const column=(x,min,max,width,d)=>Math.round((x-min)/(max-min)*width/(d+1));
function tallest(records,min,max,width,d){const n=new Map();let t=0;for(const r of records){const k=column(r.average,min,max,width,d),c=(n.get(k)||0)+1;n.set(k,c);if(c>t)t=c;}return t;}
// x is a percentage across; y is the pixels up from the bottom.
export function stackDots(records,min=80,max=100,width=600,d=DOT_MAX){
 if(!(max>min))throw new Error('Invalid plot range');
 const n=new Map(),pitch=d+1,points=[];let t=0;
 for(const record of [...records].sort((a,b)=>a.average-b.average||a.id.localeCompare(b.id))){
  const k=column(record.average,min,max,width,d),row=n.get(k)||0;n.set(k,row+1);t=Math.max(t,row+1);
  points.push({record,x:Math.min(100,k*pitch/width*100),y:1+row*pitch});
 }
 return {points,height:t*pitch+16};
}
