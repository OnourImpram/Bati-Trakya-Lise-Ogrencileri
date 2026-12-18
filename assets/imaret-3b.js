(() => {
  'use strict';
  const ui=document.getElementById('imaret-3b');
  if(!ui) return;
  const cv=ui.querySelector('canvas'), controls=ui.querySelector('.imaret-controls');
  const ctx=cv.getContext('webgl',{alpha:true,antialias:true});
  if(!ctx) return;
  // Axes: x = wings, y = height, +z = open entrance. Proportions are illustrative.
  const mesh=[], exterior=[], pi=Math.PI, c0=[.68,.56,.43], c1=[.56,.32,.24], tile=[.49,.31,.25], pale=[.73,.71,.64], dark=[.27,.23,.21], floor=[.55,.53,.46];
  let dest=mesh;
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const sub=(a,b)=>a.map((n,i)=>n-b[i]);
  const unit=a=>{const l=Math.hypot(...a)||1;return a.map(n=>n/l);};
  function tri(a,b,c,col,mat=0){
    const n=unit(cross(sub(b,a),sub(c,a))), shade=(.78+.20*(n[0]*-.46+n[1]*.81+n[2]*.36));
    for(const v of [a,b,c]) dest.push(...v,...col.map(x=>x*shade),mat,...n);
  }
  function quad(a,b,c,d,col,mat){tri(a,b,c,col,mat);tri(a,c,d,col,mat);}
  function box(x,y,z,X,Y,Z,col,mat=0){
    const a=[x,y,z],b=[X,y,z],c=[X,y,Z],d=[x,y,Z],e=[x,Y,z],f=[X,Y,z],g=[X,Y,Z],h=[x,Y,Z];
    quad(e,h,g,f,col,mat);quad(a,b,c,d,col,mat);quad(d,c,g,h,col,mat);quad(b,a,e,f,col,mat);
    quad(a,d,h,e,col,mat);quad(c,b,f,g,col,mat);
  }
  // Hollow masonry walls; lower windows and connecting doors are actual openings.
  function wall(axis,u0,u1,fixed,t,h,holes=[],col=c0){
    const ys=[0,h],us=[u0,u1];
    holes.forEach(([a,b,c,d])=>{us.push(a,b);ys.push(c,d);});
    us.sort((a,b)=>a-b);ys.sort((a,b)=>a-b);
    for(let j=1;j<ys.length;j++)for(let i=1;i<us.length;i++){
      const a=us[i-1],b=us[i],c=ys[j-1],d=ys[j];
      if(b-a<.001||d-c<.001||holes.some(q=>(a+b)/2>q[0]&&(a+b)/2<q[1]&&(c+d)/2>q[2]&&(c+d)/2<q[3]))continue;
      axis==='x'?box(a,c,fixed,b,d,fixed+t,col,1):box(fixed,c,a,fixed+t,d,b,col,1);
    }
  }
  function ring(center,y,z,r,t,depth,col,start=0,end=pi,axis='x'){
    const inner=r, outer=r+t;
    const pos=(a,rad,d)=>axis==='x'?[center+Math.cos(a)*rad,y+Math.sin(a)*rad,d]:[d,y+Math.sin(a)*rad,center+Math.cos(a)*rad];
    for(let i=0;i<22;i++){
      const a=start+(end-start)*i/22,b=start+(end-start)*(i+.91)/22;
      const p=pos(a,inner,z),q=pos(b,inner,z),s=pos(a,outer,z),r0=pos(b,outer,z);
      const P=pos(a,inner,z+depth),Q=pos(b,inner,z+depth),S=pos(a,outer,z+depth),R=pos(b,outer,z+depth);
      const co=col.map((v,j)=>v*(1+Math.sin(i*8.17+j)*.10));
      quad(P,Q,R,S,co,0);quad(q,p,s,r0,co,0);quad(p,q,Q,P,co,0);quad(s,S,R,r0,co,0);
    }
  }
  // T-shaped building footprint and low stone plinth.
  box(-9,-.22,-2.35,9,0,3.77,floor,3);
  box(-3.24,-.22,-6.28,3.24,0,-2.35,floor,3);
  const zf=3.53, zb=-5.98, band=5.25;
  wall('x',-3,3,zb,.34,band,[[-1.89,-1.06,.72,1.98],[1.06,1.89,.72,1.98],[-1.66,-1.17,2.99,3.92],[1.17,1.66,2.99,3.92]]);
  wall('z',zb,zf,-3,.31,band,[[-.48,1.20,0,2.32]]);
  wall('z',zb,zf,2.69,.31,band,[[-.48,1.20,0,2.32]]);
  const archR=2.23, spring=2.30, archT=.36;
  wall('x',-3,-archR,zf,.34,band,[],[.72,.62,.46]);
  wall('x',archR,3,zf,.34,band,[],[.72,.62,.46]);
  // Fan-shaped infill, without placing a plane over the entry.
  for(let i=0;i<48;i++){
    const a=i*pi/48,b=(i+1)*pi/48, po=(v,y,z)=>[v,y,z];
    const x1=Math.cos(a)*archR,x2=Math.cos(b)*archR,y1=spring+Math.sin(a)*archR,y2=spring+Math.sin(b)*archR;
    for(const z of [zf,zf+.34]) quad(po(x2,y2,z),po(x1,y1,z),po(x1,band,z),po(x2,band,z),[.72,.62,.46],1);
    quad(po(x1,y1,zf),po(x2,y2,zf),po(x2,y2,zf+.34),po(x1,y1,zf+.34),pale,0);
  }
  ring(0,spring,zf+.355,archR,archT,.06,pale);
  box(-2.25,2.61,zf-.39,2.25,2.77,zf-.23,[.44,.32,.22]);
  for(const x of [-1.47,1.47]){
    ring(x,1.98,zb+.37,.42,.12,.025,c1);ring(x,3.74,zb+.37,.245,.10,.026,c1);
    box(x-.45,.67,zb+.34,x+.45,.76,zb+.49,pale);
    for(let i=-1;i<=1;i++)box(x+i*.11,3.0,zb+.22,x+i*.11+.022,3.93,zb+.25,dark);
  }
  box(-.39,.47,zb+.34,.39,1.91,zb+.35,[.43,.37,.32],1);ring(0,1.9,zb+.37,.39,.11,.03,c1);
  for(const side of [-1,1]){
    const mid=side*5.9, a=mid-2.90,b=mid+2.90, low=3.70, fr=3.44, ba=-2.15;
    wall('x',a,b,ba,.36,low,[[mid-.34,mid+.34,1.61,2.62]]);
    wall('x',a,b,fr,.34,low,[[mid-.39,mid+.39,1.31,2.43]]);
    const outer=side<0?a:b-.36;
    wall('z',ba,fr,outer,.36,low,[[.15,.85,1.73,2.94]]);
    const xf=side<0?a-.015:b+.015;
    ring(.50,1.79,xf,.35,.11,.05,c1,0,pi,'z');
    ring(.50,2.67,xf,.35,.13,.055,c1,0,pi,'z');
    ring(.50,1.68,xf,2.15,.12,.065,c1,.30,pi-.3,'z');
    for(const k of [-1,1]){
      const z1=.50+k*2.74,z2=.50;
      quad([xf,low-.23,z1],[xf,low-.23,z2],[xf,low+1.08,z2],[xf,low-.16,z1],c0,1);
      for(let t=0;t<3;t++) {
        const y=low-.23+t*.077;
        quad([xf+side*.045,y,z1],[xf+side*.045,y+1.31,z2],[xf+side*.045,y+1.36,z2],[xf+side*.045,y+.05,z1],c1);
      }
    }
    for(const x of [mid-.21,mid,mid+.21])box(x,1.31,fr+.14,x+.024,2.43,fr+.18,dark);
  }
  // Roof geometry is kept in a separate mesh for the overhead plan view.
  dest=exterior;
  function cap(x,z,X,Z,h){
    box(x-.10,h-.09,z-.10,X+.10,h+.08,Z+.10,c1,2);
    box(x-.15,h+.08,z-.15,X+.15,h+.19,Z+.15,tile,2);
  }
  function drum(x,z,y,r,h){
    const d=(a,Y)=>[x+Math.cos(a)*r,Y,z+Math.sin(a)*r];
    for(let i=0;i<8;i++){
      const a=(i+.5)*pi/4,b=(i+1.5)*pi/4;
      quad(d(b,y),d(a,y),d(a,y+h),d(b,y+h),c0,1);
    }
  }
  function dome(x,z,y,r,h){
    const steps=48, rows=13;
    function p(i,j){
      const a=i*2*pi/steps, v=j*pi/2/rows, f=Math.cos(v), wave=i%2===0?.036:0, 
        rad=(r+wave)*f, edge=Math.sin(a*8)*.012;
      return [x+Math.cos(a)*rad,y+h*Math.sin(v)+edge+wave*f,z+Math.sin(a)*rad];
    }
    for(let j=0;j<rows;j++)for(let i=0;i<steps;i++){
      const f=1+.11*Math.sin(i*8.618+Math.floor(j/2)*19)+((i%2)?-.045:.05);
      quad(p(i+1,j),p(i,j),p(i,j+1),p(i+1,j+1),tile.map(v=>v*f),2);
    }
  }
  cap(-3,zb,3,zf+.34,band);
  drum(0,-.25,band+.08,2.86,.47);dome(0,-.25,band+.50,2.60,1.55);
  for(const x of [-5.9,5.9]){
    cap(x-2.90,-2.15,x+2.90,3.78,3.7);
    drum(x,.52,3.77,2.33,.36);dome(x,.52,4.03,2.23,1.30);
  }
  // Rooflines and chimney are approximate, not a surveyed reconstruction.
  box(-7.28,3.81,-1.56,-6.87,5.02,-1.12,c0,1);
  for(let i=0;i<4;i++){
    const a=[-7.42,5.02,-1.68],b=[-6.73,5.02,-1.68],c=[-6.73,5.02,-.99],d=[-7.42,5.02,-.99], v=[a,b,c,d];
    tri(v[i],v[(i+1)%4],[-7.075,5.52,-1.335],tile,2);
  }

  // Courtyard follows the shared photograph: stone path, low retaining walls and trees.
  // These are interpreted features rather than surveyed landscaping coordinates.
  function tube(a,b,r1,r2,col,N=10,mat=0){
    const d=unit(sub(b,a)), u=unit(cross(Math.abs(d[1])>.90?[0,0,1]:[0,1,0],d)), v=cross(d,u);
    const turn=(p,r,i)=>p.map((val,j)=>val+r*(u[j]*Math.cos(i*2*pi/N)+v[j]*Math.sin(i*2*pi/N)));
    for(let i=0;i<N;i++){
      const A=turn(a,r1,i),B=turn(a,r1,i+1),C=turn(b,r2,i+1),D=turn(b,r2,i);
      quad(B,A,D,C,col,mat); if(r1>.001)tri(a,A,B,col,mat); if(r2>.001)tri(b,C,D,col,mat);
    }
  }
  function cloud(x,y,z,rx,ry,rz,col,N=10,L=5){
    const pt=(i,j)=>{const a=i*2*pi/N,b=-pi/2+j*pi/L;return [x+rx*Math.cos(a)*Math.cos(b),y+ry*Math.sin(b),z+rz*Math.sin(a)*Math.cos(b)];};
    for(let j=0;j<L;j++)for(let i=0;i<N;i++){
      const k=1+.14*Math.sin(5*i+9*j);
      quad(pt(i+1,j),pt(i,j),pt(i,j+1),pt(i+1,j+1),col.map(v=>v*k));
    }
  }
  const civil=[],atmosphere=[],scene=[], earth=[.56,.51,.37], gray=[.60,.58,.49], wood=[.36,.25,.16];
  dest=atmosphere;
  box(-10.4,-.39,3.79,10.4,-.23,13.65,earth,3);
  box(-10.4,-.39,-6.75,10.4,-.23,3.79,[.61,.58,.48],3);
  const seed=(i,j)=>.5+.5*Math.sin(i*24.316+j*11.39);
  function pathX(z){return .13*Math.sin(z*.55)+(z-4)*.18;}
  for(let j=0;j<27;j++){
    const z=3.84+j*.36, w=.94+.044*j;
    for(let i=0;i<7;i++){
      const l=pathX(z)-w+2*w*i/7, a=l+.056*seed(i,j), b=l+2*w/7-.032, y=-.216+.039*seed(j,i);
      box(a,-.24,z+.043*seed(j+3,i),b,y,z+.33,[.49+.17*seed(i,j+8),.47+.15*seed(i,j+8),.41+.13*seed(i,j+8)],3);
    }
  }
  for(const k of [-1,1])for(let i=0;i<15;i++){
    const z=4.3+i*.60,w=1.13+.078*i,x=pathX(z)+k*w;
    box(x-.18,-.24,z,x+.18,-.02+.099*seed(i,k),z+.58,gray,1);
    box(x-.20,-.01,z,x+.20,.04+.050*seed(i+4,k),z+.57,gray);
  }
  for(let i=0;i<91;i++){
    const x=-10.1+i%15*1.42+seed(i,1)*.56,z=4.2+Math.floor(i/15)*1.4+seed(i,3)*.6;
    if(Math.abs(x-pathX(z))<1.6)continue;
    const v=seed(i,42),a=.12+v*.12;
    quad([x,-.222,z],[x+a,-.222,z+.05],[x+a*1.8,-.222,z+.15],[x-.05,-.222,z+.14],[.50+v*.16,.46+v*.12,.28+v*.10]);
  }
  function tree(x,z,h,col,broad=false){
    const trunk=[x+.12,h*.73,z+.12];
    tube([x,-.22,z],trunk,broad?.29:.15,.072,wood,8);
    for(let i=0;i<5;i++){
      const angle=i*2*pi/5, length=h*.22;
      const a=[x+length*Math.cos(angle),h*(.76+seed(i,1)*.13),z+length*Math.sin(angle)];
      tube([x+.08,h*.44,z+.08],a,broad?.09:.052,.024,wood,7);
      cloud(a[0],a[1]+.16,a[2],h*(broad?.23:.18),h*.20,h*.185,col.map(v=>v*(.90+.18*seed(i,8))),9,5);
    }
    cloud(x,h*.91,z,h*.22,h*.19,h*.23,col);
  }
  tree(-7.85,9.25,4.82,[.28,.34,.22],true);
  tree(7.7,7.25,3.85,[.37,.42,.27]);
  tree(8.95,10.47,2.71,[.43,.47,.33]);
  dest=civil;
  // The lamp is visible in the contemporary courtyard photograph, not in the historical scene.
  tube([2.80,-.09,8.67],[2.80,2.11,8.67],.055,.045,dark,9);
  cloud(2.8,2.17,8.67,.22,.20,.22,[.79,.79,.70],12,6);
  dest=scene;
  const hearth=[.41,.33,.26], copper=[.41,.25,.14], soup=[.77,.54,.25], ash=[.27,.23,.19];
  box(-6.9,-.002,-1.41,-5.07,.29,.12,hearth,1);
  const kx=-5.96,kz=-.68;
  tube([kx,.33,kz],[kx,.47,kz],.34,.52,copper,18);
  tube([kx,.47,kz],[kx,.86,kz],.52,.62,copper,18);
  tube([kx,.87,kz],[kx,.90,kz],.558,.548,soup,22);
  // Open rim: annular lip and handles. The soup and the vapor are separate 3D objects.
  for(let i=0;i<24;i++){
    const a=i*2*pi/24,b=(i+1)*2*pi/24, p=(t,r)=>[kx+Math.cos(t)*r,.915,kz+Math.sin(t)*r];
    quad(p(a,.61),p(b,.61),p(b,.54),p(a,.54),[.56,.34,.18]);
  }
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const a=i*pi/5,b=(i+1)*pi/5,x=kx+side*.54;
    tube([x+side*.23*Math.sin(a),.79,kz+.21*Math.cos(a)],[x+side*.23*Math.sin(b),.79,kz+.21*Math.cos(b)],.039,.039,copper,5);
  }
  for(let i=0;i<4;i++){
    const x=kx+(i-1.5)*.21,z=kz+.35+(i%2)*.10;
    tube([x,.292,z],[x+.026,.45+(i%2)*.09,z-.02],.09,.005,[.93,.40+.066*i,.11],6);
  }
  for(let i=0;i<3;i++)for(let j=0;j<5;j++){
    const v=j*.135,x=kx+(i-1)*.21+.065*Math.sin(j*1.14+i),z=kz+.074*Math.cos(j+i);
    cloud(x,1.03+v+i*.11,z,.037+j*.009,.085-j*.009,.043+j*.009,[.80,.79,.73].map(c=>c*(1-.043*(j%2))),7,4);
  }
  const cloth=[[.28,.40,.42],[.61,.42,.26],[.52,.29,.24],[.39,.43,.27],[.37,.32,.43],[.65,.52,.34]];
  const skins=[[.66,.47,.32],[.57,.39,.28],[.73,.55,.41]];
  function person(x,z,a,i,pose='stand'){
    const seated=pose==='seated', walk=pose==='walk', h=seated?1.24:1.64, color=cloth[i%cloth.length], face=skins[i%3];
    const P=(u,y,v)=>[x+u*Math.cos(a)+v*Math.sin(a),y,z-u*Math.sin(a)+v*Math.cos(a)];
    for(const s of [-1,1]){
      const front=seated?.32:walk?s*.23:0;
      tube(P(s*.105,.08,front),P(s*.11,seated?.51:.68,seated?.21:0),.081,.115,color.map(v=>v*.78),8);
      cloud(...P(s*.108,.07,front+.065),.094,.062,.151,ash,8,4);
    }
    tube(P(0,seated?.46:.40,0),P(0,h-.32,0),seated?.28:.23,.218,color,12);
    tube(P(0,h-.39,0),P(0,h-.22,0),.066,.069,face,8);
    cloud(...P(0,h-.13,.009),.132,.167,.126,face,10,6);
    cloud(...P(0,h-.034,-.014),.143,.094,.135,i%2?[.64,.58,.43]:[.32,.27,.23],9,4);
    for(const s of [-1,1]){
      const shoulder=P(s*.18,h-.37,0), elbow=P(s*.27,h-.59,seated?.13:walk?s*.15:.11);
      const handP=P(s*.16,h-(seated?.46:.73),seated?.31:walk?s*.20:.20);
      tube(shoulder,elbow,.092,.068,color,8);tube(elbow,handP,.070,.054,color,8);
      cloud(...handP,.065,.059,.064,face,8,4);
    }
  }
  person(-5.44,.55,pi-.1,0);
  // Low communal table, benches and bowls; these are illustrative props.
  box(-1.62,.41,-.95,1.33,.52,.34,wood);
  for(const x of [-1.48,1.16])for(const z of [-.77,.15])box(x,.01,z,x+.12,.43,z+.11,wood);
  box(-1.38,.25,.52,1.24,.40,.84,wood);
  box(-1.38,.25,-1.47,1.24,.40,-1.15,wood);
  person(-.93,.69,pi,1,'seated');person(.57,.69,pi-.13,2,'seated');
  person(-.63,-1.34,.05,3,'seated');person(1.01,-1.34,-.11,4,'seated');
  for(const [x,z] of [[-.93,.11],[.56,.07],[-.64,-.65],[.98,-.66],[-.02,-.31]]){
    tube([x,.515,z],[x,.602,z],.081,.151,[.60,.43,.28],12);
    tube([x,.602,z],[x,.609,z],.123,.117,soup,14);
  }
  person(-.48,4.69,pi+.12,4,'walk');
  person(1.70,6.05,pi-.17,5,'walk');
  person(.72,7.83,pi+.10,2,'walk');


  try {
    const program=ctx.createProgram();
    function shader(type,src){
      const sh=ctx.createShader(type);ctx.shaderSource(sh,src);ctx.compileShader(sh);
      if(!ctx.getShaderParameter(sh,ctx.COMPILE_STATUS))throw new Error(ctx.getShaderInfoLog(sh));
      ctx.attachShader(program,sh);
    }
    shader(ctx.VERTEX_SHADER,`
      attribute vec3 p,c,n; attribute float m; uniform vec3 rightV,upV,nearV; uniform vec2 scaleV; uniform vec3 pivot;
      varying vec3 vp,vc,vn;varying float vm;
      void main(){vec3 q=p-pivot;gl_Position=vec4(dot(q,rightV)*scaleV.x,dot(q,upV)*scaleV.y,-dot(q,nearV)/34.,1.);vp=p;vc=c;vn=n;vm=m;}
    `);
    shader(ctx.FRAGMENT_SHADER,`
      precision mediump float; uniform float cutY;
      varying vec3 vp,vc,vn; varying float vm;
      float hash(vec2 a){return fract(sin(dot(mod(a,41.),vec2(13.73,19.58)))*379.45);}
      void main(){
        if(cutY>0. && vp.y>cutY) discard;
        vec3 outC=vc;
        if(vm>.5 && vm<1.5){
          vec2 pos=vec2(abs(vn.x)>.6?vp.z:vp.x,vp.y);
          float row=floor(pos.y*4.8);
          vec2 uv=vec2(pos.x*2.48+mod(row,2.)*.5+hash(vec2(row,8.))*.25,pos.y*4.8);
          vec2 f=fract(uv);
          float k=hash(floor(uv));
          float mortar=1.-smoothstep(.022,.085,min(f.x,1.-f.x));
          float brick=1.-smoothstep(.058,.20,abs(f.y-.10));
          outC*=.87+k*.25;
          outC=mix(outC,vec3(.43,.30,.25)*(.78+k*.35),max(mortar*.60,brick*.72));
          outC=mix(outC,vec3(.65,.60,.51)*.86,max(1.-smoothstep(.012,.057,min(f.y,1.-f.y)),mortar*.38));
        }else if(vm>1.5 && vm<2.5){
          outC*=.94+.085*sin(vp.y*42.+vp.x*7.)+.07*hash(floor(vec2(vp.x,vp.z)*14.));
        }else if(vm>2.5){outC*=.91+.16*hash(floor(vec2(vp.x,vp.z)*6.));}
        float grain=hash(floor(vec2(vp.x+vp.y*.77,vp.z+vp.y*.53)*57.));
        gl_FragColor=vec4(outC*(.955+grain*.09),1.);
      }
    `);
    ctx.linkProgram(program);
    if(!ctx.getProgramParameter(program,ctx.LINK_STATUS))throw new Error(ctx.getProgramInfoLog(program));
    ctx.useProgram(program);
    const buf=ctx.createBuffer();ctx.bindBuffer(ctx.ARRAY_BUFFER,buf);
    ctx.bufferData(ctx.ARRAY_BUFFER,new Float32Array(mesh.concat(exterior,atmosphere,civil,scene)),ctx.STATIC_DRAW);
    for(const [name,sz,offset] of [['p',3,0],['c',3,12],['m',1,24],['n',3,28]]){
      const i=ctx.getAttribLocation(program,name);ctx.enableVertexAttribArray(i);ctx.vertexAttribPointer(i,sz,ctx.FLOAT,false,40,offset);
    }
    const [rightV,upV,nearV,scaleV,pivot,cutY]=['rightV','upV','nearV','scaleV','pivot','cutY'].map(k=>ctx.getUniformLocation(program,k));
    ctx.enable(ctx.DEPTH_TEST);
    let yaw=-.43,pitch=.31,zoom=1,mode='orbit', raf=0, drag=null;
    const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    const presets=[...ui.querySelectorAll('[data-view]')];
    const status=ui.querySelector('[role=status]'), photo=ui.querySelector('.imaret-fallback'), shade=ui.querySelector('.imaret-mode-label');
    const [baseN,roofN,yardN,civilN,sceneN]=[mesh,exterior,atmosphere,civil,scene].map(arr=>arr.length/10);
    function draw(){
      raf=0;
      const area=cv.getBoundingClientRect(), ratio=Math.min(devicePixelRatio||1,2);
      if(mode==='photo'||!area.width||!area.height)return;
      const w=Math.round(area.width*ratio),h=Math.round(area.height*ratio);
      if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
      ctx.viewport(0,0,w,h);ctx.clearColor(0,0,0,0);ctx.clear(ctx.COLOR_BUFFER_BIT|ctx.DEPTH_BUFFER_BIT);
      const r=[Math.cos(yaw),0,-Math.sin(yaw)], n=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
      ctx.uniform3fv(rightV,r);ctx.uniform3fv(upV,cross(n,r));ctx.uniform3fv(nearV,n);
      const yard=mode==='yard'||mode==='history', cut=mode==='history';
      const focus=mode==='yard'?[0,1.67,3.50]:cut?[-2.25,.66,1.69]:[0,2.65,-.72];
      const size=mode==='yard'?13.8:cut?11.6:10.65;
      let sx=zoom/size, sy=sx*w/h;
      const cap=(yard?.125:.18)*zoom;
      if(sy>cap){sy=cap;sx=sy*h/w;}
      ctx.uniform3fv(pivot,focus);ctx.uniform2f(scaleV,sx,sy);
      ctx.uniform1f(cutY,cut?1.18:0);
      ctx.drawArrays(ctx.TRIANGLES,0,baseN+((cut||mode==='plan')?0:roofN));
      ctx.uniform1f(cutY,0);
      if(yard)ctx.drawArrays(ctx.TRIANGLES,baseN+roofN,yardN+(cut?0:civilN));
      if(cut)ctx.drawArrays(ctx.TRIANGLES,baseN+roofN+yardN+civilN,sceneN);
    }
    const update=()=>{if(!raf)raf=requestAnimationFrame(draw);};
    const setPressed=id=>presets.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.view===id)));
    function view(id){
      mode=id;zoom=1;
      cv.hidden=id==='photo';photo.hidden=id!=='photo';
      ui.querySelector('.imaret-zooms').hidden=id==='photo';
      shade.textContent={yard:'FOTOĞRAFA DAYALI 3B YORUM',history:'TEMSİLÎ CANLANDIRMA',photo:'GERÇEK FOTOĞRAF',front:'3B / ÖN CEPHE',plan:'3B / ÜSTTEN PLAN',orbit:'3B / GENEL GÖRÜNÜM'}[id];
      if(id==='plan'){yaw=0;pitch=pi/2;status.textContent='Çatılar gizlendi. T biçimindeki üç mekân yukarıdan görünüyor.';}
      else if(id==='front'){yaw=0;pitch=.09;status.textContent='Ön cephe. Taş kemerin gerisindeki orta mekâna bak.';}
      else if(id==='yard'){yaw=.35;pitch=.48;status.textContent='Taş yolu takip et. Avlunun hangi ayrıntılarını gerçek fotoğrafta da görüyorsun?';}
      else if(id==='history'){yaw=-.46;pitch=.81;status.textContent='İçeriyi görebilmen için çatıyı ve üst duvarları kaldırdık. Kazan, sofra ve insanlar temsili.';}
      else if(id==='photo'){status.textContent='Gümülcine, İmarethanenin avludan çekilmiş gerçek dış cephe fotoğrafı.';}
      else {yaw=-.43;pitch=.31;status.textContent='Üç kubbeyi görmek için modeli sürükle veya ok tuşlarını kullan.';}
      setPressed(id);update();
    }
    function rotate(dx,dy){
      if(mode==='plan'){mode='orbit';pitch=.61;shade.textContent='3B / GENEL GÖRÜNÜM';status.textContent='Üç kubbeyi görmek için modeli sürükle veya ok tuşlarını kullan.';}
      yaw+=dx;pitch=clamp(pitch+dy,-.03,1.52);setPressed('');update();
    }
    presets.forEach(el=>el.addEventListener('click',()=>view(el.dataset.view)));
    ui.querySelectorAll('[data-zoom]').forEach(el=>el.addEventListener('click',()=>{zoom=clamp(zoom+Number(el.dataset.zoom),.65,1.65);update();}));
    cv.addEventListener('pointerdown',e=>{
      if(drag||e.button!==0)return; drag=[e.pointerId,e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove',e=>{
      if(!drag||drag[0]!==e.pointerId)return;
      const dx=e.clientX-drag[1],dy=e.clientY-drag[2];
      if(!dx&&!dy)return; rotate(-dx*.011,dy*.009);drag=[e.pointerId,e.clientX,e.clientY];
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(event,e=>{if(drag&&drag[0]===e.pointerId)drag=null;});
    cv.addEventListener('keydown',e=>{
      const d={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.11],ArrowDown:[0,-.11]};
      if(d[e.key]){e.preventDefault();rotate(...d[e.key]);}
      if(e.key==='Home'){e.preventDefault();view('yard');}
    });
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cv.hidden=true;controls.hidden=true;photo.hidden=false;shade.textContent='GERÇEK FOTOĞRAF';});
    cv.addEventListener('webglcontextrestored',()=>{status.textContent='3B görünümü yeniden açmak için sayfayı yenile.';});
    cv.hidden=false;controls.hidden=false;ui.querySelector('.imaret-fallback').hidden=true;
    new ResizeObserver(update).observe(cv);
    view('yard');
  } catch(error) {
    console.warn('İmaret 3B görünümü açılamadı',error);
  }
})();
