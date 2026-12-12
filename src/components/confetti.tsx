import { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

const COLORS = ['#F39C12', '#E74C3C', '#2ECC71', '#9B59B6', '#3498DB', '#F1F1F1'];
const PIECE_COUNT = 70;
const DURATION_S = 3.2;
const GRAVITY = 900; // px/s²

type Piece = {
  color: string;
  width: number;
  height: number;
  /** Initial speed, in px/s. */
  vx: number;
  vy: number;
  /** Sideways swing while falling. */
  sway: number;
  phase: number;
  /** Rotation speed, in degrees/s. */
  spin: number;
};

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function createPieces(): Piece[] {
  return Array.from({ length: PIECE_COUNT }, (_, i) => {
    const size = randomBetween(6, 11);
    return {
      color: COLORS[i % COLORS.length],
      width: size,
      height: i % 3 === 0 ? size : size * 1.8,
      vx: randomBetween(-340, 340),
      vy: randomBetween(-820, -260),
      sway: randomBetween(6, 22),
      phase: randomBetween(0, Math.PI * 2),
      spin: randomBetween(-420, 420),
    };
  });
}

/** One burst of confetti, played once when the component mounts. */
export function Confetti() {
  const { width, height } = useWindowDimensions();
  const [pieces] = useState(createPieces);
  // A single clock (in seconds) drives every piece, on the UI thread
  const time = useSharedValue(0);

  useEffect(() => {
    time.set(withTiming(DURATION_S, { duration: DURATION_S * 1000, easing: Easing.linear }));
  }, [time]);

  return (
    <View style={styles.layer} aria-hidden>
      {pieces.map((piece, i) => (
        <ConfettiPiece key={i} piece={piece} time={time} originX={width / 2} originY={height * 0.35} />
      ))}
    </View>
  );
}

type ConfettiPieceProps = {
  piece: Piece;
  time: SharedValue<number>;
  originX: number;
  originY: number;
};

function ConfettiPiece({ piece, time, originX, originY }: ConfettiPieceProps) {
  const animatedStyle = useAnimatedStyle(() => {
    const t = time.get();
    const x = piece.vx * t + Math.sin(t * 4 + piece.phase) * piece.sway;
    const y = piece.vy * t + (GRAVITY * t * t) / 2;
    return {
      // Fades out during the last second
      opacity: Math.min(1, Math.max(0, DURATION_S - t)),
      transform: [
        { translateX: x },
        { translateY: y },
        { rotate: `${piece.spin * t}deg` },
        // Flattening the piece makes it look like it flips in the air
        { scaleY: Math.cos(t * 6 + piece.phase) },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.piece,
        {
          left: originX,
          top: originY,
          width: piece.width,
          height: piece.height,
          backgroundColor: piece.color,
        },
        animatedStyle,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, overflow: 'hidden', pointerEvents: 'none' },
  piece: { position: 'absolute', borderRadius: 2 },
});
