// Instanced voxel renderer. Positive y is up, the default camera faces -z.
const $ = (s) => document.getElementById(s),
  canvas = $('world'),
  gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
if (!gl) {
  $('app').innerHTML = 'Для этой игры нужен WebGL 2. Откройте ссылку в браузере с аппаратным ускорением.'
  throw Error('WebGL2')
}
const { sin, cos, hypot, atan2, PI, min, max, floor, abs, sqrt } = Math,
  T = 2 * PI,
  cl = (a, b = 0, c = 1) => max(b, min(c, a)),
  mix = (a, b, t) => a + (b - a) * t,
  S = (t) => ((t = cl(t)), t * t * (3 - 2 * t)),
  r = (n) => (((sin(n * 127.1 + 47.8) * 43758.5453) % 1) + 1) % 1,
  V = (x, y, z) => [x, y, z],
  rgb = (h) => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]
let time = 0,
  age = 0,
  weather = 0,
  night = 0,
  fog = 65,
  sun = 0.35,
  water = -99,
  inside = 0,
  flash = 0,
  lights = [],
  tint = 0,
  quality = 1,
  seaGap = 0,
  seaCenter = 0,
  depthPass = false
const defs = `#version 300 es
precision highp float;
precision highp int;
uniform vec3 eye,front,right,up,lamps[4],anchor;
uniform float detailed,time,weather,night,fog,sun,water,inside,flash,tint,lens,aspect,seaGap,seaCenter;
uniform int depthPass;
vec3 lightDir(){return normalize(vec3(-.48,sun,-.87));}
vec3 shadowCoord(vec3 p){
 vec3 l=lightDir(),x=normalize(cross(l,vec3(0,1,0))),d=p-anchor;
 return vec3(dot(d,x),dot(d,cross(x,l)),-dot(d,l)*.32)/19.;
}
vec4 project(vec3 p){
 if(depthPass==1)return vec4(shadowCoord(p),1.);
 vec3 d=p-eye;float z=dot(d,front);
 return vec4(dot(d,right)*lens/aspect,dot(d,up)*lens,1.0006*z-.12,z);
}
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
vec3 mist(){
 vec3 m=mix(vec3(1.,.79,.57),vec3(.77,.89,.98),smoothstep(.1,.75,sun));
 m=mix(m,vec3(.09,.15,.29),night);
 m=mix(m,vec3(.25,.36,.48),weather*.86);
 return mix(m,vec3(.055,.058,.12)+vec3(0,.15,.2)*tint,inside)+flash;
}
vec3 sky(vec3 d){
 vec3 base=mist();
 float b=max(0.,dot(d,lightDir()));
 float y=clamp(d.y*1.6,0.,1.);
 vec3 col=mix(base,mix(vec3(.11,.42,.71),vec3(.054,.075,.18),max(night,weather)),sqrt(y));
 vec2 p=floor((d.xz/max(.055,d.y+.13)+time*vec2(.009,.002)*(1.+weather*5.))*105.)/105.;
 float c=noise(p*2.)*.62+.25*noise(p*6.)+.13*noise(p*16.);
 col=mix(col,mix(vec3(1.,.91,.78),vec3(.09,.13,.23),max(weather,night)),smoothstep(.47-weather*.22,.68,c)*smoothstep(0.,.16,d.y)*.86);
 col+=vec3(1.,.64,.32)*(pow(b,8.)*.38+pow(b,95.)*.64+step(.9984,b)*1.6)*(1.-max(weather,night));
 col+=night*step(.998,hash(floor(d.xy*390.)))*y;
 col=mix(col,base,inside)+flash;
 if(tint>.94&&inside>.9&&detailed>.5){
   float shaft=pow(max(0.,sin(19.*d.x+6.*d.y+time*.4)+.34*sin(time*.8+d.z*21.))*.73,4.);
   col+=vec3(.035,.19,.26)*(.25+shaft)*smoothstep(-.4,.69,d.y);
 }
 return col;
}
vec3 haze(vec3 col,vec3 p){
 float h=length(eye-p)/fog;
 return mix(col,mist(),1.-exp(-h*h*1.7));
}
`
function program(v, f) {
  let p = gl.createProgram()
  for (let [type, src] of [
    [gl.VERTEX_SHADER, v],
    [gl.FRAGMENT_SHADER, f],
  ]) {
    let sh = gl.createShader(type)
    gl.shaderSource(sh, defs + src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh))
    gl.attachShader(p, sh)
  }
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p))
  let u = {}
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    let n = gl.getActiveUniform(p, i).name.replace('[0]', '')
    u[n] = gl.getUniformLocation(p, n)
  }
  return (vars) => {
    gl.useProgram(p)
    for (let n in u)
      if (n in vars) {
        let v = vars[n]
        if (n === 'depthPass' || n === 'shadows') gl.uniform1i(u[n], v)
        else if (typeof v === 'number') gl.uniform1f(u[n], v)
        else gl.uniform3fv(u[n], v)
      }
  }
}
const skyProg = program(
  `out vec3 ray;
void main(){vec2 xy=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(xy,1,1);ray=front+(right*xy.x*aspect+up*xy.y)/lens;}`,
  `in vec3 ray;out vec4 outColor;void main(){outColor=vec4(sky(normalize(ray)),1);}`,
)
const vox = program(
  `
layout(location=0) in vec3 corner;
layout(location=1) in vec3 face;
layout(location=2) in vec4 center;
layout(location=3) in vec4 size;
layout(location=4) in vec4 paint;
layout(location=5) in vec4 anim;
out vec3 pos,N,col;
out float mat;
vec3 rot(vec3 p){
 p.xy=mat2(cos(anim.x),sin(anim.x),-sin(anim.x),cos(anim.x))*p.xy;
 p.yz=mat2(cos(size.w),sin(size.w),-sin(size.w),cos(size.w))*p.yz;
 p.xz=mat2(cos(center.w),-sin(center.w),sin(center.w),cos(center.w))*p.xz;return p;}
void main(){
 float k=anim.y;
 vec3 offset=rot(corner*size.xyz);
 pos=center.xyz+offset*k+vec3(anim.z,1.8,anim.w)*(1.-k);
 N=rot(face);col=paint.rgb;mat=paint.w;
 if(k<.96){col=mix(vec3(1.,.84,.48),col,k*k);mat=1.;}
 gl_Position=project(pos);
}
`,
  `
in vec3 pos,N,col;in float mat;out vec4 outColor;
uniform highp sampler2DShadow shadows;
void main(){
 if(depthPass==1){outColor=vec4(1);return;}
 vec3 s=shadowCoord(pos)*.5+.5;
 float shadow=1.;
 if(max(abs(s.x-.5),abs(s.y-.5))<.495&&s.z<1.)shadow=.42+.58*texture(shadows,s-vec3(0.,0.,.002));
 vec3 base=floor(pos*13.);
 float grain=hash(base.xy+base.z*4.2);
 float a=max(0.,dot(N,lightDir()));
 vec3 amb=mix(vec3(.66,.73,.84),vec3(.27,.34,.53),max(night,inside*.78))*(.85+.22*N.y+.09*N.x);
 vec3 light=amb+vec3(.54,.42,.28)*shadow*(a+.28)*(1.-max(weather*.78,night*.78))*(1.-inside*.85)+flash;
 for(int i=0;i<4;i++){vec3 d=lamps[i]-pos;light+=vec3(1.,.53,.21)*(1.1+2.6*max(inside,weather))/(1.+dot(d,d))*(.67+.33*dot(N,normalize(d)));}
 vec3 c=col*(light+grain*.072-.032);
 if(detailed>.5&&mat<.5){
   vec3 grid=floor(pos*24.);
   float grain2=hash(grid.xy+grid.z*5.7);
   // Three discrete material channels, quantised to match the voxel grid.
   if(mat< -2.5){
     float f=mod(grid.x+grid.z+grid.y,4.);
     c*=.93+step(1.,f)*.075+grain2*.034;
   }else if(mat< -1.5){
     float row=floor(grid.y/8.);
     float x=floor(grid.x+grid.z+9.*mod(row,2.));
     float seam=max(1.-step(1.,mod(x,18.)),1.-step(1.,mod(grid.y,8.)));
     c*=.924+hash(vec2(floor(x/18.),row))*.135+grain2*.061-seam*.123;
   }else if(mat<-.5){
     float w=abs(N.y)>.6?grid.x:grid.y;
     float f=hash(vec2(floor((grid.x+grid.z)/14.),w));
     c*=.86+f*.23+grain2*.052;
   }
   c+=vec3(.024,.025,.048)*inside;
 }
 
 if(mat>.5)c=col*(1.15+.12*sin(time*6.+pos.y));
 if(mat>1.5)c=mix(col,vec3(.65,.97,1.),.3+.23*sin(pos.y*3.+time*2.+pos.z)+grain*.23);
 outColor=vec4(haze(c,pos),1);
}`,
)
const ocean = program(
  `
layout(location=0) in vec2 grid;
out vec3 pos;out float crest;
void main(){
 vec2 p=grid+floor(eye.xz);
 float wave=.53*sin(p.x*1.04+p.y*.46+time*1.72)+.32*sin(p.y*1.54-p.x*.35+time*2.2)+.18*sin(p.x*2.4-time*2.35);
 crest=wave;pos=vec3(p.x,water+wave*(.17+weather*1.35),p.y);
 gl_Position=project(pos);
}`,
  `
in vec3 pos;in float crest;out vec4 outColor;
void main(){
 if(seaGap>0.&&abs(pos.x)<seaGap&&abs(pos.z-seaCenter)<23.)discard;
 vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));if(n.y<0.)n=-n;
 vec3 d=normalize(pos-eye),q=reflect(d,n);
 float h=noise(floor(pos.xz*9.)*.23+time*.68);
 float wave=dot(q,lightDir())+.07*(h-.5);
 vec3 deep=mix(vec3(.024,.27,.39),vec3(.017,.085,.17),max(weather,night));
 vec3 color=mix(deep,mist(),.13+.16*crest+.19*max(0.,1.+d.y)+.08*h);
 if(detailed>.5)color+=vec3(.17,.18,.2)*pow(max(0.,1.+d.y),3.)*(1.-weather);
 color+=vec3(1.,.68,.37)*smoothstep(.92,1.,wave)*(1.-max(weather,night));
 color+=vec3(.46,.61,.64)*smoothstep(.79,.98,crest*.85+h*.28);
 outColor=vec4(haze(color+flash,pos),1);
}`,
)
function vao(data, stride, parts) {
  let v = gl.createVertexArray()
  gl.bindVertexArray(v)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
  parts.forEach((s, i) => {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, s, gl.FLOAT, false, stride * 4, i * s * 4)
  })
  return v
}
let verts = [],
  grid = []
for (let i = 0; i < 3; i++)
  for (let d of [-1, 1])
    for (let n of [0, 1, 3, 0, 3, 2]) {
      let p = V(0, 0, 0),
        a = p.slice()
      p[i] = d * 0.5
      p[(i + 1) % 3] = (n & 1) - 0.5
      p[(i + 2) % 3] = (n >> 1) - 0.5
      a[i] = d
      verts.push(...p, ...a)
    }
for (let x = -70; x < 70; x++)
  for (let z = -70; z < 70; z++)
    for (let n of [0, 1, 3, 0, 3, 2]) {
      let m = (a) => a * (0.36 + abs(a) * 0.014)
      grid.push(m(x + (n & 1)), m(z + (n >> 1)))
    }
const seaVA = vao(grid, 2, [2]),
  boxVA = vao(verts, 6, [3, 3]),
  stream = gl.createBuffer(),
  data = new Float32Array(16 * 26000)
gl.bindBuffer(gl.ARRAY_BUFFER, stream)
gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW)
for (let i = 0; i < 4; i++) {
  gl.enableVertexAttribArray(i + 2)
  gl.vertexAttribPointer(i + 2, 4, gl.FLOAT, false, 64, i * 16)
  gl.vertexAttribDivisor(i + 2, 1)
}
const shadowMap = gl.createTexture(),
  fb = gl.createFramebuffer(),
  D = 1024
gl.bindTexture(gl.TEXTURE_2D, shadowMap)
gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, D, D)
for (let [k, v] of [
  [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
  [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
  [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
  [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
])
  gl.texParameteri(gl.TEXTURE_2D, k, v)
gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowMap, 0)
gl.drawBuffers([gl.NONE])
gl.bindFramebuffer(gl.FRAMEBUFFER, null)
let count = 0,
  layer = 0,
  origin = null,
  shown = {},
  forming = false,
  focus = [0, 0],
  roll = 0
function group(x, y, z, a, fn, k = 1) {
  let old = origin
  origin = [x, y, z, cos(a), sin(a), k]
  fn()
  origin = old
}
function B(x, y, z, w, h, d, c, a = 0, p = 0, b = 0, m = 0) {
  if (origin) {
    let [u, v, l, C, A, k] = origin
    let X = x
    x = u + (x * C + z * A) * k
    z = l + (z * C - X * A) * k
    y = v + y * k
    w *= k
    h *= k
    d *= k
    a += atan2(A, C)
  }
  if (count >= 26000 || min(w, h, d) <= 0) return
  let t = 1,
    l = 0,
    o = 0
  if (forming) {
    let priority = layer
    if (h > 1.3 || w > 3 || d > 3) priority = min(priority, 2)
    else if (layer !== 0) priority = max(priority, 4)
    let ix = floor(x / 5),
      iz = floor(z / 5),
      id = ix + ':' + iz,
      dist = hypot(ix * 5 + 2.5 - focus[0], iz * 5 + 2.5 - focus[1])
    if (!(id in shown) && dist < 17) shown[id] = age < 3 || dist < 12 ? 0 : age - 0.56
    let start = shown[id] ?? 0
    let j = r(x * 2 + z + y * 0.7)
    t = S((age - start - priority * 0.17 - j * 0.35) / 0.8)
    if (dist > 15) t = S((age - priority * 0.17) / 1.15)
    if (age > 2.5 && dist > 12) t = max(0.82, t)
    if (age > 2.5 && dist < 12) t = 1
    if (t < 0.01) return
    if (t < 1) {
      l = j * 4 - 2
      o = r(y + z) * 4 - 2
      if (!origin && t < 0.93 && j > 0.53) {
        let f = forming
        forming = false
        for (let k = 0; k < 3; k++) {
          let q = 1 - t,
            e = r(k + x + y)
          B(
            x + (e - 0.5) * w + l * q,
            y + q * (2 + e) + h * (r(z + k) - 0.5),
            z + (j - 0.5) * d + o * q,
            0.053,
            0.054,
            0.054,
            0xffd073,
            0,
            0,
            0,
            1,
          )
        }
        forming = f
      }
    }
  }
  let i = count++ * 16
  data[i++] = x
  data[i++] = y
  data[i++] = z
  data[i++] = a
  data[i++] = w
  data[i++] = h
  data[i++] = d
  data[i++] = p
  data[i++] = (c >> 16) / 255
  data[i++] = ((c >> 8) & 255) / 255
  data[i++] = (c & 255) / 255
  if (!m) {
    if (c === 0x8e502d || c === 0xb87845 || c === 0x73402b || c === 0xa4683e || c === 0x432637) m = -1
    else if (h > 1.3 && max(w, d) > 1 && min(w, d) > 0.3) m = -2
    else if (c === 0xd4a063 || c === 0xffefce || layer === 7) m = -3
  }
  data[i++] = m
  data[i++] = b
  data[i++] = t
  data[i++] = l
  data[i++] = o
}
function line(x, y, z, u, v, l, w, c, m = 0) {
  let a = u - x,
    b = v - y,
    d = l - z
  B(x + a / 2, y + b / 2, z + d / 2, w, w, hypot(a, b, d), c, atan2(a, d), -atan2(b, hypot(a, d)), 0, m)
}
let camera
function render(eye, target, fov = 64) {
  let [x, y, z] = target.map((a, i) => a - eye[i]),
    az = atan2(x, -z),
    p = atan2(y, hypot(x, z)),
    C = cos(az),
    A = sin(az),
    F = V(A * cos(p), sin(p), -C * cos(p)),
    R = V(C, 0, A),
    U = V(-A * sin(p), cos(p), C * sin(p))
  while (lights.length < 12) lights.push(0, -500, 0)
  let vars = (camera = {
    eye,
    front: F,
    right: R.map((v, i) => v * cos(roll) + U[i] * sin(roll)),
    up: U.map((v, i) => v * cos(roll) - R[i] * sin(roll)),
    aspect: canvas.width / canvas.height,
    detailed: typeof index !== 'undefined' && index === 0 && quality > 0.6 ? 1 : 0,
    lens: 1 / Math.tan((fov * PI) / 360),
    time,
    weather,
    night,
    inside,
    flash,
    sun,
    fog,
    water,
    tint,
    lamps: lights.slice(0, 12),
    anchor: [eye[0] + F[0] * 7, 0, eye[2] + F[2] * 7],
    depthPass: 0,
    shadows: 0,
    seaGap,
    seaCenter,
  })
  // Reject distant objects outside the frustum before sending instances to the GPU.
  let keep = 0,
    rx = Math.sqrt(1 + (1 + vars.aspect ** 2) / vars.lens ** 2)
  for (let i = 0; i < count * 16; i += 16) {
    let dx = data[i] - eye[0],
      dy = data[i + 1] - eye[1],
      dz = data[i + 2] - eye[2],
      dist = dx * dx + dy * dy + dz * dz
    if (dist > 320) {
      let radius = (data[i + 4] + data[i + 5] + data[i + 6]) * 0.59
      if ((F[0] * dx + F[1] * dy + F[2] * dz + radius) * rx < Math.sqrt(dist) - radius) continue
      if (dist > 1250 && radius < 0.34) continue
    }
    if (keep !== i) data.copyWithin(keep, i, i + 16)
    keep += 16
  }
  count = keep / 16
  gl.bindVertexArray(boxVA)
  gl.bindBuffer(gl.ARRAY_BUFFER, stream)
  if (count) gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * 16)
  const draw = () => {
    vox(vars)
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, count)
  }
  gl.enable(gl.DEPTH_TEST)
  if (quality > 0.6) {
    gl.bindTexture(gl.TEXTURE_2D, null)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    gl.viewport(0, 0, D, D)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    vars.depthPass = 1
    draw()
    vars.depthPass = 0
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.bindTexture(gl.TEXTURE_2D, shadowMap)
  } else vars.anchor = [400, 400, 400]
  gl.viewport(0, 0, canvas.width, canvas.height)
  gl.clear(gl.DEPTH_BUFFER_BIT)
  gl.disable(gl.DEPTH_TEST)
  gl.bindVertexArray(null)
  skyProg(vars)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  gl.enable(gl.DEPTH_TEST)
  if (water > -90) {
    gl.bindVertexArray(seaVA)
    ocean(vars)
    gl.drawArrays(gl.TRIANGLES, 0, grid.length / 2)
  }
  gl.bindVertexArray(boxVA)
  draw()
}
function resetFrame() {
  count = layer = roll = weather = night = flash = inside = tint = seaGap = seaCenter = 0
  water = -99
  fog = 65
  sun = 0.45
  lights = []
}
