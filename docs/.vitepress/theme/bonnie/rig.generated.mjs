// Bonnie / Pillar — playback-only WebGL 2 bundle. No editor, inspector, source maps or authoring files.
class I{constructor(t=120,e=12){this.k=t,this.c=e,this.x=0,this.v=0}step(t,e,s=0){const r=Math.min(e,.033),c=-this.k*(this.x-t)-this.c*this.v+s;return this.
v+=c*r,this.x+=this.v*r,this.x}}const T=(l,t,e)=>Math.max(t,Math.min(e,l)),ht=(l,t,e)=>l+(t-l)*e,R=(l,t,e)=>{const s=T((e-l)/(t-l),0,1);return s*s*(3-
2*s)};function Se(l,t,e,s,r=-1){const c=t[0]-l[0],u=t[1]-l[1],S=Math.max(.001,Math.hypot(c,u)),d=(e+s)*.996,i=Math.abs(e-s)+2,P=T(S,i,d),h=T((e*e+P*P-
s*s)/(2*e*P),-1,1),A=Math.sqrt(Math.max(0,1-h*h)),p=c/S,F=u/S,L=-F*r,Y=p*r;return[l[0]+(p*h+L*A)*e,l[1]+(F*h+Y*A)*e]}function pt(l,t,e,s,r,c){const u=s[0]-
e[0],S=s[1]-e[1],d=Math.max(.001,Math.hypot(u,S)),i=u/d,P=S/d,h=-P,A=i,p=c[0]-r[0],F=c[1]-r[1],L=Math.max(.001,Math.hypot(p,F)),Y=p/L,O=F/L,st=-O,it=Y,
K=l-e[0],lt=t-e[1],dt=K*i+lt*P,Z=K*h+lt*A,J=dt*(L/d);return[r[0]+Y*J+st*Z,r[1]+O*J+it*Z]}function C(l,t,e,s,r){const c=Math.cos(r),u=Math.sin(r),S=l-e,
d=t-s;return[e+S*c-d*u,s+S*u+d*c]}const _t=`#version 300 es
precision highp float;
in vec2 aPos;
in vec2 aUv;
uniform vec2 uCanvasSize;
uniform vec2 uViewportSize;
uniform vec2 uPan;
uniform float uZoom;
uniform float uExplode;
uniform vec2 uUvOffset;
out vec2 vUv;

void main() {


  float coverScale = max(uViewportSize.x / uCanvasSize.x, uViewportSize.y / uCanvasSize.y) * 1.00;
  float containScale = min(uViewportSize.x / uCanvasSize.x, uViewportSize.y / uCanvasSize.y) * 0.90;
  float explodeBlend = smoothstep(0.0, 0.28, uExplode);
  float baseScale = mix(coverScale, containScale, explodeBlend);
  float scale = baseScale * uZoom;
  float yLift = mix(-8.0, 0.0, explodeBlend);
  vec2 centered = (aPos - uCanvasSize * 0.5 + vec2(0.0, yLift)) * scale + uPan;
  vec2 ndc = vec2(centered.x / (uViewportSize.x * 0.5), -centered.y / (uViewportSize.y * 0.5));
  gl_Position = vec4(ndc, 0.0, 1.0);
  vUv = aUv + uUvOffset;
}
`,Pe=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uAlpha;
uniform float uAlphaCutoff;
uniform vec4 uTint;
out vec4 outColor;

void main() {
  vec4 c = texture(uTex, vUv);
  if (c.a <= uAlphaCutoff) discard;
  vec3 rgb = c.rgb * uTint.rgb;
  float a = c.a * uAlpha * uTint.a;
  outColor = vec4(rgb, a);
}
`,ve=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec4 uShadowColor;
out vec4 outColor;

void main() {
  float a = texture(uTex, vUv).a;
  if (a <= 0.04) discard;

  float soft = smoothstep(0.04, 0.72, a);
  outColor = vec4(uShadowColor.rgb, soft * uShadowColor.a);
}
`,Ae=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uAlpha;
uniform float uProgress;
out vec4 outColor;

void main() {
  vec4 c = texture(uTex, vUv);
  if (c.a <= 0.005) discard;

  float tailFade = smoothstep(0.0, 0.85, vUv.x);
  float growMask = smoothstep(clamp(1.0 - uProgress * 1.45, -0.2, 0.95), 1.0, vUv.x);
  float a = c.a * uAlpha * (0.28 + 0.72 * tailFade) * growMask;
  outColor = vec4(c.rgb, a);
}
`,Ee=`#version 300 es
precision highp float;
in vec2 vUv;
uniform float uPhase;
uniform float uIntensity;
out vec4 outColor;

void main() {
  float diag = vUv.x * 0.85 + vUv.y * 0.55;
  float band1 = exp(-pow((diag - uPhase) * 8.5, 2.0));
  float band2 = exp(-pow((diag - (uPhase - 0.16)) * 16.0, 2.0)) * 0.6;
  float g = (band1 + band2) * uIntensity;
  outColor = vec4(vec3(0.95, 0.98, 1.0), g);
}
`,be=`#version 300 es
precision highp float;
in vec2 aPos;
in float aSize;
in float aAlpha;
uniform vec2 uCanvasSize;
uniform vec2 uViewportSize;
uniform vec2 uPan;
uniform float uZoom;
uniform float uExplode;
uniform float uDpr;
out float vAlpha;

void main() {
  float coverScale = max(uViewportSize.x / uCanvasSize.x, uViewportSize.y / uCanvasSize.y) * 1.00;
  float containScale = min(uViewportSize.x / uCanvasSize.x, uViewportSize.y / uCanvasSize.y) * 0.90;
  float explodeBlend = smoothstep(0.0, 0.28, uExplode);
  float scale = mix(coverScale, containScale, explodeBlend) * uZoom;
  float yLift = mix(-8.0, 0.0, explodeBlend);
  vec2 centered = (aPos - uCanvasSize * 0.5 + vec2(0.0, yLift)) * scale + uPan;
  vec2 ndc = vec2(centered.x / (uViewportSize.x * 0.5), -centered.y / (uViewportSize.y * 0.5));
  gl_Position = vec4(ndc, 0.0, 1.0);
  gl_PointSize = aSize * scale * uDpr;
  vAlpha = aAlpha;
}
`,Te=`#version 300 es
precision highp float;
in float vAlpha;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uAspectY;
out float dummy;
out vec4 outColor;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  p.y *= uAspectY;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;
  float soft = exp(-r2 * 3.2);
  vec3 col = mix(uColorA, uColorB, soft);
  outColor = vec4(col, soft * vAlpha);
}
`;function oe(l,t,e){const s=l.createShader(t);if(l.shaderSource(s,e),l.compileShader(s),!l.getShaderParameter(s,l.COMPILE_STATUS))throw new Error(l.getShaderInfoLog(
s));return s}function et(l,t,e){const s=l.createProgram();if(l.attachShader(s,oe(l,l.VERTEX_SHADER,t)),l.attachShader(s,oe(l,l.FRAGMENT_SHADER,e)),l.linkProgram(
s),!l.getProgramParameter(s,l.LINK_STATUS))throw new Error(l.getProgramInfoLog(s));return s}class Re{constructor(t,e,s,r){this.gl=t,this.cols=e,this.rows=
s,this.rect=r;const c=(e+1)*(s+1);this.basePos=new Float32Array(c*2),this.livePos=new Float32Array(c*2),this.uvs=new Float32Array(c*2);let u=0;for(let d=0;d<=
s;d++){const i=d/s;for(let P=0;P<=e;P++){const h=P/e;this.basePos[u*2]=r.x+h*r.w,this.basePos[u*2+1]=r.y+i*r.h,this.uvs[u*2]=h,this.uvs[u*2+1]=i,u++}}
this.livePos.set(this.basePos);const S=[];for(let d=0;d<s;d++)for(let i=0;i<e;i++){const P=d*(e+1)+i,h=P+1,A=P+(e+1),p=A+1;S.push(P,A,h,h,A,p)}this.indexCount=
S.length,this.vao=t.createVertexArray(),t.bindVertexArray(this.vao),this.posBuf=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,this.posBuf),t.bufferData(
t.ARRAY_BUFFER,this.livePos,t.DYNAMIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),this.uvBuf=t.createBuffer(),t.bindBuffer(
t.ARRAY_BUFFER,this.uvBuf),t.bufferData(t.ARRAY_BUFFER,this.uvs,t.STATIC_DRAW),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,2,t.FLOAT,!1,0,0),
this.idxBuf=t.createBuffer(),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,this.idxBuf),t.bufferData(t.ELEMENT_ARRAY_BUFFER,new Uint16Array(S),t.STATIC_DRAW),t.
bindVertexArray(null)}deform(t){const e=this.basePos.length/2;for(let r=0;r<e;r++){const c=this.basePos[r*2],u=this.basePos[r*2+1],S=this.uvs[r*2],d=this.
uvs[r*2+1],i=t(c,u,S,d);this.livePos[r*2]=i[0],this.livePos[r*2+1]=i[1]}const s=this.gl;s.bindBuffer(s.ARRAY_BUFFER,this.posBuf),s.bufferSubData(s.ARRAY_BUFFER,
0,this.livePos)}drawWithOffset(t,e){const s=this.gl;if(t!==0||e!==0){this._tmpPos||(this._tmpPos=new Float32Array(this.livePos.length));for(let r=0;r<
this.livePos.length;r+=2)this._tmpPos[r]=this.livePos[r]+t,this._tmpPos[r+1]=this.livePos[r+1]+e;s.bindBuffer(s.ARRAY_BUFFER,this.posBuf),s.bufferSubData(
s.ARRAY_BUFFER,0,this._tmpPos),s.bindVertexArray(this.vao),s.drawElements(s.TRIANGLES,this.indexCount,s.UNSIGNED_SHORT,0),s.bufferSubData(s.ARRAY_BUFFER,
0,this.livePos)}else this.draw()}draw(){const t=this.gl;t.bindVertexArray(this.vao),t.drawElements(t.TRIANGLES,this.indexCount,t.UNSIGNED_SHORT,0)}}class we{constructor(t){
if(this.canvas=t,this.gl=t.getContext("webgl2",{alpha:!1,antialias:!0,stencil:!0,preserveDrawingBuffer:!0}),!this.gl)throw new Error("WebGL2 not suppo\
rted");this.W=1920,this.H=1080,this.textures={},this.meshes={},this.ready=!1,this.params={wind:.9,leg:1,breath:1,parallax:1,closeEye:0,explode:0},this.
zoom=1,this.pan=[0,0],this.dragging=!1,this.dragLast=[0,0],this.mouseTarget=[0,0],this.mouseX=new I(38,10),this.mouseY=new I(38,10),this.gustSpring=new I(
16,4),this.legKickSpring=new I(26,3.6),this.ankleSpring=new I(82,7),this.gogglesSpring=new I(52,5.2),this.leafSpring=new I(170,6.8),this.fingerSpring=
new I(92,6.2),this.headTiltSpring=new I(45,9),this.time=0,this.nextBlinkAt=3,this.blinkPhase=0,this.blinking=!1,this.blinkT=0,this.prevShinAngle=0,this.
motes=[];for(let e=0;e<64;e++)this.motes.push({x:Math.random()*1920,y:Math.random()*1080,vx:-(34+Math.random()*78),vy:-6+Math.random()*18,size:2+Math.
random()*4.8,phase:Math.random()*Math.PI*2,baseAlpha:.14+Math.random()*.34});this.cloudWispsMid=[];for(let e=0;e<24;e++)this.cloudWispsMid.push({x:Math.
random()*2100-90,y:660+Math.random()*340,vx:-(14+Math.random()*22),size:165+Math.random()*170,phase:Math.random()*Math.PI*2,alpha:.08+Math.random()*.11});
this.cloudWispsNear=[];for(let e=0;e<18;e++)this.cloudWispsNear.push({x:Math.random()*2100-90,y:800+Math.random()*260,vx:-(24+Math.random()*30),size:185+
Math.random()*195,phase:Math.random()*Math.PI*2,alpha:.07+Math.random()*.1});this.P={HIP:[442,622],SPINE:[445,515],NECK:[438,268],HEAD:[446,200],GOGGLES:[
465,285],R_SHOULD:[342,298],R_ELBOW:[322,495],R_PALM:[255,686],L_SHOULD:[502,326],L_KNEE:[705,348],L_ANKLE:[865,582],L_CUFF:[665,312],L_WRIST:[775,290],
L_KNUCKLE:[845,355],R_KNEE:[701,706],R_ANKLE:[828,961],TWIG_LIP:[529,188],LEAF_ROOT:[576,171],EYE_CTR:[498,144]},this.L_R_UPPER=Math.hypot(this.P.R_ELBOW[0]-
this.P.R_SHOULD[0],this.P.R_ELBOW[1]-this.P.R_SHOULD[1]),this.L_R_LOWER=Math.hypot(this.P.R_PALM[0]-this.P.R_ELBOW[0],this.P.R_PALM[1]-this.P.R_ELBOW[1]),
this._initGL()}_initGL(){const t=this.gl;this.progTex=et(t,_t,Pe),this.progShadow=et(t,_t,ve),this.progContrail=et(t,_t,Ae),this.progGlint=et(t,_t,Ee),
this.progPart=et(t,be,Te.replace(`out float dummy;
`,""));const e=s=>({uCanvasSize:t.getUniformLocation(s,"uCanvasSize"),uViewportSize:t.getUniformLocation(s,"uViewportSize"),uPan:t.getUniformLocation(
s,"uPan"),uZoom:t.getUniformLocation(s,"uZoom"),uExplode:t.getUniformLocation(s,"uExplode"),uUvOffset:t.getUniformLocation(s,"uUvOffset")});this.uTex=
{...e(this.progTex),uTex:t.getUniformLocation(this.progTex,"uTex"),uAlpha:t.getUniformLocation(this.progTex,"uAlpha"),uAlphaCutoff:t.getUniformLocation(
this.progTex,"uAlphaCutoff"),uTint:t.getUniformLocation(this.progTex,"uTint")},this.uShadow={...e(this.progShadow),uTex:t.getUniformLocation(this.progShadow,
"uTex"),uShadowColor:t.getUniformLocation(this.progShadow,"uShadowColor")},this.uContrail={...e(this.progContrail),uTex:t.getUniformLocation(this.progContrail,
"uTex"),uAlpha:t.getUniformLocation(this.progContrail,"uAlpha"),uProgress:t.getUniformLocation(this.progContrail,"uProgress")},this.uGlint={...e(this.
progGlint),uPhase:t.getUniformLocation(this.progGlint,"uPhase"),uIntensity:t.getUniformLocation(this.progGlint,"uIntensity")},this.uPart={uCanvasSize:t.
getUniformLocation(this.progPart,"uCanvasSize"),uViewportSize:t.getUniformLocation(this.progPart,"uViewportSize"),uPan:t.getUniformLocation(this.progPart,
"uPan"),uZoom:t.getUniformLocation(this.progPart,"uZoom"),uExplode:t.getUniformLocation(this.progPart,"uExplode"),uDpr:t.getUniformLocation(this.progPart,
"uDpr"),uColorA:t.getUniformLocation(this.progPart,"uColorA"),uColorB:t.getUniformLocation(this.progPart,"uColorB"),uAspectY:t.getUniformLocation(this.
progPart,"uAspectY")},this.partVao=t.createVertexArray(),t.bindVertexArray(this.partVao),this.partBuf=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,this.
partBuf),t.bufferData(t.ARRAY_BUFFER,512*4,t.DYNAMIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,16,0),t.enableVertexAttribArray(
1),t.vertexAttribPointer(1,1,t.FLOAT,!1,16,8),t.enableVertexAttribArray(2),t.vertexAttribPointer(2,1,t.FLOAT,!1,16,12),t.bindVertexArray(null)}_createTexture(t){
const e=this.gl,s=e.createTexture();return e.bindTexture(e.TEXTURE_2D,s),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.texImage2D(e.TEXTURE_2D,
0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,
e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.generateMipmap(
e.TEXTURE_2D),s}_createMeshForLayer(t,e){let s=2,r=2;return t.startsWith("hd_hair_")?(s=12,r=6):t.startsWith("flag_")?(s=4,r=10):t==="lo_shin_sock_r"?
(s=12,r=18):t==="bg_07_clouds_mid_far"||t==="bg_09_clouds_near"?(s=14,r=8):t.includes("lapel")||t==="up_jacket_back"||t==="up_torso_tank"||t.startsWith(
"arm_")?(s=8,r=10):t==="lo_leg_l_thigh_sock"||t==="lo_thigh_r"?(s=8,r=8):t==="fg_steel_structure"?(s=2,r=6):(t==="hd_twig_leaf"||t==="hd_twig_stem")&&
(s=8,r=4),new Re(this.gl,s,r,e)}triggerGust(t=1.2){this.gustSpring.v+=5.8*t,this.leafSpring.v+=22*t,this.fingerSpring.v+=11*t}triggerKick(t=1){this.legKickSpring.
v+=7.5*t,this.ankleSpring.v-=15*t}triggerBlink(){this.blinking=!0,this.blinkT=0}_resize(){const t=Math.min(Math.max(window.devicePixelRatio||1,1.15),2560/
Math.max(1,this.canvas.clientWidth)),e=Math.max(1,Math.floor(this.canvas.clientWidth*t)),s=Math.max(1,Math.floor(this.canvas.clientHeight*t));(this.canvas.
width!==e||this.canvas.height!==s)&&(this.canvas.width=e,this.canvas.height=s),this.dpr=t,this.gl.viewport(0,0,e,s)}_stepPhysics(t){const e=this.time,
s=this.params.wind,r=Math.pow(Math.max(0,Math.sin(e*.52)*Math.sin(e*.21+.6)),2.5),c=this.gustSpring.step(r*s*1.25,t);if(this.liveWind=Math.max(.08,s*(.76+
.3*Math.sin(e*1.45))+c*.95),this.mx=this.mouseX.step(this.mouseTarget[0],t),this.my=this.mouseY.step(this.mouseTarget[1],t),!this.blinking&&e>=this.nextBlinkAt&&
(this.blinking=!0,this.blinkT=0,this.nextBlinkAt=e+3.1+Math.random()*3.6),this.blinking){this.blinkT+=t;const h=.21;this.blinkT>=h?(this.blinking=!1,this.
blinkPhase=0):this.blinkPhase=Math.sin(this.blinkT/h*Math.PI)}else this.blinkPhase=0;const u=this.legKickSpring.step(0,t),S=(Math.sin(e*1.5)*6.8+Math.
sin(e*.65+1.1)*2.4)*this.params.leg+u*13.5;this.shinAngle=T(S,-17.5,18.5)*(Math.PI/180);const d=(this.shinAngle-this.prevShinAngle)/Math.max(t,.004);this.
prevShinAngle=this.shinAngle,this.ankleAngle=T(this.ankleSpring.step(-d*.17+Math.sin(e*1.5-.7)*.075*this.params.leg,t),-.3,.3);const i=Math.sin(e*1.75)*
this.params.breath;this.breathVal=i,this.gogglesOffset=this.gogglesSpring.step(i*3.4+Math.sin(e*1.75-.55)*1.6,t),this.leafFlutter=this.leafSpring.step(
(Math.sin(e*7.8)*.62+Math.sin(e*13.1+.5)*.38)*this.liveWind*.215,t),this.fingerTremor=this.fingerSpring.step((Math.sin(e*2.9)*.58+Math.sin(e*5.3+.8)*.42)*
this.liveWind*.095,t),this.headTilt=this.headTiltSpring.step(-this.my*.048+this.mx*.018+i*.014,t);const P=.6+this.liveWind*1.15;for(const h of this.motes)
h.x+=h.vx*P*t,h.y+=(h.vy+Math.sin(e*2.2+h.phase)*10)*t,h.x<-30&&(h.x=1960,h.y=Math.random()*1080),h.y<-20&&(h.y=1100),h.y>1100&&(h.y=-20);for(const h of this.
cloudWispsMid)h.x+=h.vx*(.7+this.liveWind*.45)*t,h.x<-220&&(h.x=2120,h.y=660+Math.random()*340);for(const h of this.cloudWispsNear)h.x+=h.vx*(.75+this.
liveWind*.55)*t,h.x<-240&&(h.x=2140,h.y=800+Math.random()*260)}_explodeShift(t){const e=this.params.explode;if(e<=.001)return[0,0];const s=(t-28)/28;return[
s*360*e,-s*145*e]}_drawParticles(t,e,s,r,c,u,S,d=!1){if(this.params.explode>=.22||!t.length)return;const i=this.gl,P=this.time,h=new Float32Array(t.length*
4);for(let A=0;A<t.length;A++){const p=t[A],F=R(-180,140,p.x)*R(2100,1780,p.x);h[A*4]=p.x+e,h[A*4+1]=p.y+s+Math.sin(P*.9+p.phase)*4,h[A*4+2]=p.size,h[A*
4+3]=(p.baseAlpha??p.alpha)*S*F*(.75+.25*Math.sin(P*1.9+p.phase))}d?i.blendFunc(i.SRC_ALPHA,i.ONE):i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,
i.ONE,i.ONE_MINUS_SRC_ALPHA),i.useProgram(this.progPart),i.uniform2f(this.uPart.uCanvasSize,this.W,this.H),i.uniform2f(this.uPart.uViewportSize,this.canvas.
width,this.canvas.height),i.uniform2f(this.uPart.uPan,this.pan[0]*this.dpr,this.pan[1]*this.dpr),i.uniform1f(this.uPart.uZoom,this.zoom),i.uniform1f(this.
uPart.uExplode,this.params.explode),i.uniform1f(this.uPart.uDpr,this.dpr),i.uniform3f(this.uPart.uColorA,r[0],r[1],r[2]),i.uniform3f(this.uPart.uColorB,
c[0],c[1],c[2]),i.uniform1f(this.uPart.uAspectY,u),i.bindVertexArray(this.partVao),i.bindBuffer(i.ARRAY_BUFFER,this.partBuf),i.bufferSubData(i.ARRAY_BUFFER,
0,h),i.drawArrays(i.POINTS,0,t.length),i.bindVertexArray(null),i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA)}render(){
if(!this.ready)return;this._resize();const t=this.gl;t.clearColor(.08,.16,.3,1),t.clear(t.COLOR_BUFFER_BIT|t.STENCIL_BUFFER_BIT),t.enable(t.BLEND),t.blendFuncSeparate(
t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA),t.disable(t.STENCIL_TEST);const e=this.time,s=this.liveWind??this.params.wind,r=this.params.
parallax,c=-(this.mx||0)*34*r,u=-(this.my||0)*18*r,S=o=>{t.uniform2f(o.uCanvasSize,this.W,this.H),t.uniform2f(o.uViewportSize,this.canvas.width,this.canvas.
height),t.uniform2f(o.uPan,this.pan[0]*this.dpr,this.pan[1]*this.dpr),t.uniform1f(o.uZoom,this.zoom),t.uniform1f(o.uExplode,this.params.explode),t.uniform2f(
o.uUvOffset,0,0)},d=()=>{t.useProgram(this.progTex),S(this.uTex),t.uniform1i(this.uTex.uTex,0),t.uniform1f(this.uTex.uAlphaCutoff,.003),t.uniform4f(this.
uTex.uTint,1,1,1,1)},i=(o,a=1,n=[0,0],_=[1,1,1,1],f=.003)=>{const x=this.meshes[o],v=this.textures[o];if(!x||!v||a<=.002)return;const b=a,E=_;t.activeTexture(
t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,v),t.uniform1f(this.uTex.uAlpha,b),t.uniform1f(this.uTex.uAlphaCutoff,f),t.uniform2f(this.uTex.uUvOffset,n[0],n[1]),
t.uniform4f(this.uTex.uTint,E[0],E[1],E[2],E[3]),x.draw()};d();const P=ht(1.07,1,R(0,.25,this.params.explode)),h=this.W*.5,A=this.H*.5,p=(o,a,n,_,f=!1)=>{
const x=this._explodeShift(_),v=a+x[0],b=n+x[1],E=f?P:1;this.meshes[o]?.deform((w,y)=>[h+(w-h)*E+v,A+(y-A)*E+b])},F=(o,a,n,_,f,x,v)=>{const b=this.meshes[o];
if(!b)return;const E=this._explodeShift(_);b.deform((w,y,U,M)=>{const N=Math.sin(e*v+M*3.8+U*2.2)*f*(.65+s*.45),k=Math.cos(e*(v*.78)+U*4.5-M*2)*x*(.65+
s*.35),q=h+(w-h)*P+a+E[0]+N,tt=A+(y-A)*P+n+E[1]+k;return[q,tt]})},L=(o,a,n,_,f,x=1)=>{const v=this.meshes[o];if(!v)return;const b=this._explodeShift(_);
v.deform((E,w,y,U)=>{const M=Math.pow(U,1.3),N=-s*5.8*x*M,k=Math.sin(e*(5.6+s*1.6)-U*4.8+f)*(2.6+s*3.8)*x*M,q=-Math.abs(N+k)*.16*M,tt=h+(E-h)*P+a+b[0]+
N+k,rt=A+(w-A)*P+n+b[1]+q;return[tt,rt]}),i(o,1)};p("bg_01_sky",c*.08,u*.08,0,!0),i("bg_01_sky",1);const Y=Math.sin(e*.14)*18;p("bg_02_cumulus",c*.16+
Y,u*.16,2,!0),i("bg_02_cumulus",1);const O=(e*.038+.62)%1,st=(O-.72)*960,it=-(O-.72)*38,K=R(0,.08,O)*R(1,.9,O);p("bg_04_contrail",c*.14+st,u*.14+it,4,
!0),!!1&&this.meshes.bg_04_contrail&&this.textures.bg_04_contrail&&K>.005&&(t.useProgram(this.progContrail),S(this.uContrail),t.activeTexture(t.TEXTURE0),
t.bindTexture(t.TEXTURE_2D,this.textures.bg_04_contrail),t.uniform1i(this.uContrail.uTex,0),t.uniform1f(this.uContrail.uAlpha,K*.94*1),t.uniform1f(this.
uContrail.uProgress,O),this.meshes.bg_04_contrail.draw(),d()),p("bg_03_shuttle",c*.14+st,u*.14+it,5,!0);const Z=.95+.24*Math.sin(e*6);i("bg_03_shuttle",
K,[0,0],[Z,Z,1,1]),p("bg_05_mountains",c*.22,u*.22,7,!0),i("bg_05_mountains",1);const J=c*.32,mt=u*.32;p("bg_06_distant_city",J,mt,9,!0),i("bg_06_dist\
ant_city",1),L("flag_1_far_dome",J,mt,10,.4,.75),F("bg_07_clouds_mid_far",c*.44,u*.44,12,12,4.5,.55),i("bg_07_clouds_mid_far",1),this._drawParticles(this.
cloudWispsMid,c*.48,u*.48,[.98,.89,.87],[1,.97,.93],2.3,.85),d();const ct=c*.54,ut=u*.54;p("bg_08_mid_viaducts",ct,ut,14,!0),i("bg_08_mid_viaducts",1),
L("flag_2_viaduct_upper",ct,ut,15,1.1,1.1),L("flag_3_viaduct_lower",ct,ut,16,2.3,1.18),F("bg_09_clouds_near",c*.66,u*.66,18,16,5.5,.68),i("bg_09_cloud\
s_near",.98),this._drawParticles(this.cloudWispsNear,c*.68,u*.68,[.99,.91,.88],[1,.98,.95],2.4,.78),d();const ot=c*.78,at=u*.78;p("bg_10_near_domes",ot,
at,20,!0),i("bg_10_near_domes",1),L("flag_4_palace_left",ot,at,21,0,1.25),L("flag_5_palace_mid",ot,at,22,.7,1.25),L("flag_6_palace_edge",ot,at,23,1.8,
1.05);const m=T(c*.3,-10,10),g=T(u*.14,-4,4),X=this.breathVal||0,gt=-X*3.6,ae=X*1.4,ne=1+X*.011,re=1+X*.012,B=(o,a)=>{const n=R(565,285,a),_=R(302,435,
o),f=n*(.2+.8*_),x=(o-this.P.SPINE[0])*(1+(ne-1)*f)+this.P.SPINE[0]+ae*f,v=(a-this.P.SPINE[1])*(1+(re-1)*f)+this.P.SPINE[1]+gt*f;return[x,v]},xt=B(this.
P.R_SHOULD[0],this.P.R_SHOULD[1]),St=[this.P.R_PALM[0],this.P.R_PALM[1]],Pt=Se(xt,St,this.L_R_UPPER,this.L_R_LOWER,-1),D=X*2.1,W=-X*.6,nt=B(this.P.NECK[0],
this.P.NECK[1]),he=this.headTilt||0,H=(o,a)=>{const n=nt[0]-this.P.NECK[0],_=nt[1]-this.P.NECK[1];return C(o+n,a+_,nt[0],nt[1],he)},z=(o,a,n,_,f,x,v,b=1)=>{
const E=this.meshes[o];if(!E)return;const w=this._explodeShift(n),y=Math.max(36,Math.hypot(E.rect.w,E.rect.h)*.72);E.deform((U,M)=>{const N=Math.hypot(
U-a[0],M-a[1]),k=Math.pow(T(N/y,0,1.35),1.38),q=-s*7.2*b*k,tt=-s*2.2*b*k,rt=Math.sin(e*(x+s*1.15)-N*.024+v),se=Math.cos(e*(x*1.62+s*.8)-N*.038+v*1.6),
ge=(rt*_+se*_*.38)*(.5+s*.78)*k+q,xe=(rt*f*.72+se*f*.52)*(.5+s*.78)*k+tt,ie=H(U+ge,M+xe);return[ie[0]+m+w[0],ie[1]+g+w[1]]})};z("hd_hair_back_deep",[422,
192],29,4,2.3,3.2,.3,.78),z("hd_hair_back_long",[406,146],51.8,8.8,4.6,4.3,0,1.35),z("hd_hair_back_mid",[422,158],52.3,5.4,2.9,3.8,1.1,1),z("hd_hair_c\
rown",[445,118],54,5.8,3.2,3.7,.6,1.05),z("hd_hair_ahoge",[444,72],54.3,13.5,8.8,5.4,1.8,1.8),z("hd_hair_side",[456,120],54.6,4.2,2,4.3,2.4,.75),z("hd\
_hair_bangs_main",[485,88],55,5.6,3.2,4.7,3.1,.9),z("hd_hair_bangs_front",[492,92],55.3,7.6,4.4,5.9,3.9,1.2);const vt=!1;vt||(t.enable(t.STENCIL_TEST),
t.stencilMask(255),t.stencilFunc(t.ALWAYS,2,255),t.stencilOp(t.KEEP,t.KEEP,t.REPLACE));const At=this._explodeShift(25),_e=ht(28,0,R(0,.2,this.params.explode));
if(this.meshes.fg_steel_structure?.deform((o,a,n,_)=>{const f=_>.99?_e:0,x=n<.01?-16*(1-R(0,.2,this.params.explode)):0;return[o+m+At[0]+x,a+g+At[1]+f]}),
i("fg_steel_structure",1,[0,0],[1,1,1,1],.15),vt||(t.stencilMask(0),t.stencilFunc(t.EQUAL,2,255)),p("fg_steel_contact_shadow",m,g,26),i("fg_steel_cont\
act_shadow",1),p("fg_steel_hair_shadow",m-s*1.8,g,27),i("fg_steel_hair_shadow",.24),this.params.explode<.15){t.useProgram(this.progShadow),S(this.uShadow),
t.uniform1i(this.uShadow.uTex,0),t.uniform4f(this.uShadow.uShadowColor,.05,.12,.25,.42);const o=["hd_hair_back_deep","hd_hair_back_long","hd_hair_back\
_mid","hd_hair_crown","hd_hair_ahoge"];for(const a of o)!this.meshes[a]||!this.textures[a]||(t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.
textures[a]),this.meshes[a].drawWithOffset(-20,14));d()}t.disable(t.STENCIL_TEST),i("hd_hair_back_deep",1);const Et=this._explodeShift(30);this.meshes.
up_jacket_back?.deform((o,a)=>{const n=B(o,a);return[n[0]+m+Et[0],n[1]+g+Et[1]]}),i("up_jacket_back",1);const bt=this._explodeShift(31);this.meshes.up_jacket_lining_shadow?.
deform((o,a)=>{const n=B(o,a);return[n[0]+m+bt[0],n[1]+g+bt[1]]}),i("up_jacket_lining_shadow",1);const Tt=this._explodeShift(32);this.meshes.lo_leg_l_thigh_sock?.
deform((o,a)=>{const n=Math.exp(-Math.pow((o-705)/155,2)-Math.pow((a-360)/150,2));return[o+W*n+m+Tt[0],a+D*n+g+Tt[1]]}),i("lo_leg_l_thigh_sock",1),p("\
lo_shoe_l",m,g,33),i("lo_shoe_l",1);const Rt=this._explodeShift(34);this.meshes.arm_l_shadow_knee?.deform((o,a)=>[o+W+m+Rt[0],a+D+g+Rt[1]]),i("arm_l_s\
hadow_knee",1);const wt=[this.P.L_WRIST[0]+W,this.P.L_WRIST[1]+D],Lt=[this.P.L_KNUCKLE[0]+W,this.P.L_KNUCKLE[1]+D],Mt=Math.sin(e*1.75-.55)*.026+(this.
fingerTremor||0)*.55,le=(this.fingerTremor||0)*1.55+Math.sin(e*3.8)*.042*(.4+s*.7),Ct=this._explodeShift(35);this.meshes.arm_l_fingers?.deform((o,a,n,_)=>{
const f=Math.pow(_,1.25),x=Math.sin(e*4.5+n*5.2)*.048*(.4+s*.75)*f,v=-s*.028*f,b=C(o+W,a+D,Lt[0],Lt[1],Mt+(le+v)*f+x);return[b[0]+m+Ct[0],b[1]+g+Ct[1]]}),
i("arm_l_fingers",1);const yt=this._explodeShift(36);this.meshes.arm_l_glove_back?.deform((o,a)=>{const n=C(o+W,a+D,wt[0],wt[1],Mt*.72);return[n[0]+m+
yt[0],n[1]+g+yt[1]]}),i("arm_l_glove_back",1);const Ut=this._explodeShift(37);this.meshes.arm_l_wrist_watch?.deform((o,a)=>[o+W+m+Ut[0],a+D+g+Ut[1]]),
i("arm_l_wrist_watch",1);const ce=B(this.P.L_SHOULD[0],this.P.L_SHOULD[1]),ue=[this.P.L_CUFF[0]+W,this.P.L_CUFF[1]+D],kt=this._explodeShift(38);this.meshes.
arm_l_upper_sleeve?.deform((o,a,n,_)=>{const f=pt(o,a,this.P.L_SHOULD,this.P.L_CUFF,ce,ue),x=Math.sin(n*Math.PI)*Math.pow(_,1.1)*Math.sin(e*4.6+n*2.4)*
(1.8+s*2.8);return[f[0]+m+kt[0],f[1]+x+g+kt[1]]}),i("arm_l_upper_sleeve",1);const Ft=this._explodeShift(39);this.meshes.up_torso_tank?.deform((o,a)=>{
const n=B(o,a);return[n[0]+m+Ft[0],n[1]+g+Ft[1]]}),i("up_torso_tank",1);const Nt=this.gogglesOffset||0,Bt=this._explodeShift(40);this.meshes.up_shadow_goggles?.
deform((o,a)=>{const n=B(o,a);return[n[0]+m+Bt[0],n[1]+Nt*.78+g+Bt[1]]}),i("up_shadow_goggles",1);const It=this._explodeShift(41);this.meshes.lo_thigh_r?.
deform((o,a)=>{const n=R(630,720,o)*R(735,675,a),_=-Math.sin(this.shinAngle)*2*n;return[o+m+It[0],a+_+g+It[1]]}),i("lo_thigh_r",1);const G=this.P.R_KNEE,
Ot=this._explodeShift(42);this.meshes.lo_shin_sock_r?.deform((o,a)=>{const n=(o-G[0])*.42+(a-G[1])*.91,_=R(-28,42,n),f=C(o,a,G[0],G[1],this.shinAngle*
_);return[f[0]+m+Ot[0],f[1]+g+Ot[1]]}),i("lo_shin_sock_r",1);const Dt=C(this.P.R_ANKLE[0],this.P.R_ANKLE[1],G[0],G[1],this.shinAngle),Wt=this._explodeShift(
43);this.meshes.lo_shoe_r?.deform((o,a)=>{const n=C(o,a,G[0],G[1],this.shinAngle),_=C(n[0],n[1],Dt[0],Dt[1],this.ankleAngle);return[_[0]+m+Wt[0],_[1]+
g+Wt[1]]}),i("lo_shoe_r",1),p("lo_shadow_leg_overlap",m,g,44),i("lo_shadow_leg_overlap",1),p("lo_shorts_belt",m,g,45),i("lo_shorts_belt",1);const zt=(o,a,n,_)=>{
const f=this._explodeShift(a);this.meshes[o]?.deform((x,v,b,E)=>{const w=B(x,v),y=Math.pow(E,1.35),U=-s*6.8*_*y,M=Math.sin(e*(4.8+s*1.4)-E*3.8+n)*(2.6+
s*4.4)*_*y,N=Math.cos(e*(4.1+s*1.1)-b*2.5+n)*(1.2+s*1.8)*_*y,k=-Math.abs(U+M)*.16*y+N;return[w[0]+U+M+m+f[0],w[1]+k+g+f[1]]}),i(o,1)};zt("up_jacket_la\
pel_far",46,.9,.95),zt("up_jacket_lapel_near",47,0,1.2);const Gt=this._explodeShift(48);this.meshes.arm_r_forearm_hand?.deform((o,a)=>{const n=pt(o,a,
this.P.R_ELBOW,this.P.R_PALM,Pt,St),_=R(642,672,a);return[ht(n[0],o,_)+m+Gt[0],ht(n[1],a,_)+g+Gt[1]]}),i("arm_r_forearm_hand",1);const Vt=this._explodeShift(
49);this.meshes.arm_r_upper_sleeve?.deform((o,a,n,_)=>{const f=pt(o,a,this.P.R_SHOULD,this.P.R_ELBOW,xt,Pt),x=Math.sin(_*Math.PI)*Math.sin(e*4.8+_*3)*
(1.4+s*2.4)*(1-n);return[f[0]-x+m+Vt[0],f[1]+g+Vt[1]]}),i("arm_r_upper_sleeve",1);const V=(o,a,n=1,_=0,f=0,x=.003)=>{const v=this._explodeShift(a);this.
meshes[o]?.deform((b,E)=>{const w=H(b+_,E+f);return[w[0]+m+v[0],w[1]+g+v[1]]}),i(o,n,[0,0],[1,1,1,1],x)};V("hd_head_neck_base",50);const Ht=this._explodeShift(
50.5);this.meshes.up_shadow_jaw_hair?.deform((o,a)=>{const n=H(o,a);return[n[0]+m+Ht[0],n[1]+g+Ht[1]]}),i("up_shadow_jaw_hair",1);const fe=(this.gogglesOffset||
0)*.011+Math.sin(e*2.5)*.008*s,Yt=(o,a)=>{const n=B(o,a);return C(n[0],n[1]+Nt*.85,this.P.GOGGLES[0],this.P.GOGGLES[1]+gt,fe)},Kt=this._explodeShift(51);
this.meshes.up_goggles_lens?.deform((o,a)=>{const n=Yt(o,a);return[n[0]+m+Kt[0],n[1]+g+Kt[1]]}),t.enable(t.STENCIL_TEST),t.stencilMask(255),t.stencilFunc(
t.ALWAYS,3,255),t.stencilOp(t.KEEP,t.KEEP,t.REPLACE),i("up_goggles_lens",1,[0,0],[1,1,1,1],.15),t.stencilMask(0),t.stencilFunc(t.EQUAL,3,255),t.blendFunc(
t.SRC_ALPHA,t.ONE),t.useProgram(this.progGlint),S(this.uGlint);const pe=(e*.48+(this.mx||0)*.25)%2.1-.45;t.uniform1f(this.uGlint.uPhase,pe),t.uniform1f(
this.uGlint.uIntensity,.46),this.meshes.up_goggles_lens?.draw(),t.disable(t.STENCIL_TEST),t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,
t.ONE_MINUS_SRC_ALPHA),d();const Xt=this._explodeShift(51.5);this.meshes.up_goggles_frame?.deform((o,a)=>{const n=Yt(o,a);return[n[0]+m+Xt[0],n[1]+g+Xt[1]]}),
i("up_goggles_frame",1),i("hd_hair_back_long",1),i("hd_hair_back_mid",1);const jt=!1,Zt=!1,Q=jt?1:T(Math.max(this.blinkPhase,this.params.closeEye),0,1),
$=Zt?1:1-R(.35,.72,Q),Jt=jt?1:R(.45,.8,Q);if($>.01){const o=!Zt&&!0;o&&(t.enable(t.STENCIL_TEST),t.stencilMask(255),t.stencilFunc(t.ALWAYS,1,255),t.stencilOp(
t.KEEP,t.KEEP,t.REPLACE)),V("hd_eye_sclera",53,$,0,0,.12);const a=T((this.mx||0)*1.4+Math.sin(e*.55)*.55,-1.6,1.8),n=T((this.my||0)*1.5-.3,-1.8,1.8);o&&
(t.stencilMask(0),t.stencilFunc(t.EQUAL,1,255)),V("hd_eye_iris",53.1,$,a,n),o&&t.disable(t.STENCIL_TEST),V("hd_eye_lash_lower",53.2,$),V("hd_eye_lash_\
upper",53.3,$,0,Q*2)}Jt>.01&&V("hd_eye_closed",53.4,Jt);const de=-this.headTilt*14+Q*1.4;V("hd_eyebrow",53.5,1,0,de),V("hd_mouth",53.6,1,0,-Q*.6);const ft=Math.
sin(e*3.1)*.036*(.45+s*.7)+s*.025,j=H(this.P.TWIG_LIP[0],this.P.TWIG_LIP[1]),Qt=H(this.P.LEAF_ROOT[0],this.P.LEAF_ROOT[1]),$t=C(Qt[0],Qt[1],j[0],j[1],
ft),qt=this._explodeShift(53.7);this.meshes.hd_twig_stem?.deform((o,a)=>{const n=H(o,a),_=C(n[0],n[1],j[0],j[1],ft);return[_[0]+m+qt[0],_[1]+g+qt[1]]}),
i("hd_twig_stem",1);const te=this._explodeShift(53.8),me=(this.leafFlutter||0)+Math.sin(e*9.5)*.055*s;this.meshes.hd_twig_leaf?.deform((o,a,n)=>{const _=H(
o,a),f=C(_[0],_[1],j[0],j[1],ft),x=me*(.65+n*1.15),v=C(f[0],f[1],$t[0],$t[1],x);return[v[0]+m+te[0],v[1]+g+te[1]]}),i("hd_twig_leaf",1),i("hd_hair_sid\
e",1),i("hd_hair_crown",1),i("hd_hair_bangs_main",1),i("hd_hair_bangs_front",1),i("hd_hair_ahoge",1),p("bg_12_wind_motes",c*.9,u*.9,56);const ee=T((s-
1)*.16,0,.22);ee>.005&&i("bg_12_wind_motes",ee);{const o=T(.55+s*.65,.25,1.5);this._drawParticles(this.motes,c*1.1,u*1.1,[1,.92,.72],[1,1,.96],1,o,!0)}}}
const Le=[["bg_01_sky",0,0,1920,1080],["bg_02_cumulus",811.412,193.765,1108.588,325.765],["bg_04_contrail",1196.471,136.235,544.941,57.176],["bg_03_sh\
uttle",1716.706,118.588,55.059,49.412],["bg_05_mountains",0,456.353,1920,162],["bg_06_distant_city",0,475.412,1920,253.412],["bg_07_clouds_mid_far",0,
0,1920,1080],["bg_08_mid_viaducts",329.294,696,1185.176,384],["bg_09_clouds_near",0,0,1920,1080],["bg_10_near_domes",1420.588,449.294,499.412,630.706],
["fg_steel_structure",0,0,1070.471,1080],["fg_steel_contact_shadow",181.765,242.118,829.765,558],["fg_steel_hair_shadow",213.176,95.647,116.118,177.176],
["hd_hair_back_deep",294.384,165.205,198.699,87.945],["up_jacket_back",283.63,238.39,179.589,249.538],["up_jacket_lining_shadow",379.606,242.62,159.743,
257.346],["lo_leg_l_thigh_sock",507.588,313.145,392.3,332.51],["lo_shoe_l",805.381,532.632,207.529,147.739],["arm_l_shadow_knee",622.877,316.712,158.904,
87.534],["arm_l_fingers",817.808,333.288,51.233,98.219],["arm_l_glove_back",731.507,272.603,133.562,123.151],["arm_l_wrist_watch",663.562,262.603,164.11,
78.356],["arm_l_upper_sleeve",466.147,263.116,230.668,139.247],["up_torso_tank",351.301,235.137,183.818,334.452],["up_shadow_goggles",404.332,231.558,
100.205,124.932],["lo_thigh_r",355.605,559.634,407.729,192.485],["lo_shin_sock_r",661.953,647.812,213.281,345.469],["lo_shoe_r",796.016,907.969,215.625,
158.203],["lo_shadow_leg_overlap",481.357,438.125,222.188,212.93],["lo_shorts_belt",344.419,515.273,233.76,194.028],["up_jacket_lapel_far",492.825,312.568,
47.175,188.048],["up_jacket_lapel_near",336.01,242.62,129.812,254.743],["arm_r_forearm_hand",190.582,454.743,176.336,268.082],["arm_r_upper_sleeve",256.301,
252.705,157.466,325.017],["hd_head_neck_base",368.151,73.767,166.849,235.89],["up_shadow_jaw_hair",404.658,200,121.027,130.462],["up_goggles_lens",439.144,
265.394,82.637,54.983],["up_goggles_frame",380.908,226.027,142.825,98.904],["hd_hair_back_long",245.068,119.795,168.288,108.288],["hd_hair_back_mid",298.904,
128.219,138.699,108.082],["hd_eye_sclera",485.24,134.315,17.671,17.055],["hd_eye_iris",495.514,135.548,7.5,16.644],["hd_eye_lash_lower",486.062,139.349,
18.288,13.459],["hd_eye_lash_upper",477.432,128.048,28.87,16.747],["hd_eye_closed",478.87,133.39,27.534,11.507],["hd_eyebrow",470.753,117.158,38.527,10.685],
["hd_mouth",503.116,177.568,22.089,9.247],["hd_twig_stem",523.562,167.705,54.349,24.041],["hd_twig_leaf",569.384,153.425,36.781,21.37],["hd_hair_side",
422.603,68.425,68.63,125.753],["hd_hair_crown",285.959,52.808,196.849,110.137],["hd_hair_bangs_main",477.671,68.425,57.534,86.301],["hd_hair_bangs_fro\
nt",471.918,68.014,71.507,76.644],["hd_hair_ahoge",330.959,21.781,150.822,64.315],["bg_12_wind_motes",64.235,43.059,1809.882,938.118],["flag_1_far_dom\
e",1291.059,619.412,18,60],["flag_2_viaduct_upper",1033.412,818.471,20.471,80.824],["flag_3_viaduct_lower",1261.412,959.647,25.412,96],["flag_4_palace\
_left",1582.588,903.176,37.765,117.176],["flag_5_palace_mid",1609.765,903.176,23.294,113.647],["flag_6_palace_edge",1889.647,927.882,24,69.882]];function Me(l){
const t=new we(l);return{upload(e,s){const[r,c,u,S,d]=Le[e];if(t.textures[r]=t._createTexture(s),t.meshes[r]=t._createMeshForLayer(r,{x:c,y:u,w:S,h:d}),
t.gl.getError()!==t.gl.NO_ERROR)throw Error("Texture unavailable")},draw(e){if(t.ready=!0,e>0){const s=Math.max(1,Math.ceil(e/.025));for(let r=0;r<s;r++)
t.time+=e/s,t._stepPhysics(e/s)}t.render()},action(e){if(e==="wind"&&t.triggerGust(1.3),e==="leg"&&t.triggerKick(1.2),e==="blink"&&t.triggerBlink(),e===
"reset"){t.mouseTarget=[0,0],t.pan=[0,0],t.zoom=1;for(const s of["mouseX","mouseY","gustSpring","legKickSpring","ankleSpring","gogglesSpring","leafSpr\
ing","fingerSpring","headTiltSpring"])t[s].x=0,t[s].v=0;t.blinking=!1,t.blinkT=0,t.blinkPhase=0,t.time=0,t.nextBlinkAt=3,t._stepPhysics(.001)}},pointer(e,s){
t.mouseTarget=[T(e,-1,1),T(s,-1,1)]},dispose(){t.ready=!1,t.gl.getExtension("WEBGL_lose_context")?.loseContext()}}}export{Me as createRig};
