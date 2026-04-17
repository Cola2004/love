interface DogRunnerProps {
  x: number;
  y: number;
  holding?: boolean;
  jumping?: boolean;
  bagBadges?: number;
}

function DogRunner({ x, y, holding = false, jumping = false, bagBadges = 0 }: DogRunnerProps) {
  return (
    <div
      className={`dog-runner ${holding ? 'holding' : ''} ${jumping ? 'jumping' : ''}`}
      style={{ left: `${x}%`, top: `${y}%` }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 250 210" className="dog-svg puppy-svg puppy-svg-yellow">
        <defs>
          <linearGradient id="dogYellowBody" x1="0" x2="1">
            <stop offset="0%" stopColor="#ffd96b" />
            <stop offset="100%" stopColor="#f4bd49" />
          </linearGradient>
          <linearGradient id="dogPinkBag" x1="0" x2="1">
            <stop offset="0%" stopColor="#ffbad0" />
            <stop offset="100%" stopColor="#f08fb2" />
          </linearGradient>
        </defs>
        <ellipse cx="104" cy="180" rx="70" ry="14" fill="rgba(129,100,77,0.13)" />
        <g>
          <ellipse cx="110" cy="118" rx="67" ry="43" fill="url(#dogYellowBody)" />
          <ellipse cx="164" cy="92" rx="38" ry="34" fill="url(#dogYellowBody)" />
          <ellipse cx="152" cy="62" rx="20" ry="24" fill="url(#dogYellowBody)" />
          <ellipse cx="190" cy="62" rx="20" ry="24" fill="url(#dogYellowBody)" />
          <path d="M136 61c-4-25 10-44 28-44 15 0 26 14 23 36" fill="none" stroke="#4e3c42" strokeWidth="8" strokeLinecap="round" />
          <path d="M187 61c5-25 23-39 39-34 12 4 17 18 7 37" fill="none" stroke="#4e3c42" strokeWidth="8" strokeLinecap="round" />
          <circle cx="157" cy="90" r="5.8" fill="#4e3c42" />
          <circle cx="181" cy="98" r="5" fill="#4e3c42" />
          <ellipse cx="190" cy="110" rx="6" ry="4" fill="#4e3c42" />
          <path d="M190 114c6 9 15 13 25 13" fill="none" stroke="#4e3c42" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="149" cy="103" r="6" fill="#f6a7b7" opacity="0.9" />
          <circle cx="201" cy="110" r="6" fill="#f6a7b7" opacity="0.9" />
          <path d="M47 124c-12 0-21 8-25 19" fill="none" stroke="#4e3c42" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M25 143c6 9 16 13 29 11" fill="none" stroke="#4e3c42" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M79 148v24M108 149v23M152 146v26M185 144v26" stroke="#4e3c42" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="103" cy="110" rx="26" ry="20" fill="#ffe48c" opacity="0.8" />
          <path d="M47 136c-10-14-9-33 2-45" fill="none" stroke="#f2c84d" strokeWidth="12" strokeLinecap="round" opacity="0.6" />
        </g>
        <g transform="translate(76 104)">
          <ellipse cx="22" cy="34" rx="43" ry="24" fill="#d8809d" opacity="0.16" />
          <path d="M-10 2h44c15 0 27 12 27 27v27H8c-20 0-36-16-36-36V10c0-5 4-8 8-8Z" fill="url(#dogPinkBag)" />
          <path d="M0 8c0-15 12-27 28-27 15 0 27 10 30 25" fill="none" stroke="#fff8fb" strokeWidth="6" strokeLinecap="round" />
          <circle cx="47" cy="23" r="5" fill="#fff8fb" />
          <path d="M17 13h15" stroke="#ffe7f0" strokeWidth="4" strokeLinecap="round" />
        </g>
      </svg>

      <div className="dog-bag-badges">
        {Array.from({ length: Math.min(bagBadges, 5) }).map((_, index) => (
          <span key={index} className="bag-badge">
            {['🍬', '🧋', '👍', '💌', '💗🚀'][index % 5]}
          </span>
        ))}
      </div>
    </div>
  );
}

export default DogRunner;
