import gsap from "gsap";

/**
 * Afbeelding bekijken zoals in de foto-app op je telefoon:
 * knijpen = zoomen, slepen = bewegen (glijdt nog even door).
 *
 * Telefoon: tikken = inzoomen, dubbeltikken = uitzoomen.
 * Computer: klikken = in-/uitzoomen, slepen = bewegen, scrollwiel = zoomen.
 * rotate() draait een halve slag om het midden van het scherm: wat je bekijkt
 * blijft dus in beeld, alleen staat het dan rechtop.
 */
const TAP_MOVE = 10; // meer bewogen dan dit (px)? Dan is het vegen, geen tik
const TAP_TIME = 350;
const DOUBLE_TAP = 350;
const EDGE = 60; // zoveel ruimte mag er langs de rand komen (voor de knoppen)

export function createPanZoom(stage, img, { onZoomChange, onTapOutside }) {
  const ratio = img.naturalHeight / img.naturalWidth;
  const view = { x: 0, y: 0, s: 1 }; // linksboven + breedte van de afbeelding, in px
  const pointers = new Map();
  let drawn = 0; // echte breedte van de <img>
  let gesture = null;
  let trail = [];
  let lastTap = null;
  let zoomed = false;
  let angle = 0; // graden
  let spin = null; // draait nu

  const size = () => ({ w: stage.clientWidth, h: stage.clientHeight });
  const fit = () => {
    const { w, h } = size();
    return Math.min(w - 32, (h - 144) / ratio);
  };
  const isPhone = () => size().w <= 900;
  const zoomIn = () => (isPhone() ? Math.max(1500, fit() * 2) : Math.max(size().w * 2.2, 2400));
  const max = () => (isPhone() ? 3600 : zoomIn() * 1.7); // verst inzoomen

  const render = () => {
    const w = drawn / 2;
    const h = (drawn * ratio) / 2;
    img.style.transform =
      `translate(${view.x}px, ${view.y}px) scale(${view.s / drawn})` +
      (angle ? ` translate(${w}px, ${h}px) rotate(${angle}deg) translate(${-w}px, ${-h}px)` : "");
  };
  // Tijdens het bewegen alleen uitrekken; daarna echt op die grootte, dus scherp
  const sharpen = () => {
    drawn = view.s;
    img.style.width = `${drawn}px`;
    render();
  };

  const setZoomed = (value) => {
    if (value === zoomed) return;
    zoomed = value;
    onZoomChange?.(value);
  };

  const clampAxis = (pos, length, room) =>
    length <= room ? (room - length) / 2 : gsap.utils.clamp(room - length - EDGE, EDGE, pos);
  const clamped = ({ x, y, s }) => {
    const { w, h } = size();
    return { x: clampAxis(x, s, w), y: clampAxis(y, s * ratio, h), s };
  };
  const scaledAt = (px, py, s) => {
    const k = s / view.s;
    return { x: px - (px - view.x) * k, y: py - (py - view.y) * k, s };
  };

  const stop = () => gsap.killTweensOf(view);
  const glideTo = (target, duration = 0.5, ease = "power3.out") => {
    stop();
    setZoomed(target.s > fit() * 1.05);
    gsap.to(view, { ...target, duration, ease, onUpdate: render, onComplete: sharpen });
  };
  const reset = (duration) => glideTo(clamped({ x: 0, y: 0, s: fit() }), duration);

  const rotate = () => {
    if (spin) return;
    stop();
    pointers.clear();
    const { w, h } = size();
    const from = angle;
    // midden van de afbeelding, gezien vanaf het midden van het scherm
    const dx = view.x + view.s / 2 - w / 2;
    const dy = view.y + (view.s * ratio) / 2 - h / 2;
    const turn = { deg: 0 };
    spin = gsap.to(turn, {
      deg: 180,
      duration: 0.7,
      ease: "power3.inOut",
      onUpdate: () => {
        const r = (turn.deg * Math.PI) / 180;
        angle = from + turn.deg;
        view.x = w / 2 + dx * Math.cos(r) - dy * Math.sin(r) - view.s / 2;
        view.y = h / 2 + dx * Math.sin(r) + dy * Math.cos(r) - (view.s * ratio) / 2;
        render();
      },
      onComplete: () => {
        spin = null;
        angle = (from + 180) % 360;
        glideTo(clamped({ ...view, s: Math.max(view.s, fit()) }), 0.3);
      },
    });
  };

  const point = (e) => {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onImage = (p) =>
    p.x >= view.x && p.x <= view.x + view.s && p.y >= view.y && p.y <= view.y + view.s * ratio;

  // Begin (opnieuw) te meten: ook als er een vinger bij komt of af gaat
  const begin = () => {
    const [a, b] = [...pointers.values()];
    trail = [];
    gesture = {
      ...gesture,
      view: { ...view },
      a: a && { ...a },
      center: b && { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      distance: b && Math.max(Math.hypot(a.x - b.x, a.y - b.y), 1),
    };
  };

  const down = (e) => {
    if (spin || (e.pointerType === "mouse" && e.button !== 0)) return;
    stop();
    const p = point(e);
    try {
      stage.setPointerCapture(e.pointerId);
    } catch {}
    if (!pointers.size) gesture = { tap: true, start: p, time: e.timeStamp };
    pointers.set(e.pointerId, p);
    if (pointers.size > 1) gesture.tap = false;
    begin();
  };

  const move = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, point(e));
    const [a, b] = [...pointers.values()];
    const from = gesture.view;

    if (b) {
      // Knijpen: het punt tussen je vingers blijft tussen je vingers
      const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const s = gsap.utils.clamp(
        fit() * 0.8,
        max(),
        (from.s * Math.hypot(a.x - b.x, a.y - b.y)) / gesture.distance
      );
      const k = s / from.s;
      view.s = s;
      view.x = center.x - (gesture.center.x - from.x) * k;
      view.y = center.y - (gesture.center.y - from.y) * k;
      render();
      return;
    }

    if (gesture.tap) {
      if (Math.hypot(a.x - gesture.start.x, a.y - gesture.start.y) <= TAP_MOVE) return;
      gesture.tap = false; // dit is vegen, geen tik
      begin();
      return;
    }
    if (from.s <= fit() * 1.05) return; // niet ingezoomd: niks te slepen

    const raw = { x: from.x + a.x - gesture.a.x, y: from.y + a.y - gesture.a.y, s: view.s };
    const edge = clamped(raw);
    view.x = edge.x + (raw.x - edge.x) * 0.25; // veert mee aan de rand
    view.y = edge.y + (raw.y - edge.y) * 0.25;
    trail.push({ x: a.x, y: a.y, time: e.timeStamp });
    if (trail.length > 6) trail.shift();
    render();
  };

  const settle = (time) => {
    if (view.s <= fit() * 1.05) return reset(0.4);
    let vx = 0;
    let vy = 0;
    const [old, now] = [trail[0], trail[trail.length - 1]];
    if (old && now.time > old.time && time - now.time < 60) {
      vx = (now.x - old.x) / (now.time - old.time);
      vy = (now.y - old.y) / (now.time - old.time);
    }
    glideTo(clamped({ x: view.x + vx * 260, y: view.y + vy * 260, s: view.s }), 0.8);
  };

  const tapped = (p, e) => {
    const mouse = e.pointerType === "mouse";
    if (!zoomed) {
      lastTap = null;
      if (onImage(p)) glideTo(clamped(scaledAt(p.x, p.y, zoomIn())), 0.55);
      else onTapOutside?.();
      return;
    }
    const double =
      lastTap && e.timeStamp - lastTap.time < DOUBLE_TAP && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 40;
    if (mouse || double) {
      lastTap = null;
      reset(0.5);
    } else {
      lastTap = { ...p, time: e.timeStamp };
      settle(e.timeStamp);
    }
  };

  const up = (e) => {
    if (!pointers.has(e.pointerId)) return;
    const p = point(e);
    pointers.delete(e.pointerId);
    if (pointers.size) return begin(); // nog een vinger over: verder met slepen
    if (gesture.tap && e.type === "pointerup" && e.timeStamp - gesture.time < TAP_TIME) tapped(p, e);
    else settle(e.timeStamp);
  };

  const wheel = (e) => {
    e.preventDefault();
    if (spin) return;
    stop();
    const p = point(e);
    const s = gsap.utils.clamp(fit(), max(), view.s * Math.exp(-gsap.utils.clamp(-60, 60, e.deltaY) * 0.006));
    glideTo(clamped(scaledAt(p.x, p.y, s)), 0.15);
  };

  const block = (e) => e.cancelable && e.preventDefault(); // pagina erachter staat stil
  const resize = () => {
    spin?.progress(1);
    stop();
    pointers.clear();
    Object.assign(view, clamped({ ...view, s: zoomed ? view.s : fit() }));
    sharpen();
  };

  stage.addEventListener("pointerdown", down);
  stage.addEventListener("pointermove", move);
  stage.addEventListener("pointerup", up);
  stage.addEventListener("pointercancel", up);
  stage.addEventListener("wheel", wheel, { passive: false });
  stage.addEventListener("touchmove", block, { passive: false });
  stage.addEventListener("gesturestart", block);
  window.addEventListener("resize", resize);

  // Binnenkomst: heel klein stukje groter worden
  Object.assign(view, clamped({ x: 0, y: 0, s: fit() * 0.94 }));
  sharpen();
  reset(0.6);

  const destroy = () => {
    spin?.kill();
    stop();
    stage.removeEventListener("pointerdown", down);
    stage.removeEventListener("pointermove", move);
    stage.removeEventListener("pointerup", up);
    stage.removeEventListener("pointercancel", up);
    stage.removeEventListener("wheel", wheel);
    stage.removeEventListener("touchmove", block);
    stage.removeEventListener("gesturestart", block);
    window.removeEventListener("resize", resize);
  };

  return { rotate, destroy };
}
