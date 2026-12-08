import { useEffect, useState } from 'react';

export default function Preloader({ onComplete }) {
  const [phase, setPhase] = useState('enter'); // 'enter' | 'hold' | 'exit'

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    const t1 = setTimeout(() => setPhase('hold'), 100);
    const t2 = setTimeout(() => setPhase('exit'), 3400);
    const t3 = setTimeout(() => {
      document.body.style.overflow = '';
      onComplete();
    }, 4200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      document.body.style.overflow = '';
    };
  }, []);

  const letters = 'NAVIA'.split('');

  return (
    <>
      <style>{`
        /* Letter drop-in */
        @keyframes letterDrop {
          0%   { opacity: 0; transform: translateY(-60px) scaleY(1.3); filter: blur(6px); }
          60%  { opacity: 1; transform: translateY(4px) scaleY(0.97); filter: blur(0); }
          100% { opacity: 1; transform: translateY(0) scaleY(1); filter: blur(0); }
        }

        /* Tagline slide up */
        @keyframes tagSlide {
          0%   { opacity: 0; transform: translateY(16px) letterSpacing(0.1em); }
          100% { opacity: 1; transform: translateY(0); }
        }

        /* Shimmer sweep */
        @keyframes shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }

        /* Gold line expand */
        @keyframes lineExpand {
          0%   { width: 0; opacity: 0; }
          20%  { opacity: 1; }
          100% { width: 120px; opacity: 1; }
        }

        /* Dot pulse */
        @keyframes dotPulse {
          0%, 100% { transform: scale(1); opacity: 0.4; }
          50%       { transform: scale(1.6); opacity: 1; }
        }

        /* Diamond spin */
        @keyframes diamondSpin {
          0%   { transform: rotate(0deg) scale(0); opacity: 0; }
          40%  { transform: rotate(180deg) scale(1.1); opacity: 1; }
          70%  { transform: rotate(360deg) scale(0.95); }
          100% { transform: rotate(405deg) scale(1); opacity: 1; }
        }

        /* Curtain wipe exit — splits up and down */
        @keyframes curtainUp {
          0%   { transform: translateY(0); }
          100% { transform: translateY(-100%); }
        }
        @keyframes curtainDown {
          0%   { transform: translateY(0); }
          100% { transform: translateY(100%); }
        }

        /* Background subtle pan */
        @keyframes bgPan {
          0%   { background-position: 0% 60%; }
          100% { background-position: 100% 40%; }
        }

        .preloader-letter {
          display: inline-block;
          opacity: 0;
          animation: letterDrop 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .preloader-shimmer {
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(201,169,110,0.35) 40%,
            rgba(255,255,255,0.5) 50%,
            rgba(201,169,110,0.35) 60%,
            transparent 100%
          );
          background-size: 400px 100%;
          animation: shimmer 1.8s ease-in-out infinite;
          animation-delay: 1s;
        }
        .curtain-top {
          animation: curtainUp 0.8s cubic-bezier(0.76, 0, 0.24, 1) forwards;
        }
        .curtain-bottom {
          animation: curtainDown 0.8s cubic-bezier(0.76, 0, 0.24, 1) forwards;
        }
      `}</style>

      {/* ── Curtain exit wrapper ── */}
      <div
        className="fixed inset-0 z-[9999]"
        style={{ pointerEvents: phase === 'exit' ? 'none' : 'all' }}
      >
        {/* Top curtain panel */}
        <div
          className={`absolute left-0 right-0 top-0 h-1/2 origin-top ${phase === 'exit' ? 'curtain-top' : ''}`}
          style={{
            background: 'linear-gradient(135deg, #F5F0EB 0%, #EDE5DA 50%, #E8DDD0 100%)',
            backgroundSize: '300% 300%',
            animation: phase !== 'exit'
              ? 'bgPan 6s ease-in-out infinite alternate'
              : undefined,
          }}
        />

        {/* Bottom curtain panel */}
        <div
          className={`absolute left-0 right-0 bottom-0 h-1/2 origin-bottom ${phase === 'exit' ? 'curtain-bottom' : ''}`}
          style={{
            background: 'linear-gradient(135deg, #EDE5DA 0%, #E8DDD0 50%, #F5F0EB 100%)',
            backgroundSize: '300% 300%',
            animation: phase !== 'exit'
              ? 'bgPan 6s ease-in-out infinite alternate-reverse'
              : undefined,
          }}
        />

        {/* Centre content — stays on top of both panels */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">

          {/* Diamond ornament */}
          <div
            style={{
              width: 10,
              height: 10,
              backgroundColor: '#C9A96E',
              transform: 'rotate(45deg)',
              marginBottom: 24,
              animation: 'diamondSpin 0.9s cubic-bezier(0.22,1,0.36,1) forwards',
              animationDelay: '0.1s',
              opacity: 0,
            }}
          />

          {/* NAVIA letters */}
          <div className="relative overflow-hidden px-2">
            <div className="flex items-center gap-1 sm:gap-2">
              {letters.map((l, i) => (
                <span
                  key={i}
                  className="preloader-letter font-serif text-[64px] sm:text-[88px] lg:text-[108px] font-semibold text-[#1A1A1A] leading-none select-none"
                  style={{ animationDelay: `${0.15 + i * 0.1}s` }}
                >
                  {l}
                </span>
              ))}
            </div>

            {/* Shimmer overlay */}
            <div
              className="preloader-shimmer absolute inset-0 pointer-events-none"
              style={{ mixBlendMode: 'overlay' }}
            />
          </div>

          {/* Gold divider lines + BOUTIQUE */}
          <div
            className="flex items-center gap-4 mt-3"
            style={{
              opacity: 0,
              animation: 'tagSlide 0.6s ease forwards',
              animationDelay: '0.85s',
            }}
          >
            <div
              style={{
                height: 1,
                backgroundColor: '#C9A96E',
                animation: 'lineExpand 0.8s ease forwards',
                animationDelay: '0.9s',
                width: 0,
              }}
            />
            <span
              className="text-[0.6rem] sm:text-[0.65rem] tracking-[0.5em] uppercase font-medium"
              style={{ color: '#C9A96E' }}
            >
              Boutique
            </span>
            <div
              style={{
                height: 1,
                backgroundColor: '#C9A96E',
                animation: 'lineExpand 0.8s ease forwards',
                animationDelay: '0.9s',
                width: 0,
              }}
            />
          </div>

          {/* Tagline */}
          <p
            className="mt-5 text-xs sm:text-sm tracking-[0.25em] uppercase text-[#9A9A9A] font-light"
            style={{
              opacity: 0,
              animation: 'tagSlide 0.6s ease forwards',
              animationDelay: '1.1s',
            }}
          >
            Curated fashion for the modern wardrobe
          </p>

          {/* Animated dots loader */}
          <div
            className="flex items-center gap-2 mt-10"
            style={{
              opacity: 0,
              animation: 'tagSlide 0.5s ease forwards',
              animationDelay: '1.3s',
            }}
          >
            {[0, 1, 2].map(i => (
              <div
                key={i}
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  backgroundColor: '#C9A96E',
                  animation: 'dotPulse 1.2s ease-in-out infinite',
                  animationDelay: `${1.4 + i * 0.2}s`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
