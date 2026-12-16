import { useEffect, useRef } from 'react';
import { OceanEngine } from '@/lib/ascii-ocean/engine';

type Props = { theme: 'light' | 'dark' };

/** Ocean simulation plus the bright orange mфn fish that circles the sharks. */
export function AsciiOceanBackground({ theme }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const symbolRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new OceanEngine(canvas, undefined, {
      theme,
      pointer: false,
      clearCentre: true,
    });
    return () => engine.destroy();
  }, [theme]);

  useEffect(() => {
    const canvas = symbolRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let start = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(motion.matches ? 0 : (performance.now() - start) / 1000);
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const rx = Math.min(width * 0.34, 430);
      const ry = Math.min(height * 0.27, 245);
      const angle = time * 0.22 - Math.PI / 2;
      const x = width * 0.5 + Math.cos(angle) * rx;
      const y = height * 0.52 + Math.sin(angle) * ry;
      const dx = -Math.sin(angle) * rx;
      const dy = Math.cos(angle) * ry;
      const heading = Math.atan2(dy, dx);
      const size = Math.max(17, Math.min(25, width * 0.052));
      const tail = Math.sin(time * 8) > 0 ? '><(((°>' : '><(((o>';
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(heading);
      ctx.font = `700 ${size}px "Kibernetyk Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#ff5a16';
      ctx.shadowBlur = 22;
      ctx.fillStyle = '#ff681f';
      ctx.fillText(tail, 0, 0);
      ctx.shadowBlur = 7;
      ctx.fillStyle = '#ffb06b';
      ctx.fillText(tail, 0, 0);
      ctx.restore();
    };

    const animate = (now: number) => {
      if (!start) start = now;
      draw((now - start) / 1000);
      frame = requestAnimationFrame(animate);
    };

    const onMotionChange = () => {
      cancelAnimationFrame(frame);
      if (motion.matches) {
        draw(0);
      } else {
        start = performance.now();
        frame = requestAnimationFrame(animate);
      }
    };

    resize();
    if (!motion.matches) {
      start = performance.now();
      frame = requestAnimationFrame(animate);
    }
    window.addEventListener('resize', resize);
    motion.addEventListener('change', onMotionChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      motion.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="pl-ascii-ocean" aria-hidden="true" />
      <canvas ref={symbolRef} className="pl-orange-fish" aria-hidden="true" />
    </>
  );
}
