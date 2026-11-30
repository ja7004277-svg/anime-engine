import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import Svg, { Path, Circle, Ellipse, Rect } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  interpolate,
  Extrapolation,
  useDerivedValue,
  SharedValue,
} from 'react-native-reanimated';
import { Character, CharacterAnimation } from '@/types/character';

interface Props {
  character: Character;
  animation: CharacterAnimation;
  size: number;
  paused?: boolean;
  sensitivity?: number;
  motionBoost?: number;
}

// A drawn anime-style character built from SVG layers, each layer rigged as a
// separate part that swings with its own lag and amplitude.
function BuiltinPart({ name }: { name: string }) {
  const W = 120;
  switch (name) {
    case 'hairBack':
      return (
        <Svg width={W} height={W} viewBox="0 0 120 120">
          <Path
            d="M60 14 C30 14 20 40 22 64 C23 82 30 96 34 104 C36 96 33 78 36 62 C40 40 48 30 60 30 C72 30 80 40 84 62 C87 78 84 96 86 104 C90 96 97 82 98 64 C100 40 90 14 60 14 Z"
            fill="#5B4B8A"
          />
        </Svg>
      );
    case 'body':
      return (
        <Svg width={W} height={W} viewBox="0 0 120 120">
          <Path
            d="M60 30 C48 30 42 38 40 50 L36 78 C35 86 38 92 44 94 L76 94 C82 92 85 86 84 78 L80 50 C78 38 72 30 60 30 Z"
            fill="#3EDBF0"
          />
          <Path d="M52 30 L60 44 L68 30 Z" fill="#FFF0F5" opacity={0.9} />
          <Rect x={40} y={92} width={40} height={8} rx={4} fill="#2A2838" />
        </Svg>
      );
    case 'armLeft':
      return (
        <Svg width={W} height={W} viewBox="0 0 120 120">
          <Path d="M44 30 C34 34 30 48 30 62 L30 84 C30 90 36 92 40 90 C44 88 44 82 44 76 L46 54 Z" fill="#3AAFC9" />
        </Svg>
      );
    case 'armRight':
      return (
        <Svg width={W} height={W} viewBox="0 0 120 120">
          <Path d="M76 30 C86 34 90 48 90 62 L90 84 C90 90 84 92 80 90 C76 88 76 82 76 76 L74 54 Z" fill="#3AAFC9" />
        </Svg>
      );
    case 'head':
      return (
        <Svg width={W} height={W} viewBox="0 0 120 120">
          <Ellipse cx={60} cy={60} rx={34} ry={38} fill="#FFE3D0" />
        </Svg>
      );
    case 'face':
      return (
        <Svg width={W} height={W} viewBox="0 0 120 120">
          <Ellipse cx={46} cy={56} rx={5} ry={7} fill="#3B2E58" />
          <Ellipse cx={74} cy={56} rx={5} ry={7} fill="#3B2E58" />
          <Circle cx={48} cy={53} r={1.6} fill="#FFFFFF" />
          <Circle cx={76} cy={53} r={1.6} fill="#FFFFFF" />
          <Path d="M40 46 C44 42 50 42 53 45" stroke="#5B4B8A" strokeWidth={3} fill="none" strokeLinecap="round" />
          <Path d="M67 45 C70 42 76 42 80 46" stroke="#5B4B8A" strokeWidth={3} fill="none" strokeLinecap="round" />
          <Path d="M56 70 C58 73 62 73 64 70" stroke="#E2726E" strokeWidth={2.5} fill="none" strokeLinecap="round" />
          <Ellipse cx={38} cy={66} rx={4} ry={2.5} fill="#FF9EB5" opacity={0.7} />
          <Ellipse cx={82} cy={66} rx={4} ry={2.5} fill="#FF9EB5" opacity={0.7} />
        </Svg>
      );
    case 'hairFront':
      return (
        <Svg width={W} height={W} viewBox="0 0 120 120">
          <Path
            d="M26 58 C24 34 36 18 60 18 C84 18 96 34 94 58 C90 44 84 40 78 30 C74 40 60 44 46 40 C38 38 30 44 26 58 Z"
            fill="#6E5AA8"
          />
          <Path d="M78 30 C80 24 86 20 92 20 C88 26 86 30 84 34 Z" fill="#6E5AA8" />
        </Svg>
      );
    default:
      return null;
  }
}

interface PartNodeProps {
  part: Character['parts'][number];
  t: SharedValue<number>;
  anim: CharacterAnimation;
  sensitivity: number;
  motionBoost: number;
  size: number;
  swingPhase: number;
}

function PartNode({ part, t, anim, sensitivity, motionBoost, size, swingPhase }: PartNodeProps) {
  const phase = part.swingLag * 2.2;

  const style = useAnimatedStyle(() => {
    const wobble = t.value + phase + swingPhase;
    const swing = Math.sin(wobble) * part.swingAmp * sensitivity * motionBoost;
    const bob = interpolate(
      Math.sin(t.value * (anim.bobSpeed / 10) + phase),
      [-1, 1],
      [-anim.bobAmp * size, anim.bobAmp * size],
      Extrapolation.CLAMP
    );
    const sway = interpolate(
      Math.sin(t.value * (anim.swaySpeed / 10) + phase * 0.5),
      [-1, 1],
      [-anim.swayAmp * size, anim.swayAmp * size],
      Extrapolation.CLAMP
    );
    return {
      transform: [
        { translateX: sway },
        { translateY: bob },
        { rotate: `${part.rotation + swing}deg` },
      ],
    };
  }, [part, anim, sensitivity, motionBoost, size, swingPhase, phase]);

  const partSize = size * (part.sprite || part.asset ? 0.95 : 0.7) * part.scale;
  const visualWidth = part.sprite ? partSize * (part.sprite.width / part.sprite.height) : partSize;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.part,
        {
          left: size / 2 + part.x * size - visualWidth / 2,
          top: size / 2 + part.y * size - partSize / 2,
          width: visualWidth,
          height: partSize,
          zIndex: part.depth,
        },
        style,
      ]}
    >
      {part.kind === 'image' && (part.uri || part.asset) ? (
        part.sprite && part.asset ? (
          <View style={styles.spriteCrop}>
            <Image
              source={part.asset}
              style={{
                position: 'absolute',
                width: visualWidth * (part.sprite.sourceWidth / part.sprite.width),
                height: partSize * (part.sprite.sourceHeight / part.sprite.height),
                left: -visualWidth * (part.sprite.x / part.sprite.width),
                top: -partSize * (part.sprite.y / part.sprite.height),
              }}
              resizeMode="stretch"
            />
          </View>
        ) : (
          <Image
            source={part.asset ?? { uri: part.uri }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="contain"
            fadeDuration={0}
          />
        )
      ) : (
        part.builtin && <BuiltinPart name={part.builtin} />
      )}
    </Animated.View>
  );
}

export default function AnimatedCharacter({ character, animation, size, paused = false, sensitivity = 1, motionBoost = 1 }: Props) {
  const t = useSharedValue(Math.random() * 100);

  useEffect(() => {
    if (paused) return;
    t.value = withRepeat(
      withTiming(t.value + 1000, { duration: 400000, easing: Easing.linear }),
      -1,
      false
    );
  }, [paused, t]);

  const parts = useMemo(
    () => [...character.parts].sort((a, b) => a.depth - b.depth),
    [character.parts]
  );

  return (
    <View style={[styles.canvas, { width: size, height: size }]}>
      {parts.map((part, i) => (
        <PartNode
          key={part.id}
          part={part}
          t={t}
          anim={animation}
          sensitivity={sensitivity}
          motionBoost={motionBoost}
          size={size}
          swingPhase={(i * 0.7) % 6.28}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    position: 'relative',
    overflow: 'hidden',
  },
  part: {
    position: 'absolute',
  },
  spriteCrop: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
});
