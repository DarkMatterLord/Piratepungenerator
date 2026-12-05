'use strict';
/* WebGL post pass: a broken display. Block corruption, channel splits, pixelation, LED dots, bloom.
   One fullscreen pass; every parameter comes from the FX block that shots mutate per frame. */
const POST_FS = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uTex; uniform vec2 uRes; uniform float uFrame;
uniform float uZoom, uRot, uBarrel, uRoll, uWave, uGlitch, uBlocks, uCA, uPix, uScan, uDot, uHal, uGrain, uVig, uInvert, uBright, uContrast, uSat, uFade, uFlash, uTint, uPoster, uVhs;
uniform vec2 uShake, uSplit; uniform vec3 uTintC;

float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 S(vec2 uv){ uv=clamp(uv,0.,1.); return texture(uTex, uv).rgb; }

void main(){
  vec2 uv=vUv; float fr=uFrame;
  float asp=uRes.x/uRes.y;
  vec2 p=(uv-.5)*vec2(asp,1.);
  float r2=dot(p,p);
  vec2 q=p*(1.+uBarrel*r2-uBarrel*.35);
  float cr=cos(uRot), sr=sin(uRot);
  q=mat2(cr,-sr,sr,cr)*q/uZoom + uShake/1080.;
  vec2 suv=q/vec2(asp,1.)+.5;
  if(uRoll!=0.){ suv.y=fract(suv.y+uRoll); }
  if(uWave>0.){ suv.x+=uWave*.012*sin(uv.y*38.+fr*.8)+uWave*.006*sin(uv.y*131.-fr*1.3); }
  if(uVhs>0.){ float line=floor(uv.y*uRes.y*.5); suv.x+=uVhs*(.0016*sin(uv.y*31.+fr*.9)+.0025*(h21(vec2(line,fr))-.5)); }

  // horizontal tearing bands
  float torn=0.;
  if(uGlitch>0.){
    float bands=mix(30.,6.,h11(floor(fr/2.)+3.));
    float b=floor(uv.y*bands+h11(floor(fr/2.))*9.);
    float g=h21(vec2(b,floor(fr/2.)));
    if(g<uGlitch*.5){ suv.x+=(h21(vec2(b,floor(fr/2.)+7.))-.5)*.34*uGlitch; torn=1.; }
  }
  // macroblock corruption: blocks jump, repeat and lose channels
  float blk=0.; float bk=0.;
  if(uBlocks>0.){
    float sc=mix(5.,13.,h11(floor(fr/3.)+11.));
    vec2 cell=floor(uv*vec2(sc*asp*.55,sc));
    bk=h21(cell+floor(fr/2.)*vec2(7.3,1.7));
    if(bk<uBlocks*.4){ blk=1.; vec2 off=(vec2(h21(cell+floor(fr/2.)),h21(cell-floor(fr/2.)))-.5)*vec2(.22,.07)*min(uBlocks,1.5);
      if(h21(cell*3.1+fr)>.6){ vec2 cs=vec2(1./(sc*asp*.55),1./sc); suv=(cell+.5)*cs+ (fract(uv/cs)-.5)*cs*vec2(.08,1.); }   // smeared (stretched) block
      suv+=off; }
  }
  if(uPix>0.){ vec2 n=uRes/(uPix*uRes.y/1080.); suv=(floor(suv*n)+.5)/n; }

  vec2 dir=(suv-.5);
  float ca=uCA*(.35+r2*1.6);
  vec2 sp=uSplit/vec2(1920.,1080.);
  vec3 c=vec3(S(suv+dir*ca+sp).r, S(suv).g, S(suv-dir*ca-sp).b);
  if(blk>0.){ float k=h21(vec2(bk*91.,floor(fr/2.))); if(k<.25) c=c.gbr; else if(k<.45) c=vec3(c.r,0.,c.b*.4); else if(k<.6) c=1.-c; else if(k<.7) c=floor(c*3.)/3.; }
  if(torn>0.){ c=mix(c,vec3(c.r,S(suv+vec2(.012,0.)).g,S(suv-vec2(.012,0.)).b),.8); }

  // bloom
  if(uHal>0.){
    vec3 hsum=vec3(0.); vec2 px=1./uRes;
    for(int i=0;i<12;i++){ float a=float(i)*2.399963; float rr=(5.+16.*sqrt((float(i)+.5)/12.))*(uRes.y/1080.); vec2 off=vec2(cos(a),sin(a))*rr*px;
      hsum+=max(S(suv+off)-.55,0.); }
    c+=hsum/12.*uHal*2.;
  }
  float l=dot(c,vec3(.299,.587,.114));
  c=mix(vec3(l),c,uSat);
  c=mix(c,l*uTintC*1.15,uTint);
  if(uPoster>0.){ c=floor(c*uPoster+.5)/uPoster; }
  c=mix(c,1.-c,uInvert);
  c=(c-.5)*uContrast+.5;
  c*=uBright;
  c+=uFlash;

  if(uScan>0.){ c*=1.-uScan*.35*step(.5,fract(uv.y*270.)); c*=1.+uScan*.06*sin(uv.y*6.+fr*.4); }
  if(uDot>0.){ vec2 gcell=gl_FragCoord.xy/(6.*uRes.y/1080.); vec2 gf=fract(gcell)-.5; float m=smoothstep(.52,.28,length(gf)); c*=mix(1.,m*1.5,uDot); }
  if(uVhs>0.){ c*=1.-uVhs*.18*step(.5,fract(uv.y*uRes.y*.5/(uRes.y/540.))); }

  float g=.5+(h21(gl_FragCoord.xy*.91+vec2(fr*13.1,fr*7.7))-.5)*.25 + (vn(gl_FragCoord.xy*.5*(1080./uRes.y)+fr*17.)-.5)*1.2;
  c+=(g-.5)*uGrain;
  float v=smoothstep(1.3,.3,length(p*vec2(.9,1.15))*1.2);
  c*=mix(1.,v,uVig);
  o=vec4(clamp(c*uFade,0.,1.),1.);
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
    f('uZoom', fx.zoom); f('uRot', fx.rot); f('uBarrel', fx.barrel); f('uRoll', fx.roll); f('uWave', fx.wave); f('uGlitch', fx.glitch); f('uBlocks', fx.blocks); f('uCA', fx.ca); f('uPix', fx.pix);
    f('uScan', fx.scan); f('uDot', fx.dot); f('uHal', fx.hal); f('uGrain', fx.grain); f('uVig', fx.vig); f('uInvert', fx.invert); f('uBright', fx.bright); f('uContrast', fx.contrast); f('uSat', fx.sat);
    f('uFade', fx.fade); f('uFlash', fx.flash); f('uTint', fx.tint); f('uPoster', fx.poster); f('uVhs', fx.vhs);
    u.uShake && gl.uniform2f(u.uShake, fx.shx, fx.shy); u.uSplit && gl.uniform2f(u.uSplit, fx.splitX, fx.splitY); u.uTintC && gl.uniform3fv(u.uTintC, fx.tintC);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.finish();
  },
};
