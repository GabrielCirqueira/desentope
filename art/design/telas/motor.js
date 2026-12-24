// Mostra as telas exportadas do Claude Design sem depender de nada de fora.
// Só serve para consulta: o jogo NÃO usa este arquivo.
class DCLogic {
  constructor(p) { this.props = p || {}; this.state = {}; }
  setState(s) { Object.assign(this.state, typeof s === 'function' ? s(this.state) : s); desenha(); }
  forceUpdate() { desenha(); }
}
let peca, raiz, modelo;
const pega = (v, k) => { k = k.trim(); return k === 'true' ? true : k === 'false' ? false : k.split('.').reduce((a, b) => (a == null ? a : a[b]), v); };
const troca = (t, v) => t.replace(/\{\{([^}]+)\}\}/g, (_, k) => pega(v, k) ?? '');
function lista(nos, v) { // achata sc-if e sc-for
  const r = [];
  for (const n of nos) {
    if (n.nodeType === 3) { r.push([n, v]); continue; }
    if (n.nodeType !== 1 || n.localName === 'helmet') continue;
    const at = (a) => n.getAttribute(a).slice(2, -2);
    if (n.localName === 'sc-if') { if (pega(v, at('value'))) r.push(...lista(n.childNodes, v)); }
    else if (n.localName === 'sc-for') (pega(v, at('list')) || []).forEach((x, i) => r.push(...lista(n.childNodes, { ...v, [n.getAttribute('as')]: x, $index: i })));
    else r.push([n, v]);
  }
  return r;
}
function aplica(pai, nos, v) { // atualiza no lugar, para não perder arrasto nem foco
  const novos = lista(nos, v);
  novos.forEach(([n, vv], i) => {
    let e = pai.childNodes[i];
    if (!e || e.__n !== n) { const c = n.nodeType === 3 ? document.createTextNode('') : n.cloneNode(false); c.__n = n; e ? pai.replaceChild(c, e) : pai.append(c); e = c; e.__novo = true; }
    if (n.nodeType === 3) { const t = troca(n.data, vv); if (e.data !== t) e.data = t; return; }
    for (const a of n.attributes) {
      const m = a.value.match(/^\{\{([^}]+)\}\}$/);
      if (!a.value.includes('{{')) continue;
      const x = m ? pega(vv, m[1]) : troca(a.value, vv);
      if (a.name === 'ref') { e.removeAttribute('ref'); if (e.__novo && x) x(e); }
      else if (a.name.startsWith('on')) {
        const ev = a.name === 'onchange' ? 'input' : a.name.slice(2); e.removeAttribute(a.name); e.__f ??= {};
        if (!(ev in e.__f)) e.addEventListener(ev, (q) => e.__f[ev]?.(q)); e.__f[ev] = x;
      } else if (x === false || x == null) e.removeAttribute(a.name);
      else { if (e.getAttribute(a.name) !== String(x)) e.setAttribute(a.name, x === true ? '' : x); if (a.name === 'value' && e.value !== String(x)) e.value = x; }
    }
    e.__novo = false; aplica(e, n.childNodes, vv);
  });
  while (pai.childNodes.length > novos.length) pai.lastChild.remove();
}
function desenha() { if (peca) aplica(raiz, modelo.childNodes, peca.renderVals()); }
function comeca(Classe, w, h) {
  const x = document.querySelector('x-dc'); modelo = x.cloneNode(true); raiz = document.createElement('div'); x.replaceWith(raiz);
  peca = window.peca = new Classe({}); desenha(); peca.componentDidMount?.();
  if (new URLSearchParams(location.search).has('1x')) return;
  const cabe = () => { const k = Math.min(1, innerWidth / w, innerHeight / h); raiz.style.cssText = 'width:' + w + 'px;transform-origin:0 0;transform:scale(' + k + ')'; };
  addEventListener('resize', cabe); cabe();
}
