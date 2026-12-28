// Render a sculptural torus knot with directional and specular lighting.
const canvas=$('#knot'),ctx=canvas.getContext('2d');
function drawKnot(){
 const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=rect.width,h=rect.height;
 if(!w||!h)return;
 canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 const V=(x,y,z)=>[x,y,z],add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),norm=a=>mul(a,1/Math.hypot(...a)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const curve=t=>[(1.18+.42*Math.cos(3*t))*Math.cos(2*t),(1.18+.42*Math.cos(3*t))*Math.sin(2*t),.52*Math.sin(3*t)];
 const rotate=a=>{let [x,y,z]=a;let Y=y*Math.cos(.65)-z*Math.sin(.65),Z=y*Math.sin(.65)+z*Math.cos(.65);return [x*Math.cos(-.32)+Z*Math.sin(-.32),Y,-x*Math.sin(-.32)+Z*Math.cos(-.32)];};
 const N=240,M=36,verts=[],normals=[];
 for(let i=0;i<N;i++){
  let t=i/N*Math.PI*2,c=curve(t),tangent=norm(sub(curve(t+.001),curve(t-.001))),u=norm(cross(tangent,[0,0,1])),v=norm(cross(tangent,u));
  verts[i]=[];normals[i]=[];
  for(let j=0;j<M;j++){let a=j/M*Math.PI*2,n=add(mul(u,Math.cos(a)),mul(v,Math.sin(a)));verts[i][j]=rotate(add(c,mul(n,.29)));normals[i][j]=rotate(n);}
 }
 const scale=Math.min(w*.255,h*.275),project=p=>[w*.5+p[0]*scale,h*.49-p[1]*scale];
 let faces=[];
 const light=norm([-.65,.9,1]),fill=norm([.8,.1,.5]),half=norm(add(light,[0,0,1]));
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){
  let ni=(i+1)%N,nj=(j+1)%M,ids=[[i,j],[ni,j],[ni,nj],[i,nj]];
  let ps=ids.map(([a,b])=>verts[a][b]),n=norm(ids.map(([a,b])=>normals[a][b]).reduce(add));
  if(n[2]<-.12)continue;
  let diffuse=Math.max(0,dot(n,light)),spec=Math.pow(Math.max(0,dot(n,half)),30),rim=Math.pow(1-Math.max(0,n[2]),3);
  let brightness=.26+.72*diffuse+.16*Math.max(0,dot(n,fill));
  let rgb=[225*brightness+90*spec+30*rim,89*brightness+105*spec+17*rim,37*brightness+87*spec+10*rim].map(x=>Math.min(255,Math.round(x)));
  faces.push({z:ps.reduce((s,p)=>s+p[2],0)/4,points:ps.map(project),color:'rgb('+rgb.join(',')+')'});
 }
 faces.sort((a,b)=>a.z-b.z);
 ctx.lineWidth=.65;ctx.lineJoin='round';
 for(const f of faces){ctx.beginPath();f.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=f.color;ctx.strokeStyle=f.color;ctx.fill();ctx.stroke();}
}
new ResizeObserver(drawKnot).observe(canvas);drawKnot();
