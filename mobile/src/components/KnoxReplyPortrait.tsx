import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Easing, StyleSheet } from "react-native";

const opening = require("@/assets/images/knox-abrindo.webp");
const readingLoop = require("@/assets/images/knox-leitura-loop.webp");
const readingStill = require("@/assets/images/knox-lendo.webp");
const answering = require("@/assets/images/knox-respondendo.webp");
// 41 frames of 50 ms in knox-abrindo.webp, played once.
const OPENING_DURATION_MS = 2050;

export function useReducedMotion() {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let acceptInitialValue = true;
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", (value) => {
      acceptInitialValue = false;
      setReduced(value);
    });
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (acceptInitialValue) setReduced(value);
    }).catch(() => {});
    return () => {
      acceptInitialValue = false;
      subscription.remove();
    };
  }, []);
  return reduced;
}

const styles = StyleSheet.create({
  active: { width: 104, height: 104, borderRadius: 8 },
  still: { width: 40, height: 40, borderRadius: 6 },
});

function WaitingPortrait({ reduced }: { reduced: boolean }) {
  const [openingDisplayed, setOpeningDisplayed] = useState(false);
  const [opened, setOpened] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!openingDisplayed || opened) return;
    const timer = setTimeout(() => setOpened(true), OPENING_DURATION_MS);
    return () => clearTimeout(timer);
  }, [openingDisplayed, opened]);

  if (reduced || failed) {
    return <Image source={readingStill} accessible={false} style={styles.active} />;
  }
  return (
    <Image
      key={opened ? "reading" : "opening"}
      source={opened ? readingLoop : opening}
      accessible={false}
      style={styles.active}
      autoplay
      cachePolicy="disk"
      contentFit="contain"
      useAppleWebpCodec={false}
      onDisplay={opened ? undefined : () => setOpeningDisplayed(true)}
      onError={() => setFailed(true)}
    />
  );
}

function TurningPortrait({ reduced }: { reduced: boolean }) {
  const [turn] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) return;
    const animation = Animated.timing(turn, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
      isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [reduced, turn]);
  return (
    <Animated.View style={reduced ? undefined : { transform: [
      { perspective: 600 },
      { rotateY: turn.interpolate({ inputRange: [0, 1], outputRange: ["-12deg", "0deg"] }) },
      { translateY: turn.interpolate({ inputRange: [0, 1], outputRange: [3, 0] }) },
    ] }}>
      <Image source={answering} accessible={false} style={styles.active} />
    </Animated.View>
  );
}

export function KnoxReplyPortrait({ phase, reduced }: {
  phase: "waiting" | "streaming" | "done";
  reduced: boolean;
}) {
  if (phase === "waiting") return <WaitingPortrait reduced={reduced} />;
  if (phase === "streaming") return <TurningPortrait reduced={reduced} />;
  return <Image source={answering} accessible={false} style={styles.still} />;
}
