import { useState } from 'react';
import { Landmark } from 'lucide-react';
import { DrawingVariant } from '../types/monument';

interface MonumentImageProps {
  src?: string;
  drawingVariant?: DrawingVariant;
  alt: string;
  title: string;
  country: string;
  era?: string;
  className?: string;
}

function ArchitecturalBlueprint({
  variant,
  title,
  country,
  era,
  alt,
  className = '',
}: {
  variant: DrawingVariant;
  title: string;
  country: string;
  era?: string;
  alt: string;
  className?: string;
}) {
  return (
    <div
      className={`relative w-full aspect-video overflow-hidden bg-slate-50 border-b border-slate-100 select-none ${className}`}
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 800 450"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="arch-grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        <rect width="800" height="450" fill="#F8FAFC" />
        <rect width="800" height="450" fill="url(#arch-grid)" />

        {/* Architectural baseline & horizon */}
        <line
          x1="48"
          y1="378"
          x2="752"
          y2="378"
          stroke="#1E3A5F"
          strokeWidth="2"
        />
        <line
          x1="64"
          y1="388"
          x2="736"
          y2="388"
          stroke="#94A3B8"
          strokeWidth="1"
          strokeDasharray="6 4"
        />

        {/* Subtle dimension lines */}
        <g stroke="#9A6B2F" strokeWidth="1.2" opacity="0.8">
          <line x1="72" y1="90" x2="72" y2="378" strokeDasharray="4 4" />
          <line x1="66" y1="90" x2="78" y2="90" />
          <line x1="66" y1="378" x2="78" y2="378" />
        </g>

        {/* Variant-specific architectural elevation */}
        {variant === 'hypostyle' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            {/* Tall central clerestory columns */}
            {[290, 360, 440, 510].map((x) => (
              <g key={x}>
                <rect x={x - 14} y="128" width="28" height="250" fill="#FFFFFF" />
                <path d={`M ${x - 24} 108 L ${x + 24} 108 L ${x + 16} 128 L ${x - 16} 128 Z`} fill="#EEF2F6" />
              </g>
            ))}
            {/* Shorter flanking columns */}
            {[170, 225, 575, 630].map((x) => (
              <g key={x}>
                <rect x={x - 11} y="182" width="22" height="196" fill="#FFFFFF" />
                <rect x={x - 16} y="170" width="32" height="12" fill="#EEF2F6" />
              </g>
            ))}
            {/* Lintel & Obelisk */}
            <rect x="260" y="92" width="280" height="16" fill="#1E3A5F" />
            <rect x="135" y="160" width="530" height="10" fill="#EEF2F6" />
            <polygon points="120,378 134,378 130,115 127,98 124,115" fill="#9A6B2F" stroke="#9A6B2F" />
          </g>
        )}

        {variant === 'rock-temple' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            <path d="M 110 378 L 145 96 L 655 96 L 690 378 Z" fill="#EEF2F6" />
            <rect x="355" y="250" width="90" height="128" fill="#1E3A5F" />
            {[195, 285, 515, 605].map((x) => (
              <g key={x} fill="#FFFFFF">
                <rect x={x - 28} y="290" width="56" height="88" />
                <rect x={x - 24} y="185" width="48" height="105" />
                <circle cx={x} cy="158" r="20" />
                <path d={`M ${x - 26} 165 Q ${x} 128 ${x + 26} 165`} />
              </g>
            ))}
            <line x1="400" y1="68" x2="400" y2="250" stroke="#9A6B2F" strokeDasharray="5 4" />
          </g>
        )}

        {variant === 'citadel-domes' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            {/* Citadel base wall */}
            <rect x="120" y="275" width="560" height="103" fill="#EEF2F6" />
            {[160, 280, 520, 640].map((x) => (
              <rect key={x} x={x - 22} y="255" width="44" height="123" fill="#FFFFFF" />
            ))}
            {/* Mosque main dome & half-domes */}
            <path d="M 310 210 A 90 90 0 0 1 490 210 Z" fill="#FFFFFF" />
            <path d="M 245 245 A 45 45 0 0 1 335 245 Z" fill="#EEF2F6" />
            <path d="M 465 245 A 45 45 0 0 1 555 245 Z" fill="#EEF2F6" />
            <rect x="275" y="210" width="250" height="65" fill="#FFFFFF" />
            {/* Slender minarets */}
            <rect x="242" y="102" width="16" height="173" fill="#FFFFFF" />
            <polygon points="242,102 250,68 258,102" fill="#9A6B2F" stroke="#9A6B2F" />
            <rect x="542" y="102" width="16" height="173" fill="#FFFFFF" />
            <polygon points="542,102 550,68 558,102" fill="#9A6B2F" stroke="#9A6B2F" />
          </g>
        )}

        {variant === 'oval-plaza' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            <ellipse cx="400" cy="300" rx="250" ry="62" fill="#EEF2F6" />
            <ellipse cx="400" cy="300" rx="185" ry="40" fill="#FFFFFF" />
            {[170, 215, 265, 325, 475, 535, 585, 630].map((x, idx) => (
              <g key={x}>
                <rect
                  x={x - 6}
                  y={160 + (idx % 2) * 8}
                  width="12"
                  height={115 - (idx % 2) * 8}
                  fill="#FFFFFF"
                />
                <circle cx={x} cy={156 + (idx % 2) * 8} r="7" fill="#EEF2F6" />
              </g>
            ))}
            <line x1="170" y1="148" x2="345" y2="148" stroke="#9A6B2F" strokeWidth="3" />
            <line x1="455" y1="148" x2="630" y2="148" stroke="#9A6B2F" strokeWidth="3" />
            <rect x="382" y="255" width="36" height="45" fill="#FFFFFF" />
          </g>
        )}

        {variant === 'desert-bath' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            {/* Three barrel vaults */}
            <path d="M 160 220 A 65 65 0 0 1 290 220 L 290 378 L 160 378 Z" fill="#FFFFFF" />
            <path d="M 290 205 A 75 75 0 0 1 440 205 L 440 378 L 290 378 Z" fill="#EEF2F6" />
            <path d="M 440 220 A 65 65 0 0 1 570 220 L 570 378 L 440 378 Z" fill="#FFFFFF" />
            {/* Astronomical Dome */}
            <path d="M 570 250 A 55 55 0 0 1 680 250 L 680 378 L 570 378 Z" fill="#FFFFFF" />
            <circle cx="625" cy="240" r="32" stroke="#9A6B2F" strokeDasharray="3 3" />
            <path d="M 335 378 L 335 280 A 30 30 0 0 1 395 280 L 395 378 Z" fill="#1E3A5F" />
          </g>
        )}

        {variant === 'mountain-fort' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            {/* Moat & cliff */}
            <path d="M 80 378 L 150 280 L 210 280 L 230 360 L 290 360 L 310 245 L 550 245 L 620 378 Z" fill="#EEF2F6" />
            <rect x="275" y="140" width="90" height="145" fill="#FFFFFF" />
            <rect x="365" y="170" width="130" height="115" fill="#FFFFFF" />
            <rect x="495" y="130" width="95" height="155" fill="#FFFFFF" />
            {/* Battlements */}
            <path d="M 275 140 h18 v-12 h18 v12 h18 v-12 h18 v12 h18" />
            <path d="M 495 130 h19 v-12 h19 v12 h19 v-12 h19 v12 h19" />
            <line x1="210" y1="280" x2="275" y2="255" stroke="#9A6B2F" strokeWidth="3" />
          </g>
        )}

        {variant === 'mudbrick-palace' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            <rect x="145" y="175" width="510" height="203" fill="#EEF2F6" />
            <rect x="210" y="140" width="380" height="238" fill="#FFFFFF" />
            {/* Triangular Najdi ventilation openings */}
            {[250, 290, 330, 470, 510, 550].map((x) => (
              <g key={x}>
                <polygon points={`${x},190 ${x - 10},210 ${x + 10},210`} fill="#1E3A5F" />
                <polygon points={`${x},230 ${x - 10},250 ${x + 10},250`} fill="#1E3A5F" />
              </g>
            ))}
            {/* Stepped Najdi crenellations */}
            {[220, 280, 340, 400, 460, 520, 570].map((x) => (
              <polygon key={x} points={`${x - 16},140 ${x},116 ${x + 16},140`} fill="#FFFFFF" stroke="#9A6B2F" />
            ))}
            {/* Central columns */}
            {[365, 400, 435].map((x) => (
              <rect key={x} x={x - 7} y="275" width="14" height="103" fill="#EEF2F6" />
            ))}
          </g>
        )}

        {variant === 'rawshan-facade' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            <rect x="235" y="98" width="330" height="280" fill="#FFFFFF" />
            {/* Horizontal wooden tie beams */}
            {[160, 230, 300].map((y) => (
              <line key={y} x1="235" y1={y} x2="565" y2={y} stroke="#9A6B2F" strokeWidth="3" />
            ))}
            {/* Projecting wooden Rawshans */}
            <rect x="275" y="118" width="90" height="102" fill="#EEF2F6" />
            <rect x="435" y="118" width="90" height="102" fill="#EEF2F6" />
            <rect x="350" y="240" width="100" height="138" fill="#EEF2F6" />
            {[134, 152, 170, 188, 206].map((y) => (
              <g key={y} stroke="#1E3A5F" strokeWidth="1">
                <line x1="283" y1={y} x2="357" y2={y} />
                <line x1="443" y1={y} x2="517" y2={y} />
              </g>
            ))}
          </g>
        )}

        {variant === 'rock-art' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            <path d="M 110 378 Q 160 120 340 110 Q 520 98 675 378 Z" fill="#EEF2F6" />
            {/* Engraved stylized ibex & figures */}
            <g stroke="#9A6B2F" strokeWidth="2.5">
              <path d="M 270 250 L 330 250 M 280 250 L 275 290 M 320 250 L 325 290" />
              <path d="M 330 250 L 348 232 Q 320 185 280 205" />
              <circle cx="435" cy="215" r="14" />
              <line x1="435" y1="229" x2="435" y2="290" />
              <path d="M 405 248 L 435 240 L 465 252" />
              <path d="M 420 325 L 435 290 L 450 325" />
            </g>
          </g>
        )}

        {variant === 'citadel-bridge' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            {/* Sloped stone glacis */}
            <polygon points="100,378 240,165 650,165 710,378" fill="#EEF2F6" />
            <rect x="260" y="96" width="370" height="69" fill="#FFFFFF" />
            {/* Arched bridge leading up */}
            {[155, 200, 245].map((x, idx) => (
              <path
                key={x}
                d={`M ${x} 378 L ${x} ${300 - idx * 24} A 18 18 0 0 1 ${x + 36} ${300 - idx * 24} L ${x + 36} 378`}
                fill="#FFFFFF"
              />
            ))}
            <line x1="140" y1="312" x2="295" y2="215" stroke="#9A6B2F" strokeWidth="3" />
          </g>
        )}

        {variant === 'courtyard-mosque' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            <rect x="160" y="210" width="480" height="168" fill="#FFFFFF" />
            {[205, 255, 305, 495, 545, 595].map((x) => (
              <path
                key={x}
                d={`M ${x - 18} 378 L ${x - 18} 290 A 18 18 0 0 1 ${x + 18} 290 L ${x + 18} 378`}
                fill="#EEF2F6"
              />
            ))}
            {/* Central Eagle Dome & Gables */}
            <polygon points="340,210 400,158 460,210" fill="#EEF2F6" />
            <path d="M 358 158 A 42 42 0 0 1 442 158 Z" fill="#FFFFFF" />
            {/* Octagonal Treasury */}
            <rect x="180" y="255" width="48" height="44" fill="#9A6B2F" opacity="0.2" stroke="#9A6B2F" />
          </g>
        )}

        {variant === 'glacis-fortress' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            {/* Outer concentric wall */}
            <rect x="130" y="220" width="540" height="158" fill="#EEF2F6" />
            {/* Inner higher keep */}
            <rect x="230" y="135" width="340" height="130" fill="#FFFFFF" />
            <polygon points="210,378 265,240 535,240 590,378" fill="#FFFFFF" />
            {[170, 290, 400, 510, 630].map((x) => (
              <rect key={x} x={x - 18} y="195" width="36" height="183" fill="#FFFFFF" />
            ))}
          </g>
        )}

        {variant === 'obelisk-temple' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            <rect x="170" y="270" width="460" height="108" fill="#EEF2F6" />
            {[220, 285, 355, 445, 515, 580].map((x, idx) => (
              <polygon
                key={x}
                points={`${x - 10},378 ${x + 10},378 ${x + 6},${195 + (idx % 2) * 35} ${x},${172 + (idx % 2) * 35} ${x - 6},${195 + (idx % 2) * 35}`}
                fill="#FFFFFF"
                stroke={idx === 2 || idx === 3 ? '#9A6B2F' : '#1E3A5F'}
              />
            ))}
          </g>
        )}

        {variant === 'hippodrome-arch' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            {/* Triumphal Triple Arch */}
            <rect x="255" y="140" width="290" height="238" fill="#FFFFFF" />
            <path d="M 345 378 L 345 225 A 55 55 0 0 1 455 225 L 455 378 Z" fill="#EEF2F6" />
            <path d="M 275 378 L 275 275 A 25 25 0 0 1 325 275 L 325 378 Z" fill="#EEF2F6" />
            <path d="M 475 378 L 475 275 A 25 25 0 0 1 525 275 L 525 378 Z" fill="#EEF2F6" />
            {/* Aqueduct arches side */}
            {[115, 165, 595, 645].map((x) => (
              <path key={x} d={`M ${x} 378 L ${x} 260 A 18 18 0 0 1 ${x + 36} 260 L ${x + 36} 378`} fill="#EEF2F6" />
            ))}
          </g>
        )}

        {variant === 'sea-castle' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            {/* Sea horizon waves */}
            <path d="M 60 358 Q 140 342 220 358 T 380 358 T 540 358 T 700 358" stroke="#9A6B2F" />
            {/* Sea causeway arches */}
            {[110, 165, 220, 275].map((x) => (
              <path key={x} d={`M ${x} 358 L ${x} 310 A 18 18 0 0 1 ${x + 36} 310 L ${x + 36} 358`} fill="#EEF2F6" />
            ))}
            <line x1="95" y1="292" x2="340" y2="292" stroke="#1E3A5F" strokeWidth="3" />
            {/* Sea tower */}
            <rect x="340" y="160" width="240" height="198" fill="#FFFFFF" />
            <rect x="490" y="120" width="110" height="238" fill="#EEF2F6" />
            {[360, 390, 420, 450].map((x) => (
              <circle key={x} cx={x} cy="330" r="8" stroke="#9A6B2F" fill="#FFFFFF" />
            ))}
          </g>
        )}

        {variant === 'punic-harbor' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            <circle cx="400" cy="235" r="125" fill="#EEF2F6" />
            <circle cx="400" cy="235" r="88" fill="#FFFFFF" />
            <circle cx="400" cy="235" r="34" fill="#EEF2F6" stroke="#9A6B2F" />
            {/* Radial ship slips */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={400 + Math.cos(rad) * 52}
                  y1={235 + Math.sin(rad) * 52}
                  x2={400 + Math.cos(rad) * 86}
                  y2={235 + Math.sin(rad) * 86}
                  stroke="#9A6B2F"
                />
              );
            })}
          </g>
        )}

        {variant === 'amphitheater' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            <rect x="130" y="140" width="540" height="238" rx="18" fill="#FFFFFF" />
            {[155, 225, 295].map((y) => (
              <g key={y}>
                <line x1="130" y1={y} x2="670" y2={y} />
                {[175, 235, 295, 355, 415, 475, 535, 595].map((x) => (
                  <path
                    key={x}
                    d={`M ${x - 16} ${y + 62} L ${x - 16} ${y + 24} A 16 16 0 0 1 ${x + 16} ${y + 24} L ${x + 16} ${y + 62}`}
                    fill="#EEF2F6"
                  />
                ))}
              </g>
            ))}
          </g>
        )}

        {variant === 'capitol-columns' && (
          <g stroke="#1E3A5F" fill="none" strokeWidth="2.2">
            {/* Podium */}
            <rect x="175" y="318" width="450" height="60" fill="#EEF2F6" />
            {/* Triangular Pediment */}
            <polygon points="180,150 400,82 620,150" fill="#EEF2F6" />
            <rect x="195" y="150" width="410" height="20" fill="#FFFFFF" />
            {/* 6 Corinthian columns */}
            {[225, 295, 365, 435, 505, 575].map((x) => (
              <g key={x} fill="#FFFFFF">
                <rect x={x - 11} y="170" width="22" height="148" />
                <rect x={x - 15} y="170" width="30" height="12" fill="#EEF2F6" />
              </g>
            ))}
          </g>
        )}
      </svg>

      {/* Subtle Curatorial Diagram Caption */}
      <div className="absolute top-3 right-3 px-3 py-1.5 bg-white/95 border border-slate-200 rounded-lg text-[11px] font-bold text-[#1E3A5F]">
        مخطط معماري توضيحي · {country}
      </div>
      {era && (
        <div className="hidden sm:block absolute bottom-3 left-3 px-2.5 py-1 bg-white/95 border border-slate-200 rounded-lg text-[11px] text-slate-600">
          {title}
        </div>
      )}
    </div>
  );
}

export function MonumentImage({
  src,
  drawingVariant,
  alt,
  title,
  country,
  era,
  className = '',
}: MonumentImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src && drawingVariant) {
    return (
      <ArchitecturalBlueprint
        variant={drawingVariant}
        title={title}
        country={country}
        era={era}
        alt={alt}
        className={className}
      />
    );
  }

  if (!src || hasError) {
    return (
      <div
        className={`relative w-full aspect-video bg-gradient-to-br from-slate-200 via-slate-100 to-stone-200 flex flex-col items-center justify-center p-6 text-center border border-slate-200 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 rounded-2xl bg-white/80 border border-slate-200 flex items-center justify-center text-[#1E3A5F] mb-3">
          <Landmark className="w-6 h-6" aria-hidden="true" />
        </div>
        <p className="font-serif text-lg font-bold text-slate-900">{title}</p>
        <p className="text-sm text-slate-600 mt-1">{country}</p>
      </div>
    );
  }

  return (
    <div className={`relative w-full aspect-video overflow-hidden bg-slate-200 ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="w-full h-full object-cover transition-opacity duration-200"
      />
    </div>
  );
}
