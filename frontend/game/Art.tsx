export function Skyline() {
  return (
    <svg
      className="sky"
      viewBox="0 0 1100 420"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#22205d" />
          <stop offset=".55" stopColor="#c44375" />
          <stop offset="1" stopColor="#ff9252" />
        </linearGradient>
        <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.2" fill="#100e36" opacity=".38" />
        </pattern>
        <pattern
          id="glass"
          width="22"
          height="19"
          patternUnits="userSpaceOnUse"
        >
          <path fill="#ffb055" d="M2 1H9V8H2Z" />
          <path fill="#655590" d="M13 1H20V8H13Z" />
        </pattern>
      </defs>
      <rect width="1100" height="420" fill="url(#sky)" />
      <circle cx="834" cy="170" r="143" fill="#ffe085" />
      <path
        fill="#f0615d"
        d="M506 159L752 148 687 162 855 169ZM878 97L1182 61V82Z"
      />
      <rect width="1100" height="420" fill="url(#dots)" />
      {Array.from({ length: 38 }, (_, i) => (
        <rect
          key={i}
          x={i * 30}
          y={183 + ((i * 77) % 95)}
          width="35"
          height="300"
          fill="#582552"
        />
      ))}
      {Array.from({ length: 15 }, (_, i) => (
        <g
          key={i}
          transform={
            "translate(" +
            i * 78 +
            " " +
            (210 + ((i * 37) % 125) - (i === 8 || i === 13 ? 97 : 0)) +
            ")"
          }
        >
          <path fill="#121337" d="M0 300V0H22V-15H48V0H78V300Z" />
          <path stroke="#151434" strokeWidth="3" d="M32 0V-65" />
          <circle className="signal" cy="-66" cx="32" r="3" fill="#ff606b" />
          <rect x="6" y="10" width="44" height="230" fill="url(#glass)" />
          <rect x="56" width="21" height="300" fill="#322559" />
        </g>
      ))}
      <g stroke="#15112f" strokeWidth="7" fill="none">
        <path
          d="M1100 120L997 148 983 124 961 146 932 129 885 153 871 143 865 178 1100 198"
          fill="#261a43"
        />
        <path d="M883 144V56L952 66 972 56 993 80 1017 70 1100 77M918 65V138M1040 74V139M1074 76V149" />
        <path
          className="chips"
          d="M831 178L812 195 848 206ZM919 217L899 234 913 255Z"
          fill="#181734"
        />
        <path
          className="burst"
          d="M755 168L772 191 808 185 789 209 812 241 776 224 753 253 751 221 710 230 735 203 703 179 748 188Z"
          fill="#ff6645"
          strokeWidth="4"
        />
      </g>
      <g className="cry" transform="translate(750 117) rotate(-10)">
        <rect
          x="-78"
          y="-35"
          width="156"
          height="72"
          rx="36"
          stroke="#100a25"
          strokeWidth="5"
          fill="#fffaea"
        />
        <path
          d="M15 32L39 61 44 32"
          stroke="#100a25"
          strokeWidth="5"
          fill="#fffaea"
        />
        <text
          textAnchor="middle"
          y="12"
          fill="#100a25"
          fontSize="36"
          fontStyle="italic"
          fontWeight="1000"
        >
          HELP!
        </text>
      </g>
    </svg>
  );
}
