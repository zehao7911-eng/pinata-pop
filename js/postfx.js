import * as THREE from '../vendor/three.module.min.js';

// Golden-Hour Fiesta Courtyard ACES HDR Post-FX Pipeline:
// Selective High-Threshold Optical Bloom (uThresh: 1.08 — ONLY Edison string bulbs, Golden Star Piñata, sparks & frenzy glow bloom!)
// + True Narkowicz ACES Filmic Tone Mapping + Linear-to-sRGB + Warm Sunset Edge Vignette!
export class FiestaPostFX {
  constructor(renderer, width, height) {
    this.renderer = renderer;
    this.orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const opts = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType };
    this.sceneRT = new THREE.WebGLRenderTarget(width, height, opts);
    const bw = Math.max(2, Math.floor(width / 2));
    const bh = Math.max(2, Math.floor(height / 2));
    this.bloomA = new THREE.WebGLRenderTarget(bw, bh, opts);
    this.bloomB = new THREE.WebGLRenderTarget(bw, bh, opts);

    const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

    this.brightMat = new THREE.ShaderMaterial({
      uniforms: { tScene: { value: null }, uThresh: { value: 1.08 } },
      vertexShader: vs,
      fragmentShader: `
        uniform sampler2D tScene;
        uniform float uThresh;
        varying vec2 vUv;
        void main() {
          vec3 c = texture2D(tScene, vUv).rgb;
          float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
          float mask = smoothstep(uThresh, uThresh + 0.45, lum);
          gl_FragColor = vec4(c * mask, 1.0);
        }
      `,
    });

    this.blurMat = new THREE.ShaderMaterial({
      uniforms: { tInput: { value: null }, uDir: { value: new THREE.Vector2(1 / bw, 0) } },
      vertexShader: vs,
      fragmentShader: `
        uniform sampler2D tInput;
        uniform vec2 uDir;
        varying vec2 vUv;
        void main() {
          vec3 s = texture2D(tInput, vUv).rgb * 0.227027;
          s += texture2D(tInput, vUv + uDir * 1.3846).rgb * 0.316216;
          s += texture2D(tInput, vUv - uDir * 1.3846).rgb * 0.316216;
          s += texture2D(tInput, vUv + uDir * 3.2307).rgb * 0.070270;
          s += texture2D(tInput, vUv - uDir * 3.2307).rgb * 0.070270;
          gl_FragColor = vec4(s, 1.0);
        }
      `,
    });

    this.compMat = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: null },
        tBloom: { value: null },
        uFever: { value: 0 },
        uHit: { value: 0 },
      },
      vertexShader: vs,
      fragmentShader: `
        uniform sampler2D tScene;
        uniform sampler2D tBloom;
        uniform float uFever;
        uniform float uHit;
        varying vec2 vUv;

        vec3 acesFilm(vec3 x) {
          return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
        }

        void main() {
          vec2 d = vUv - 0.5;
          float ca = uHit * 0.006;
          vec3 col;
          col.r = texture2D(tScene, vUv + d * ca).r;
          col.g = texture2D(tScene, vUv).g;
          col.b = texture2D(tScene, vUv - d * ca).b;

          col *= 1.04;
          vec3 bloom = texture2D(tBloom, vUv).rgb;
          col += bloom * (0.40 + uFever * 0.14);

          float r = length(d * vec2(1.04, 1.12));
          float vig = smoothstep(0.98, 0.38, r);
          col *= mix(0.74, 1.02, vig);

          if (uFever > 0.01) {
            float edgeGlow = smoothstep(0.45, 0.88, r);
            col += vec3(0.95, 0.58, 0.14) * edgeGlow * uFever * 0.14;
          }

          col += vec3(0.85, 0.72, 0.45) * uHit * 0.14;

          col = acesFilm(col);
          col = pow(col, vec3(1.0 / 2.2));

          float luma = dot(col, vec3(0.299, 0.587, 0.114));
          col = clamp(mix(vec3(luma), col, 1.12), 0.0, 1.0);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.brightMat);
    this.postScene = new THREE.Scene();
    this.postScene.add(this.quad);
  }

  resize(width, height) {
    this.sceneRT.setSize(width, height);
    const bw = Math.max(2, Math.floor(width / 2));
    const bh = Math.max(2, Math.floor(height / 2));
    this.bloomA.setSize(bw, bh);
    this.bloomB.setSize(bw, bh);
  }

  render(scene, camera, fx) {
    const r = this.renderer;
    r.setRenderTarget(this.sceneRT);
    r.render(scene, camera);

    this.quad.material = this.brightMat;
    this.brightMat.uniforms.tScene.value = this.sceneRT.texture;
    r.setRenderTarget(this.bloomA);
    r.render(this.postScene, this.orthoCam);

    this.quad.material = this.blurMat;
    for (let pass = 0; pass < 2; pass++) {
      const k = pass === 0 ? 1.15 : 2.35;
      this.blurMat.uniforms.tInput.value = this.bloomA.texture;
      this.blurMat.uniforms.uDir.value.set(k / this.bloomA.width, 0);
      r.setRenderTarget(this.bloomB);
      r.render(this.postScene, this.orthoCam);
      this.blurMat.uniforms.tInput.value = this.bloomB.texture;
      this.blurMat.uniforms.uDir.value.set(0, k / this.bloomA.height);
      r.setRenderTarget(this.bloomA);
      r.render(this.postScene, this.orthoCam);
    }

    this.quad.material = this.compMat;
    const u = this.compMat.uniforms;
    u.tScene.value = this.sceneRT.texture;
    u.tBloom.value = this.bloomA.texture;
    u.uFever.value = fx.fever;
    u.uHit.value = fx.hit;
    r.setRenderTarget(null);
    r.render(this.postScene, this.orthoCam);
  }
}
