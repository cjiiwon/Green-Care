// 식물 썸네일: src(사진 주소)가 있으면 사진을, 없으면 어두운 판 위의 잎 그림을 보여 준다.
// 사용 예: <LeafThumb size={108} />   <LeafThumb src={plant.thumbnailUrl} size={97} />
import './LeafThumb.css';

export default function LeafThumb({ src, size = 108, alt = '' }) {
  return (
    <span className="leaf-thumb" style={{ width: size, height: size }}>
      {src ? (
        <img src={src} alt={alt} />
      ) : (
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <radialGradient id="leaf-thumb-fill" cx="45%" cy="55%" r="65%">
              <stop offset="0" stopColor="#2f8f4e" />
              <stop offset="1" stopColor="#1b5430" />
            </radialGradient>
            <radialGradient id="leaf-thumb-spot">
              <stop offset="0" stopColor="#4a2a10" stopOpacity="0.95" />
              <stop offset="1" stopColor="#4a2a10" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            d="M50 9 C66 28 80 48 77 68 C75 82 63 92 50 92 C37 92 25 82 23 68 C20 48 34 28 50 9 Z"
            fill="url(#leaf-thumb-fill)"
            stroke="#4f8f5f"
            strokeWidth="2.2"
          />
          <path d="M50 9 V95" stroke="#6aa97a" strokeWidth="2.2" fill="none" />
          <path d="M50 40 C40 35 31 39 27 46 M50 40 C60 35 69 39 73 46" stroke="#5e9b6e" strokeWidth="1.6" fill="none" />
          <path d="M50 58 C41 54 32 58 29 64 M50 58 C59 54 68 58 71 64" stroke="#5e9b6e" strokeWidth="1.6" fill="none" />
          <ellipse cx="62" cy="40" rx="9" ry="7" fill="url(#leaf-thumb-spot)" />
          <ellipse cx="38" cy="64" rx="7" ry="5.5" fill="url(#leaf-thumb-spot)" />
        </svg>
      )}
    </span>
  );
}
