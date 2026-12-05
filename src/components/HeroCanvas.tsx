import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../lib/dom";
import { subscribePreferences } from "../lib/preferences";
import { PHOSPHOR_EVENT } from "../lib/theme";

interface Particle {
  x: number;
  y: number;
  size: number;
  depth: number;
  speed: number;
  drift: number;
  alpha: number;
  twinkle: number;
  phase: number;
  color: string;
}

const readPalette = () => {
  const styles = getComputedStyle(document.documentElement);
  const channel = (token: string) =>
    styles.getPropertyValue(token).trim().replace(/\s+/g, ",");

  return [
    `rgb(${channel("--text-rgb")})`,
    `rgb(${channel("--accent-rgb")})`,
    "rgb(255,200,87)",
    `rgb(${channel("--accent-bright-rgb")})`,
  ];
};

const random = (min: number, max: number) => Math.random() * (max - min) + min;

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = prefersReducedMotion();

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: Particle[] = [];
    let frameId: number | null = null;
    let lastTime = 0;
    let visible = true;
    let booting = document.documentElement.classList.contains("is-booting");
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let resizeTimer = 0;
    let palette = readPalette();

    const buildParticles = () => {
      const count = Math.min(
        96,
        Math.max(24, Math.round((width * height) / 16000)),
      );
      particles = Array.from({ length: count }, () => {
        const depth = random(0.3, 1);
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          size: depth > 0.85 ? 3 : depth > 0.62 ? 2 : 1,
          depth,
          speed: random(4, 15) * depth,
          drift: random(-4, 4),
          alpha: random(0.22, 0.72) * depth,
          twinkle: random(0.5, 2.1),
          phase: Math.random() * Math.PI * 2,
          color: palette[Math.floor(Math.random() * palette.length)],
        };
      });
    };

    const paintStatic = () => {
      context.clearRect(0, 0, width, height);
      particles.forEach((particle) => {
        context.globalAlpha = particle.alpha;
        context.fillStyle = particle.color;
        context.fillRect(particle.x, particle.y, particle.size, particle.size);
      });
      context.globalAlpha = 1;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
      if (reduced) paintStatic();
    };

    const frame = (time: number) => {
      const delta = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      pointerX += (targetX - pointerX) * 0.045;
      pointerY += (targetY - pointerY) * 0.045;

      context.clearRect(0, 0, width, height);

      particles.forEach((particle) => {
        particle.y -= particle.speed * delta;
        particle.x +=
          Math.sin(time / 4200 + particle.phase) * particle.drift * delta;

        if (particle.y < -4) {
          particle.y = height + 4;
          particle.x = Math.random() * width;
        }
        if (particle.x < -6) particle.x = width + 6;
        else if (particle.x > width + 6) particle.x = -6;

        const twinkle =
          0.68 +
          Math.sin((time / 950) * particle.twinkle + particle.phase) * 0.32;
        context.globalAlpha = Math.min(1, particle.alpha * twinkle);
        context.fillStyle = particle.color;
        context.fillRect(
          particle.x + pointerX * 14 * particle.depth,
          particle.y + pointerY * 10 * particle.depth,
          particle.size,
          particle.size,
        );
      });
      context.globalAlpha = 1;

      frameId = window.requestAnimationFrame(frame);
    };

    const start = () => {
      if (frameId !== null || reduced || booting) return;
      lastTime = performance.now();
      frameId = window.requestAnimationFrame(frame);
    };

    const stop = () => {
      if (frameId === null) return;
      window.cancelAnimationFrame(frameId);
      frameId = null;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !visible || document.hidden) return;
      targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      targetY = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else if (visible) start();
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    };

    const onReducedMotionChange = () => {
      const next = prefersReducedMotion();
      if (next === reduced) return;
      reduced = next;
      stop();
      if (reduced) paintStatic();
      else start();
    };

    const onBootChange = () => {
      const next = document.documentElement.classList.contains("is-booting");
      if (next === booting) return;
      booting = next;
      if (booting) {
        stop();
      } else if (visible && !document.hidden) {
        start();
      }
    };

    const onThemeChange = () => {
      palette = readPalette();
      particles.forEach((particle) => {
        particle.color = palette[Math.floor(Math.random() * palette.length)];
      });
      if (reduced) paintStatic();
    };

    resize();
    start();

    const hero = canvas.closest(".hero");
    const observer = hero
      ? new IntersectionObserver(
          ([entry]) => {
            visible = entry.isIntersecting;
            if (visible && !document.hidden) start();
            else stop();
          },
          { threshold: 0 },
        )
      : null;
    observer?.observe(hero as Element);

    const bootObserver = new MutationObserver(onBootChange);
    bootObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener(PHOSPHOR_EVENT, onThemeChange);
    reduceMotion.addEventListener("change", onReducedMotionChange);
    const unsubscribePreferences = subscribePreferences(
      onReducedMotionChange,
    );

    return () => {
      stop();
      observer?.disconnect();
      bootObserver.disconnect();
      window.clearTimeout(resizeTimer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      window.removeEventListener(PHOSPHOR_EVENT, onThemeChange);
      reduceMotion.removeEventListener("change", onReducedMotionChange);
      unsubscribePreferences();
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-canvas" data-hero-canvas aria-hidden="true" />;
}
