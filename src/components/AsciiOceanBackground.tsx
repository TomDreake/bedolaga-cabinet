import { useEffect, useRef } from 'react';
import { OceanEngine } from '@/lib/ascii-ocean/engine';

type Props = { theme: 'light' | 'dark' };

/** Native ASCII ocean simulation, including the orange koi rendered with the sharks. */
export function AsciiOceanBackground({ theme }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

  return <canvas ref={canvasRef} className="pl-ascii-ocean" aria-hidden="true" />;
}
