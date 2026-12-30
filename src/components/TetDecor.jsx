import { useCallback, useEffect, useState } from 'react';

const SEASON_KEY = 'hom-nay-an-gi-season';

function getInitialSeason() {
  try {
    const saved = localStorage.getItem(SEASON_KEY);
    if (saved === 'default') return false;
    if (saved === 'tet' || saved === 'christmas') return true;
  } catch (e) {}
  return true;
}

export function useTetSeason() {
  const [isTet, setIsTet] = useState(getInitialSeason);

  useEffect(() => {
    const root = document.documentElement;
    if (isTet) {
      root.setAttribute('data-season', 'tet');
    } else {
      root.removeAttribute('data-season');
    }
    try {
      localStorage.setItem(SEASON_KEY, isTet ? 'tet' : 'default');
    } catch (e) {}
  }, [isTet]);

  const toggleTet = useCallback(() => {
    setIsTet((prev) => !prev);
  }, []);

  return { isTet, toggleTet };
}

export function TetToggle({ enabled, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={enabled ? 'Tắt giao diện Tết' : 'Bật giao diện Tết'}
      aria-pressed={enabled}
      title={enabled ? 'Tắt không khí Tết' : 'Bật không khí Tết'}
      className={`tet-toggle${enabled ? ' is-active' : ''}`}
    >
      <svg
        viewBox="0 0 16 16"
        className="w-4 h-4"
        fill="none"
        aria-hidden="true"
      >
        <g fill="currentColor" opacity="0.92">
          <ellipse cx="8" cy="3.6" rx="1.9" ry="2.7" />
          <ellipse cx="12.2" cy="6.6" rx="1.9" ry="2.7" transform="rotate(72 12.2 6.6)" />
          <ellipse cx="10.6" cy="11.5" rx="1.9" ry="2.7" transform="rotate(144 10.6 11.5)" />
          <ellipse cx="5.4" cy="11.5" rx="1.9" ry="2.7" transform="rotate(216 5.4 11.5)" />
          <ellipse cx="3.8" cy="6.6" rx="1.9" ry="2.7" transform="rotate(288 3.8 6.6)" />
        </g>
        <circle cx="8" cy="8" r="1.45" fill={enabled ? '#F59E0B' : 'var(--ux-surface-2, #F5F1EC)'} />
      </svg>
    </button>
  );
}

export function TetBlossomSprig() {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="tet-blossom-sprig"
    >
      {/* Nhành cây mảnh vắt ngang góc phải trên của logo */}
      <path
        d="M3 25 C10 19, 17 14, 29 8"
        stroke="#5C3A21"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M15 16 C16 11, 18 8, 20 5"
        stroke="#5C3A21"
        strokeWidth="1.4"
        strokeLinecap="round"
        fill="none"
      />
      {/* Lá non mùa xuân */}
      <path
        d="M23.5 11.5 C26.5 11.2, 28.8 13, 29.2 15.2 C26.8 15.4, 24.5 13.9, 23.5 11.5 Z"
        fill="#4ADE80"
      />
      <path
        d="M23.5 11.5 L27.6 14"
        stroke="#15803D"
        strokeWidth="0.7"
        strokeLinecap="round"
      />
      {/* Bông hoa đào 5 cánh hồng phấn */}
      <g transform="translate(13.5 17.5)">
        <g>
          <ellipse cx="0" cy="-4.3" rx="2.6" ry="3.3" fill="#FDA4AF" />
          <ellipse cx="4.1" cy="-1.3" rx="2.6" ry="3.3" fill="#FB7185" transform="rotate(72 4.1 -1.3)" />
          <ellipse cx="2.5" cy="3.5" rx="2.6" ry="3.3" fill="#FDA4AF" transform="rotate(144 2.5 3.5)" />
          <ellipse cx="-2.5" cy="3.5" rx="2.6" ry="3.3" fill="#FB7185" transform="rotate(216 -2.5 3.5)" />
          <ellipse cx="-4.1" cy="-1.3" rx="2.6" ry="3.3" fill="#FDA4AF" transform="rotate(288 -4.1 -1.3)" />
        </g>
        <circle cx="0" cy="0" r="1.9" fill="#FDE047" />
        <circle cx="0" cy="0" r="0.9" fill="#F59E0B" />
      </g>
      {/* Bông hoa mai vàng nhỏ điểm phía trên */}
      <g transform="translate(22 9.5) scale(0.76)">
        <g>
          <ellipse cx="0" cy="-4.2" rx="2.5" ry="3.2" fill="#FDE047" />
          <ellipse cx="4" cy="-1.3" rx="2.5" ry="3.2" fill="#F59E0B" transform="rotate(72 4 -1.3)" />
          <ellipse cx="2.4" cy="3.4" rx="2.5" ry="3.2" fill="#FDE047" transform="rotate(144 2.4 3.4)" />
          <ellipse cx="-2.4" cy="3.4" rx="2.5" ry="3.2" fill="#F59E0B" transform="rotate(216 -2.4 3.4)" />
          <ellipse cx="-4" cy="-1.3" rx="2.5" ry="3.2" fill="#FDE047" transform="rotate(288 -4 -1.3)" />
        </g>
        <circle cx="0" cy="0" r="1.8" fill="#EA580C" />
        <circle cx="0" cy="0" r="0.8" fill="#FEF08A" />
      </g>
    </svg>
  );
}

function DaoFlower({ x, y, scale = 1, rotate = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <ellipse cx="0" cy="-4.6" rx="2.8" ry="3.6" fill="#FDA4AF" />
      <ellipse cx="4.37" cy="-1.42" rx="2.8" ry="3.6" fill="#FB7185" transform="rotate(72 4.37 -1.42)" />
      <ellipse cx="2.7" cy="3.72" rx="2.8" ry="3.6" fill="#FDA4AF" transform="rotate(144 2.7 3.72)" />
      <ellipse cx="-2.7" cy="3.72" rx="2.8" ry="3.6" fill="#FB7185" transform="rotate(216 -2.7 3.72)" />
      <ellipse cx="-4.37" cy="-1.42" rx="2.8" ry="3.6" fill="#FDA4AF" transform="rotate(288 -4.37 -1.42)" />
      <circle cx="0" cy="-2.2" r="1.1" fill="#FFE4E6" opacity="0.65" />
      <circle cx="0" cy="0" r="2.1" fill="#BE123C" />
      <circle cx="0" cy="-1.25" r="0.52" fill="#FEF08A" />
      <circle cx="1.18" cy="-0.38" r="0.52" fill="#FEF08A" />
      <circle cx="0.73" cy="1.01" r="0.52" fill="#FEF08A" />
      <circle cx="-0.73" cy="1.01" r="0.52" fill="#FEF08A" />
      <circle cx="-1.18" cy="-0.38" r="0.52" fill="#FEF08A" />
    </g>
  );
}

function MaiFlower({ x, y, scale = 1, rotate = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <ellipse cx="0" cy="-4.5" rx="2.9" ry="3.5" fill="#FDE047" />
      <ellipse cx="4.28" cy="-1.39" rx="2.9" ry="3.5" fill="#FACC15" transform="rotate(72 4.28 -1.39)" />
      <ellipse cx="2.65" cy="3.64" rx="2.9" ry="3.5" fill="#FDE047" transform="rotate(144 2.65 3.64)" />
      <ellipse cx="-2.65" cy="3.64" rx="2.9" ry="3.5" fill="#FACC15" transform="rotate(216 -2.65 3.64)" />
      <ellipse cx="-4.28" cy="-1.39" rx="2.9" ry="3.5" fill="#FDE047" transform="rotate(288 -4.28 -1.39)" />
      <circle cx="0" cy="-2.1" r="1.15" fill="#FEF9C3" opacity="0.72" />
      <circle cx="0" cy="0" r="2.0" fill="#EA580C" />
      <circle cx="0" cy="0" r="0.95" fill="#FEF08A" />
    </g>
  );
}

export function TetHeaderFrieze() {
  return (
    <div className="tet-frieze" aria-hidden="true">
      <div className="tet-hairline" />
      <div className="tet-frieze-inner">
        {/* Cành Đào Hồng Phấn (Trái) */}
        <svg className="tet-branch tet-branch-dao" viewBox="0 0 250 36" fill="none">
          {/* Cành chính & nhánh phụ */}
          <path
            d="M-2 2 C34 4, 62 17, 102 15 C144 13, 178 24, 232 16"
            className="tet-bark"
            stroke="#5C3422"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M-2 1.6 C34 3.6, 62 16.5, 102 14.5 C144 12.5, 178 23.4, 232 15.5"
            stroke="#7C4A32"
            strokeWidth="1.0"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M48 9 C60 15, 68 23, 84 26"
            className="tet-bark"
            stroke="#5C3422"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M128 16 C138 11, 152 8, 170 9"
            className="tet-bark"
            stroke="#5C3422"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M180 20 C196 24, 210 27, 224 25"
            className="tet-bark"
            stroke="#5C3422"
            strokeWidth="1.7"
            strokeLinecap="round"
          />

          {/* Lá non mùa xuân */}
          <g fill="#22C55E" stroke="#15803D" strokeWidth="0.6">
            <path d="M18 6 C23 11, 20 17, 14 17 C12 12, 13 8, 18 6 Z" />
            <path d="M68 18 C75 18, 79 23, 76 27 C70 26, 66 23, 68 18 Z" />
            <path d="M114 15 C119 10, 126 10, 129 14 C124 18, 118 18, 114 15 Z" />
            <path d="M168 10 C174 5, 180 6, 182 10 C177 14, 171 14, 168 10 Z" />
            <path d="M212 24 C218 28, 225 27, 228 23 C222 20, 215 21, 212 24 Z" />
          </g>

          {/* Nụ đào hồng chúm chím */}
          <circle cx="84" cy="26" r="3" fill="#FB7185" />
          <circle cx="84" cy="25.2" r="1.4" fill="#FDA4AF" />
          <circle cx="156" cy="9" r="2.7" fill="#FB7185" />
          <circle cx="204" cy="25" r="2.6" fill="#FDA4AF" />
          <circle cx="234" cy="15.5" r="2.8" fill="#FB7185" />

          {/* 5 Bông hoa đào */}
          <DaoFlower x={30} y={13} scale={1.05} rotate={-10} />
          <DaoFlower x={96} y={14} scale={0.92} rotate={18} />
          <DaoFlower x={138} y={20} scale={0.82} rotate={-22} />
          <DaoFlower x={182} y={13} scale={0.72} rotate={12} />
          <DaoFlower x={221} y={18} scale={0.62} rotate={-6} />
        </svg>

        {/* Tâm điểm: Bánh Chưng Xanh & Lộc Xuân (Giữa) */}
        <svg className="tet-centerpiece" viewBox="0 0 156 38" fill="none">
          {/* Sợi tơ vàng nối nhẹ hai bên */}
          <path
            d="M6 4 Q29 10 52 4"
            stroke="#D97706"
            strokeWidth="1"
            strokeOpacity="0.45"
            strokeLinecap="round"
          />
          <path
            d="M104 4 Q127 10 150 4"
            stroke="#D97706"
            strokeWidth="1"
            strokeOpacity="0.45"
            strokeLinecap="round"
          />
          {/* Hạt cát tường đỏ - vàng */}
          <circle cx="50" cy="7" r="2.3" fill="#DC2626" stroke="#FDE047" strokeWidth="0.7" />
          <circle cx="106" cy="7" r="2.3" fill="#DC2626" stroke="#FDE047" strokeWidth="0.7" />

          {/* Cặp hoa đào (trái) & hoa mai (phải) kề bên bánh chưng */}
          <path d="M51 22 C54 27, 60 28, 63 24 C59 20, 54 19, 51 22 Z" fill="#22C55E" stroke="#15803D" strokeWidth="0.6" />
          <DaoFlower x={57} y={17} scale={0.72} rotate={-14} />

          <path d="M105 22 C102 27, 96 28, 93 24 C97 20, 102 19, 105 22 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="0.6" />
          <MaiFlower x={99} y={17} scale={0.72} rotate={14} />

          {/* Bánh Chưng Xanh vuông vắn gói lá dong */}
          <g>
            {/* 4 nếp gấp lá dong gặp nhau ở tâm */}
            <rect x="64" y="5" width="28" height="28" rx="3.5" fill="#15803D" />
            <path d="M67.5 5 H88.5 Q92 5 92 8.5 L78 19 L64 8.5 Q64 5 67.5 5 Z" fill="#16A34A" />
            <path d="M64 8.5 L78 19 L64 29.5 Q64 29.5 64 29.5 Z" fill="#15803D" />
            <path d="M92 8.5 L92 29.5 L78 19 Z" fill="#166534" />
            <path d="M64 29.5 L78 19 L92 29.5 Q92 33 88.5 33 H67.5 Q64 33 64 29.5 Z" fill="#14532D" />

            {/* Gân lá dong tinh tế */}
            <path d="M67 9 L89 29 M89 9 L67 29" stroke="#22C55E" strokeOpacity="0.35" strokeWidth="0.7" />
            <rect x="64" y="5" width="28" height="28" rx="3.5" stroke="#052E16" strokeOpacity="0.45" strokeWidth="1" />

            {/* 4 dây lạt giang vàng ngà đan ô 3×3 */}
            <rect x="71.4" y="5" width="2.2" height="28" fill="#FEF3C7" stroke="#D97706" strokeWidth="0.45" />
            <rect x="82.4" y="5" width="2.2" height="28" fill="#FEF3C7" stroke="#D97706" strokeWidth="0.45" />
            <rect x="64" y="12.4" width="28" height="2.2" fill="#FEF3C7" stroke="#D97706" strokeWidth="0.45" />
            <rect x="64" y="23.4" width="28" height="2.2" fill="#FEF3C7" stroke="#D97706" strokeWidth="0.45" />

            {/* Nhãn đỏ hình thoi Tết ở chính giữa */}
            <rect
              x="73"
              y="14"
              width="10"
              height="10"
              rx="1.2"
              transform="rotate(45 78 19)"
              fill="#DC2626"
              stroke="#FDE047"
              strokeWidth="0.9"
            />
            <rect
              x="76.4"
              y="17.4"
              width="3.2"
              height="3.2"
              rx="0.4"
              transform="rotate(45 78 19)"
              fill="#FDE047"
            />
          </g>
        </svg>

        {/* Cành Mai Vàng (Phải) */}
        <svg className="tet-branch tet-branch-mai" viewBox="0 0 250 36" fill="none">
          {/* Cành chính & nhánh phụ */}
          <path
            d="M252 2 C216 4, 188 17, 148 15 C106 13, 72 24, 18 16"
            className="tet-bark"
            stroke="#5C3422"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M252 1.6 C216 3.6, 188 16.5, 148 14.5 C106 12.5, 72 23.4, 18 15.5"
            stroke="#7C4A32"
            strokeWidth="1.0"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M202 9 C190 15, 182 23, 166 26"
            className="tet-bark"
            stroke="#5C3422"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M122 16 C112 11, 98 8, 80 9"
            className="tet-bark"
            stroke="#5C3422"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M70 20 C54 24, 40 27, 26 25"
            className="tet-bark"
            stroke="#5C3422"
            strokeWidth="1.7"
            strokeLinecap="round"
          />

          {/* Lộc non mùa xuân */}
          <g fill="#4ADE80" stroke="#65A30D" strokeWidth="0.6">
            <path d="M232 6 C227 11, 230 17, 236 17 C238 12, 237 8, 232 6 Z" />
            <path d="M182 18 C175 18, 171 23, 174 27 C180 26, 184 23, 182 18 Z" />
            <path d="M136 15 C131 10, 124 10, 121 14 C126 18, 132 18, 136 15 Z" />
            <path d="M82 10 C76 5, 70 6, 68 10 C73 14, 79 14, 82 10 Z" />
            <path d="M38 24 C32 28, 25 27, 22 23 C28 20, 35 21, 38 24 Z" />
          </g>

          {/* Nụ mai vàng - xanh non */}
          <circle cx="166" cy="26" r="3" fill="#FACC15" />
          <circle cx="166" cy="25.2" r="1.4" fill="#FEF08A" />
          <circle cx="94" cy="9" r="2.7" fill="#84CC16" />
          <circle cx="46" cy="25" r="2.6" fill="#FACC15" />
          <circle cx="16" cy="15.5" r="2.8" fill="#FDE047" />

          {/* 5 Bông hoa mai vàng */}
          <MaiFlower x={220} y={13} scale={1.05} rotate={10} />
          <MaiFlower x={154} y={14} scale={0.92} rotate={-18} />
          <MaiFlower x={112} y={20} scale={0.82} rotate={22} />
          <MaiFlower x={68} y={13} scale={0.72} rotate={-12} />
          <MaiFlower x={29} y={18} scale={0.62} rotate={6} />
        </svg>
      </div>
    </div>
  );
}

const TET_PETALS = [
  { x: '4%', kind: 'dao', size: '7px', dur: '19s', delay: '-3s', drift: '22px', rot: '220deg', op: 0.72 },
  { x: '9%', kind: 'mai', size: '6px', dur: '22s', delay: '-11s', drift: '-20px', rot: '-180deg', op: 0.65 },
  { x: '15%', kind: 'dao', size: '8px', dur: '17s', delay: '-6s', drift: '26px', rot: '260deg', op: 0.76 },
  { x: '20%', kind: 'mai', size: '7px', dur: '24s', delay: '-15s', drift: '-18px', rot: '200deg', op: 0.62 },
  { x: '26%', kind: 'dao', size: '6px', dur: '20s', delay: '-2s', drift: '20px', rot: '-240deg', op: 0.68 },
  { x: '31%', kind: 'mai', size: '9px', dur: '18s', delay: '-9s', drift: '-26px', rot: '190deg', op: 0.74 },
  { x: '37%', kind: 'dao', size: '7px', dur: '23s', delay: '-14s', drift: '18px', rot: '280deg', op: 0.60 },
  { x: '42%', kind: 'mai', size: '6px', dur: '16s', delay: '-5s', drift: '-22px', rot: '-210deg', op: 0.70 },
  { x: '48%', kind: 'dao', size: '8px', dur: '21s', delay: '-12s', drift: '24px', rot: '230deg', op: 0.78 },
  { x: '53%', kind: 'mai', size: '7px', dur: '19s', delay: '-1s', drift: '-24px', rot: '-190deg', op: 0.64 },
  { x: '59%', kind: 'dao', size: '6px', dur: '24s', delay: '-17s', drift: '16px', rot: '250deg', op: 0.58 },
  { x: '64%', kind: 'mai', size: '8px', dur: '17.5s', delay: '-7s', drift: '-20px', rot: '210deg', op: 0.72 },
  { x: '70%', kind: 'dao', size: '9px', dur: '22.5s', delay: '-13s', drift: '26px', rot: '-260deg', op: 0.75 },
  { x: '75%', kind: 'mai', size: '6px', dur: '18.5s', delay: '-4s', drift: '-18px', rot: '180deg', op: 0.66 },
  { x: '81%', kind: 'dao', size: '7px', dur: '20.5s', delay: '-10s', drift: '22px', rot: '240deg', op: 0.70 },
  { x: '86%', kind: 'mai', size: '8px', dur: '16.5s', delay: '-8s', drift: '-24px', rot: '-220deg', op: 0.74 },
  { x: '91%', kind: 'dao', size: '6px', dur: '23.5s', delay: '-16s', drift: '18px', rot: '200deg', op: 0.55 },
  { x: '96%', kind: 'mai', size: '7px', dur: '19.5s', delay: '-3.5s', drift: '-22px', rot: '-240deg', op: 0.68 },
];

export function TetPetalFall() {
  return (
    <div className="tet-petal-layer" aria-hidden="true">
      {TET_PETALS.map((p, i) => (
        <span
          key={i}
          className={`tet-petal is-${p.kind}`}
          style={{
            '--x': p.x,
            '--size': p.size,
            '--dur': p.dur,
            '--delay': p.delay,
            '--drift': p.drift,
            '--rot': p.rot,
            '--op': p.op,
          }}
        />
      ))}
    </div>
  );
}
