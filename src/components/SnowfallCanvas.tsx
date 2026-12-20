"use client";

import { useEffect, useRef } from "react";

interface CopoNieve {
  x: number;
  y: number;
  radio: number;
  velocidadY: number;
  amplitudX: number;
  frecuenciaX: number;
  fase: number;
  opacidad: number;
  estrella: boolean;
}

const MOBILE_BREAKPOINT = 640;
const COPOS_MOVIL = 26;
const COPOS_ESCRITORIO = 56;
const INTERVALO_MS_MOVIL = 1000 / 30;

function crearCopos(ancho: number, alto: number, cantidad: number): CopoNieve[] {
  return Array.from({ length: cantidad }, () => {
    const radio = 2.1 + Math.random() * 2.5;
    return {
      x: Math.random() * ancho,
      y: Math.random() * alto,
      radio,
      velocidadY: 18 + Math.random() * 26,
      amplitudX: 7 + Math.random() * 14,
      frecuenciaX: 0.4 + Math.random() * 0.6,
      fase: Math.random() * Math.PI * 2,
      opacidad: 0.62 + Math.random() * 0.32,
      estrella: radio >= 3.4,
    };
  });
}

function dibujarCopo(ctx: CanvasRenderingContext2D, c: CopoNieve) {
  if (c.estrella) {
    const brazo = c.radio + 1.2;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.lineCap = "round";

    // Contorno cálido muy tenue para que destaque sobre papel claro
    ctx.strokeStyle = `rgba(122, 85, 34, ${(c.opacidad * 0.34).toFixed(3)})`;
    ctx.lineWidth = 2.4;
    for (let a = 0; a < 3; a += 1) {
      const ang = (Math.PI / 3) * a;
      const dx = Math.cos(ang) * brazo;
      const dy = Math.sin(ang) * brazo;
      ctx.beginPath();
      ctx.moveTo(-dx, -dy);
      ctx.lineTo(dx, dy);
      ctx.stroke();
    }

    ctx.strokeStyle = `rgba(255, 254, 249, ${c.opacidad.toFixed(3)})`;
    ctx.lineWidth = 1.3;
    for (let a = 0; a < 3; a += 1) {
      const ang = (Math.PI / 3) * a;
      const dx = Math.cos(ang) * brazo;
      const dy = Math.sin(ang) * brazo;
      ctx.beginPath();
      ctx.moveTo(-dx, -dy);
      ctx.lineTo(dx, dy);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Contorno sepia-dorado sutil + núcleo blanco marfil para buen contraste sobre pergamino
  ctx.beginPath();
  ctx.arc(c.x, c.y, c.radio + 1, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(122, 85, 34, ${(c.opacidad * 0.28).toFixed(3)})`;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(c.x, c.y, c.radio, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255, 254, 249, ${c.opacidad.toFixed(3)})`;
  ctx.fill();
}

/**
 * Fondo sutil de nieve en Canvas HTML5 optimizado para móvil:
 * - Reduce partículas y limita FPS (~30fps) en pantallas pequeñas.
 * - Pausa automáticamente cuando la pestaña no está visible.
 * - Si `prefers-reduced-motion: reduce` está activo, dibuja copos estáticos sin animación.
 */
export function SnowfallCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mediaReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animId: number | null = null;
    let copos: CopoNieve[] = [];
    let anchoCss = window.innerWidth;
    let altoCss = window.innerHeight;
    let esMovil = anchoCss < MOBILE_BREAKPOINT;
    let ultimoFrame = 0;
    let ultimoDibujo = 0;

    const renderizarFrame = (segundos: number, dt: number, mover: boolean) => {
      ctx.clearRect(0, 0, anchoCss, altoCss);

      for (let i = 0; i < copos.length; i += 1) {
        const c = copos[i];
        if (mover) {
          c.y += c.velocidadY * dt;
          const desplazamientoX =
            Math.sin(segundos * c.frecuenciaX + c.fase) * c.amplitudX * dt;
          c.x += desplazamientoX;

          if (c.y - c.radio - 2 > altoCss) {
            c.y = -c.radio - 6;
            c.x = Math.random() * anchoCss;
          } else if (c.x < -10) {
            c.x = anchoCss + 10;
          } else if (c.x > anchoCss + 10) {
            c.x = -10;
          }
        }
        dibujarCopo(ctx, c);
      }
    };

    const configurarTamano = () => {
      anchoCss = window.innerWidth;
      altoCss = window.innerHeight;
      esMovil = anchoCss < MOBILE_BREAKPOINT;

      const dpr = Math.min(window.devicePixelRatio || 1, esMovil ? 1.5 : 2);
      canvas.width = Math.floor(anchoCss * dpr);
      canvas.height = Math.floor(altoCss * dpr);
      canvas.style.width = `${anchoCss}px`;
      canvas.style.height = `${altoCss}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cantidadObjetivo = esMovil ? COPOS_MOVIL : COPOS_ESCRITORIO;
      if (copos.length !== cantidadObjetivo) {
        copos = crearCopos(anchoCss, altoCss, cantidadObjetivo);
      }
    };

    const detener = () => {
      if (animId !== null) {
        window.cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const animar = (tiempo: number) => {
      if (document.hidden || mediaReducedMotion.matches) {
        detener();
        return;
      }

      if (esMovil && tiempo - ultimoDibujo < INTERVALO_MS_MOVIL) {
        animId = window.requestAnimationFrame(animar);
        return;
      }

      const dt = ultimoFrame ? Math.min((tiempo - ultimoFrame) / 1000, 0.05) : 0.016;
      ultimoFrame = tiempo;
      ultimoDibujo = tiempo;

      renderizarFrame(tiempo / 1000, dt, true);
      animId = window.requestAnimationFrame(animar);
    };

    const iniciarSiCorresponde = () => {
      if (mediaReducedMotion.matches) {
        detener();
        renderizarFrame(0, 0, false);
        return;
      }
      if (document.hidden) {
        detener();
        return;
      }
      if (animId === null) {
        ultimoFrame = 0;
        ultimoDibujo = 0;
        animId = window.requestAnimationFrame(animar);
      }
    };

    let resizeTimer: number | undefined;
    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        configurarTamano();
        iniciarSiCorresponde();
      }, 150);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        detener();
      } else {
        iniciarSiCorresponde();
      }
    };

    const handleMotionChange = () => {
      iniciarSiCorresponde();
    };

    configurarTamano();
    iniciarSiCorresponde();

    window.addEventListener("resize", handleResize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    mediaReducedMotion.addEventListener("change", handleMotionChange);

    return () => {
      detener();
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      mediaReducedMotion.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
