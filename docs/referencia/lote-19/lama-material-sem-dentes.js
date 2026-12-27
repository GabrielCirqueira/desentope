// A lama nova, leve. Tudo o que e ruido e assado UMA vez numa textura (uAssado); na hora de desenhar
// cada ponto le 1 vez a textura assada e 3 vezes a mascara.
// Mascara (uMasc): r = espessura 0..1, g = molhado 0..1, b = direcao da passada, a = cordao na beirada (m)
// Assado (uAssado): r = altura (m), g e b = inclinacao em x e z, a = 0 fundo molhado .. 1 alto fosco
import * as THREE from 'three';

export const GLSL_LAMA = /* glsl */`
uniform sampler2D uMasc, uAssado; uniform float uTam, uEsp, uPasso, uBarranco;
float cobre(float t){ return smoothstep(.10,.92,t); }
vec4 mascara(vec2 p){ return texture2D(uMasc, p/uTam + .5); }
vec4 assado(vec2 p){ return texture2D(uAssado, p/uTam + .5); }
float altura(vec4 m, vec4 b){ return cobre(m.r)*b.r*uEsp + m.a*.95; }
// altura e normal com 1 leitura do assado e 3 da mascara
vec3 normalLama(vec2 p, vec4 m, vec4 b){
  vec4 mx = mascara(p+vec2(uPasso,0.)), mz = mascara(p+vec2(0.,uPasso)); float h = altura(m,b), c = cobre(m.r)*uEsp;
  return normalize(vec3(-(altura(mx,b)-h)/uPasso - c*b.g, 1., -(altura(mz,b)-h)/uPasso - c*b.b));
}
// media em volta: o barranco fica com varios pontos da malha de largura, e nao vira dente
vec4 mascaraLarga(vec2 p){ vec4 s = mascara(p)*2.; for (int i=0;i<8;i++){ float a = float(i)*.785398; vec2 d = vec2(cos(a),sin(a)); s += mascara(p+d*uBarranco*.5) + mascara(p+d*uBarranco); } return s/18.; }
float alturaLarga(vec2 p, vec4 b){ vec4 m = mascaraLarga(p); return smoothstep(.42,1.,m.r)*b.r*uEsp + m.a*.6; }
vec3 corLama(float alto){ return mix(vec3(.030,.0155,.0075), vec3(.098,.052,.024), alto); }`;

// assa altura, inclinacao e cor. Roda so quando o jogo abre.
export const FRAG_ASSA = /* glsl */`
precision highp float; varying vec2 vUv; uniform sampler2D uRuido; uniform float uTam;
float h(vec2 p){ return max(.004, .075*(.45+1.05*texture2D(uRuido,p*.085).r) + .030*(texture2D(uRuido,p*.31+.37).g-.35) + .0035*texture2D(uRuido,p*1.15).b); }
void main(){ vec2 p=(vUv-.5)*uTam; float e=.03, alto = smoothstep(.25,.80, texture2D(uRuido,p*.31+.37).g*.75 + texture2D(uRuido,p*1.15).b*.25);
  gl_FragColor = vec4(h(p), (h(p+vec2(e,0.))-h(p-vec2(e,0.)))/(2.*e), (h(p+vec2(0.,e))-h(p-vec2(0.,e)))/(2.*e), alto); }`;

const junto = (s, a, b) => { if (!s.includes(a)) throw new Error('trecho nao achado: ' + a); return s.replace(a, b); };
const VARY = '#include <common>\nvarying vec2 vChao;';

export function materialDaLama(U, alturaDaAgua) {
  const m = new THREE.MeshStandardMaterial({ roughness: .5, metalness: 0 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uAgua: alturaDaAgua });
    s.vertexShader = junto(junto(s.vertexShader, '#include <common>', VARY + 'uniform float uAgua;' + GLSL_LAMA),
      '#include <begin_vertex>', `vec3 transformed = position; vChao = position.xz; vec2 pV = position.xz; float hL = alturaLarga(pV, assado(pV)); transformed.y = uAgua - .004 + hL;`);
    let f = junto(s.fragmentShader, '#include <common>', VARY + 'vec4 mL, bL;' + GLSL_LAMA);
    f = junto(f, '#include <color_fragment>', `mL = mascara(vChao); bL = assado(vChao); float hL = altura(mL,bL); if (mL.r < .35 && mL.a < .012) discard;
      diffuseColor.rgb = corLama(bL.a)*mix(.45, 1., smoothstep(.005,.055,hL));`);
    f = junto(f, '#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.27,.60,bL.a);');
    f = junto(f, '#include <normal_fragment_maps>', 'float e2=.05, h0=alturaLarga(vChao,bL); vec3 nL=normalize(vec3((h0-alturaLarga(vChao+vec2(e2,0.),bL))/e2-bL.g*uEsp*cobre(mL.r),1.,(h0-alturaLarga(vChao+vec2(0.,e2),bL))/e2-bL.b*uEsp*cobre(mL.r))); normal = normalize((viewMatrix * vec4(nL, 0.)).xyz);');
    s.fragmentShader = f;
  };
  return m;
}

const LUZ_DE_BLOCO = /* glsl */`uniform vec3 uBrilho[6]; float luzDeBloco(vec2 p){ float l=0.; for (int i=0;i<6;i++){ vec3 b=uBrilho[i]; vec2 d=p-b.xy, q=abs(d);
  float x = d.x+d.y*.6-mix(-1.,1.,b.z); l += step(max(q.x,q.y),.5)*exp(-x*x*38.)*(1.-b.z); } return l; }`;

export function materialDoPiso(U, mapa, brilhos) {
  const m = new THREE.MeshStandardMaterial({ map: mapa, roughness: .8, metalness: 0 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uBrilho: { value: brilhos } });
    s.vertexShader = junto(junto(s.vertexShader, '#include <common>', VARY), '#include <begin_vertex>', '#include <begin_vertex>\nvChao = position.xz;');
    let f = junto(s.fragmentShader, '#include <common>', VARY + 'float pelic; vec4 mL;' + GLSL_LAMA + LUZ_DE_BLOCO);
    f = junto(f, '#include <map_fragment>', `#include <map_fragment>
      mL = mascara(vChao); pelic = smoothstep(.02,.18,mL.r)*(1.-smoothstep(.2,.5,mL.r))*.6;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16,.088,.040), pelic);
      float som = cobre(mascara(vChao+vec2(.06,-.04)).r)*(1.-cobre(mL.r)); // sombra da beirada no piso limpo
      diffuseColor.rgb *= (1. - .55*som)*(1. - .58*smoothstep(0.,.7,mL.g));`);
    f = junto(f, '#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.78,.16,mL.g);');
    f = junto(f, '#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(.75,.71,.60)*luzDeBloco(vChao);');
    s.fragmentShader = f;
  };
  return m;
}

// Leve: piso, lama e agua num desenho so. Sem malha, sem sombra, sem reflexo de ambiente.
export const materialLeve = (U, mapa, brilhos) => new THREE.ShaderMaterial({ uniforms: { ...U, uMapa: { value: mapa }, uBrilho: { value: brilhos }, uRep: { value: mapa.repeat.x } },
  vertexShader: 'varying vec2 vChao; varying vec2 vUv; void main(){ vChao=position.xz; vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec2 vChao; varying vec2 vUv; uniform sampler2D uMapa; uniform float uRep;` + GLSL_LAMA + LUZ_DE_BLOCO + `
  void main(){ const vec3 sol=vec3(.586,.651,-.482); vec4 mL=mascara(vChao)*step(max(abs(vChao.x),abs(vChao.y)),uTam*.5-.05), bL=assado(vChao); vec3 v=cameraPosition-vec3(vChao.x,0.,vChao.y); float dist=length(v); v/=dist;
    float c=smoothstep(.35,.55,mL.r); vec3 n=normalLama(vChao,mL,bL); n=normalize(mix(vec3(0.,1.,0.),n,max(c,step(.01,mL.a)))); vec3 mv=normalize(v+sol); float brilho=max(0.,dot(n,mv));
    vec3 piso=texture2D(uMapa,vUv*uRep).rgb*(1.-.5*smoothstep(0.,.7,mL.g)); piso*=1.-.55*smoothstep(.3,.6,mascara(vChao+vec2(.07,-.05)).r)*(1.-c);
    piso=mix(piso,vec3(.16,.088,.04),smoothstep(.02,.2,mL.r)*(1.-c)*.5); piso=piso*1.05+mL.g*pow(brilho,60.)*.5+mL.g*.07;
    vec3 lama=corLama(bL.a)*(.55+2.*max(0.,dot(n,sol)))+pow(brilho,mix(60.,18.,bL.a))*mix(.55,.10,bL.a);
    vec3 cor=mix(piso,lama,max(c,smoothstep(.01,.03,mL.a)))+vec3(.75,.71,.60)*luzDeBloco(vChao); cor=mix(cor,vec3(.60,.49,.33),smoothstep(12.,26.,dist)); gl_FragColor=vec4(cor,1.);
    #include <colorspace_fragment>
  }` });

// o monte de lama que o Escovao empurra: um rolo so, dentro da largura da borracha
export function materialDoRolo(ruido, R, leve) {
  const m = leve ? new THREE.MeshLambertMaterial() : new THREE.MeshStandardMaterial({ roughness: .42 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, R, { uRuido: { value: ruido } });
    const g = `uniform float uCheio, uGiro, uLarg; varying float vAlto; uniform sampler2D uRuido;
    vec3 rolo(vec2 uv){ float a = uv.y*3.14159265, x = uv.x*2.-1.; float ponta = pow(max(0.,1.-x*x*x*x),.5);
      float n = texture2D(uRuido, vec2(uv.x*uLarg*.30, (a+uGiro)*.11)).g, k = texture2D(uRuido, vec2(uv.x*uLarg*.85+.2, (a+uGiro)*.28)).r; vAlto = n;
      float r = (.025 + .235*uCheio)*ponta*(.62 + .55*n + .28*k);
      return vec3(x*uLarg*.5*(.97+.05*n), sin(a)*r*.92, -(1.-cos(a))*r*1.05); }`;
    s.vertexShader = junto(junto(junto(s.vertexShader, '#include <common>', '#include <common>\n' + g),
      '#include <beginnormal_vertex>', `vec2 e1=vec2(.008,0.), e2=vec2(0.,.04); vec3 rP = rolo(uv), objectNormal = normalize(cross(rolo(uv+e1)-rP, rolo(uv+e2)-rP)); rolo(uv);`),
      '#include <begin_vertex>', 'vec3 transformed = rP;');
    s.fragmentShader = junto(junto(s.fragmentShader, '#include <common>', '#include <common>\nvarying float vAlto;'), '#include <color_fragment>',
      'diffuseColor.rgb = mix(vec3(.034,.018,.009), vec3(.105,.056,.026), smoothstep(.25,.75,vAlto));');
  };
  return m;
}

// passada do Escovao na mascara: roda na placa de video, uma vez por quadro
export const FRAG_PASSADA = /* glsl */`
precision highp float; varying vec2 vUv; uniform sampler2D uAntes, uRuido; uniform float uTam, uDt, uMeia, uTira, uCordao, uAnda; uniform vec2 uPos, uDir;
void main(){
  vec4 m = texture2D(uAntes, vUv); vec2 p = (vUv-.5)*uTam, q = p-uPos; float f = dot(q,uDir), s = dot(q, vec2(-uDir.y,uDir.x));
  m.g = max(0., m.g - uDt/4.);
  m.a = max(0., m.a - uDt*mix(.12,.012, smoothstep(.2,.5,m.r))); // o cordao some rapido no limpo
  if (uAnda > 0. && f > -uAnda-.05 && f < .09 && abs(s) < uMeia+.32) {
    float n = texture2D(uRuido, p*.8).b, k = (1.-smoothstep(uMeia-.055, uMeia+.02, abs(s)+.035*(n-.5)))*(1.-smoothstep(.0,.09,f));
    // forca cheia limpa de uma vez e deixa barranco inclinado; forca menor tira aos poucos
    m.r = uTira >= 1. ? min(m.r, 1.-k) : max(0., m.r - uTira*k);
    if (k > .5) { m.g = 1.; m.b = fract(atan(uDir.y,uDir.x)/3.14159265+1.); m.a *= 1.-k; }
    float lado = smoothstep(uMeia-.03, uMeia+.11, abs(s))*(1.-smoothstep(uMeia+.11, uMeia+.30, abs(s)));
    m.a = min(.060, m.a + lado*uCordao*uAnda*(.5+n));
  }
  // fiapo: tira fina entre duas faixas limpas (menos de 20 cm) escorre sozinha
  if (m.r > 0.) { float e = .11/uTam; vec4 vz = vec4(texture2D(uAntes,vUv+vec2(e,0.)).r, texture2D(uAntes,vUv-vec2(e,0.)).r, texture2D(uAntes,vUv+vec2(0.,e)).r, texture2D(uAntes,vUv-vec2(0.,e)).r);
    if (max(vz.x,vz.y) < .2 || max(vz.z,vz.w) < .2) { m.r = max(0., m.r-uDt*1.6); m.g = max(m.g,.6); m.a = max(0., m.a-uDt*.12); } }
  gl_FragColor = m;
}`;
