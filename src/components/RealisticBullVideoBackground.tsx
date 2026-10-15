import React, { useEffect, useRef } from 'react';

/**
 * Realistic Video-like Animated Canvas & Motion Background
 * Renders cinematic smoke, ember sparks, floating 3D golden dollar coins,
 * and illuminated cybernetic red & black bulls with gold trunk armor and dollar emblems.
 */
export const RealisticBullVideoBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Particle system: Embers and Golden Dollar Particles
    const particleCount = 45;
    const particles: Array<{
      x: number;
      y: number;
      radius: number;
      speedY: number;
      speedX: number;
      opacity: number;
      fadeSpeed: number;
      color: string;
      isDollar: boolean;
      rot: number;
      rotSpeed: number;
    }> = [];

    const colors = ['#f59e0b', '#ef4444', '#eab308', '#f97316', '#a855f7'];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2.5 + 1,
        speedY: -(Math.random() * 0.9 + 0.3),
        speedX: (Math.random() - 0.5) * 0.6,
        opacity: Math.random() * 0.7 + 0.2,
        fadeSpeed: (Math.random() * 0.008 + 0.003),
        color: colors[Math.floor(Math.random() * colors.length)],
        isDollar: i % 5 === 0, // 20% are golden dollar symbols
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
      });
    }

    let time = 0;

    const render = () => {
      time += 0.015;
      ctx.clearRect(0, 0, width, height);

      // Deep dark arena atmosphere
      const bgGrad = ctx.createRadialGradient(
        width / 2,
        height * 0.45,
        50,
        width / 2,
        height * 0.5,
        Math.max(width, height) * 0.85
      );
      bgGrad.addColorStop(0, '#101524');
      bgGrad.addColorStop(0.35, '#0b0f19');
      bgGrad.addColorStop(0.7, '#070a12');
      bgGrad.addColorStop(1, '#030508');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Volumetric ambient spotlights for Red and Black bulls
      const redGlow = ctx.createRadialGradient(
        width * 0.2,
        height * 0.5 + Math.sin(time) * 20,
        20,
        width * 0.2,
        height * 0.5,
        width * 0.45
      );
      redGlow.addColorStop(0, 'rgba(239, 68, 68, 0.16)');
      redGlow.addColorStop(0.6, 'rgba(153, 27, 27, 0.06)');
      redGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = redGlow;
      ctx.fillRect(0, 0, width, height);

      const purpleGlow = ctx.createRadialGradient(
        width * 0.8,
        height * 0.5 - Math.sin(time) * 20,
        20,
        width * 0.8,
        height * 0.5,
        width * 0.45
      );
      purpleGlow.addColorStop(0, 'rgba(168, 85, 247, 0.14)');
      purpleGlow.addColorStop(0.6, 'rgba(88, 28, 135, 0.05)');
      purpleGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = purpleGlow;
      ctx.fillRect(0, 0, width, height);

      // Center gold clash aura
      const goldCenter = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        10,
        width * 0.5,
        height * 0.5,
        width * 0.35
      );
      goldCenter.addColorStop(0, `rgba(234, 179, 8, ${0.08 + Math.sin(time * 2) * 0.03})`);
      goldCenter.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = goldCenter;
      ctx.fillRect(0, 0, width, height);

      // Subtle cyber grid on arena floor
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
      ctx.lineWidth = 1;
      const gridStep = 70;
      for (let x = 0; x < width; x += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw floating golden dollar particles and fiery embers
      particles.forEach((p) => {
        p.y += p.speedY;
        p.x += p.speedX;
        p.rot += p.rotSpeed;
        p.opacity += Math.sin(time * 3 + p.x) * p.fadeSpeed;

        if (p.opacity < 0.1) p.opacity = 0.1;
        if (p.opacity > 0.85) p.opacity = 0.85;

        // Wrap around
        if (p.y < -30) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.x < -30) p.x = width + 20;
        if (p.x > width + 30) p.x = -20;

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        if (p.isDollar) {
          ctx.fillStyle = '#fde047';
          ctx.font = 'bold 16px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.shadowColor = '#eab308';
          ctx.shadowBlur = 8;
          ctx.fillText('$', 0, 0);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 6;
          ctx.fill();
        }

        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none select-none z-0 overflow-hidden">
      {/* Dynamic Animated Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Realistic Cinematic Bull Armor Silhouettes Layer with Gold Trunk & Dollars */}
      <div className="absolute inset-0 flex items-center justify-between px-2 sm:px-8 lg:px-16 opacity-30 sm:opacity-40 pointer-events-none transform scale-95 sm:scale-100 transition-all duration-1000">
        
        {/* Left: Red Bull with Metallic Gold Trunk and Dollar Etchings */}
        <div className="relative w-72 sm:w-96 lg:w-[480px] h-[480px] -ml-16 sm:-ml-8 flex items-center justify-center animate-pulse" style={{ animationDuration: '7s' }}>
          <div className="absolute inset-0 bg-red-600/20 rounded-full blur-[90px]" />
          <svg viewBox="0 0 400 360" className="w-full h-full drop-shadow-[0_0_60px_rgba(239,68,68,0.7)]">
            <defs>
              <linearGradient id="trunkGold1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#854d0e" />
              </linearGradient>
            </defs>
            {/* Bull Body & Trunk Muscle Plates */}
            <path d="M70 140 L160 100 L210 150 L190 220 L110 240 L60 180 Z" fill="#991b1b" stroke="#f87171" strokeWidth="3" />
            <path d="M110 120 C140 100 230 90 280 130 C330 170 340 250 300 290 C260 320 180 320 130 290 Z" fill="#450a0a" stroke="#ef4444" strokeWidth="3" />
            {/* Trunk Gold Armor Band */}
            <path d="M140 130 Q180 160 170 210 Q210 220 250 200" stroke="url(#trunkGold1)" strokeWidth="8" fill="none" strokeLinecap="round" />
            {/* Glowing Golden Dollar Signs on Trunk & Flank */}
            <text x="180" y="180" fill="url(#trunkGold1)" fontSize="34" fontWeight="900" fontFamily="monospace">$</text>
            <text x="235" y="220" fill="url(#trunkGold1)" fontSize="26" fontWeight="900" fontFamily="monospace">$$</text>
            <text x="140" y="235" fill="url(#trunkGold1)" fontSize="22" fontWeight="900" fontFamily="monospace">$</text>
            {/* Horns with Dollar Engravings */}
            <path d="M170 95 C140 20 90 0 50 15 C45 35 75 60 130 95 Z" fill="url(#trunkGold1)" stroke="#fef08a" strokeWidth="2" />
            <text x="85" y="45" fill="#fef08a" fontSize="20" fontWeight="900">$</text>
          </svg>
        </div>

        {/* Right: Black Bull with Obsidian Trunk & Golden Dollar Emblems */}
        <div className="relative w-72 sm:w-96 lg:w-[480px] h-[480px] -mr-16 sm:-mr-8 flex items-center justify-center animate-pulse" style={{ animationDuration: '8s' }}>
          <div className="absolute inset-0 bg-purple-700/20 rounded-full blur-[90px]" />
          <svg viewBox="0 0 400 360" className="w-full h-full drop-shadow-[0_0_60px_rgba(168,85,247,0.7)]">
            <defs>
              <linearGradient id="trunkGold2" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="40%" stopColor="#fde047" />
                <stop offset="100%" stopColor="#ca8a04" />
              </linearGradient>
            </defs>
            {/* Bull Body & Trunk Muscle Plates */}
            <path d="M330 140 L240 100 L190 150 L210 220 L290 240 L340 180 Z" fill="#0f172a" stroke="#64748b" strokeWidth="3" />
            <path d="M290 120 C260 100 170 90 120 130 C70 170 60 250 100 290 C140 320 220 320 270 290 Z" fill="#020617" stroke="#475569" strokeWidth="3" />
            {/* Trunk Gold Armor Band */}
            <path d="M260 130 Q220 160 230 210 Q190 220 150 200" stroke="url(#trunkGold2)" strokeWidth="8" fill="none" strokeLinecap="round" />
            {/* Glowing Golden Dollar Signs on Trunk & Flank */}
            <text x="210" y="180" fill="url(#trunkGold2)" fontSize="34" fontWeight="900" fontFamily="monospace">$</text>
            <text x="155" y="220" fill="url(#trunkGold2)" fontSize="26" fontWeight="900" fontFamily="monospace">$$</text>
            <text x="250" y="235" fill="url(#trunkGold2)" fontSize="22" fontWeight="900" fontFamily="monospace">$</text>
            {/* Horns with Dollar Engravings */}
            <path d="M230 95 C260 20 310 0 350 15 C355 35 325 60 270 95 Z" fill="url(#trunkGold2)" stroke="#fef08a" strokeWidth="2" />
            <text x="305" y="45" fill="#fef08a" fontSize="20" fontWeight="900">$</text>
          </svg>
        </div>

      </div>

      {/* Cinematic Vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#06080e] via-transparent to-[#06080e]/90 pointer-events-none" />
    </div>
  );
};
