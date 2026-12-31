"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import Img from "@/components/Img";
import { lockTouch } from "@/lib/touchLock";
import styles from "./LiquidReveal.module.css";

/**
 * Waterdruppel over de eerste Herman-foto: waar je met je muis (of vinger)
 * overheen gaat, zie je de pixelart-Herman bewegen.
 *
 * De druppels worden getekend met WebGL (videokaart), bovenop de gewone foto.
 * Kan een apparaat dat niet, dan blijft gewoon de foto staan.
 */

// ▼ Instellingen
const SIZE = 0.42; // grootte van de druppel (deel van de fotobreedte)
const SIZE_TOUCH = 0.5; // op de telefoon iets groter, want je vinger zit ervoor
const TRAIL = 1.1; // hoe lang het waterspoor blijft hangen (sec)
const HINT_TIMES = 2; // na zo vaak proberen blijft de tekst weg (tot je de pagina opnieuw opent)
const FRAMES = [0.44, 0.24, 0.16]; // mond dicht, half open, open (sec, zelfde als de gif)

const MAX = 16; // druppel 0 = de grote onder je muis, de rest is spoor + spetters
const LOOP = FRAMES.reduce((a, b) => a + b, 0);

const VERTEX = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

const FRAGMENT = `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uSize;      // grootte van de foto in px
uniform float uScale;    // schermpixels per px
uniform float uTime;
uniform float uFrame;
uniform float uR;        // volle grootte van de druppel
uniform vec3 uDrops[${MAX}]; // x, y, straal

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uScale - gl_FragCoord.y) / uScale;

  // Alle druppels vloeien in elkaar over tot één plas water
  float k = uR * 0.13;
  float sum = 0.0;
  vec2 n = vec2(0.0);
  for (int i = 0; i < ${MAX}; i++) {
    vec3 c = uDrops[i];
    if (c.z < 0.5) continue;
    vec2 v = p - c.xy;
    float l = length(v);
    float w = exp((c.z - l) / k);
    sum += w;
    n += w * v / max(l, 0.001);
  }
  if (sum < 0.002) { gl_FragColor = vec4(0.0); return; }
  n /= sum;
  float d = -k * log(sum);

  // Golvende rand
  float wob = noise(p / uR * 2.6 + vec2(uTime * 0.7, -uTime * 0.5)) - 0.5;
  wob += 0.5 * (noise(p / uR * 5.0 - vec2(uTime * 0.9, uTime * 0.4)) - 0.5);
  d += wob * uR * 0.2;

  float edge = uR * 0.36;                 // breedte van de bolle rand
  float t = clamp(-d / edge, 0.0, 1.0);   // 0 = rand, 1 = midden
  float curve = (1.0 - t) * (1.0 - t);

  // Het water vervormt het beeld: sterk bij de rand, zachte rimpels binnenin
  vec2 toMouse = p - uDrops[0].xy;
  float dist = length(toMouse);
  vec2 q = p - n * curve * edge * 0.6;
  q += toMouse / max(dist, 1.0) * sin(dist / uR * 15.0 - uTime * 6.0) * uR * 0.012;

  vec2 uv = clamp(q / uSize, 0.001, 0.999);
  float g = texture2D(uTex, vec2((uv.x + uFrame) / 3.0, uv.y)).r;
  g = smoothstep(0.2, 0.8, g);            // pixels scherp houden

  // Licht op het water
  vec2 light = vec2(-0.6, -0.8);
  float band = smoothstep(0.02, 0.14, t) * (1.0 - smoothstep(0.14, 0.42, t));
  float shine = pow(max(dot(n, light), 0.0), 4.0) * band;
  float back = pow(max(dot(n, -light), 0.0), 2.0) * band * 0.35;
  float rim = (1.0 - smoothstep(0.0, 0.12, t)) * 0.28;
  vec3 col = vec3(g) * (1.0 - curve * 0.35) + shine * 0.9 + back + rim + curve * 0.07;

  float inside = 1.0 - smoothstep(-0.75, 0.75, d);
  float shadow = 0.4 * exp(-max(d, 0.0) / (uR * 0.09)) * (0.6 + 0.4 * dot(n, -light));
  float alpha = mix(shadow, 1.0, inside);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0) * inside, alpha);
}
`;

function createWater(canvas, image) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  if (gl.getParameter(gl.MAX_TEXTURE_SIZE) < image.naturalWidth) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

  const u = (name) => gl.getUniformLocation(program, name);
  const loc = {
    size: u("uSize"), scale: u("uScale"), time: u("uTime"),
    frame: u("uFrame"), r: u("uR"), drops: u("uDrops"),
  };

  return {
    draw({ width, height, time, frame, r, drops }) {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(width * scale);
      const h = Math.round(height * scale);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(loc.size, width, height);
      gl.uniform1f(loc.scale, scale);
      gl.uniform1f(loc.time, time);
      gl.uniform1f(loc.frame, frame);
      gl.uniform1f(loc.r, r);
      gl.uniform3fv(loc.drops, drops);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

export default function LiquidReveal({ src, alt, animation, children }) {
  const wrapRef = useRef(null);
  const hintRef = useRef(null);

  useEffect(() => {
    const el = wrapRef.current;
    const hint = hintRef.current;
    if (!el) return;

    const canvas = document.createElement("canvas");
    canvas.className = styles.canvas;
    canvas.setAttribute("aria-hidden", "true");
    el.insertBefore(canvas, hint);

    const drops = Array.from({ length: MAX }, () => ({ x: 0, y: 0, r: 0 }));
    const data = new Float32Array(MAX * 3);
    const mouse = { x: 0, y: 0 }; // plek op het scherm
    const last = { x: 0, y: 0 }; // plek van de laatste spoordruppel
    let water = null;
    let unlock = null;
    let active = false;
    let running = false;
    let next = 1;
    let radius = 0;
    let start = 0;
    let leaveCall = null;
    let tries = 0;

    const nextDrop = () => {
      const drop = drops[next];
      next = next + 1 < MAX ? next + 1 : 1;
      gsap.killTweensOf(drop);
      return drop;
    };

    const tick = (time, delta) => {
      const rect = el.getBoundingClientRect();
      const main = drops[0];
      if (active) {
        // Grote druppel sleept iets achter de muis aan, dat voelt als water
        const follow = 1 - Math.exp(-delta / 70);
        main.x += (mouse.x - rect.left - main.x) * follow;
        main.y += (mouse.y - rect.top - main.y) * follow;

        if (Math.hypot(main.x - last.x, main.y - last.y) > radius * 0.3) {
          last.x = main.x;
          last.y = main.y;
          const drop = nextDrop();
          drop.x = main.x + gsap.utils.random(-0.25, 0.25) * radius;
          drop.y = main.y + gsap.utils.random(-0.25, 0.25) * radius;
          drop.r = main.r * gsap.utils.random(0.5, 0.75);
          gsap.to(drop, { r: 0, duration: TRAIL * gsap.utils.random(0.8, 1.2), ease: "power1.in" });
        }
      }

      let visible = false;
      drops.forEach((d, i) => {
        data[i * 3] = d.x;
        data[i * 3 + 1] = d.y;
        data[i * 3 + 2] = d.r;
        if (d.r > 0.5) visible = true;
      });

      let at = (time - start) % LOOP;
      let frame = 0;
      while (frame < 2 && at >= FRAMES[frame]) at -= FRAMES[frame++];

      water.draw({
        width: rect.width, height: rect.height, time: time - start, frame, r: radius, drops: data,
      });

      // Niks meer te zien: stoppen, zodat de pagina geen energie verspilt
      if (!active && !visible) {
        gsap.ticker.remove(tick);
        running = false;
      }
    };

    const enter = (e) => {
      const rect = el.getBoundingClientRect();
      const main = drops[0];
      active = true;
      radius = rect.width * (e.pointerType === "mouse" ? SIZE : SIZE_TOUCH);
      gsap.killTweensOf(main);
      if (main.r < 1) {
        main.x = last.x = e.clientX - rect.left;
        main.y = last.y = e.clientY - rect.top;
        // Spetters rondom de plek waar de druppel "valt"
        const turn = Math.random() * Math.PI * 2;
        for (let i = 0; i < 6; i++) {
          const drop = nextDrop();
          const angle = turn + (i / 6) * Math.PI * 2 + gsap.utils.random(-0.4, 0.4);
          const far = radius * gsap.utils.random(1.2, 1.65);
          drop.x = main.x;
          drop.y = main.y;
          drop.r = radius * gsap.utils.random(0.1, 0.24);
          gsap.to(drop, {
            x: main.x + Math.cos(angle) * far,
            y: main.y + Math.sin(angle) * far,
            duration: 0.7,
            ease: "power3.out",
          });
          gsap.to(drop, { r: 0, duration: 0.6, delay: 0.45, ease: "power2.in" });
        }
      }
      gsap.to(main, { r: radius, duration: 1.3, ease: "elastic.out(1, 0.55)" });
      // Tekst weg zolang het water er is
      tries++;
      gsap.to(hint, { autoAlpha: 0, duration: 0.3, overwrite: true });

      if (!running) {
        running = true;
        start = gsap.ticker.time;
        gsap.ticker.add(tick);
      }
    };

    const move = (e) => {
      if (!water) return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      leaveCall?.kill();
      if (!active) enter(e);
    };

    const close = () => {
      if (!active) return;
      active = false;
      gsap.killTweensOf(drops[0]);
      gsap.to(drops[0], { r: 0, duration: 0.7, ease: "power2.inOut" });
      // Nog niet vaak genoeg geprobeerd? Dan komt de tekst terug
      if (tries < HINT_TIMES) {
        gsap.to(hint, { autoAlpha: 1, duration: 0.5, delay: 0.5, overwrite: true });
      }
    };

    // Telefoon: na een tikje blijft de druppel nog even staan
    const leave = (e) => {
      leaveCall?.kill();
      if (e.pointerType === "mouse") close();
      else leaveCall = gsap.delayedCall(0.9, close);
    };

    const image = new Image();
    image.onload = () => {
      water = createWater(canvas, image);
      if (!water) return;
      el.classList.add(styles.ready);
      unlock = lockTouch(el); // telefoon: pagina staat stil terwijl je wrijft
    };
    image.src = animation;

    el.addEventListener("pointerenter", move);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointercancel", leave);

    return () => {
      image.onload = null;
      unlock?.();
      el.removeEventListener("pointerenter", move);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointercancel", leave);
      leaveCall?.kill();
      gsap.ticker.remove(tick);
      gsap.killTweensOf([...drops, hint]);
      water?.destroy();
      canvas.remove();
    };
  }, [animation]);

  return (
    <div ref={wrapRef} className={styles.wrap}>
      <Img priority src={src} alt={alt} draggable="false" />
      <span ref={hintRef} className={styles.hint}>
        {children}
      </span>
    </div>
  );
}
