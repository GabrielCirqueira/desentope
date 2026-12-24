// Visual da praça: tudo o que muda a aparência fica aqui, com os números juntos em LOOK.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

export const LOOK = {
  sun: { azimuth: -52, elevation: 34, color: '#ffe0b0', power: 4.2 },
  sky: { top: '#2f7fd6', mid: '#86c3ee', horizon: '#f4e3c8', cloud: '#ffffff', cloudShade: '#a9b9d2', cover: 0.56 },
  hemi: { sky: '#a8cdf5', ground: '#b59a78', power: 0.55 },
  envPower: 0.62, exposure: 0.86,
  fog: { color: '#cfe0ea', near: 38, far: 190 },
  shadow: { size: 4096, halfMeters: 40, bias: -0.0009, normalBias: 0.06, radius: 2.2 },
  ao: { radius: 0.55, strength: 1.0 },
  bloom: { strength: 0.16, radius: 0.5, threshold: 0.92 },
  grade: { saturation: 1.1, contrast: 1.05, vignette: 0.16 },
  water: { shallow: '#6fa79a', deep: '#2f5f63', ripple: 0.035, scale: 0.55 },
};

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
`;
export const time = { value: 0 };
export const sunDir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - LOOK.sun.elevation), THREE.MathUtils.degToRad(LOOK.sun.azimuth));

// ---------- céu ----------
export function createSky() {
  const c = (h) => new THREE.Color(h);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { time, sun: { value: sunDir }, top: { value: c(LOOK.sky.top) }, mid: { value: c(LOOK.sky.mid) }, hor: { value: c(LOOK.sky.horizon) }, cl: { value: c(LOOK.sky.cloud) }, cs: { value: c(LOOK.sky.cloudShade) }, cover: { value: LOOK.sky.cover } },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `uniform float time,cover;uniform vec3 sun,top,mid,hor,cl,cs;varying vec3 d;${NOISE}
    void main(){vec3 n=normalize(d);float y=max(n.y,0.);
      vec3 c=mix(hor,mid,smoothstep(0.,.22,y));c=mix(c,top,smoothstep(.16,.85,y));
      float s=max(dot(n,sun),0.);c+=vec3(1.,.72,.4)*(pow(s,8.)*.22+pow(s,64.)*.35);
      vec2 p=n.xz/(n.y+.16)*1.15+time*.004;
      float a=fbm(p*1.3),b=fbm(p*1.3+sun.xz*.16);
      float k=smoothstep(1.-cover,1.-cover+.13,a)*smoothstep(.02,.2,n.y);
      vec3 cc=mix(cl*1.08,cs,clamp((b-1.+cover)*3.2,0.,1.));cc+=vec3(1.,.8,.55)*pow(s,6.)*.3;
      c=mix(c,cc,k*.92);c+=vec3(1.,.9,.7)*smoothstep(.9994,.9998,s)*8.*(1.-k);
      gl_FragColor=vec4(c,1.);}`,
  });
  const o = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), m); o.frustumCulled = false; o.renderOrder = -10; return o;
}

// ---------- material único da praça ----------
// kind = número da cor na paleta. O detalhe nasce no shader, sem textura nova.
export function createSurface({ sway = false, detail = true } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: LOOK.envPower });
  m.onBeforeCompile = (s) => {
    s.uniforms.time = time; s.uniforms.sunW = { value: sunDir };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 surf;varying vec4 vS;varying vec3 vW;varying vec3 vN;uniform float time;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vS=surf;vec4 ww=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        ww=instanceMatrix*ww;
        #endif
        ww=modelMatrix*ww;vW=ww.xyz;
        #ifdef USE_INSTANCING
        vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal);
        #else
        vN=normalize(mat3(modelMatrix)*objectNormal);
        #endif
        ${sway ? 'if(surf.w>26.5&&surf.w<30.5){float a=smoothstep(.8,4.,ww.y);transformed+=vec3(sin(time*1.3+ww.x*.8+ww.z*.6),sin(time*2.1+ww.x*1.7)*.35,cos(time*1.1+ww.z*.9))*.045*a+sin(time*5.+ww.x*9.+ww.y*7.)*.006*a;}' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vS;varying vec3 vW;varying vec3 vN;uniform float time;uniform vec3 sunW;${NOISE}
      float gKind;vec3 gGlow;
      float joint(vec2 p,float w){vec2 g=abs(fract(p-.5)-.5)/max(fwidth(p),1e-4);float d=min(g.x,g.y);return 1.-smoothstep(w,w+1.,d);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        gKind=floor(vS.w+.5);gGlow=diffuseColor.rgb*vS.z*2.2;
        ${detail ? `
        float up=smoothstep(.7,.95,vN.y);
        vec2 wall=abs(vN.x)>abs(vN.z)?vW.zy:vW.xy;
        // piso: placas de meio metro, tom de cada uma e manchas grandes
        if((gKind<5.5||gKind==55.||gKind==56.)&&up>.5){
          vec2 q=vW.xz*2.;q.x+=mod(floor(q.y),2.)*.5;float r=h21(floor(q));float fade=1.-smoothstep(10.,34.,distance(cameraPosition,vW));
          diffuseColor.rgb*=1.+(r-.5)*.2*mix(.35,1.,fade);
          diffuseColor.rgb*=1.-joint(q,.6)*.3*fade;
          diffuseColor.rgb*=.86+.26*fbm(vW.xz*.55);diffuseColor.rgb*=1.+(vn(vW.xz*38.)-.5)*.1*fade;}
        // parede: reboco, sujeira embaixo e escorrido
        if(gKind>77.5&&gKind<80.5){float n=fbm(wall*1.1);diffuseColor.rgb*=.88+.24*n;diffuseColor.rgb*=1.-.16*smoothstep(.45,.75,vn(vec2(wall.x*3.,wall.y*.25)))*smoothstep(3.,9.,vW.y);
          vec2 bk=floor(vec2(vW.x,vW.z)/12.+.5);diffuseColor.rgb*=1.+(h21(bk+3.)-.5)*.14;}
        // janela: cada vidro com um tom; alguns com cortina ou luz
        if(gKind==53.){vec2 id=floor(wall*vec2(1.,.75));float r=h21(id+floor(vW.xz*.05));
          diffuseColor.rgb=mix(vec3(.05,.09,.13),vec3(.16,.26,.33),r);
          if(r>.8)diffuseColor.rgb=vec3(.62,.56,.46)*(.8+.2*step(.5,fract(wall.x*7.)));
          if(r<.13)gGlow=vec3(1.,.72,.36)*.55;}
        // folhagem: luz passando por dentro
        if(gKind>26.5&&gKind<30.5){vec3 v=normalize(vW-cameraPosition);float t=pow(max(dot(v,sunW),0.),3.);diffuseColor.rgb*=.85+.3*vn(vW.xz*3.+vW.y*2.);gGlow+=diffuseColor.rgb*(t*.7+.06);}
        // molhado perto da água
        float wet=(1.-smoothstep(.45,.72,vW.y+(vn(vW.xz*3.)-.5)*.16));diffuseColor.rgb*=mix(1.,.62,wet);` : 'float wet=0.;'}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(vS.x,min(vS.x,.28),wet);if(gKind==53.)roughnessFactor=.07;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vS.y*.8;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gGlow;');
  };
  m.customProgramCacheKey = () => 'praca' + sway + detail; return m;
}

// ---------- água com reflexo ----------
export function createWater(size, center, renderer, resolution = 1024) {
  const rt = new THREE.WebGLRenderTarget(resolution, resolution / 2, { type: THREE.HalfFloatType, samples: 2 });
  const mat = new THREE.Matrix4(), cam = new THREE.PerspectiveCamera(), W = LOOK.water;
  const m = new THREE.ShaderMaterial({
    transparent: true, fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { shallow: { value: new THREE.Color(W.shallow) }, deep: { value: new THREE.Color(W.deep) }, ripple: { value: W.ripple }, scale: { value: W.scale }, half_: { value: size / 2 }, ctr: { value: new THREE.Vector2(center.x, center.z) }, reflectOn: { value: 1 } }]),
    vertexShader: `uniform mat4 tm;varying vec4 r;varying vec3 w;
      #include <fog_pars_vertex>
      void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;r=tm*p;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform sampler2D tex;uniform float time,ripple,scale,half_,reflectOn;uniform vec3 shallow,deep,sun;uniform vec2 ctr;varying vec4 r;varying vec3 w;
      #include <fog_pars_fragment>
      ${NOISE}
      float H(vec2 p){return vn(p*1.7+time*.35)+vn(p*3.1-time*.42)*.5+vn(p*7.+time*.8)*.16;}
      void main(){vec2 p=w.xz*scale*2.;float e=.06,d=distance(cameraPosition,w),k=1./(1.+d*.07);
        vec3 n=normalize(vec3((H(p-vec2(e,0))-H(p+vec2(e,0)))*k*.55,1.,(H(p-vec2(0,e))-H(p+vec2(0,e)))*k*.55));
        vec3 v=normalize(cameraPosition-w);float f=.03+.97*pow(1.-max(dot(n,v),0.),4.2);
        vec2 uv=r.xy/r.w+n.xz*ripple*1.6;vec3 rd=reflect(-v,n);vec3 ref=mix(mix(vec3(.62,.66,.62),vec3(.2,.45,.75),smoothstep(.0,.6,rd.y)),texture2D(tex,uv).rgb,reflectOn);
        float edge=half_-max(abs(w.x-ctr.x),abs(w.z-ctr.y));
        vec3 body=mix(shallow,deep,smoothstep(.05,.9,1.-v.y));body*=.82+.3*fbm(w.xz*.35);
        float s=pow(max(dot(reflect(-v,n),sun),0.),420.);
        vec3 c=mix(body*.62,ref,clamp(f*1.05,0.,.9))+vec3(1.,.86,.62)*s*5.;
        float foam=smoothstep(.16,.0,edge+(vn(w.xz*5.+time*.4)-.5)*.16);c=mix(c,vec3(.86,.93,.92),foam*.5);
        float a=mix(.62,.97,clamp(f*1.6,0.,1.));gl_FragColor=vec4(c,max(a,foam*.7));
        #include <fog_fragment>
      }`,
  });
  Object.assign(m.uniforms, { time, sun: { value: sunDir }, tex: { value: rt.texture }, tm: { value: mat } });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), m); o.position.set(center.x, center.y, center.z);
  const plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4(), vp = new THREE.Vector3(), tg = new THREE.Vector3(), up = new THREE.Vector3(), rot = new THREE.Matrix4();
  o.reflect = (scene, main) => {
    const y = o.position.y; main.updateMatrixWorld(); vp.setFromMatrixPosition(main.matrixWorld); rot.extractRotation(main.matrixWorld);
    tg.set(0, 0, -1).applyMatrix4(rot).add(vp); cam.position.set(vp.x, 2 * y - vp.y, vp.z); up.set(0, 1, 0).applyMatrix4(rot); up.y *= -1; tg.y = 2 * y - tg.y; cam.up.copy(up); cam.lookAt(tg);
    cam.far = main.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(main.projectionMatrix);
    mat.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    plane.set(new THREE.Vector3(0, 1, 0), -(y - .04)).applyMatrix4(cam.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const P = cam.projectionMatrix.elements; q.x = (Math.sign(clip.x) + P[8]) / P[0]; q.y = (Math.sign(clip.y) + P[9]) / P[5]; q.z = -1; q.w = (1 + P[10]) / P[14]; clip.multiplyScalar(2 / clip.dot(q));
    P[2] = clip.x; P[6] = clip.y; P[10] = clip.z + 1; P[14] = clip.w;
    const old = renderer.getRenderTarget(), sh = renderer.shadowMap.autoUpdate; o.visible = false; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(old); renderer.shadowMap.autoUpdate = sh; o.visible = true;
  };
  return o;
}

// ---------- luz ----------
export function addLights(scene, renderer, center) {
  const S = LOOK.shadow, sun = new THREE.DirectionalLight(LOOK.sun.color, LOOK.sun.power), hemi = new THREE.HemisphereLight(LOOK.hemi.sky, LOOK.hemi.ground, LOOK.hemi.power);
  sun.position.copy(sunDir).multiplyScalar(80).add(center); sun.target.position.copy(center); sun.castShadow = true;
  sun.shadow.mapSize.set(S.size, S.size); Object.assign(sun.shadow.camera, { left: -S.halfMeters, right: S.halfMeters, top: S.halfMeters, bottom: -S.halfMeters, near: 1, far: 190 }); sun.shadow.bias = S.bias; sun.shadow.normalBias = S.normalBias; sun.shadow.radius = S.radius;
  scene.add(sun, sun.target, hemi);
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(); es.add(createSky());
  const g = new THREE.Mesh(new THREE.CircleGeometry(9, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#a99c86' })); g.position.y = -.6; es.add(g);
  scene.environment = pm.fromScene(es, .02).texture; scene.fog = new THREE.Fog(LOOK.fog.color, LOOK.fog.near, LOOK.fog.far); return { sun, hemi };
}

// ---------- acabamento da imagem ----------
export function createPost(renderer, scene, camera, w, h, { ao = true, bloom = true, samples = 4 } = {}) {
  const c = new EffectComposer(renderer, new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples })); c.addPass(new RenderPass(scene, camera));
  if (ao) { const g = new GTAOPass(scene, camera, w, h); g.updateGtaoMaterial({ radius: LOOK.ao.radius, distanceExponent: 1.4, thickness: 1, scale: 1.1, samples: 12, screenSpaceRadius: false }); g.blendIntensity = LOOK.ao.strength; c.addPass(g); }
  if (bloom) c.addPass(new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), LOOK.bloom.strength, LOOK.bloom.radius, LOOK.bloom.threshold));
  c.addPass(new OutputPass());
  const G = LOOK.grade; c.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: G.saturation }, con: { value: G.contrast }, vig: { value: G.vignette } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D tDiffuse;uniform float sat,con,vig;varying vec2 u;void main(){vec3 c=texture2D(tDiffuse,u).rgb;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=(c-.5)*con+.5;vec2 d=u-.5;c*=1.-vig*smoothstep(.2,.75,dot(d,d)*2.);gl_FragColor=vec4(c,1.);}' }));
  return c;
}
