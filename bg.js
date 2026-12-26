// Animated glowing blue ribbons (WebGL fragment shader). Falls back to the CSS gradient if WebGL is unavailable.
(() => {
  const host = document.querySelector('.aurora');
  if (!host) return;
  const c = document.createElement('canvas');
  c.className = 'ribbons-gl';
  const gl = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return;
  host.appendChild(c);

  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision highp float;
uniform vec2 r;uniform float t;
vec2 rib(vec2 p,float off,float amp,float freq,float speed,float slope,float w){
  float y=off+slope*p.x+amp*sin(p.x*freq+t*speed)+amp*.45*sin(p.x*freq*1.9-t*speed*1.4+off*5.);
  float d=abs(p.y-y);
  float width=w*(.5+.5*sin(p.x*1.6+t*.5+off*4.));
  float core=exp(-pow(d/(width*.55+.006),2.));
  float glow=exp(-pow(d/(width*1.6+.02),1.3));
  float shine=.35+.65*pow(.5+.5*sin(p.x*2.2-t*.8+off*3.),2.);
  return vec2(core*shine,glow*(.4+.6*shine));
}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*r)/r.y;
  vec2 A=rib(p,.14,.2,1.3,.45,-.45,.2);
  vec2 B=rib(p,-.26,.16,1.1,.36,-.4,.15);
  vec3 bg=mix(vec3(.002,.004,.018),vec3(.006,.012,.045),smoothstep(-.7,.7,p.y));
  vec3 blue=vec3(.1,.2,1.);
  vec3 ice=vec3(.72,.8,1.);
  vec3 col=bg;
  col+=blue*(A.y*.38+B.y*.24);
  col+=mix(blue,ice,.7)*(A.x*.75+B.x*.4);
  col*=1.-.5*smoothstep(.3,1.2,length(p*vec2(.75,1.)));
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  gl_FragColor=vec4(col,1.);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { c.remove(); return; }
  gl.useProgram(pr);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't');

  const SCALE = 0.5; // render at half resolution, the ribbons are soft anyway
  const resize = () => {
    c.width = Math.max(1, Math.round(innerWidth * SCALE));
    c.height = Math.max(1, Math.round(innerHeight * SCALE));
    gl.viewport(0, 0, c.width, c.height);
    gl.uniform2f(uR, c.width, c.height);
  };
  resize(); addEventListener('resize', resize);

  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const start = performance.now();
  const draw = () => {
    gl.uniform1f(uT, reduce ? 8 : (performance.now() - start) / 1000 + 8);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!reduce) requestAnimationFrame(draw);
  };
  draw();
  host.classList.add('is-gl');
})();
