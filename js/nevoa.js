// Troca de fotos em neblina: WebGL puro, sem biblioteca. Sem WebGL, devolve null e quem chama usa as fotos normais.
const V = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const F = `precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec4 ca,cb;uniform float p,t,asp,ini;uniform vec2 m;uniform vec3 fa,fb;uniform vec2 fogo,solta;
float h(vec2 q){q=fract(q*vec2(123.34,345.45));q+=dot(q,q+34.345);return fract(q.x*q.y);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb5(vec2 q){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(q);q=mat2(1.6,1.2,-1.2,1.6)*q+3.1;a*=.5;}return s;}
vec3 le(sampler2D T,vec4 c,vec2 u,float fg){vec2 w=(u-.5)*.965+.5+m*.012;vec2 k=w*c.xy+c.zw;vec3 x=texture2D(T,k).rgb;
 if(fg>0.){float q=smoothstep(.55,.95,x.r)*smoothstep(.18,.5,x.r-x.b)*fg;float o=n(vec2(u.x*26.,u.y*14.-t*3.2))-.5;x=mix(x,texture2D(T,k+vec2(o*.016,o*.022)*q).rgb,q);x*=1.+q*(n(vec2(t*4.,3.))-.5)*.35;x+=vec3(.10,.045,.01)*fg*(n(vec2(t*2.6,9.))-.4)*(1.-length(u-vec2(.45,.35)));}return x;}
void main(){vec2 q=vec2(v.x*asp,v.y)*1.7;float w=fb5(q*1.2+vec2(t*.045,t*.02));float s=fb5(q+vec2(-t*.06,t*.03)+w*1.4);
 float f=s*.95+v.y*.42-.12;float k=p*1.75-.38;float tr=smoothstep(f-.16,f+.16,k);float vel=smoothstep(.62,.0,abs(k-f))*smoothstep(0.,.12,p)*smoothstep(1.,.88,p);
 vec2 d=(vec2(w,s)-.48)*.075*vel;vec3 x=mix(le(A,ca,v+d,fogo.x),le(B,cb,v-d,fogo.y),tr);vec3 c=mix(fa,fb,smoothstep(.2,.8,p))*(.80+.42*s);
 float am=mix(solta.x,solta.y,smoothstep(.35,.75,p));float sl=am*smoothstep(.36,.78,fb5(q*vec2(.7,1.5)+vec2(t*.07,0.)+w))*smoothstep(.85,.25,abs(v.y-.42)*1.6);
 x=mix(x,c,clamp(vel*1.2+sl*.7,0.,.97));float r=smoothstep(f-.3,f+.3,ini*2.1-.5);x=mix(fa*(.80+.42*s),x,r);gl_FragColor=vec4(x,1.);}`;
export function nevoa(tela, { teto = 1.5 } = {}) {
  const g = tela.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!g) return null;
  const faz = (tp, s) => { const o = g.createShader(tp); g.shaderSource(o, s); g.compileShader(o); return g.getShaderParameter(o, g.COMPILE_STATUS) ? o : null; };
  const a = faz(g.VERTEX_SHADER, V), b = faz(g.FRAGMENT_SHADER, F); if (!a || !b) return null; const P = g.createProgram(); g.attachShader(P, a); g.attachShader(P, b); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return null; g.useProgram(P);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(P, 'a'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
  const U = {}, u = n => U[n] ??= g.getUniformLocation(P, n); g.uniform1i(u('A'), 0); g.uniform1i(u('B'), 1); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); let W = 1;
  const corta = f => { const r = f.w / f.h, larga = W > r, e = larga ? r / W : W / r; return larga ? [1, e, 0, (1 - f.y) * (1 - e)] : [e, 1, f.x * (1 - e), 0]; };
  return {
    foto(img, x, y) { const T = g.createTexture(); g.bindTexture(g.TEXTURE_2D, T); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); return { T, w: img.naturalWidth, h: img.naturalHeight, x, y }; },
    mede() { const e = Math.min(devicePixelRatio || 1, teto), w = Math.max(1, Math.round(tela.clientWidth * e)), h = Math.max(1, Math.round(tela.clientHeight * e)); if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; g.viewport(0, 0, w, h); } W = w / h; },
    pinta({ a, b, p, t, ini, mx = 0, my = 0, ca, cb, fogo, solta }) { g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, a.T); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, b.T); g.uniform4fv(u('ca'), corta(a)); g.uniform4fv(u('cb'), corta(b)); g.uniform3fv(u('fa'), ca); g.uniform3fv(u('fb'), cb); g.uniform2fv(u('fogo'), fogo); g.uniform2fv(u('solta'), solta); g.uniform2f(u('m'), mx, my); for (const [k, v] of Object.entries({ p, t, ini, asp: W })) g.uniform1f(u(k), v); g.drawArrays(g.TRIANGLES, 0, 3); },
  };
}
