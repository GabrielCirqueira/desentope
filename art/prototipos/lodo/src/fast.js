// Desenho leve da praça. Regra: o que não muda é calculado UMA vez.
// Por quadro: uma passada na tela e um reflexo pequeno. Sem efeitos de tela inteira.
import * as THREE from 'three';
import { LOOK, createSky, sunDir, time } from './look.js';

export const FAST = { ambient: 1.0, sun: 1.95, exposure: 0.86, reflectWidth: 640, reflectEvery: 2, shadow: 2048, nearModel: 9, detailTexture: 512 };

const C = (h) => new THREE.Color(h);
const TONE = `
vec3 aces(vec3 c){c*=${(FAST.exposure / 0.6).toFixed(4)};
  c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;
  vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081;c=a/b;
  return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
vec3 finish(vec3 c){c=pow(aces(c),vec3(.4545));float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,${LOOK.grade.saturation.toFixed(2)});return clamp((c-.5)*${LOOK.grade.contrast.toFixed(2)}+.5,0.,1.);}
`;
const HEAD = 'precision highp float;precision highp sampler2DShadow;';

// Placas, manchas e grão do piso: uma imagem feita na abertura, em vez de conta por pixel.
function detailTexture() {
  const n = FAST.detailTexture, d = new Uint8Array(n * n * 4), P = 32, r = new Float32Array(P * P * 3); let s = 5; for (let i = 0; i < r.length; i++) r[i] = (s = (s * 16807) % 2147483647) / 2147483647;
  const vn = (x, y, p, o) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), q = (a, b) => r[(((b % p) + p) % p * P + ((a % p) + p) % p) + o * P * P]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n, k = (y * n + x) * 4, row = Math.floor(v * 8), sx = u * 8 + (row % 2) * .5, fx = sx - Math.floor(sx), fy = v * 8 - row, id = r[(row * P + Math.floor(sx) % 8) % (P * P)], e = Math.min(fx, 1 - fx, fy, 1 - fy) * n / 8;
    const joint = e < 1 ? .66 : e < 2 ? .86 : 1, grain = r[P * P + (x * 7 + y * 131) % (P * P)];
    d[k] = 255 * Math.min(1, (.8 + (id - .5) * .17 + (grain - .5) * .05) * joint); // R: placa
    let f = 0, a = .5; for (let o = 0; o < 4; o++) { const p = 4 << o; f += a * vn(u * p, v * p, Math.min(p, 32), o % 3); a *= .5; } d[k + 1] = 255 * Math.min(1, f * 1.05); // G: mancha
    d[k + 2] = 255 * vn(u * 16, v * 16, 16, 1); d[k + 3] = 255 * vn(u * 32, v * 32, 32, 2); // B e A: ondinha
  }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; return t;
}

// Duas leituras de imagem por ponto: onde há lodo, e uma do detalhe que serve para a borda e para a cor.
const LODO_GLSL = `uniform sampler2D lodo;vec4 lodoD;
    float lodoAt(vec2 p){float m=texture(lodo,(p-vec2(-26.,-30.))/52.).r;if(m<.004)return 0.;lodoD=texture(det,p*.27);return m>.996?1.:smoothstep(.42,.58,m+(lodoD.b*.6+lodoD.a*.4-.5)*.5);}
    vec3 lodoC(){return mix(vec3(.085,.05,.024),vec3(.2,.13,.065),lodoD.g*1.15-.12)*(.8+.4*lodoD.b);}`;
export const OPT = { sort: true, seeWater: true, aa: 'fxaa', reflect: true };
export function createFast(renderer, pack, lodo) {
  const raw = Uint8Array.from(atob(pack.bin), (c) => c.charCodeAt(0)).buffer, scene = new THREE.Scene(), decor = new THREE.Group(), litter = new THREE.Group(), clear = new THREE.Color(0);
  const geoOf = ([o, nv, ni]) => { const g = new THREE.BufferGeometry(), b = new THREE.InterleavedBuffer(new Uint8Array(raw, o, nv * 12), 12), i16 = new THREE.InterleavedBuffer(new Int16Array(raw, o, nv * 6), 6), i8 = new THREE.InterleavedBuffer(new Int8Array(raw, o, nv * 12), 12); g.setAttribute('position', new THREE.InterleavedBufferAttribute(i16, 3, 0)); g.setAttribute('ka', new THREE.InterleavedBufferAttribute(b, 2, 6)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(i8, 3, 8, true)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(raw, o + nv * 12, ni), 1)); const p = i16.array, box = new THREE.Box3(), v = new THREE.Vector3(); for (let i = 0; i < nv; i++) box.expandByPoint(v.set(p[i * 6] / 1000, p[i * 6 + 1] / 1000, p[i * 6 + 2] / 1000)); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); return g; };
  const pal = new Float32Array(128 * 4); pack.pal.forEach(([h, , , e], i) => { const c = C('#' + h); pal.set([c.r, c.g, c.b, e], i * 4); }); const palT = new THREE.DataTexture(pal, 128, 1, THREE.RGBAFormat, THREE.FloatType); palT.needsUpdate = true;
  const fl = Uint8Array.from(atob(pack.floor), (c) => c.charCodeAt(0)), flT = new THREE.DataTexture(fl, 512, 512, THREE.RedFormat); flT.magFilter = flT.minFilter = THREE.LinearFilter; flT.needsUpdate = true; const detail = detailTexture();
  // ----- céu vira uma imagem na abertura -----
  const cube = new THREE.WebGLCubeRenderTarget(768, { type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), sk = createSky(), ss = new THREE.Scene(); sk.material.fragmentShader = sk.material.fragmentShader.replace('void main(){', TONE + 'void main(){').replace('*8.*(1.-k)', '*0.').replace('gl_FragColor=vec4(c,1.)', 'gl_FragColor=vec4(finish(c),1.)'); ss.add(sk);
  const cc = new THREE.CubeCamera(.1, 50, cube), tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; cc.update(renderer, ss); renderer.toneMapping = tm;
  const shared = { time, sun: { value: sunDir }, pal: { value: palT }, det: { value: detail }, flo: { value: flT }, env: { value: cube.texture }, shm: { value: null }, shM: { value: new THREE.Matrix4() }, fogc: { value: C(LOOK.fog.color) }, waterY: { value: .45 }, lodo: { value: lodo.tex }, grime: { value: 1 } };

  const VS = (inst, sway) => `${HEAD}uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform vec3 cameraPosition,sun;uniform sampler2D pal;uniform mat4 shM;uniform float time;
    in vec3 position,normal;in vec2 ka;${inst ? 'in mat4 instanceMatrix;' : ''}
    out vec3 vC,vA,vW;out vec4 vS;flat out float vK;out float vF,vSun;flat out vec3 vN;
    void main(){vec4 w=vec4(position*.001,1.);vec3 n=normal;${inst ? 'w=instanceMatrix*w;n=mat3(instanceMatrix)*n;' : ''}w=modelMatrix*w;n=normalize(mat3(modelMatrix)*n);
      vK=ka.x;vec4 p=texelFetch(pal,ivec2(int(ka.x+.5),0),0);float ao=ka.y/255.;
      ${sway ? 'if(ka.x>26.5&&ka.x<30.5){float a=smoothstep(.8,4.,w.y);w.xyz+=vec3(sin(time*1.3+w.x*.8+w.z*.6),sin(time*2.1+w.x*1.7)*.35,cos(time*1.1+w.z*.9))*.045*a;}' : ''}
      vW=w.xyz;vN=n;vC=p.rgb;vSun=max(dot(n,sun),0.);
      vec3 sky=mix(vec3(.66,.6,.55),vec3(.74,.86,1.04),n.y*.5+.5);vA=sky*mix(ao*ao,ao,.45)*${FAST.ambient.toFixed(2)};
      if(ka.x>26.5&&ka.x<30.5){float t=pow(max(dot(normalize(w.xyz-cameraPosition),sun),0.),3.);vA+=vec3(t*.8+.08);}
      vA+=vec3(p.a*2.4);
      vS=shM*vec4(w.xyz+n*.05,1.);float d=distance(cameraPosition,w.xyz);vF=clamp((d-${LOOK.fog.near.toFixed(1)})/${(LOOK.fog.far - LOOK.fog.near).toFixed(1)},0.,1.);gl_Position=projectionMatrix*viewMatrix*w;}`;
  const FS = (o) => `${HEAD}uniform vec3 cameraPosition,sun,fogc;uniform sampler2D det,flo;uniform samplerCube env;uniform sampler2DShadow shm;uniform float time,waterY,grime;
    in vec3 vC,vA,vW;in vec4 vS;flat in float vK;in float vF,vSun;flat in vec3 vN;out vec4 frag;${TONE}
    ${LODO_GLSL}
    float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    void main(){vec3 c=vC,amb=vA;float K=floor(vK+.5),wet=1.-smoothstep(waterY,waterY+.25,vW.y);
      ${o.decor ? `if((K<5.5||K==55.||K==56.)&&vN.y>.7){vec4 a=texture(det,vW.xz*.25);float m=texture(det,vW.xz*.043).g;c*=a.r*1.25*(.72+.56*m);amb*=texture(flo,vec2(vW.x,vW.z+4.)/60.+.5).r;}
      else if(K>77.5&&K<80.5){vec2 q=abs(vN.x)>.7?vW.zy:vW.xy;c*=.74+.52*texture(det,q*.09).g;c*=1.-.14*smoothstep(.5,.75,texture(det,vec2(q.x*.18,q.y*.012)).g)*smoothstep(3.,9.,vW.y);}
      else if(K==53.){vec2 q=abs(vN.x)>.7?vW.zy:vW.xy;float r=h21(floor(q*vec2(1.,.75))+floor(vW.xz*.05));c=mix(vec3(.05,.09,.13),vec3(.16,.26,.33),r);if(r>.8)c=vec3(.62,.56,.46)*(.8+.2*step(.5,fract(q.x*7.)));if(r<.13)amb+=vec3(6.,3.4,1.4);}` : ''}
      ${o.decor ? `bool up=vN.y>.7;float st=.5;if(!up){vec2 q=abs(vN.x)>.7?vW.zy:vW.xy;st=texture(det,q*vec2(.11,.02)).g;if(grime>0.){c=mix(c,dot(c,vec3(.3,.6,.1))*vec3(.52,.43,.3),grime*clamp(st*1.6-.05,0.,1.)*.8);amb*=1.-.2*grime;}}
      if(vW.y>.46&&vW.y<2.6){float mh=1.-smoothstep(.85,2.3,vW.y+(st-.5)*1.7);if(mh>0.){float q=lodoAt(vW.xz+vN.xz*.25)*mh;if(q>0.){c=mix(c,lodoC(),up?q:q*.94);amb*=1.-.12*q;}}}` : ''}
      c*=mix(1.,.62,wet);
      float s=vSun>0.?texture(shm,vS.xyz/vS.w):0.;vec3 L=c*(amb+vec3(1.,.84,.64)*vSun*s*${FAST.sun.toFixed(2)});
      vec3 v=normalize(vW-cameraPosition);
      L=mix(L,fogc*.95,vF*.75);vec3 o=finish(L);
      if(K==53.){vec3 r=reflect(v,vN);float f=.08+.6*pow(1.-abs(dot(v,vN)),3.);o=mix(o,texture(env,vec3(r.x,max(r.y,.03),r.z)).rgb,f*(1.-vF));}
      frag=vec4(o,1.);}`;
  const mat = (o) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: shared, vertexShader: VS(o.inst, o.sway), fragmentShader: FS(o) });
  const M = { decor: mat({ decor: 1 }), leaf: mat({ decor: 1, sway: 1 }), inst: mat({ inst: 1 }), solo: mat({}), mirror: mat({}) };
  for (const c of pack.chunks) { const o = new THREE.Mesh(geoOf(c.d), c.leaf ? M.leaf : M.decor); o.matrixAutoUpdate = false; decor.add(o); } scene.add(decor, litter);
  // ----- sombra: desenhada na abertura e quando algo grande sai -----
  const S = FAST.shadow, rt = new THREE.WebGLRenderTarget(S, S, { depthTexture: new THREE.DepthTexture(S, S, THREE.UnsignedIntType) }); rt.depthTexture.compareFunction = THREE.LessEqualCompare; rt.depthTexture.magFilter = rt.depthTexture.minFilter = THREE.LinearFilter; shared.shm.value = rt.depthTexture;
  const sc = new THREE.OrthographicCamera(-39, 39, 34, -34, 1, 170); sc.position.copy(sunDir).multiplyScalar(80).add(new THREE.Vector3(0, 0, -4)); sc.lookAt(0, 0, -4); sc.updateMatrixWorld();
  shared.shM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .4992, 0, 0, 0, 1).multiply(sc.projectionMatrix).multiply(sc.matrixWorldInverse);
  const depthOf = (inst) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: `precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;${inst ? 'in mat4 instanceMatrix;' : ''}void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*${inst ? 'instanceMatrix*' : ''}vec4(position*.001,1.);}`, fragmentShader: 'precision lowp float;out vec4 o;void main(){o=vec4(1.);}' }), dD = depthOf(0), dI = depthOf(1);
  // ----- lixo: uma lista por modelo, só com o que está na vista -----
  const sets = [], I4 = new THREE.Matrix4(), fr = new THREE.Frustum(), sp = new THREE.Sphere(), pv = new THREE.Matrix4();
  function addTrash(list) { const by = new Map(); for (const t of list) { if (!by.has(t.m)) by.set(t.m, []); by.get(t.m).push(t); } for (const [m, l] of by) { const hi = geoOf(pack.models[m][0]), lo = geoOf(pack.models[m][1]), mk = (g) => { const o = new THREE.InstancedMesh(g, M.inst, l.length); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); litter.add(o); return o; }; for (const t of l) t.mat = new Float32Array(16); sets.push({ l, r: hi.boundingSphere.radius, c: hi.boundingSphere.center.y, big: !/^(trash|dirt)/.test(m), hi: mk(hi), lo: mk(lo) }); } }
  function cull(cam, all) {
    pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pv); const p = cam.position;
    for (const s of sets) { let a = 0, b = 0; const A = s.hi.instanceMatrix.array, B = s.lo.instanceMatrix.array; for (const t of s.l) { if (t.gone) continue; if (!all) { sp.center.set(t.x, s.c, t.z); sp.radius = s.r + .4; if (!fr.intersectsSphere(sp)) continue; const dx = t.x - p.x, dz = t.z - p.z; if (dx * dx + dz * dz < FAST.nearModel ** 2) { A.set(t.mat, a++ * 16); continue; } } B.set(t.mat, b++ * 16); } s.hi.count = a; s.lo.count = b; s.hi.visible = a > 0; s.lo.visible = b > 0; if (a) { s.hi.instanceMatrix.clearUpdateRanges(); s.hi.instanceMatrix.addUpdateRange(0, a * 16); s.hi.instanceMatrix.needsUpdate = true; } if (b) { s.lo.instanceMatrix.clearUpdateRanges(); s.lo.instanceMatrix.addUpdateRange(0, b * 16); s.lo.instanceMatrix.needsUpdate = true; } }
  }
  function bakeShadow() { cull(sc, true); const swap = []; scene.traverse((o) => { if (o.isMesh && (o.parent === decor || o.parent === litter)) { swap.push([o, o.material]); o.material = o.isInstancedMesh ? dI : dD; } }); water.visible = sky.visible = far.visible = false; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, sc); renderer.setRenderTarget(null); for (const [o, m] of swap) o.material = m; water.visible = sky.visible = far.visible = true; }
  // ----- céu na tela: só onde nada cobre -----
  const sky = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: shared, side: THREE.BackSide, depthWrite: false, vertexShader: 'precision highp float;uniform mat4 viewMatrix,projectionMatrix;in vec3 position;out vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: `${HEAD}uniform samplerCube env;uniform vec3 sun;in vec3 d;out vec4 frag;void main(){vec3 n=normalize(d);vec3 c=texture(env,vec3(-n.x,n.yz)).rgb;float s=max(dot(n,sun),0.);c+=vec3(1.,.93,.78)*(smoothstep(.9992,.9997,s)+pow(s,48.)*.16);frag=vec4(c,1.);}` })); sky.frustumCulled = false; sky.renderOrder = 5; scene.add(sky);
  // ----- cidade ao longe -----
  const N = 110, far = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: shared, vertexShader: 'precision highp float;uniform mat4 viewMatrix,projectionMatrix;uniform vec3 cameraPosition;in vec3 position,normal;in mat4 instanceMatrix;in vec3 instanceColor;out vec3 c;out vec2 u;out float f;void main(){vec4 w=instanceMatrix*vec4(position,1.);vec3 s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));c=instanceColor*(.82+.18*abs(normal.z));u=vec2(abs(normal.x)>.5?position.z*s.z:position.x*s.x,position.y*s.y)/vec2(2.2,3.);if(abs(normal.y)>.5)u=vec2(0.);f=clamp((distance(cameraPosition,w.xyz)-38.)/150.,0.,.9);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `${HEAD}uniform vec3 fogc;in vec3 c;in vec2 u;in float f;out vec4 frag;${TONE}void main(){vec2 q=fract(u);vec3 a=c*(1.-.28*step(.25,q.x)*step(q.x,.75)*step(.3,q.y)*step(q.y,.78));frag=vec4(finish(mix(a*vec3(.86,.95,1.06),fogc*vec3(.86,.95,1.05),f*.8)),1.);}` }), N); { let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, k = new THREE.Color(), Y = new THREE.Vector3(0, 1, 0); for (let i = 0; i < N; i++) { const a = i / N * 6.283 + R() * .05, d = 74 + R() * 80, w = 9 + R() * 8; far.setMatrixAt(i, I4.compose(new THREE.Vector3(Math.sin(a) * d, 0, -4 + Math.cos(a) * d), new THREE.Quaternion().setFromAxisAngle(Y, a), new THREE.Vector3(w, 12 + (d - 74) * .16 + R() * R() * 18, w))); far.setColorAt(i, k.setHSL(.05 + R() * .55, .25, .6 + R() * .18)); } } far.frustumCulled = false; far.renderOrder = 4; scene.add(far);
  // ----- água: um reflexo pequeno, quadro sim, quadro não -----
  const W = FAST.reflectWidth, rr = new THREE.WebGLRenderTarget(W, W / 2, { type: THREE.UnsignedByteType }), rm = new THREE.Matrix4(), rc = new THREE.PerspectiveCamera(), half = 18;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(36, 36).rotateX(-Math.PI / 2), new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, uniforms: { ...shared, tex: { value: rr.texture }, tm: { value: rm }, sh: { value: C(LOOK.water.shallow) }, dp: { value: C(LOOK.water.deep) } }, vertexShader: 'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix,tm;in vec3 position;out vec3 w;out vec4 r;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;r=tm*p;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `${HEAD}uniform sampler2D tex,det;uniform float time;uniform vec3 cameraPosition,sun,sh,dp;in vec3 w;in vec4 r;out vec4 frag;${TONE}${LODO_GLSL}
    void main(){vec2 a=texture(det,w.xz*.105+time*vec2(.008,.005)).ba,b=texture(det,w.zx*.17-time*vec2(.006,.01)).ab;float d=distance(cameraPosition,w),k=1./(1.+d*.07);vec2 q=(a+b-1.)*k;vec3 n=normalize(vec3(q.x*.34,1.,q.y*.34)),v=normalize(cameraPosition-w);
      float f=.03+.97*pow(1.-max(dot(n,v),0.),4.2),e=${half.toFixed(1)}-max(abs(w.x),abs(w.z+4.));vec3 ref=texture(tex,r.xy/r.w+q*.045).rgb,body=finish(mix(sh,dp,smoothstep(.05,.9,1.-v.y))*.95*(.8+.35*texture(det,w.xz*.03).g));
      float s=pow(max(dot(reflect(-v,n),sun),0.),260.);vec3 c=mix(body,ref,min(f*1.05,.9))+vec3(1.,.9,.7)*s*1.4;float fo=smoothstep(.16,0.,e+(a.x-.5)*.14);c=mix(c,vec3(.92,.96,.95),fo*.45);float al=max(mix(.5,.95,min(f*1.6,1.)),fo*.7),m=lodoAt(w.xz+q*.12);if(m>0.){vec3 g=lodoC()*vec3(.62,.72,.5);float hi=pow(max(dot(reflect(-v,n),sun),0.),40.);vec3 s2=finish(g*(1.25+.9*max(n.y,0.))+vec3(1.,.9,.7)*hi*.12)+ref*f*.18;float ed=m*(1.-m)*4.;c=mix(c,s2,m);c=mix(c,vec3(.86,.84,.72),ed*.55);al=mix(al,1.,m);}frag=vec4(c,al);}` })); water.position.set(0, .45, -4); water.renderOrder = 6; scene.add(water);
  const pl = new THREE.Plane(), clip = new THREE.Vector4(), qv = new THREE.Vector4(), tg = new THREE.Vector3(), up = new THREE.Vector3(), rot = new THREE.Matrix4(), UP = new THREE.Vector3(); let tick = 0; const WB = new THREE.Box3(new THREE.Vector3(-18, .4, -22), new THREE.Vector3(18, .5, 14));
  function reflect(cam) {
    const y = water.position.y; rot.extractRotation(cam.matrixWorld); tg.set(0, 0, -1).applyMatrix4(rot).add(cam.position); rc.position.set(cam.position.x, 2 * y - cam.position.y, cam.position.z); up.set(0, 1, 0).applyMatrix4(rot); up.y *= -1; tg.y = 2 * y - tg.y; rc.up.copy(up); rc.lookAt(tg); rc.updateMatrixWorld(); rc.projectionMatrix.copy(cam.projectionMatrix); rm.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(rc.projectionMatrix).multiply(rc.matrixWorldInverse);
    pl.set(UP.set(0, 1, 0), -(y - .04)).applyMatrix4(rc.matrixWorldInverse); clip.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const P = rc.projectionMatrix.elements; qv.set((Math.sign(clip.x) + P[8]) / P[0], (Math.sign(clip.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); clip.multiplyScalar(2 / clip.dot(qv)); P[2] = clip.x; P[6] = clip.y; P[10] = clip.z + 1; P[14] = clip.w;
    water.visible = false; for (const s of sets) { s.a = s.hi.visible; s.b = s.lo.visible; if (!s.big) s.hi.visible = s.lo.visible = false; } for (const o of decor.children) { o.userData.m = o.material; o.material = M.mirror; } renderer.setRenderTarget(rr); renderer.clear(); renderer.render(scene, rc); renderer.setRenderTarget(null); for (const o of decor.children) o.material = o.userData.m; water.visible = true; for (const s of sets) { s.hi.visible = s.a; s.lo.visible = s.b; }
  }
  // caixas simples na mesma cor da paleta: servem de ferramenta provisória
  function boxes(list) { const P = [], K = [], Nn = [], I = []; for (const [w, h, d, x, y, z, k] of list) { const g = new THREE.BoxGeometry(w, h, d).translate(x, y, z), o = P.length / 3; for (let i = 0; i < 24; i++) { P.push(...['getX', 'getY', 'getZ'].map((f) => g.attributes.position[f](i) * 1000)); Nn.push(...['getX', 'getY', 'getZ'].map((f) => g.attributes.normal[f](i) * 127)); K.push(k, 255); } for (const i of g.index.array) I.push(i + o); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(Nn), 3, true)); g.setAttribute('ka', new THREE.BufferAttribute(new Float32Array(K), 2)); g.setIndex(I); const m = new THREE.Mesh(g, M.solo); m.frustumCulled = false; return m; }
  // ----- bordas: uma passada no fim, em 8 bits. Só suaviza onde há contraste -----
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { t: { value: null }, px: { value: new THREE.Vector2() }, fx: { value: 1 } }, vertexShader: 'in vec3 position;out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;uniform sampler2D t;uniform vec2 px;uniform float fx;in vec2 u;out vec4 o;
    float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
    void main(){vec3 m=texture(t,u).rgb;if(fx<.5){o=vec4(m,1.);return;}
      float c=L(m),nw=L(texture(t,u+px*vec2(-.5,.5)).rgb),ne=L(texture(t,u+px*.5).rgb),sw=L(texture(t,u-px*.5).rgb),se=L(texture(t,u+px*vec2(.5,-.5)).rgb),a=min(c,min(min(nw,ne),min(sw,se))),b=max(c,max(max(nw,ne),max(sw,se)));
      if(b-a<max(.035,b*.09)){o=vec4(m,1.);return;}
      vec2 d=vec2((sw+se)-(nw+ne),(nw+sw)-(ne+se));float k=1./(min(abs(d.x),abs(d.y))+max((nw+ne+sw+se)*.03,.004));d=clamp(d*k,-6.,6.)*px;
      vec3 A=.5*(texture(t,u-d*.1667).rgb+texture(t,u+d*.1667).rgb),B=A*.5+.25*(texture(t,u-d*.5).rgb+texture(t,u+d*.5).rgb);float l=L(B);o=vec4(l<a||l>b?A:B,1.);}` })), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
  let out = null, outKey = ''; const sz = new THREE.Vector2();
  function target() { renderer.getDrawingBufferSize(sz); const n = OPT.aa === 'msaa4' ? 4 : OPT.aa === 'msaa2' ? 2 : 0, k = sz.x + 'x' + sz.y + 'x' + n; if (k !== outKey) { out?.dispose(); out = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.UnsignedByteType, samples: n }); outKey = k; quad.material.uniforms.t.value = out.texture; quad.material.uniforms.px.value.set(1 / sz.x, 1 / sz.y); } quad.material.uniforms.fx.value = OPT.aa === 'fxaa' ? 1 : 0; return out; }
  return { scene, M, boxes, OPT, setGrime: (v) => { shared.grime.value = v; }, sets, geoOf, addTrash, bakeShadow, water, single: (m) => { const o = new THREE.Mesh(geoOf(pack.models[m][0]), M.solo); return o; },
    render(cam) { cam.updateMatrixWorld(); cull(cam, false);
      if (OPT.sort) for (const o of decor.children) { const s = o.geometry.boundingSphere; o.renderOrder = -2 + Math.min(.99, Math.max(0, s.center.distanceTo(cam.position) - s.radius) / 200); }
      for (const o of litter.children) o.renderOrder = OPT.sort ? -3 : 0; const sees = cam.position.y > water.position.y && (!OPT.seeWater || fr.intersectsBox(WB)); if (OPT.reflect && sees && tick++ % FAST.reflectEvery === 0) reflect(cam);  if (OPT.aa === 'nada') { renderer.render(scene, cam); return; } renderer.setRenderTarget(target()); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.render(qs, qc); } };
}
