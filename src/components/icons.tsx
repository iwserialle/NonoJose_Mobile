import Svg, { Circle, Path, Rect } from 'react-native-svg';

// Line icons drawn from the approved mockups (stroke style, 24 px grid).
export type IconName =
  | 'home'
  | 'grid'
  | 'receipt'
  | 'person'
  | 'bell'
  | 'back'
  | 'truck'
  | 'store'
  | 'route'
  | 'deck'
  | 'chart'
  | 'list'
  | 'settings'
  | 'plus'
  | 'camera'
  | 'pin'
  | 'close'
  | 'check'
  | 'next';

export function Icon({
  name,
  size = 24,
  color,
  strokeWidth = 1.8,
}: {
  name: IconName;
  size?: number;
  color: string;
  strokeWidth?: number;
}) {
  const p = {
    fill: 'none',
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden>
      {name === 'home' && (
        <Path {...p} d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
      )}
      {name === 'grid' && (
        <>
          <Rect {...p} x={3} y={3} width={7} height={7} rx={1.5} />
          <Rect {...p} x={14} y={3} width={7} height={7} rx={1.5} />
          <Rect {...p} x={3} y={14} width={7} height={7} rx={1.5} />
          <Rect {...p} x={14} y={14} width={7} height={7} rx={1.5} />
        </>
      )}
      {name === 'receipt' && (
        <>
          <Path {...p} d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
          <Path {...p} d="M9 8h6M9 12h6" />
        </>
      )}
      {name === 'person' && (
        <>
          <Circle {...p} cx={12} cy={8} r={4} />
          <Path {...p} d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
        </>
      )}
      {name === 'bell' && (
        <>
          <Path {...p} d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" />
          <Path {...p} d="M10 21h4" />
        </>
      )}
      {name === 'back' && <Path {...p} d="M15 5l-7 7 7 7" />}
      {name === 'truck' && (
        <>
          <Path {...p} d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
          <Circle {...p} cx={7} cy={18} r={2} />
          <Circle {...p} cx={17} cy={18} r={2} />
        </>
      )}
      {name === 'store' && (
        <>
          <Path {...p} d="M4 9l1.5-5h13L20 9" />
          <Path {...p} d="M4 9h16v2a3 3 0 0 1-5.3 2 3 3 0 0 1-5.4 0A3 3 0 0 1 4 11z" />
          <Path {...p} d="M5 13v8h14v-8M10 21v-5h4v5" />
        </>
      )}
      {name === 'route' && (
        <>
          <Circle {...p} cx={6} cy={19} r={2} />
          <Circle {...p} cx={18} cy={5} r={2} />
          <Path {...p} d="M8 19h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8" />
        </>
      )}
      {name === 'deck' && (
        <>
          <Rect {...p} x={3} y={4} width={18} height={12} rx={1.5} />
          <Path {...p} d="M12 16v4M8 20h8" />
        </>
      )}
      {name === 'chart' && <Path {...p} d="M4 20V10M10 20V4M16 20v-7M22 20H2" />}
      {name === 'list' && <Path {...p} d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1" />}
      {name === 'settings' && (
        <>
          <Circle {...p} cx={12} cy={12} r={3} />
          <Path
            {...p}
            d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"
          />
        </>
      )}
      {name === 'plus' && <Path {...p} d="M12 5v14M5 12h14" />}
      {name === 'camera' && (
        <>
          <Path {...p} d="M4 8h3l2-3h6l2 3h3v11H4z" />
          <Circle {...p} cx={12} cy={13} r={4} />
        </>
      )}
      {name === 'pin' && (
        <>
          <Path {...p} d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z" />
          <Circle {...p} cx={12} cy={9} r={2.5} />
        </>
      )}
      {name === 'close' && <Path {...p} d="M6 6l12 12M18 6L6 18" />}
      {name === 'check' && <Path {...p} d="M5 12l5 5 9-10" />}
      {name === 'next' && <Path {...p} d="M9 5l7 7-7 7" />}
    </Svg>
  );
}
