import React, { useEffect, useRef } from 'react';

/**
 * Animated Road Lanes & Floating Gold Coins/Cash Background for Monkey Road Cross
 */
export const RealisticBullVideoBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Floating gold coins & multiplier particles
    const coins = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 8 + (i % 4) * 3.5,
      vy: -0.35 - Math.random() * 0.45,
      vx: (Math.random() - 0.5) * 0.3,
      alpha: 0.12 + Math.random() * 0.18,
      label: i % 3 === 0 ? '$' : i % 3 === 1 ? '2x' : 'M',
    }));

    let offset = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Deep dark navy-slate gradient base (Quotex + Chicken Road style)
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, '#141722');
      bgGrad.addColorStop(0.5, '#191d2b');
      bgGrad.addColorStop(1, '#11141f');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle golden radial glow in the center-top
      const glow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.25,
        20,
        width * 0.5,
        height * 0.25,
        Math.max(width, height) * 0.65
      );
      glow.addColorStop(0, 'rgba(245, 158, 11, 0.09)');
      glow.addColorStop(0.5, 'rgba(16, 185, 129, 0.04)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Subtle perspective road lane dashed lines in background
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
      ctx.lineWidth = 2;
      ctx.setLineDash([18, 22]);
      ctx.lineDashOffset = -offset;
      const laneSpacing = 140;
      for (let x = laneSpacing; x < width; x += laneSpacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      ctx.restore();

      offset = (offset + 0.4) % 40;

      // Draw floating golden coins
      for (const c of coins) {
        c.y += c.vy;
        c.x += c.vx;
        if (c.y < -30) {
          c.y = height + 30;
          c.x = Math.random() * width;
        }

        ctx.save();
        ctx.globalAlpha = c.alpha;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#fef08a';
        ctx.stroke();

        ctx.fillStyle = '#fffbeb';
        ctx.font = `bold ${Math.max(9, Math.floor(c.r * 0.85))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.label, c.x, c.y);
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 w-full h-full"
    />
  );
};
