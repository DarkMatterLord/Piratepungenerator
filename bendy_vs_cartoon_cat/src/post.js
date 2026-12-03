'use strict';
/* WebGL post-processing: turns the flat 2D scene canvas into "film" (or tape).
   One fullscreen pass; every parameter comes from the FX block that shots mutate per frame. */
const POST_FS = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uTex; uniform vec2 uRes; uniform float uFrame;
uniform float uGate, uTint, uKeepRed, uGrain, uScratch, uDust, uFlicker, uVig, uBlur, uHal, uCA, uBarrel, uGlitch, uVhs, uZoom, uRot, uBright, uContrast, uInvert, uFade, uRoll;
uniform vec2 uShake; uniform vec3 uLo, uHi;

float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 S(vec2 uv){ if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) return vec3(0.); return texture(uTex, uv).rgb; }

void main(){
  vec2 uv=vUv;                               // 0..1, y down
  float asp=uRes.x/uRes.y;
  vec2 p=(uv-.5)*vec2(asp,1.);
  float r2=dot(p,p);
  vec2 q=p*(1.+uBarrel*r2-uBarrel*.35);
  float cr=cos(uRot), sr=sin(uRot);
  q=mat2(cr,-sr,sr,cr)*q/uZoom + uShake/1080.;
  vec2 suv=q/vec2(asp,1.)+.5;

  // vertical roll (projector losing the loop / tape roll)
  if(uRoll!=0.){ suv.y=fract(suv.y+uRoll); }

  // tape wobble + tearing
  float fr=uFrame;
  if(uVhs>0.){
    float line=floor(uv.y*uRes.y*.5);
    suv.x+=uVhs*(.0016*sin(uv.y*31.+fr*.9)+.0025*(h21(vec2(line,fr))-.5));
    float bar=smoothstep(.93,.995,uv.y);                                   // head-switching noise at the bottom
    suv.x+=uVhs*bar*(.06*(h21(vec2(line,fr*1.3))-.3)+.03);
    float trk=fract(fr*.013+.2); float band=smoothstep(.05,.0,abs(uv.y-trk))*step(.55,h11(floor(fr/9.)));
    suv.x+=uVhs*band*.05*(h21(vec2(line,fr))-.5);
  }
  if(uGlitch>0.){
    float bands=mix(26.,7.,h11(floor(fr/2.)+3.));
    float b=floor(uv.y*bands+h11(fr)*9.);
    float g=h21(vec2(b,floor(fr/2.)));
    if(g<uGlitch*.55){ suv.x+=(h21(vec2(b,fr+7.))-.5)*.3*uGlitch; suv.y+=(h21(vec2(b,fr+3.))-.5)*.04*uGlitch; }
  }

  vec2 px=1./uRes;
  vec2 dir=(suv-.5);
  vec3 c;
  if(uBlur>0.){
    vec3 acc=vec3(0.); float wsum=0.;
    for(int i=0;i<16;i++){ float a=float(i)*2.399963; float rr=sqrt((float(i)+.5)/16.)*uBlur; vec2 off=vec2(cos(a),sin(a))*rr*px*(uRes.y/1080.);
      acc+=S(suv+off); wsum+=1.; }
    c=acc/wsum;
  } else {
    float ca=uCA*(.35+r2*1.6);
    c=vec3(S(suv+dir*ca).r, S(suv).g, S(suv-dir*ca).b);
  }
  // halation: highlights bleed
  if(uHal>0.){
    vec3 hsum=vec3(0.);
    for(int i=0;i<12;i++){ float a=float(i)*2.399963+fr; float rr=(4.+10.*sqrt((float(i)+.5)/12.))*(uRes.y/1080.); vec2 off=vec2(cos(a),sin(a))*rr*px;
      hsum+=max(S(suv+off)-.62,0.); }
    c+=hsum/12.*uHal*2.2;
  }
  if(uVhs>0.){
    // chroma smear + scanlines
    float l0=dot(c,vec3(.299,.587,.114));
    vec3 sm=S(suv-vec2(.006*uVhs,0.));
    c=mix(c, vec3(c.r*.7+sm.r*.3, c.g, c.b*.6+sm.b*.4), uVhs);
    c*=1.-uVhs*.22*step(.5,fract(uv.y*uRes.y*.5/ (uRes.y/540.)));
    c+=uVhs*.05*(h21(vec2(uv.y*uRes.y,fr))-.5);
  }

  float l=dot(c,vec3(.299,.587,.114));
  vec3 duo=mix(uLo,uHi,l);
  float red=clamp((c.r-max(c.g,c.b))*3.,0.,1.);
  vec3 t=mix(c,duo,uTint*(1.-uKeepRed*red));
  t=mix(t,1.-t,uInvert);
  t=(t-.5)*uContrast+.5;
  t*=uBright;

  // lamp flicker + uneven exposure blotches
  float fl=1.+uFlicker*((h11(fr*1.7)-.5)*1.6 + (vn(vec2(uv*2.3)+fr*3.1)-.5)*.9);
  t*=fl;

  // grain (two scales)
  float g=.5+(h21(gl_FragCoord.xy*.91+vec2(fr*13.1,fr*7.7))-.5)*.2 + (vn(gl_FragCoord.xy*.5*(1080./uRes.y)+fr*17.)-.5)*1.25;
  float lum=dot(t,vec3(.333));
  t+=(g-.5)*uGrain*(1.25-.7*lum);

  // scratches
  if(uScratch>0.){
    for(int i=0;i<4;i++){
      float fi=float(i);
      float seg=floor(fr/(5.+fi*7.))+fi*31.;
      float on=step(1.-.34*uScratch, h11(seg*1.37));
      float sx=h11(seg*3.71+fi)+.012*sin(uv.y*9.+fr*.7+fi)*h11(seg);
      float wdt=(1.+2.*h11(seg+9.))*px.x;
      float d=abs(uv.x-sx);
      float sgn=h11(seg+5.)>.35?1.:-1.;
      t+=sgn*on*smoothstep(wdt,0.,d)*.42*step(.12,vn(vec2(uv.y*17.+fr,fi)));
    }
  }
  // dust / hairs
  if(uDust>0.){
    vec2 cell=floor(uv*vec2(13.,8.)); vec2 f=fract(uv*vec2(13.,8.));
    float k=h21(cell+floor(fr)*vec2(3.1,7.3));
    if(k>1.-.045*uDust){
      vec2 c0=vec2(h21(cell+fr),h21(cell-fr));
      float rad=.035+.09*h21(cell*2.+fr);
      float d=length((f-c0)*vec2(1.,.62));
      float blob=smoothstep(rad,rad*.3,d+.02*vn(f*30.+fr));
      t-=blob*.75*(h21(cell*5.+fr)>.3?1.:-.6);
    }
  }
  // vignette
  float v=smoothstep(1.25,.25,length(p*vec2(.9,1.15))*1.25);
  t*=mix(1.,v,uVig);

  // film gate (4:3 with rounded corners) -> full frame
  float gw=mix(asp*.5+.2, 2./3.+.0, uGate);          // half-width in aspect units
  vec2 gp=abs(p)-vec2(gw-.045,.5-.045+ (1.-uGate)*.2);
  float gd=length(max(gp,0.))-.045 + (vn(vec2(uv.y*40.,floor(fr/3.)))-.5)*.004*uGate;
  float gm=smoothstep(.006,-.006,gd);
  t*=mix(1.,gm,step(.001,uGate));
  // faint lamp spill outside the gate
  t+=(1.-gm)*step(.001,uGate)*vec3(.012,.01,.008)*fl;

  o=vec4(clamp(t*uFade,0.,1.),1.);
}`;
const POST_VS = `#version 300 es
in vec2 p; out vec2 vUv; void main(){ vUv=vec2(p.x*.5+.5, .5-p.y*.5); gl_Position=vec4(p,0.,1.); }`;

const Post = {
  init(glCanvas) {
    const gl = this.gl = glCanvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false });
    if (!gl) throw new Error('webgl2 unavailable');
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = this.prog = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, POST_VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, POST_FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.u = {}; const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const inf = gl.getActiveUniform(pr, i); this.u[inf.name] = gl.getUniformLocation(pr, inf.name); }
  },
  run(src, fx, frame) {
    const gl = this.gl, u = this.u, c = gl.canvas;
    gl.viewport(0, 0, c.width, c.height);
    gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    const f = (k, v) => u[k] && gl.uniform1f(u[k], v);
    gl.uniform2f(u.uRes, c.width, c.height); f('uFrame', frame);
    f('uGate', fx.gate); f('uTint', fx.tint); f('uKeepRed', fx.keepRed); f('uGrain', fx.grain); f('uScratch', fx.scratch); f('uDust', fx.dust); f('uFlicker', fx.flicker);
    f('uVig', fx.vig); f('uBlur', fx.blur); f('uHal', fx.hal); f('uCA', fx.ca); f('uBarrel', fx.barrel); f('uGlitch', fx.glitch); f('uVhs', fx.vhs); f('uZoom', fx.zoom); f('uRot', fx.rot);
    f('uBright', fx.bright); f('uContrast', fx.contrast); f('uInvert', fx.invert); f('uFade', fx.fade); f('uRoll', fx.roll);
    gl.uniform2f(u.uShake, fx.shx, fx.shy); gl.uniform3fv(u.uLo, fx.lo); gl.uniform3fv(u.uHi, fx.hi);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.finish();
  },
};
