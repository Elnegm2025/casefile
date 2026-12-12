export function Radar() {
  return <div className="radar" aria-hidden="true">
    <svg viewBox="0 0 510 385" fill="none">
      <defs>
        <pattern id="dots" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1.1" fill="#452451" opacity=".26" /></pattern>
        <radialGradient id="planet"><stop stopColor="#ffe7d0"/><stop offset=".72" stopColor="#fed2fc"/><stop offset="1" stopColor="#c79dff"/></radialGradient>
      </defs>
      <path fill="url(#dots)" d="M0 0h510v385H0z"/>
      <circle cx="255" cy="192" r="145" fill="#c67ee5" opacity=".28" />
      <ellipse cx="255" cy="194" rx="188" ry="63" transform="rotate(-24 255 194)" stroke="#432244" strokeWidth="2.2" strokeDasharray="5 8"/>
      <circle cx="255" cy="192" r="115" fill="url(#planet)" stroke="#2c1f34" strokeWidth="3"/>
      <g stroke="#4e315f" strokeWidth="2" opacity=".7" transform="rotate(-24 255 192)">
        <ellipse cx="255" cy="192" rx="54" ry="115"/><ellipse cx="255" cy="192" rx="97" ry="115"/>
        <ellipse cx="255" cy="192" rx="115" ry="70"/><path d="M140 192h230M255 77v230"/>
      </g>
      <g transform="rotate(12 335 179)"><path d="M335 154a27 27 0 0 1 27 27c0 17-27 42-27 42s-27-25-27-42a27 27 0 0 1 27-27z" fill="#dfff80" stroke="#2c1f34" strokeWidth="2.5"/><circle cx="335" cy="181" r="9" fill="#2c1f34"/></g>
      <g fill="#fff6e7" stroke="#432244" strokeWidth="1.8"><path d="M139 78q2 20 23 23-21 3-23 23-3-20-24-23 21-3 24-23Z"/><path d="M410 234q2 19 20 22-18 2-20 20-2-18-21-20 19-3 21-22Z"/><path d="M103 246q2 11 13 13-11 2-13 13-1-11-13-13 12-2 13-13Z"/></g>
      <g transform="rotate(-8 134 309)"><rect x="49" y="289" width="170" height="42" rx="21" fill="#fff9e9" stroke="#3d2a43" strokeWidth="2"/><text x="134" y="316" textAnchor="middle" fill="#3d2a43" fontSize="15" fontWeight="800" fontFamily="system-ui">3 real clips</text></g>
      <g transform="rotate(9 413 68)"><rect x="343" y="48" width="137" height="40" rx="20" fill="#ddff88" stroke="#3d2a43" strokeWidth="2"/><text x="412" y="74" textAnchor="middle" fill="#3d2a43" fontSize="14" fontWeight="800" fontFamily="system-ui">1 mystery</text></g>
    </svg>
  </div>;
}
