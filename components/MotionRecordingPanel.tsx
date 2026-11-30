import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { Audio } from 'expo-av';
import { Camera, Mic, Square, Video, X } from 'lucide-react-native';
import { colors, fonts, radius } from '@/constants/theme';

interface Props {
  onMotionLevel: (level: number) => void;
}

export default function MotionRecordingPanel({ onMotionLevel }: Props) {
  const cameraRef = useRef<CameraView>(null);
  const audioRef = useRef<Audio.Recording | null>(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [microphonePermission, requestMicrophonePermission] = useMicrophonePermissions();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [pendingStart, setPendingStart] = useState(false);
  const [recording, setRecording] = useState(false);
  const [motionLevel, setMotionLevel] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [recording]);

  useEffect(() => {
    if (!pendingStart || !cameraOpen || !cameraReady) return;
    setPendingStart(false);
    void beginRecording();
  }, [pendingStart, cameraOpen, cameraReady]);

  useEffect(() => {
    return () => {
      audioRef.current?.stopAndUnloadAsync().catch(() => undefined);
      onMotionLevel(1);
    };
  }, [onMotionLevel]);

  const beginRecording = async () => {
    setError(null);
    setSeconds(0);
    try {
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const result = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
        (status) => {
          if (typeof status.metering !== 'number') return;
          const level = Math.max(0, Math.min(1, (status.metering + 60) / 60));
          setMotionLevel(level);
          onMotionLevel(0.9 + level * 1.1);
        },
        250
      );
      audioRef.current = result.recording;
      setRecording(true);

      const video = await cameraRef.current?.recordAsync({ maxDuration: 300 });
      if (video?.uri) setVideoUri(video.uri);
      await finishAudioRecording();
      setRecording(false);
      onMotionLevel(1);
    } catch {
      setError('تعذّر بدء التسجيل. تأكد من السماح بالكاميرا والميكروفون ثم حاول مرة أخرى.');
      await finishAudioRecording();
      setRecording(false);
      onMotionLevel(1);
    }
  };

  const finishAudioRecording = async () => {
    const active = audioRef.current;
    audioRef.current = null;
    if (!active) return;
    try {
      await active.stopAndUnloadAsync();
      setAudioUri(active.getURI());
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true });
    } catch {
      setError('تم حفظ الفيديو، لكن تعذّر إنهاء ملف الصوت.');
    }
  };

  const startRecording = async () => {
    setError(null);
    if (Platform.OS === 'web') {
      setError('التسجيل متاح على تطبيق أندرويد بعد التثبيت، وليس داخل معاينة الويب.');
      return;
    }
    const camera = cameraPermission?.granted
      ? cameraPermission
      : await requestCameraPermission();
    const microphone = microphonePermission?.granted
      ? microphonePermission
      : await requestMicrophonePermission();
    if (!camera.granted || !microphone.granted) {
      setError('يلزم السماح بالكاميرا والميكروفون لتسجيل الحركة والصوت.');
      return;
    }
    setCameraOpen(true);
    setPendingStart(true);
  };

  const stopRecording = async () => {
    setPendingStart(false);
    cameraRef.current?.stopRecording();
    await finishAudioRecording();
    setRecording(false);
    onMotionLevel(1);
  };

  const closeCamera = async () => {
    if (recording) await stopRecording();
    setCameraOpen(false);
    setCameraReady(false);
  };

  const formatSeconds = (value: number): string => {
    const minutes = Math.floor(value / 60).toString().padStart(2, '0');
    const secondsValue = (value % 60).toString().padStart(2, '0');
    return `${minutes}:${secondsValue}`;
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Video size={18} color={colors.primary} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>استوديو تسجيل الحركة</Text>
          <Text style={styles.subtitle}>الصوت يرفع حركة الشخصية تلقائيًا أثناء التسجيل</Text>
        </View>
      </View>

      {cameraOpen && Platform.OS !== 'web' ? (
        <View style={styles.cameraWrap}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing="front"
            mode="video"
            onCameraReady={() => setCameraReady(true)}
          />
          <View style={styles.cameraOverlay}>
            <View style={styles.timerPill}>
              <View style={[styles.liveDot, recording && styles.liveDotActive]} />
              <Text style={styles.timer}>{formatSeconds(seconds)}</Text>
            </View>
            <View style={styles.levelTrack}>
              <View style={[styles.levelFill, { width: `${Math.round(motionLevel * 100)}%` }]} />
            </View>
          </View>
          <Pressable style={styles.closeCamera} onPress={() => void closeCamera()}>
            <X size={18} color={colors.text} />
          </Pressable>
          <Pressable
            style={[styles.recordButton, recording && styles.stopButton]}
            onPress={() => void (recording ? stopRecording() : startRecording())}
            disabled={!cameraReady && !recording}
          >
            {recording ? <Square size={20} color={colors.text} fill={colors.text} /> : <Video size={20} color={colors.text} />}
          </Pressable>
          {!cameraReady && <ActivityIndicator style={styles.loading} color={colors.primary} />}
        </View>
      ) : (
        <Pressable style={styles.openButton} onPress={() => void startRecording()}>
          <Camera size={20} color={colors.text} />
          <Text style={styles.openButtonText}>فتح الكاميرا وبدء التسجيل</Text>
        </Pressable>
      )}

      {recording && (
        <View style={styles.recordingHint}>
          <Mic size={15} color={colors.success} />
          <Text style={styles.recordingHintText}>الميكروفون يقيس مستوى صوتك لتحريك الشخصية الآن</Text>
        </View>
      )}

      {error && <Text style={styles.error}>{error}</Text>}

      {(videoUri || audioUri) && (
        <View style={styles.savedRow}>
          <Text style={styles.savedTitle}>آخر تسجيل محفوظ محليًا</Text>
          <View style={styles.savedBadges}>
            {videoUri && <Text style={styles.savedBadge}>فيديو جاهز</Text>}
            {audioUri && <Text style={[styles.savedBadge, styles.savedAudio]}>صوت جاهز</Text>}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginTop: 16,
  },
  header: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  headerIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1 },
  title: { color: colors.text, fontFamily: fonts.bold, fontSize: 15, textAlign: 'right' },
  subtitle: { color: colors.textDim, fontFamily: fonts.regular, fontSize: 11, textAlign: 'right', marginTop: 2 },
  openButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: 12,
    marginTop: 14,
  },
  openButtonText: { color: colors.text, fontFamily: fonts.bold, fontSize: 13 },
  cameraWrap: {
    height: 300,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.bg,
    marginTop: 14,
    position: 'relative',
  },
  camera: { flex: 1 },
  cameraOverlay: { position: 'absolute', top: 10, left: 10, right: 10, gap: 8 },
  timerPill: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(15,14,23,0.78)',
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.textDim },
  liveDotActive: { backgroundColor: colors.error },
  timer: { color: colors.text, fontFamily: fonts.bold, fontSize: 12 },
  levelTrack: { height: 5, backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 3, overflow: 'hidden' },
  levelFill: { height: '100%', backgroundColor: colors.success, borderRadius: 3 },
  closeCamera: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(15,14,23,0.78)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordButton: {
    position: 'absolute',
    bottom: 14,
    alignSelf: 'center',
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopButton: { backgroundColor: colors.error },
  loading: { position: 'absolute', alignSelf: 'center', top: '45%' },
  recordingHint: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, marginTop: 10 },
  recordingHintText: { color: colors.success, fontFamily: fonts.medium, fontSize: 11, textAlign: 'right', flex: 1 },
  error: { color: colors.error, fontFamily: fonts.medium, fontSize: 12, textAlign: 'right', lineHeight: 18, marginTop: 10 },
  savedRow: { marginTop: 12, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 },
  savedTitle: { color: colors.textDim, fontFamily: fonts.regular, fontSize: 11, textAlign: 'right' },
  savedBadges: { flexDirection: 'row-reverse', gap: 6, marginTop: 6 },
  savedBadge: { color: colors.primary, backgroundColor: colors.primarySoft, borderRadius: radius.full, paddingHorizontal: 8, paddingVertical: 4, fontFamily: fonts.medium, fontSize: 10 },
  savedAudio: { color: colors.accent, backgroundColor: colors.accentSoft },
});
