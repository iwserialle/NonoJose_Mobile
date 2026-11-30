import { useState } from 'react';
import { Pressable, View, type GestureResponderEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Body } from '@/components/ui';
import { useTheme } from '@/theme';

type Point = [number, number];

const toPath = (pts: Point[]) =>
  pts.length === 1
    ? `M${pts[0][0]} ${pts[0][1]}l0.1 0`
    : pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

/**
 * Finger signature box with a Clear button. Reports whether anything is drawn,
 * and the strokes as SVG path text (what the server will store as the signature).
 * `onDrawing` lets the page stop scrolling while the finger is down.
 */
export function SignaturePad({
  onChange,
  onDrawing,
  height = 140,
}: {
  onChange: (svgPaths: string[]) => void;
  onDrawing?: (drawing: boolean) => void;
  height?: number;
}) {
  const { c, radius } = useTheme();
  const [strokes, setStrokes] = useState<Point[][]>([]);

  const at = (e: GestureResponderEvent): Point => [
    e.nativeEvent.locationX,
    e.nativeEvent.locationY,
  ];
  const update = (next: Point[][]) => {
    setStrokes(next);
    onChange(next.map(toPath));
  };

  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Body weight="semibold" size={13} muted>
          Sign with your finger
        </Body>
        <Pressable
          accessibilityRole="button"
          onPress={() => update([])}
          style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 }}
        >
          <Body weight="semibold" size={13} style={{ color: c.accent }}>
            Clear
          </Body>
        </Pressable>
      </View>
      <View
        testID="signature-pad"
        accessibilityLabel={strokes.length ? 'Signature box, signed' : 'Signature box, empty'}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => {
          onDrawing?.(true);
          update([...strokes, [at(e)]]);
        }}
        onResponderMove={(e) => {
          if (!strokes.length) return;
          const last = strokes[strokes.length - 1];
          update([...strokes.slice(0, -1), [...last, at(e)]]);
        }}
        onResponderRelease={() => onDrawing?.(false)}
        onResponderTerminate={() => onDrawing?.(false)}
        style={{
          height,
          borderRadius: radius.lg,
          borderWidth: 2,
          borderStyle: 'dashed',
          borderColor: c.accent,
          backgroundColor: c.card,
          overflow: 'hidden',
        }}
      >
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: 22,
            height: 1,
            backgroundColor: c.line,
          }}
        />
        <Svg pointerEvents="none" width="100%" height="100%">
          {strokes.map((s, i) => (
            <Path
              key={i}
              d={toPath(s)}
              fill="none"
              stroke={c.text}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </Svg>
      </View>
    </View>
  );
}
