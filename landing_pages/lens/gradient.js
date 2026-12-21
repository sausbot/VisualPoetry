// Flowing gradient background, drawn with a WebGL fragment shader.
//
// The colour comes from "domain warping": we sample a noise field at a
// position that is itself pushed around by more noise, which gives the
// smoky, folding shapes. The result is mapped onto a warm palette that goes
// near-black -> deep red -> red -> coral -> peach.
//
// Grain: each pixel's value gets a little random noise before it is turned
// into a colour, so the boundaries between colours dissolve into speckle
// (dithering). The noise re-rolls a few times a second, like film grain.
// It renders at full resolution, capped at about 2 million pixels, so the
// grain stays fine on large or high-DPI screens.

(function () {
    const canvas = document.getElementById('gradient');
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return; // the CSS fallback background stays visible

    const MAX_PIXELS = 2_000_000;
    const GRAIN_FPS = 12;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const vertexSource = `
        attribute vec2 position;
        void main() {
            gl_Position = vec4(position, 0.0, 1.0);
        }
    `;

    const fragmentSource = `
        precision highp float;

        uniform vec2 uResolution;
        uniform float uTime;
        uniform vec2 uPointer;   // -0.5..0.5, eased
        uniform float uGrainSeed;

        float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }

        // Pattern-free hash for the grain (sin-based hashes show streaks at
        // large pixel coordinates). From Dave Hoskins, "Hash without Sine".
        float grainHash(vec2 p) {
            vec3 p3 = fract(vec3(p.xyx) * 0.1031);
            p3 += dot(p3, p3.yzx + 33.33);
            return fract((p3.x + p3.y) * p3.z);
        }

        float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
                mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
                u.y
            );
        }

        float fbm(vec2 p) {
            float value = 0.0;
            float amplitude = 0.5;
            for (int i = 0; i < 4; i++) {
                value += amplitude * noise(p);
                p = p * 2.03 + vec2(1.3, 7.1);
                amplitude *= 0.5;
            }
            return value;
        }

        void main() {
            vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
            p += uPointer * 0.12;

            float t = uTime * 0.016;

            // Low frequencies keep the shapes big and soft
            p *= 0.55;

            // Two layers of warping
            vec2 q = vec2(
                fbm(p + vec2(0.0, t)),
                fbm(p + vec2(5.2, -t))
            );
            vec2 r = vec2(
                fbm(p + 1.6 * q + vec2(1.7, 9.2) + t * 1.3),
                fbm(p + 1.6 * q + vec2(8.3, 2.8) - t)
            );
            float v = fbm(p * 0.9 + 1.8 * r);
            v = smoothstep(0.30, 0.70, v);

            // Grain: jitter the value per pixel so colour edges turn to speckle
            float grain = grainHash(gl_FragCoord.xy + uGrainSeed * 101.0) - 0.5;
            v += grain * 0.16;

            // Palette: warm black -> deep red -> red -> coral -> peach.
            // Based on black / #DA4F48 / #DF6C4F / white.
            vec3 base   = vec3(0.05, 0.02, 0.02);
            vec3 deep   = vec3(0.36, 0.08, 0.07);
            vec3 red    = vec3(0.855, 0.31, 0.28);   // #DA4F48
            vec3 coral  = vec3(0.875, 0.424, 0.31);  // #DF6C4F
            vec3 peach  = vec3(1.0, 0.86, 0.78);

            // Wide, overlapping bands so nothing is a flat block of colour
            vec3 color = base;
            color = mix(color, deep,  smoothstep(0.02, 0.30, v));
            color = mix(color, red,   smoothstep(0.26, 0.44, v));
            color = mix(color, coral, smoothstep(0.44, 0.60, v));
            color = mix(color, peach, smoothstep(0.66, 0.98, v));

            // Darken the edges a little
            vec2 uv = gl_FragCoord.xy / uResolution;
            float vignette = smoothstep(1.15, 0.35, length(uv - 0.5) * 1.4);
            color *= mix(0.8, 1.0, vignette);

            // A second, finer layer of grain on the brightness
            color += (grainHash(gl_FragCoord.yx + 0.5 + uGrainSeed * 53.0) - 0.5) * 0.07;

            gl_FragColor = vec4(color, 1.0);
        }
    `;

    function compile(type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            throw new Error(gl.getShaderInfoLog(shader));
        }
        return shader;
    }

    let program;
    try {
        program = gl.createProgram();
        gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
        gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            throw new Error(gl.getProgramInfoLog(program));
        }
    } catch (error) {
        console.warn('Gradient shader failed, using the CSS fallback.', error);
        return;
    }
    gl.useProgram(program);

    // One big triangle that covers the whole screen
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const positionLocation = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, 'uResolution');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uPointer = gl.getUniformLocation(program, 'uPointer');
    const uGrainSeed = gl.getUniformLocation(program, 'uGrainSeed');

    function resize() {
        const dpr = window.devicePixelRatio || 1;
        const width = window.innerWidth * dpr;
        const height = window.innerHeight * dpr;
        const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (width * height)));
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uResolution, canvas.width, canvas.height);
    }
    window.addEventListener('resize', resize);
    resize();

    // The background drifts slightly towards the pointer (not with reduced motion)
    const pointer = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };
    window.addEventListener('pointermove', (event) => {
        if (reducedMotion) return;
        pointer.x = event.clientX / window.innerWidth - 0.5;
        pointer.y = 0.5 - event.clientY / window.innerHeight;
    });

    const start = performance.now();
    // A fixed offset so the first frame already looks interesting
    const TIME_OFFSET = 40;

    function frame(now) {
        eased.x += (pointer.x - eased.x) * 0.03;
        eased.y += (pointer.y - eased.y) * 0.03;
        const seconds = reducedMotion ? 0 : (now - start) / 1000;
        gl.uniform1f(uTime, seconds + TIME_OFFSET);
        gl.uniform2f(uPointer, eased.x, eased.y);
        const grainSeed = reducedMotion ? 7 : Math.floor((now / 1000) * GRAIN_FPS) % 1000;
        gl.uniform1f(uGrainSeed, grainSeed);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
