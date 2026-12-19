'use strict';
window.fortune = (()=>{
  const canvas=document.getElementById('or'), faces=['pile','face'].map(id=>document.getElementById(id));
  let g, programme, chargement, temps, horloge=-1;
  const vertex=`#version 300 es
    out vec2 uv;
    void main(){
      vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      uv=p*2.-1.;gl_Position=vec4(uv,0.,1.);
    }`;
  const fragment=`#version 300 es
    precision highp float;
    uniform sampler2D faceA;
    uniform sampler2D faceB;
    uniform sampler2D gravure;
    uniform float t;
    in vec2 uv;
    out vec4 sortie;
    const float pi=3.14159265;
    const float h=.060;
    const vec3 orPale=vec3(1.,.795,.365);
    float cl(float v){return clamp(v,0.,1.);}
    float gauss(float x){return exp(-x*x);}
    float hasard(vec2 p){
      vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
      a+=dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
    float bruit(vec2 p){
      vec2 k=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hasard(k),hasard(k+vec2(1,0)),f.x),mix(hasard(k+vec2(0,1)),hasard(k+1.),f.x),f.y);
    }
    mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    vec3 local(vec3 p,float yaw,float tilt,float roll){
      p.xy=rot(-roll)*p.xy;
      p.yz=rot(-tilt)*p.yz;
      p.xz=rot(yaw)*p.xz;
      return p;
    }
    vec3 couleur(bool pile,vec2 pt,float niveau){
      return pile?textureLod(faceA,pt,niveau).rgb:textureLod(faceB,pt,niveau).rgb;
    }
    float relief(bool pile,vec2 pt,float niveau){
      return dot(couleur(pile,pt,niveau),vec3(.3,.57,.13));
    }
    vec3 inscrire(vec3 base,vec2 pt){
      vec2 u=vec2(.5,.5)+pt*vec2(.5,-.5);
      float progression=smoothstep(2.42,4.84,t);
      float arc=(progression*1.12-.065)-u.x;
      float vif=gauss(arc/.067);
      float actif=smoothstep(-.046,.044,arc);
      float dernier=gauss((t-5.86)/.40);
      float texte=textureLod(gravure,u,.74).r;
      float bord=textureLod(gravure,u+vec2(.0024,.0038),.9).r;
      float creux=textureLod(gravure,u-vec2(.0016,.0045),1.2).r;
      float halo=textureLod(gravure,u,3.8).r;
      base*=1.-.85*creux;
      base+=orPale*.31*bord;
      vec3 eclat=mix(vec3(.33,.171,.039),vec3(1.,.847,.51),actif);
      eclat+=.32*orPale*(1.-bord)-.145*(1.-creux)+orPale*(vif*1.05+dernier*.31);
      base=mix(base,eclat,texte);
      base+=halo*(.094*actif+1.3*vif+.34*dernier)*vec3(1.,.565,.151);
      return base;
    }
    void main(){
      float tour=smoothstep(.34,2.38,t);
      float elan=sin(pi*tour);
      float angle=pi*tour+.123*gauss((t-2.37)/.32)-.056*gauss((t-2.98)/.33)+.037*sin(2.43*t)*smoothstep(3.,4.,t);
      float tilt=-.21*elan+.055*sin(2.84*t)*smoothstep(.0,.63,t);
      float roulis=.28*elan-.084*gauss((t-2.23)/.44)+.020*sin(t*1.8);
      float taille=.987+.102*elan+.014*sin(t*2.35);
      vec2 v=uv*1.44/taille;
      v.y-=.088*elan+.016*sin(t*2.);
      vec3 ro=local(vec3(0.,0.,6.),angle,tilt,roulis);
      vec3 rd=local(vec3(v,-6.),angle,tilt,roulis);
      vec3 lumiere=local(normalize(vec3(-.74+.78*sin(1.47*t),.78,.97)),angle,tilt,roulis);
      float A=max(1e-8,dot(rd.xy,rd.xy)),B=dot(ro.xy,rd.xy);
      float D=B*B-A*(dot(ro.xy,ro.xy)-1.);
      float l=sqrt(max(0.,D));
      vec2 cyl=vec2(-B-l,-B+l)/A;
      vec2 plans=(vec2(-h,h)-ro.z)/(abs(rd.z)<1e-7?1e-7:rd.z);
      float nearZ=min(plans.x,plans.y);
      float proche=max(cyl.x,nearZ);
      float fin=min(cyl.y,max(plans.x,plans.y));
      bool objet=proche<fin && D>0.;
      vec3 c=vec3(0.); float opacite=0.;
      vec3 m=ro+proche*rd;
      float ejection=smoothstep(6.39,7.39,t);
      if(objet){
        float r=length(m.xy);
        float a=atan(m.y,m.x);
        vec3 n=vec3(m.xy,0.);
        float faceZ=sign(m.z);
        vec3 eye=normalize(-rd);
        vec3 H=normalize(lumiere+eye);
        if(nearZ>=cyl.x){
          bool pile=m.z>0.;
          vec2 pos=m.xy*vec2(faceZ,1.);
          vec2 st=(pile?vec2(.489,.495):vec2(.492,.494))+pos*(pile?vec2(.466,-.484):vec2(.469,-.480));
          float mapLod=clamp(.24-log2(max(abs(eye.z),.005)),.12,3.);
          c=couleur(pile,st,mapLod);
          vec2 d=vec2(.0029,0);
          vec2 def=vec2(relief(pile,st-d.xy,1.)-relief(pile,st+d.xy,1.),relief(pile,st+d.yx,1.)-relief(pile,st-d.yx,1.));
          n=normalize(vec3(def.x*faceZ,def.y,faceZ*1.1));
          n=normalize(mix(n,normalize(vec3(m.xy,.06*faceZ)),smoothstep(.974,1.,r)));
          float face=cl(dot(lumiere,n));
          float luma=dot(c,vec3(.28,.64,.08));
          float reflet=pow(cl(dot(n,H)),27.);
          float rayon=gauss((pos.x-.32*pos.y+1.42-2.87*smoothstep(.14,1.23,t))/.135)*float(pile);
          rayon+=gauss((pos.x-.28*pos.y+1.55-3.1*smoothstep(2.00,3.85,t))/.188)*float(!pile);
          c*=.77+.34*face+.086*(1.-elan)+.28*rayon;
          c+=orPale*(.46*reflet+.28*rayon)*(.11+luma);
          c+=vec3(.157,.057,.015)*(1.-abs(eye.z))*(.45+.55*sin(a*4.+t));
          if(!pile&&pos.y<-.17) c=inscrire(c,pos);
        } else {
          float coupe=abs(m.z)/h;
          float bande=1.-smoothstep(.56,.71,coupe);
          float encoches=sin(a*184.+m.z*7.);
          float gorge=pow(cl(.5+.5*encoches),3.);
          vec3 biseau=vec3(-m.y,m.x,0.)*cos(a*184.+m.z*7.)*.32*bande;
          n=normalize(n+biseau+vec3(0.,0.,faceZ*smoothstep(.65,1.,coupe)*.57));
          float orFin=.58+.48*dot(n,lumiere)-.27*gorge*bande;
          orFin+=.29*gauss((coupe-.75)/.095)-.26*gauss((coupe-.56)/.09);
          float poli=pow(cl(dot(n,H)),15.);
          c=vec3(.93,.51,.122)*orFin+vec3(1.,.88,.5)*poli*.84;
          c*=.89+.19*bruit(vec2(a*202.,m.z*224.));
        }
        float ecailles=.31*bruit(m.xy*11.)+.18*bruit(m.xy*31.)+.085*bruit(m.xy*121.);
        float ordre=.21+ecailles-.18*m.y+.14*m.x;
        opacite=smoothstep(-.051,.059,ordre-ejection);
        c+=orPale*gauss((ordre-ejection)/.05)*smoothstep(.03,.24,ejection);
      }
      float flare=0.;
      for(int i=0;i<3;i++){
        float f=float(i);
        vec2 k=v+vec2(0.,ejection*.32)*vec2(.24,-1.)+f*.23;
        vec2 cell=k*(11.+f*12.);
        float seed=hasard(floor(cell));
        float e=.19+.45*seed-.17*k.y+.14*k.x;
        vec2 offset=fract(cell)-.5+(vec2(seed,hasard(floor(cell)+22.))-.5)*.8;
        flare+=gauss((ejection-e)/.18)*gauss(length(offset)/.047)*step(.43,seed)*smoothstep(.0,.25,ejection)*(1.-smoothstep(.81,1.23,length(k)));
      }
      c*=opacite;
      c+=orPale*flare;
      opacite=cl(opacite+flare);
      sortie=vec4(min(c,vec3(opacite)),opacite)*(1.-smoothstep(7.23,7.43,t));
    }`;
  function marquer(){
    const c=document.createElement('canvas'), a=c.getContext('2d');
    c.width=c.height=1024;
    a.fillStyle='#000';a.fillRect(0,0,1024,1024);
    a.fillStyle='#fff';a.font='700 111px Cinzel, Georgia, serif';a.textAlign='center';
    a.fillText('KOTHEMBA',512,759,707);
    return c;
  }
  function shader(type,source){
    const s=g.createShader(type);
    g.shaderSource(s,source);
    g.compileShader(s);
    if (!g.getShaderParameter(s,g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s));
    return s;
  }
  function initialiser(){
    g=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'});
    if (!g) return;
    const p=g.createProgram();
    g.attachShader(p,shader(g.VERTEX_SHADER,vertex));
    g.attachShader(p,shader(g.FRAGMENT_SHADER,fragment));
    g.linkProgram(p);
    if(!g.getProgramParameter(p,g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p));
    g.useProgram(p);
    const images=[...faces,marquer()];
    ['faceA','faceB','gravure'].forEach((nom,i)=>{
      g.activeTexture(g.TEXTURE0+i);
      g.bindTexture(g.TEXTURE_2D,g.createTexture());
      g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,images[i]);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
      g.generateMipmap(g.TEXTURE_2D);
      g.uniform1i(g.getUniformLocation(p,nom),i);
    });
    temps=g.getUniformLocation(p,'t');
    programme=p;
  }
  function preparer(){
    if(chargement)return;
    chargement=Promise.all([...faces.map(i=>i.decode()),document.fonts.load('700 36px Cinzel')]).then(initialiser).catch(()=>{programme=null});
  }
  function rendre(t){
    if(!programme || g.isContextLost())return false;
    if(t>=horloge&&t-horloge<1/64)return true;
    horloge=t;
    g.uniform1f(temps,t);
    g.drawArrays(g.TRIANGLES,0,3);
    return true;
  }
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    canvas.parentElement.classList.remove('relief');programme=null;
  });
  canvas.addEventListener('webglcontextrestored',()=>{chargement=null;preparer()});
  return {preparer,rendre};
})();
