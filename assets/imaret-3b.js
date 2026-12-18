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
  try {
    const program=ctx.createProgram();
    function shader(type,src){
      const sh=ctx.createShader(type);ctx.shaderSource(sh,src);ctx.compileShader(sh);
      if(!ctx.getShaderParameter(sh,ctx.COMPILE_STATUS))throw new Error(ctx.getShaderInfoLog(sh));
      ctx.attachShader(program,sh);
    }
    shader(ctx.VERTEX_SHADER,`
      attribute vec3 p,c,n; attribute float m; uniform vec3 rightV,upV,nearV; uniform vec2 scaleV;
      varying vec3 vp,vc,vn;varying float vm;
      void main(){vec3 q=p-vec3(0.,2.65,-.72);gl_Position=vec4(dot(q,rightV)*scaleV.x,dot(q,upV)*scaleV.y,-dot(q,nearV)/34.,1.);vp=p;vc=c;vn=n;vm=m;}
    `);
    shader(ctx.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec3 vp,vc,vn; varying float vm;
      float hash(vec2 a){return fract(sin(dot(mod(a,41.),vec2(13.73,19.58)))*379.45);}
      void main(){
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
    ctx.bufferData(ctx.ARRAY_BUFFER,new Float32Array(mesh.concat(exterior)),ctx.STATIC_DRAW);
    for(const [name,sz,offset] of [['p',3,0],['c',3,12],['m',1,24],['n',3,28]]){
      const i=ctx.getAttribLocation(program,name);ctx.enableVertexAttribArray(i);ctx.vertexAttribPointer(i,sz,ctx.FLOAT,false,40,offset);
    }
    const [rightV,upV,nearV,scaleV]=['rightV','upV','nearV','scaleV'].map(k=>ctx.getUniformLocation(program,k));
    ctx.enable(ctx.DEPTH_TEST);
    let yaw=-.43,pitch=.31,zoom=1,plan=false, raf=0, drag=null;
    const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    const presets=[...ui.querySelectorAll('[data-view]')];
    const status=ui.querySelector('[role=status]');
    function draw(){
      raf=0;
      const area=cv.getBoundingClientRect(), ratio=Math.min(devicePixelRatio||1,2);
      if(!area.width||!area.height)return;
      const w=Math.round(area.width*ratio),h=Math.round(area.height*ratio);
      if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
      ctx.viewport(0,0,w,h);ctx.clearColor(0,0,0,0);ctx.clear(ctx.COLOR_BUFFER_BIT|ctx.DEPTH_BUFFER_BIT);
      const r=[Math.cos(yaw),0,-Math.sin(yaw)], n=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
      ctx.uniform3fv(rightV,r);ctx.uniform3fv(upV,cross(n,r));ctx.uniform3fv(nearV,n);
      let sx=zoom/10.65, sy=sx*w/h;if(sy>.18*zoom){sy=.18*zoom;sx=sy*h/w;}
      ctx.uniform2f(scaleV,sx,sy);ctx.drawArrays(ctx.TRIANGLES,0,(mesh.length+(plan?0:exterior.length))/10);
    }
    const update=()=>{if(!raf)raf=requestAnimationFrame(draw);};
    const setPressed=id=>presets.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.view===id)));
    function view(id){
      plan=id==='plan';zoom=1;
      if(plan){yaw=0;pitch=pi/2;status.textContent='Çatılar gizlendi. T biçimindeki üç mekân yukarıdan görünüyor.';}
      else if(id==='front'){yaw=0;pitch=.09;status.textContent='Ön cephe. Taş kemerin gerisindeki orta mekâna bak.';}
      else {yaw=-.43;pitch=.31;status.textContent='Üç kubbeyi görmek için modeli sürükle.';}
      setPressed(id);update();
    }
    function rotate(dx,dy){
      if(plan){plan=false;pitch=.61;}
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
      if(e.key==='Home'){e.preventDefault();view('orbit');}
    });
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cv.hidden=true;controls.hidden=true;ui.querySelector('.imaret-fallback').hidden=false;});
    cv.addEventListener('webglcontextrestored',()=>{status.textContent='3B görünümü yeniden açmak için sayfayı yenile.';});
    cv.hidden=false;controls.hidden=false;ui.querySelector('.imaret-fallback').hidden=true;
    new ResizeObserver(update).observe(cv);
    view('orbit');
  } catch(error) {
    console.warn('İmaret 3B görünümü açılamadı',error);
  }
})();
