/* 2026-12-09: 다크 광고 페이지(/, /agency)용 작은 실행기.
   Claude 디자인 캔버스(.dc.html)의 템플릿({{값}}, sc-for, sc-if, dc-import)을 그대로 그려 준다.
   원본: tools/expo/src/*.dc.html → python3 tools/expo/build.py 로 index.html · agency/index.html 생성. */
(function (root) {
  'use strict';
  var SVGNS = 'http://www.w3.org/2000/svg';
  var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, source: 1, track: 1, wbr: 1 };
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var WHOLE = /^\{\{\s*([^}]+?)\s*\}\}$/;

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (p) {
    if (typeof p === 'function') p = p(this.state, this.props);
    this.state = Object.assign({}, this.state, p);
    if (this._queue) this._queue();
  };

  function lookup(expr, scope) {
    expr = expr.trim();
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (expr === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return +expr;
    var q = /^(['"])(.*)\1$/.exec(expr);
    if (q) return q[2];
    var parts = expr.split('.'), v, found = false;
    for (var i = scope.length - 1; i >= 0; i--) {
      var s = scope[i];
      if (s != null && Object.prototype.hasOwnProperty.call(Object(s), parts[0])) { v = s[parts[0]]; found = true; break; }
    }
    if (!found) return undefined;
    for (var j = 1; j < parts.length && v != null; j++) v = v[parts[j]];
    return v;
  }
  function value(raw, scope) {
    var w = WHOLE.exec(raw);
    if (w) return lookup(w[1], scope);
    if (raw.indexOf('{{') < 0) return raw;
    return raw.replace(HOLE, function (_, e) { var v = lookup(e, scope); return v == null ? '' : String(v); });
  }
  function attr(node, name) { for (var i = 0; i < node.a.length; i++) if (node.a[i][0] === name) return node.a[i][1]; return null; }

  /* 템플릿 → 가상 노드. sc-for · sc-if · dc-import 는 묶음(f)으로 남겨, 열리고 닫혀도 뒤쪽 요소가 다시 만들어지지 않게 한다 */
  function render(nodes, scope, comps, svg) {
    var out = [];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (typeof n === 'string') { out.push({ k: 't', v: n.indexOf('{{') < 0 ? n : value(n, scope) }); continue; }
      if (n.t === 'sc-for') {
        var list = value(attr(n, 'list') || '', scope) || [], as = attr(n, 'as') || 'item', items = [];
        for (var x = 0; x < list.length; x++) { var b = {}; b[as] = list[x]; items.push({ k: 'f', kids: render(n.c, scope.concat([b]), comps, svg) }); }
        out.push({ k: 'f', kids: items });
        continue;
      }
      if (n.t === 'sc-if') { out.push({ k: 'f', kids: value(attr(n, 'value') || '', scope) ? render(n.c, scope, comps, svg) : [] }); continue; }
      if (n.t === 'dc-import') {
        var comp = comps[attr(n, 'name')], props = {};
        if (!comp) { out.push({ k: 'f', kids: [] }); continue; }
        n.a.forEach(function (p) { if (p[0] !== 'name' && p[0].indexOf('hint-') !== 0) props[p[0]] = value(p[1], scope); });
        out.push({ k: 'f', kids: render(comp.tree, [new comp.cls(props).renderVals()], comps, svg) });
        continue;
      }
      var inSvg = svg || n.t === 'svg', at = {}, on = {};
      for (var a = 0; a < n.a.length; a++) {
        var nm = n.a[a][0];
        if (nm.indexOf('hint-') === 0) continue;
        var v = value(n.a[a][1], scope);
        if (nm.slice(0, 2) === 'on' && typeof v === 'function') on[nm] = v;
        else if (typeof v !== 'function' && (v === null || typeof v !== 'object')) at[nm] = v;
      }
      out.push({ k: 'e', tag: n.t, svg: inSvg, at: at, on: on, kids: render(n.c, scope, comps, inSvg) });
    }
    return out;
  }

  /* 미리 그린 HTML (검색로봇·자바스크립트 없는 환경용) */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function escA(s) { return esc(s).replace(/"/g, '&quot;'); }
  function html(vs) {
    return vs.map(function (v) {
      if (v.k === 't') return esc(v.v == null ? '' : v.v);
      if (v.k === 'f') return html(v.kids);
      var s = '<' + v.tag;
      for (var k in v.at) { var x = v.at[k]; if (x === false || x == null) continue; s += x === true ? ' ' + k : ' ' + k + '="' + escA(x) + '"'; }
      s += '>';
      if (VOID[v.tag] && !v.svg) return s;
      return s + html(v.kids) + '</' + v.tag + '>';
    }).join('');
  }

  /* 화면에 붙이고, 바뀐 부분만 고친다 */
  function setA(el, k, x) {
    if (x === false || x == null) { el.removeAttribute(k); return; }
    var s = x === true ? '' : String(x);
    if (el.getAttribute(k) !== s) el.setAttribute(k, s);
  }
  function create(v) {
    if (v.k === 't') return (v.el = document.createTextNode(v.v == null ? '' : v.v));
    if (v.k === 'f') {
      var fr = document.createDocumentFragment();
      v.kids.forEach(function (c) { fr.appendChild(create(c)); });
      fr.appendChild(v.end = document.createComment(''));
      return fr;
    }
    var el = v.svg ? document.createElementNS(SVGNS, v.tag) : document.createElement(v.tag);
    for (var k in v.at) setA(el, k, v.at[k]);
    for (var e in v.on) el[e] = v.on[e];
    v.kids.forEach(function (c) { el.appendChild(create(c)); });
    return (v.el = el);
  }
  function first(v) { return v.k === 'f' ? (v.kids.length ? first(v.kids[0]) : v.end) : v.el; }
  function drop(v) {
    if (v.k === 'f') { v.kids.forEach(drop); if (v.end && v.end.parentNode) v.end.parentNode.removeChild(v.end); return; }
    if (v.el && v.el.parentNode) v.el.parentNode.removeChild(v.el);
  }
  function patch(parent, olds, news, endRef) {
    for (var i = 0; i < news.length; i++) {
      var o = olds[i], n = news[i];
      if (!o) { parent.insertBefore(create(n), endRef || null); continue; }
      if (o.k !== n.k || (n.k === 'e' && (o.tag !== n.tag || o.svg !== n.svg))) { parent.insertBefore(create(n), first(o)); drop(o); continue; }
      if (n.k === 'f') { n.end = o.end; patch(parent, o.kids, n.kids, o.end); continue; }
      n.el = o.el;
      if (n.k === 't') { if (o.v !== n.v) n.el.nodeValue = n.v == null ? '' : n.v; continue; }
      var k;
      for (k in n.at) if (n.at[k] !== o.at[k]) setA(n.el, k, n.at[k]);
      for (k in o.at) if (!(k in n.at)) n.el.removeAttribute(k);
      for (k in n.on) n.el[k] = n.on[k];
      for (k in o.on) if (!(k in n.on)) n.el[k] = null;
      patch(n.el, o.kids, n.kids, null);
    }
    for (var j = news.length; j < olds.length; j++) drop(olds[j]);
  }

  function mount(el, Cls, tree, comps) {
    var inst = new Cls({}), cur = [], pending = false;
    function draw() { pending = false; var next = render(tree, [inst.renderVals()], comps, false); patch(el, cur, next, null); cur = next; }
    inst._queue = function () { if (!pending) { pending = true; Promise.resolve().then(draw); } };
    while (el.firstChild) el.removeChild(el.firstChild);
    draw();
    if (inst.componentDidMount) inst.componentDidMount();
    if (typeof document !== 'undefined') document.documentElement.classList.remove('jpin');
    return inst;
  }
  function prerender(Cls, tree, comps) { return html(render(tree, [new Cls({}).renderVals()], comps, false)); }

  var api = { DCLogic: DCLogic, mount: mount, prerender: prerender };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.DCLite = api;
  root.DCLogic = DCLogic;
})(typeof globalThis !== 'undefined' ? globalThis : this);
