import { useId } from "react";
import {
  Coins, PiggyBank, Wallet, ShieldCheck, Users, Handshake, CalendarClock,
  Repeat, Lock, Target, HeartHandshake, Banknote, Gift, Hourglass,
  TrendingUp, GraduationCap, Trophy,
} from "lucide-react";

// [Icon, x, y, rotation, size] inside a 280x280 tile
const ICONS = [
  [Coins, 12, 14, -12, 30],
  [PiggyBank, 108, 8, 8, 34],
  [ShieldCheck, 212, 20, 14, 28],
  [Handshake, 52, 78, 10, 32],
  [CalendarClock, 160, 70, -8, 30],
  [Wallet, 236, 96, 12, 28],
  [Users, 8, 148, -6, 32],
  [Repeat, 104, 142, 0, 26],
  [Banknote, 176, 150, -14, 34],
  [Lock, 20, 214, 10, 26],
  [Target, 84, 208, -10, 30],
  [HeartHandshake, 150, 220, 6, 32],
  [Gift, 226, 196, -12, 28],
  [Hourglass, 250, 250, 8, 22],
  [TrendingUp, 128, 100, 0, 22],
  [GraduationCap, 60, 30, 6, 24],
  [Trophy, 200, 256, 0, 20],
];

const DOTS = [[96, 60], [200, 120], [40, 126], [140, 190], [250, 170], [60, 190], [270, 60], [14, 270]];

/**
 * Tiled thin-line doodle wallpaper. Fills its (relative) parent.
 * Colour comes from the text colour, so pass e.g. className="text-white/[0.07]".
 */
export default function ChatDoodles({ className = "text-white/[0.07]" }) {
  const id = "doodles" + useId().replace(/:/g, "");
  return (
    <svg
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    >
      <defs>
        <pattern id={id} width="280" height="280" patternUnits="userSpaceOnUse">
          {ICONS.map(([Icon, x, y, r, s], i) => (
            <g key={i} transform={`rotate(${r} ${x + s / 2} ${y + s / 2})`}>
              <Icon x={x} y={y} size={s} strokeWidth={1} />
            </g>
          ))}
          {DOTS.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.2" fill="none" stroke="currentColor" strokeWidth="1" />
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}