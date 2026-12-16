import React, { useEffect, useState } from 'react';

export type MonkeyPose = 'idle' | 'hopping' | 'landed' | 'won';

interface AnimatedCartoonMonkeyProps {
  pose: MonkeyPose;
}

/**
 * Animated 3/4 Cartoon Monkey Character
 * States:
 * 1. idle    - Nervous traffic-scanning eyes (fast left-right-left), sweat drop,
 *              tiny trembling tongue/lips, bouncy foot-tapping & forward lean.
 * 2. hopping - Wide surprised eyes, raised brows, playful open grin,
 *              full 360° funny somersault (qalabazi) with waving arms & legs.
 * 3. landed  - Brief "phew, safe!" relief face + exhale puff, knees bend with
 *              crisp squash-and-stretch body impact before snapping back to alert.
 * 4. won     - Joyful double-arms-up victory grin.
 */
export const AnimatedCartoonMonkey: React.FC<AnimatedCartoonMonkeyProps> = ({ pose }) => {
  const [lookPhase, setLookPhase] = useState(0);
  const [blink, setBlink] = useState(false);

  // Rapid nervous traffic-scanning eye movement when idle/alert
  useEffect(() => {
    if (pose !== 'idle') return;
    const scanTimer = window.setInterval(() => {
      setLookPhase((p) => (p + 1) % 4);
    }, 340);

    const blinkTimer = window.setInterval(() => {
      setBlink(true);
      window.setTimeout(() => setBlink(false), 120);
    }, 2900);

    return () => {
      window.clearInterval(scanTimer);
      window.clearInterval(blinkTimer);
    };
  }, [pose]);

  // Rapid left -> center -> right -> center pupil tracking for traffic watch
  const pupilOffsets = [
    { x: -3.4, y: -1.4 }, // looking up-left at incoming car top
    { x: 3.4, y: -1.2 },  // snapping right toward next lane
    { x: -2.8, y: 0.6 },  // glancing left
    { x: 2.8, y: -0.6 },  // leaning sight forward-right
  ];
  const currentLook =
    pose === 'hopping'
      ? { x: 1.5, y: -1.5 }
      : pose === 'landed'
      ? { x: 0, y: 0 }
      : pupilOffsets[lookPhase];

  const poseContainerClass =
    pose === 'hopping'
      ? 'monkey-somersault-jump'
      : pose === 'landed'
      ? 'monkey-squash-land'
      : pose === 'won'
      ? 'monkey-win-bounce'
      : 'monkey-idle-bounce';

  return (
    <div
      data-testid="game-monkey"
      data-monkey-pose={pose}
      className="relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center select-none pointer-events-none"
    >
      <style>{`
        @keyframes monkeyIdleBounce {
          0%, 100% { transform: translateY(0px) rotate(3deg) scale(1, 1); }
          25% { transform: translateY(-4px) rotate(6deg) scale(0.98, 1.03); }
          50% { transform: translateY(2px) rotate(4deg) scale(1.04, 0.96); }
          75% { transform: translateY(-3px) rotate(7deg) scale(0.99, 1.02); }
        }
        @keyframes monkeySomersault {
          0% { transform: translateY(2px) rotate(0deg) scale(1.06, 0.92); }
          28% { transform: translateY(-10px) rotate(118deg) scale(1.08, 1.08); }
          56% { transform: translateY(-14px) rotate(210deg) scale(1.10, 1.06); }
          84% { transform: translateY(-5px) rotate(308deg) scale(1.04, 1.04); }
          100% { transform: translateY(0px) rotate(360deg) scale(1, 1); }
        }
        @keyframes monkeySquashLand {
          0% { transform: translateY(-8px) scale(0.92, 1.10); }
          32% { transform: translateY(10px) scale(1.22, 0.76); }
          68% { transform: translateY(-3px) scale(0.96, 1.06); }
          100% { transform: translateY(0px) scale(1, 1); }
        }
        @keyframes monkeyWinBounce {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-10px) scale(1.06); }
        }
        @keyframes monkeyFootTapLeft {
          0%, 45%, 100% { transform: translateY(0px); }
          22% { transform: translateY(-5px) rotate(-8deg); }
        }
        @keyframes monkeyFootTapRight {
          0%, 50%, 95%, 100% { transform: translateY(0px); }
          72% { transform: translateY(-5px) rotate(8deg); }
        }
        @keyframes monkeyArmWaveL {
          0%, 100% { transform: rotate(-22deg); }
          50% { transform: rotate(28deg); }
        }
        @keyframes monkeyArmWaveR {
          0%, 100% { transform: rotate(26deg); }
          50% { transform: rotate(-24deg); }
        }
        @keyframes monkeyTailWag {
          0%, 100% { transform: rotate(-8deg); }
          50% { transform: rotate(12deg); }
        }
        @keyframes monkeySweatDrop {
          0% { transform: translateY(0px); opacity: 0.95; }
          75% { transform: translateY(8px); opacity: 0.85; }
          100% { transform: translateY(11px); opacity: 0; }
        }
        @keyframes monkeyTongueWiggle {
          0%, 100% { transform: rotate(-6deg) scaleY(1); }
          50% { transform: rotate(10deg) scaleY(1.16); }
        }
        @keyframes monkeyPhewPuff {
          0% { transform: translate(0px, 0px) scale(0.65); opacity: 0.95; }
          100% { transform: translate(16px, -10px) scale(1.35); opacity: 0; }
        }
        .monkey-idle-bounce { transform-origin: 50% 82%; animation: monkeyIdleBounce 0.66s ease-in-out infinite; }
        .monkey-somersault-jump { transform-origin: 50% 52%; animation: monkeySomersault 0.38s linear forwards; }
        .monkey-squash-land { transform-origin: 50% 84%; animation: monkeySquashLand 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .monkey-win-bounce { transform-origin: 50% 82%; animation: monkeyWinBounce 0.45s ease-in-out infinite; }
        .monkey-foot-l { transform-box: fill-box; transform-origin: 60% 10%; animation: monkeyFootTapLeft 0.54s ease-in-out infinite; }
        .monkey-foot-r { transform-box: fill-box; transform-origin: 40% 10%; animation: monkeyFootTapRight 0.54s ease-in-out infinite; }
        .monkey-arm-l { transform-box: fill-box; transform-origin: 85% 75%; animation: monkeyArmWaveL 0.13s ease-in-out infinite; }
        .monkey-arm-r { transform-box: fill-box; transform-origin: 15% 75%; animation: monkeyArmWaveR 0.13s ease-in-out infinite; }
        .monkey-tail { transform-box: fill-box; transform-origin: 90% 85%; animation: monkeyTailWag 0.85s ease-in-out infinite; }
        .monkey-sweat { animation: monkeySweatDrop 1.2s ease-in infinite; }
        .monkey-tongue-nervous { transform-box: fill-box; transform-origin: 50% 0%; animation: monkeyTongueWiggle 0.26s ease-in-out infinite; }
        .monkey-phew-puff { animation: monkeyPhewPuff 0.52s ease-out forwards; }
      `}</style>

      {/* Stationary Ground Shadow Layer */}
      <svg viewBox="0 0 130 130" className="absolute inset-0 w-full h-full pointer-events-none">
        <ellipse
          cx="65"
          cy="113"
          rx={pose === 'hopping' ? 22 : pose === 'landed' ? 42 : 34}
          ry={pose === 'hopping' ? 5.5 : 8.5}
          fill="rgba(0,0,0,0.32)"
        />
      </svg>

      {/* Animated HTML Wrapper for Reliable Somersault Flip, Squash & Bounce */}
      <div className={`w-full h-full ${poseContainerClass}`}>
        <svg viewBox="0 0 130 130" className="w-full h-full drop-shadow-md overflow-visible">
          {/* Curly Expressive Monkey Tail */}
          <g className="monkey-tail">
            <path
              d="M36 84 C16 84, 10 66, 18 54 C24 46, 33 50, 29 58 C26 63, 21 61, 23 56"
              fill="none"
              stroke="#231f20"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d="M36 84 C16 84, 10 66, 18 54 C24 46, 33 50, 29 58 C26 63, 21 61, 23 56"
              fill="none"
              stroke="#8b5a2b"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>

          {/* Left Foot / Leg (bent on landing, tapping on idle, tucked/flailing in jump) */}
          <g className={pose === 'idle' ? 'monkey-foot-l' : ''}>
            {pose === 'hopping' ? (
              <path
                d="M46 86 L34 96 L42 103 L53 91 Z"
                fill="#e8be8c"
                stroke="#231f20"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            ) : pose === 'landed' ? (
              <path
                d="M42 86 C35 92, 35 101, 41 107 L55 107 L53 92 Z"
                fill="#e8be8c"
                stroke="#231f20"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            ) : (
              <path
                d="M46 90 L41 107 L56 107 L53 92 Z"
                fill="#e8be8c"
                stroke="#231f20"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            )}
          </g>

          {/* Right Foot / Leg */}
          <g className={pose === 'idle' ? 'monkey-foot-r' : ''}>
            {pose === 'hopping' ? (
              <path
                d="M78 86 L92 94 L87 102 L72 91 Z"
                fill="#e8be8c"
                stroke="#231f20"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            ) : pose === 'landed' ? (
              <path
                d="M78 86 C86 91, 88 100, 84 106 L70 106 L71 91 Z"
                fill="#e8be8c"
                stroke="#231f20"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            ) : (
              <path
                d="M73 88 L73 104 L88 104 L81 88 Z"
                fill="#e8be8c"
                stroke="#231f20"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            )}
          </g>

          {/* Back / Left Arm */}
          <g className={pose === 'hopping' ? 'monkey-arm-l' : ''}>
            {pose === 'hopping' || pose === 'won' ? (
              <path
                d="M42 66 C26 52, 20 38, 28 32 C34 28, 40 36, 36 44 L45 58 Z"
                fill="#8b5a2b"
                stroke="#231f20"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            ) : (
              <path
                d="M42 64 C30 68, 28 82, 36 86 C41 88, 46 82, 44 74 Z"
                fill="#7a4c21"
                stroke="#231f20"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            )}
          </g>

          {/* Torso / Body */}
          <path
            d="M39 62 C34 78, 40 96, 63 96 C86 96, 92 78, 86 62 C82 52, 44 52, 39 62 Z"
            fill="#8b5a2b"
            stroke="#231f20"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Tan Cream Belly Patch */}
          <ellipse cx="66" cy="77" rx="16" ry="15" fill="#f3d2a2" />

          {/* Front / Right Arm */}
          <g className={pose === 'hopping' ? 'monkey-arm-r' : ''}>
            {pose === 'hopping' || pose === 'won' ? (
              <path
                d="M84 64 C98 48, 108 36, 100 29 C94 25, 88 33, 92 41 L80 57 Z"
                fill="#9c6734"
                stroke="#231f20"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            ) : pose === 'landed' ? (
              <path
                d="M84 66 C94 74, 96 86, 87 88 C81 89, 78 81, 80 73 Z"
                fill="#9c6734"
                stroke="#231f20"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            ) : (
              /* Idle forward-ready arm bent slightly toward next lane */
              <path
                d="M83 64 C94 69, 98 79, 91 84 C85 87, 80 80, 81 73 Z"
                fill="#9c6734"
                stroke="#231f20"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            )}
          </g>

          {/* Big Cute Monkey Ears */}
          <g>
            <circle cx="34" cy="40" r="11" fill="#8b5a2b" stroke="#231f20" strokeWidth="2.6" />
            <circle cx="34" cy="40" r="6.5" fill="#f3d2a2" stroke="#231f20" strokeWidth="1.6" />
            <circle cx="34" cy="40" r="3.5" fill="#e5989b" />

            <circle cx="94" cy="39" r="10.5" fill="#8b5a2b" stroke="#231f20" strokeWidth="2.6" />
            <circle cx="94" cy="39" r="6" fill="#f3d2a2" stroke="#231f20" strokeWidth="1.6" />
            <circle cx="94" cy="39" r="3" fill="#e5989b" />
          </g>

          {/* Monkey Head */}
          <path
            d="M36 42 C34 22, 50 13, 66 13 C84 13, 95 24, 93 44 C92 58, 82 66, 66 66 C48 66, 37 58, 36 42 Z"
            fill="#8b5a2b"
            stroke="#231f20"
            strokeWidth="2.8"
          />
          {/* Classic Monkey Hair Tuft */}
          <path
            d="M58 14 C56 7, 63 5, 65 11 C67 5, 74 7, 71 14 Z"
            fill="#6f441d"
            stroke="#231f20"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Heart-Shaped Cream Face Mask + Muzzle */}
          <path
            d="M42 40 C42 29, 54 25, 65 31 C75 25, 88 29, 88 40 C92 49, 86 64, 67 64 C47 64, 39 50, 42 40 Z"
            fill="#f3d2a2"
            stroke="#231f20"
            strokeWidth="2.1"
          />

          {/* Expressive Eyebrows based on State */}
          {pose === 'hopping' ? (
            <>
              {/* Surprised high raised brows */}
              <path d="M47 25 Q54 19 61 24" stroke="#231f20" strokeWidth="2.6" fill="none" strokeLinecap="round" />
              <path d="M72 24 Q79 19 85 25" stroke="#231f20" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            </>
          ) : pose === 'idle' ? (
            <>
              {/* Slightly tense / worried angled brows */}
              <path d="M47 29 Q54 27 60 25" stroke="#231f20" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              <path d="M72 25 Q78 27 84 29" stroke="#231f20" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M48 27 Q54 24 60 27" stroke="#231f20" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              <path d="M72 27 Q78 24 84 27" stroke="#231f20" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            </>
          )}

          {/* Expressive Eyes */}
          {pose === 'landed' ? (
            /* "Shukar hai bach gaya!" relieved happy squeezed eyes for a moment */
            <>
              <path d="M48 39 Q55 32 62 39" stroke="#231f20" strokeWidth="3.2" fill="none" strokeLinecap="round" />
              <path d="M71 39 Q78 32 85 39" stroke="#231f20" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            </>
          ) : pose === 'hopping' ? (
            /* Wide open thrilled / surprised eyes */
            <>
              <ellipse cx="55" cy="37" rx="8.5" ry="9.5" fill="#ffffff" stroke="#231f20" strokeWidth="2.3" />
              <ellipse cx="78" cy="37" rx="8" ry="9" fill="#ffffff" stroke="#231f20" strokeWidth="2.3" />
              <circle cx="56" cy="36" r="3.4" fill="#18181b" />
              <circle cx="79" cy="36" r="3.2" fill="#18181b" />
              <circle cx="57.5" cy="34.5" r="1.3" fill="#ffffff" />
              <circle cx="80.5" cy="34.5" r="1.2" fill="#ffffff" />
            </>
          ) : blink ? (
            <>
              <line x1="48" y1="38" x2="62" y2="38" stroke="#231f20" strokeWidth="3" strokeLinecap="round" />
              <line x1="71" y1="38" x2="85" y2="38" stroke="#231f20" strokeWidth="3" strokeLinecap="round" />
            </>
          ) : (
            /* Idle alert traffic-watching eyes darting left <-> right */
            <>
              <ellipse cx="55" cy="38" rx="8" ry="8.5" fill="#ffffff" stroke="#231f20" strokeWidth="2.2" />
              <ellipse cx="78" cy="38" rx="7.6" ry="8.2" fill="#ffffff" stroke="#231f20" strokeWidth="2.2" />
              <circle cx={55 + currentLook.x} cy={38 + currentLook.y} r="3.2" fill="#18181b" />
              <circle cx={78 + currentLook.x} cy={38 + currentLook.y} r="3" fill="#18181b" />
              <circle cx={56.2 + currentLook.x} cy={36.6 + currentLook.y} r="1.1" fill="#ffffff" />
              <circle cx={79.2 + currentLook.x} cy={36.6 + currentLook.y} r="1" fill="#ffffff" />
            </>
          )}

          {/* Cute Monkey Nostrils */}
          <circle cx="63" cy="48" r="1.6" fill="#5c3a1d" />
          <circle cx="70" cy="48" r="1.6" fill="#5c3a1d" />

          {/* Cheek Rosy Blushes */}
          <ellipse cx="47" cy="49" rx="4" ry="2.4" fill="#f87171" opacity="0.45" />
          <ellipse cx="86" cy="49" rx="3.8" ry="2.4" fill="#f87171" opacity="0.45" />

          {/* Mouth & Tongue Expression */}
          {pose === 'hopping' ? (
            /* Wide playful excited open mouth ("Yeeeah! Ye lo main chala!") */
            <>
              <path
                d="M55 52 Q67 50 79 52 C79 62, 55 62, 55 52 Z"
                fill="#7f1d1d"
                stroke="#231f20"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path d="M61 59 Q67 55 73 59 Q67 62 61 59 Z" fill="#fb7185" />
            </>
          ) : pose === 'landed' || pose === 'won' ? (
            /* Relieved "phew, safe!" smile */
            <path
              d="M57 54 Q67 62 77 54"
              stroke="#231f20"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
          ) : (
            /* Idle: slightly pursed nervous mouth with tiny tongue sticking out & wiggling */
            <>
              <path
                d="M57 56 Q66 53 76 56"
                stroke="#231f20"
                strokeWidth="2.4"
                fill="none"
                strokeLinecap="round"
              />
              <path
                className="monkey-tongue-nervous"
                d="M69 55 C69 62, 76 62, 76 55 Z"
                fill="#fb7185"
                stroke="#231f20"
                strokeWidth="1.6"
              />
            </>
          )}

          {/* Nervous Sweat Drop on Forehead in Idle Tension */}
          {pose === 'idle' && (
            <path
              className="monkey-sweat"
              d="M87 21 C87 21, 91 27, 91 29.5 A4 4 0 1 1 83 29.5 C83 27, 87 21, 87 21 Z"
              fill="#60a5fa"
              stroke="#1e3a8a"
              strokeWidth="1.3"
            />
          )}

          {/* Relief Breath Puff ("phew!") on Safe Landing */}
          {pose === 'landed' && (
            <g className="monkey-phew-puff">
              <circle cx="84" cy="52" r="3.5" fill="rgba(255,255,255,0.85)" />
              <circle cx="91" cy="49" r="5" fill="rgba(226,232,240,0.75)" />
              <path d="M84 54 Q93 52 98 48" stroke="rgba(255,255,255,0.85)" strokeWidth="2" fill="none" strokeLinecap="round" />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};

/**
 * 4. Hit / Crash Dizzy Monkey
 * Knocked-back sprawl, popped/dizzy eyes, tongue sticking far out sideways,
 * spinning golden stars & tiny cartoon birds circling around the head!
 */
export const CrashedDizzyMonkey: React.FC = () => {
  return (
    <div
      data-testid="game-monkey"
      data-monkey-pose="crashed"
      className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center select-none pointer-events-none"
    >
      <style>{`
        @keyframes monkeyCrashTumble {
          0% { transform: translate(10px, -14px) rotate(16deg) scale(1.08); }
          35% { transform: translate(-12px, 5px) rotate(-28deg) scale(1.12, 0.86); }
          70% { transform: translate(-7px, 0px) rotate(-16deg) scale(0.98, 1.02); }
          100% { transform: translate(-9px, 3px) rotate(-22deg) scale(1); }
        }
        @keyframes orbitStars {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .monkey-crash-tumble { transform-origin: 50% 62%; animation: monkeyCrashTumble 0.36s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .monkey-orbit-halo { transform-box: fill-box; transform-origin: center; animation: orbitStars 0.95s linear infinite; }
      `}</style>

      {/* Grounded Shadow */}
      <svg viewBox="0 0 140 135" className="absolute inset-0 w-full h-full pointer-events-none">
        <ellipse cx="70" cy="116" rx="46" ry="9.5" fill="rgba(0,0,0,0.34)" />
      </svg>

      {/* Knocked-Back Sprawled Monkey */}
      <div className="w-full h-full monkey-crash-tumble">
        <svg viewBox="0 0 140 135" className="w-full h-full drop-shadow-lg overflow-visible">
          {/* Tail splayed sideways */}
          <path
            d="M36 92 C14 96, 8 76, 20 66"
            fill="none"
            stroke="#231f20"
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <path
            d="M36 92 C14 96, 8 76, 20 66"
            fill="none"
            stroke="#8b5a2b"
            strokeWidth="4.8"
            strokeLinecap="round"
          />

          {/* Splayed Legs */}
          <path
            d="M42 94 L22 104 L28 112 L48 100 Z"
            fill="#e8be8c"
            stroke="#231f20"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M84 94 L106 105 L100 113 L78 101 Z"
            fill="#e8be8c"
            stroke="#231f20"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Flattened / Knocked Body */}
          <ellipse
            cx="65"
            cy="84"
            rx="27"
            ry="20"
            fill="#8b5a2b"
            stroke="#231f20"
            strokeWidth="2.8"
          />
          <ellipse cx="66" cy="86" rx="16" ry="12" fill="#f3d2a2" />

          {/* Splayed Arms */}
          <path
            d="M40 76 L18 66 L14 74 L37 84 Z"
            fill="#8b5a2b"
            stroke="#231f20"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M90 76 L112 64 L116 73 L93 84 Z"
            fill="#9c6734"
            stroke="#231f20"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Ears */}
          <circle cx="34" cy="48" r="10.5" fill="#8b5a2b" stroke="#231f20" strokeWidth="2.5" />
          <circle cx="34" cy="48" r="5.5" fill="#e5989b" />
          <circle cx="96" cy="46" r="10.5" fill="#8b5a2b" stroke="#231f20" strokeWidth="2.5" />
          <circle cx="96" cy="46" r="5.5" fill="#e5989b" />

          {/* Dizzy Head */}
          <ellipse cx="65" cy="49" rx="28" ry="25" fill="#8b5a2b" stroke="#231f20" strokeWidth="2.8" />
          <path
            d="M41 47 C41 35, 54 32, 65 37 C76 32, 89 35, 89 47 C92 58, 82 70, 65 70 C47 70, 38 58, 41 47 Z"
            fill="#f3d2a2"
            stroke="#231f20"
            strokeWidth="2"
          />

          {/* Popped-Out / Bulging Dizzy Eyes with Swirl Marks */}
          <circle cx="52" cy="43" r="12" fill="#ffffff" stroke="#231f20" strokeWidth="2.8" />
          <circle cx="80" cy="42" r="12" fill="#ffffff" stroke="#231f20" strokeWidth="2.8" />
          {/* Spiral Dizzy Pupils */}
          <path
            d="M52 43 m-5.5 0 a 5.5 5.5 0 1 0 11 0 a 3.2 3.2 0 1 0 -6.4 0 a 1.5 1.5 0 1 0 3 0"
            fill="none"
            stroke="#18181b"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M80 42 m-5.5 0 a 5.5 5.5 0 1 0 11 0 a 3.2 3.2 0 1 0 -6.4 0 a 1.5 1.5 0 1 0 3 0"
            fill="none"
            stroke="#18181b"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Funny Shocked Mouth + Long Pink Tongue Sticking Out */}
          <ellipse cx="66" cy="59" rx="8.5" ry="6.5" fill="#7f1d1d" stroke="#231f20" strokeWidth="2.2" />
          <path
            d="M66 59 C77 60, 84 69, 78 76 C73 80, 64 74, 62 63 Z"
            fill="#fb7185"
            stroke="#231f20"
            strokeWidth="2.1"
          />
          <line x1="69" y1="64" x2="73" y2="71" stroke="#be123c" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>

      {/* Orbiting Golden Stars & Little Cartoon Birds Overhead */}
      <svg viewBox="0 0 140 135" className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
        <g className="monkey-orbit-halo">
          <ellipse cx="66" cy="20" rx="38" ry="11" fill="none" stroke="rgba(250,204,21,0.5)" strokeWidth="1.6" strokeDasharray="4 4" />
          {/* Star 1 */}
          <polygon
            points="32,16 34.5,21.5 40,21.5 35.5,25 37,30.5 32,27 27,30.5 28.5,25 24,21.5 29.5,21.5"
            fill="#facc15"
            stroke="#78350f"
            strokeWidth="1.3"
          />
          {/* Star 2 */}
          <polygon
            points="100,15 102,20 107,20 103,23.5 104.5,28.5 100,25.5 95.5,28.5 97,23.5 93,20 98,20"
            fill="#fde047"
            stroke="#78350f"
            strokeWidth="1.3"
          />
          {/* Tiny Chirping Blue Bird */}
          <g transform="translate(62, 4)">
            <ellipse cx="7" cy="6" rx="7" ry="5" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.4" />
            <polygon points="14,5 19,6.5 14,8.5" fill="#f59e0b" />
            <circle cx="9.5" cy="4.8" r="1.2" fill="#0f172a" />
          </g>
          {/* Tiny Chirping Yellow Bird */}
          <g transform="translate(44, 24)">
            <ellipse cx="6" cy="5.5" rx="6" ry="4.5" fill="#fbbf24" stroke="#78350f" strokeWidth="1.4" />
            <polygon points="0,4 -4.5,5.5 0,7" fill="#ea580c" />
            <circle cx="3.2" cy="4.2" r="1.1" fill="#0f172a" />
          </g>
        </g>
      </svg>
    </div>
  );
};
