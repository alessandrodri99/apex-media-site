/* Gradient waves hero background (WebGL). Written for Apex Media.
   Settings mirror the GradientWaves props: waveColor, amplitude, swell, lightAngle, speed. */
(function () {
  var cfg = { waveColor: '#8f9868', amplitude: 0.55, swell: 1.6, lightAngle: 35, speed: 0.35 };
  var c = document.getElementById('waves');
  if (!c) return;
  var gl = c.getContext('webgl', { antialias: false, premultipliedAlpha: false });
  if (!gl) return; // photo stays as the fallback
  document.documentElement.classList.add('has-waves');
  var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs = [
    'precision highp float;',
    'uniform vec2 r;uniform float t;uniform vec3 col;uniform float amp;uniform float swell;uniform vec2 light;',
    'float h(vec2 q){',
    '  float v=0.;',
    '  v+=sin(q.x*1.6*swell+t*0.9)*0.50;',
    '  v+=sin(q.x*2.7*swell-q.y*1.3+t*0.6)*0.28;',
    '  v+=sin(q.x*4.3*swell+q.y*2.1-t*1.1)*0.14;',
    '  v+=sin((q.x+q.y)*7.0*swell+t*1.7)*0.05;',
    '  return v*amp;}',
    'void main(){',
    '  vec2 uv=gl_FragCoord.xy/r.xy; vec2 q=vec2(uv.x*r.x/r.y,uv.y)*2.0;',
    '  float e=0.004; float hc=h(q);',
    '  vec3 n=normalize(vec3(-(h(q+vec2(e,0.))-hc)/e*0.42,-(h(q+vec2(0.,e))-hc)/e*0.42,1.));',
    '  vec3 L=normalize(vec3(light,0.9));',
    '  float diff=clamp(dot(n,L),0.,1.);',
    '  float spec=pow(clamp(dot(reflect(-L,n),vec3(0.,0.,1.)),0.,1.),48.);',
    '  float band=smoothstep(0.15,0.95,uv.y*0.9+hc*0.35+0.15);',
    '  vec3 base=vec3(0.051,0.055,0.043);',
    '  vec3 c=mix(base,col*(0.18+0.95*pow(diff,1.6)),band*0.9);',
    '  c+=vec3(0.86,0.87,0.78)*spec*0.8*band;',
    '  c*=mix(0.55,1.0,smoothstep(0.0,0.6,uv.y));',
    '  gl_FragColor=vec4(c,1.);}'
  ].join('\n');
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { document.documentElement.classList.remove('has-waves'); return; }
  gl.useProgram(pr);
  var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't');
  var hex = cfg.waveColor.replace('#', '');
  gl.uniform3f(gl.getUniformLocation(pr, 'col'), parseInt(hex.substr(0, 2), 16) / 255, parseInt(hex.substr(2, 2), 16) / 255, parseInt(hex.substr(4, 2), 16) / 255);
  gl.uniform1f(gl.getUniformLocation(pr, 'amp'), cfg.amplitude);
  gl.uniform1f(gl.getUniformLocation(pr, 'swell'), cfg.swell);
  var a = cfg.lightAngle * Math.PI / 180;
  gl.uniform2f(gl.getUniformLocation(pr, 'light'), Math.cos(a), Math.sin(a));
  function size() {
    var d = Math.min(window.devicePixelRatio || 1, 1.5);
    c.width = Math.round(c.clientWidth * d); c.height = Math.round(c.clientHeight * d);
    gl.viewport(0, 0, c.width, c.height); gl.uniform2f(uR, c.width, c.height);
  }
  size(); window.addEventListener('resize', size);
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var visible = true, t0 = performance.now();
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(c);
  function draw(now) {
    gl.uniform1f(uT, still ? 2.0 : (now - t0) / 1000 * cfg.speed);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    if (!still) requestAnimationFrame(function loop(n) { if (visible && !document.hidden) draw(n); else requestAnimationFrame(loop); });
  }
  requestAnimationFrame(draw);
})();
