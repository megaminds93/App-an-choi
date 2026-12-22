import { useCallback, useEffect, useState } from 'react';
import { Snowflake } from 'lucide-react';

const SEASON_KEY = 'hom-nay-an-gi-season';

function getInitialSeason() {
  try {
    const saved = localStorage.getItem(SEASON_KEY);
    if (saved === 'default') return false;
    if (saved === 'christmas') return true;
  } catch (e) {}
  return true;
}

export function useChristmasSeason() {
  const [isChristmas, setIsChristmas] = useState(getInitialSeason);

  useEffect(() => {
    const root = document.documentElement;
    if (isChristmas) {
      root.setAttribute('data-season', 'christmas');
    } else {
      root.removeAttribute('data-season');
    }
    try {
      localStorage.setItem(SEASON_KEY, isChristmas ? 'christmas' : 'default');
    } catch (e) {}
  }, [isChristmas]);

  const toggleChristmas = useCallback(() => {
    setIsChristmas((prev) => !prev);
  }, []);

  return { isChristmas, toggleChristmas };
}

export function ChristmasToggle({ enabled, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={enabled ? 'Tắt giao diện Giáng sinh' : 'Bật giao diện Giáng sinh'}
      aria-pressed={enabled}
      title={enabled ? 'Tắt không khí Giáng sinh' : 'Bật không khí Giáng sinh'}
      className={`xmas-toggle${enabled ? ' is-active' : ''}`}
    >
      <Snowflake className="w-4 h-4" />
    </button>
  );
}

export function ChristmasSantaHat() {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="xmas-santa-hat"
    >
      <path
        d="M5 22C6 12 13 6 23 8c2.2.4 4.1 2 5 4.2-1.8-.9-3.9-.6-5.2.9L21 22H5z"
        fill="#B91C1C"
      />
      <path
        d="M6.2 21c.8-7.8 6-12.7 13.5-12.1-4.5 1.8-7.7 5.7-8.6 12.1H6.2z"
        fill="#DC2626"
      />
      <rect x="3" y="20.5" width="19.5" height="5" rx="2.5" fill="#FFFFFF" />
      <circle cx="27.8" cy="13" r="3" fill="#FFFFFF" />
    </svg>
  );
}

const FAIRY_SPARKS = [
  { left: '5%', top: '5.5px', tone: 'gold', dur: '3.6s', delay: '0s', size: '4px' },
  { left: '12.5%', top: '8px', tone: 'pearl', dur: '4.4s', delay: '0.8s', size: '5px' },
  { left: '20%', top: '5.5px', tone: 'amber', dur: '3.9s', delay: '1.6s', size: '4px' },
  { left: '30%', top: '5.5px', tone: 'pearl', dur: '4.8s', delay: '0.4s', size: '4px' },
  { left: '37.5%', top: '8px', tone: 'gold', dur: '3.5s', delay: '1.3s', size: '5px' },
  { left: '45%', top: '5.5px', tone: 'amber', dur: '4.2s', delay: '2.1s', size: '4px' },
  { left: '55%', top: '5.5px', tone: 'gold', dur: '4.6s', delay: '0.6s', size: '4px' },
  { left: '62.5%', top: '8px', tone: 'pearl', dur: '3.7s', delay: '1.8s', size: '5px' },
  { left: '70%', top: '5.5px', tone: 'amber', dur: '4.3s', delay: '0.2s', size: '4px' },
  { left: '80%', top: '5.5px', tone: 'pearl', dur: '3.8s', delay: '1.1s', size: '4px' },
  { left: '87.5%', top: '8px', tone: 'gold', dur: '4.7s', delay: '2.4s', size: '5px' },
  { left: '95%', top: '5.5px', tone: 'amber', dur: '4.0s', delay: '0.9s', size: '4px' },
];

export function ChristmasFairyLights() {
  return (
    <div className="xmas-garland" aria-hidden="true">
      <div className="xmas-hairline" />
      <svg
        className="xmas-wire"
        viewBox="0 0 1200 18"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0,1 Q150,15 300,1 Q450,15 600,1 Q750,15 900,1 Q1050,15 1200,1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {FAIRY_SPARKS.map((s, i) => (
        <span
          key={i}
          className={`xmas-spark is-${s.tone}`}
          style={{
            left: s.left,
            top: s.top,
            '--spark-size': s.size,
            '--spark-dur': s.dur,
            '--spark-delay': s.delay,
          }}
        />
      ))}
    </div>
  );
}

const SNOWFLAKES = [
  { x: '3%', size: '4px', dur: '14s', delay: '-2s', drift: '14px', op: 0.7 },
  { x: '7%', size: '6px', dur: '17s', delay: '-8s', drift: '-18px', op: 0.82 },
  { x: '11%', size: '3px', dur: '11s', delay: '-4s', drift: '12px', op: 0.62 },
  { x: '15%', size: '5px', dur: '15s', delay: '-10s', drift: '-15px', op: 0.76 },
  { x: '19%', size: '7px', dur: '19s', delay: '-1s', drift: '22px', op: 0.85 },
  { x: '23%', size: '4px', dur: '12s', delay: '-6s', drift: '-12px', op: 0.68 },
  { x: '27%', size: '5px', dur: '16s', delay: '-12s', drift: '16px', op: 0.74 },
  { x: '31%', size: '3px', dur: '10s', delay: '-3s', drift: '-10px', op: 0.6 },
  { x: '35%', size: '6px', dur: '18s', delay: '-7s', drift: '20px', op: 0.8 },
  { x: '39%', size: '4px', dur: '13s', delay: '-11s', drift: '-14px', op: 0.7 },
  { x: '43%', size: '5px', dur: '15s', delay: '-5s', drift: '18px', op: 0.78 },
  { x: '47%', size: '3px', dur: '11s', delay: '-9s', drift: '-11px', op: 0.62 },
  { x: '51%', size: '7px', dur: '19s', delay: '-14s', drift: '20px', op: 0.84 },
  { x: '55%', size: '4px', dur: '12s', delay: '-2.5s', drift: '-16px', op: 0.68 },
  { x: '59%', size: '5px', dur: '16s', delay: '-6.5s', drift: '15px', op: 0.75 },
  { x: '63%', size: '3px', dur: '9.5s', delay: '-4.5s', drift: '-12px', op: 0.6 },
  { x: '67%', size: '6px', dur: '17.5s', delay: '-13s', drift: '19px', op: 0.82 },
  { x: '71%', size: '4px', dur: '13.5s', delay: '-1.5s', drift: '-14px', op: 0.7 },
  { x: '75%', size: '5px', dur: '15.5s', delay: '-8.5s', drift: '16px', op: 0.76 },
  { x: '79%', size: '3px', dur: '10.5s', delay: '-5.5s', drift: '-10px', op: 0.62 },
  { x: '83%', size: '6px', dur: '18.5s', delay: '-10.5s', drift: '18px', op: 0.8 },
  { x: '87%', size: '4px', dur: '12.5s', delay: '-3.5s', drift: '-15px', op: 0.68 },
  { x: '91%', size: '5px', dur: '16.5s', delay: '-11.5s', drift: '14px', op: 0.74 },
  { x: '95%', size: '3px', dur: '11.5s', delay: '-7.5s', drift: '-12px', op: 0.64 },
  { x: '21%', size: '4px', dur: '14.5s', delay: '-9.5s', drift: '13px', op: 0.66 },
  { x: '49%', size: '6px', dur: '17s', delay: '-15s', drift: '-19px', op: 0.78 },
  { x: '69%', size: '4px', dur: '13s', delay: '-12.5s', drift: '15px', op: 0.7 },
  { x: '89%', size: '5px', dur: '15s', delay: '-6s', drift: '-14px', op: 0.72 },
];

export function ChristmasSnowfall() {
  return (
    <div className="xmas-snow-layer" aria-hidden="true">
      {SNOWFLAKES.map((f, i) => (
        <span
          key={i}
          className="xmas-flake"
          style={{
            '--x': f.x,
            '--size': f.size,
            '--dur': f.dur,
            '--delay': f.delay,
            '--drift': f.drift,
            '--op': f.op,
          }}
        />
      ))}
    </div>
  );
}
