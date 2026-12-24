import { useEffect, useState } from "react";

// The falling and swinging figures meet at the bottom of the arc.
export function Rescue({ motion }: { motion: boolean }) {
  const [time, tick] = useState(0);
  const [play, restart] = useState(0);
  useEffect(() => {
    if (!motion) return;
    let frame = 0;
    const start = performance.now();
    const draw = (now: number) => {
      const t = Math.max(0, (now - start) / 1250);
      tick(Math.min(2, t));
      if (t < 2) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [motion, play]);
  const t = motion ? time : 2;
  const angle = -1.09 * Math.cos((t * Math.PI) / 2);
  const x = 333 + 221 * Math.sin(angle),
    y = 221 * Math.cos(angle) - 56;
  const caught = t >= 1;
  const mx = caught ? x + 25 : 358,
    my = caught ? y + 13 : 62 + 116 * t * t;
  return (
    <div className="film">
      <svg
        viewBox="0 0 660 260"
        role="img"
        aria-label="Kestrel descends on a cable, catches Nia and lifts her above the rooftops."
      >
        <defs>
          <linearGradient id="twilight" x2="0" y2="1">
            <stop stopColor="#502259" />
            <stop offset="1" stopColor="#ff8462" />
          </linearGradient>
          <pattern
            id="windows"
            width="16"
            height="18"
            patternUnits="userSpaceOnUse"
          >
            <path fill="#ffa856" d="M2 3h6v8H2Z" />
          </pattern>
        </defs>
        <rect width="660" height="260" fill="url(#twilight)" />
        <circle fill="#ffdc80" cx="360" cy="120" r="104" />
        {Array.from({ length: 19 }, (_, i) => (
          <rect
            key={i}
            x={i * 37}
            y={154 + ((i * 59) % 85)}
            width="39"
            height="150"
            fill="#602855"
          />
        ))}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <g
            key={i}
            transform={
              "translate(" +
              [0, 60, 125, 191, 400, 490, 560, 615][i] +
              " " +
              [70, 145, 205, 236, 226, 145, 108, 50][i] +
              ")"
            }
          >
            <rect width="78" height="260" fill="#10112b" />
            <rect x="7" y="6" width="44" height="200" fill="url(#windows)" />
          </g>
        ))}
        <path d="M252 0V41L312 48 334 38 318 24H286V0" fill="#1e1234" />
        <path
          d={"M333 -56L" + (x - 4) + " " + (y - 21)}
          stroke="white"
          strokeWidth="3"
        />
        <g
          transform={"translate(" + x + " " + y + ")"}
          stroke="#11132f"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            d="M0 19L-24 31 -49 17M4 21L13 44 -7 52"
            fill="none"
            strokeWidth="13"
          />
          <path
            d="M-31 27L-49 17 -50 9M7 47L-7 52 -13 50"
            stroke="#49dfbb"
            fill="none"
            strokeWidth="9"
          />
          <path
            d="M-9 2L-22 -7 -4 -23"
            fill="none"
            stroke="#49dfbb"
            strokeWidth="10"
          />
          <path d="M-14 1L7 -1 10 23 -7 22Z" fill="#49dfbb" strokeWidth="3" />
          <circle r="12" cy="-10" fill="#49dfbb" strokeWidth="2" />
          <rect x="-10" y="-15" width="22" height="9" rx="4" fill="#142343" />
          <path
            d="M-14 -17H14M-9 6L7 17M5 6L-7 19"
            stroke="#ffd94b"
            strokeWidth="4"
          />
        </g>
        <g
          transform={
            "translate(" +
            mx +
            " " +
            my +
            ") rotate(" +
            (caught ? -22 : 20 * t) +
            ")"
          }
          strokeLinecap="round"
        >
          <path
            d="M-2 14L-9 30 -29 33M2 16L10 34 -5 43"
            stroke="#23182b"
            strokeWidth="9"
            fill="none"
          />
          <path
            d="M-4 -1L-17 -12M5 3L20 -8"
            stroke="#ffbc87"
            strokeWidth="6"
            fill="none"
          />
          <path
            d="M-9 -4L8 -4 6 20 -7 20Z"
            fill="#71e4f8"
            stroke="#11112b"
            strokeWidth="2"
          />
          <path d="M-8 -13Q0 -35 17 -17L26 -1 5 -8Z" fill="#a62218" />
          <circle
            cy="-12"
            r="9"
            fill="#ffb37e"
            stroke="#802229"
            strokeWidth="2"
          />
          <path
            d="M-10 -12Q0 -17 4 -18L15 -7Q12 -23 2 -24Q-10 -24 -10 -12"
            fill="#b0231b"
          />
        </g>
        <path
          d={"M" + (x + 6) + " " + (y + 7) + "l13 15 15 -3"}
          stroke="#49dfbb"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
        />
        {caught && (
          <g transform="translate(108 74) rotate(-7)">
            <path
              d="M-61 -23H88V22H-61Z"
              fill="#ffda52"
              stroke="#12122a"
              strokeWidth="4"
            />
            <text
              x="12"
              y="8"
              textAnchor="middle"
              fontSize="21"
              fontWeight="1000"
              fontStyle="italic"
              fill="#12122a"
            >
              GOT YOU!
            </text>
          </g>
        )}
      </svg>
      {motion && (
        <button
          className="plain"
          onClick={() => {
            tick(0);
            restart((p) => p + 1);
          }}
        >
          ↻ Replay animation
        </button>
      )}
    </div>
  );
}
