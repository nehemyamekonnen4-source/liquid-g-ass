import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, Switch, Pressable, StyleSheet, Animated,
  PanResponder, AppState, useWindowDimensions, StatusBar,
} from 'react-native';
import LiquidGlass from './modules/liquid-glass';

const C = {
  bg: '#05070F', blue: '#0A84FF', blue2: '#64B5FF', text: '#F5F8FF',
  dim: 'rgba(235,242,255,0.62)', card: 'rgba(255,255,255,0.07)',
  line: 'rgba(255,255,255,0.16)',
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const PALETTES = {
  aurora:   { label: 'Aurora',   dark: ['#060C24', '#0B1F5C'], light: ['#EAF2FF', '#CFE0FF'], blobs: ['#0A84FF', '#7C5CFF', '#22D3EE', '#FF4FA3'] },
  sunset:   { label: 'Sunset',   dark: ['#1A0B24', '#3A1030'], light: ['#FFF1E8', '#FFD9E6'], blobs: ['#FF7A45', '#FF3D81', '#8E5CFF', '#FFB347'] },
  mint:     { label: 'Mint',     dark: ['#04161A', '#06302F'], light: ['#E8FFF7', '#CDF5EA'], blobs: ['#20E3B2', '#22D3EE', '#3B82F6', '#A3E635'] },
  graphite: { label: 'Graphite', dark: ['#0A0B0E', '#1E2128'], light: ['#F2F4F8', '#DDE2EB'], blobs: ['#8E9AAF', '#5B6B8C', '#C7D2E8', '#3B4A66'] },
};

/* ---------- live preview ---------- */
const Blob = ({ c, x, y, s, o = 0.9 }) => (
  <View style={{ position: 'absolute', left: x, top: y, width: s, height: s,
    borderRadius: s / 2, backgroundColor: c, opacity: o }} />
);

function Wallpaper({ w, h, pal, dark }) {
  const base = (dark ? pal.dark : pal.light)[1];
  const o = dark ? 0.9 : 0.65;
  return (
    <View style={{ width: w, height: h, backgroundColor: base, overflow: 'hidden' }}>
      <Blob c={pal.blobs[0]} x={-0.15 * w} y={-0.1 * h} s={0.8 * w} o={o} />
      <Blob c={pal.blobs[1]} x={0.45 * w} y={0.28 * h} s={0.7 * w} o={o} />
      <Blob c={pal.blobs[2]} x={-0.1 * w} y={0.62 * h} s={0.65 * w} o={o} />
      <Blob c={pal.blobs[3]} x={0.55 * w} y={0.75 * h} s={0.4 * w} o={o} />
    </View>
  );
}

// A frosted panel: a blurred copy of the wallpaper + tint + edge highlight.
function Glass({ stage, x, y, w, h, r, t, blur, dark, children }) {
  const a = 0.04 + (t / 100) * 0.7;
  const tint = dark ? `rgba(14,18,32,${a})` : `rgba(255,255,255,${a})`;
  const radius = (blur / 100) * 22;
  return (
    <View style={{ position: 'absolute', left: x, top: y, width: w, height: h,
      borderRadius: r, overflow: 'hidden' }}>
      <View style={{ position: 'absolute', left: -x, top: -y, width: stage.w, height: stage.h,
        filter: radius > 0 ? [{ blur: radius }] : undefined }}>
        <Wallpaper w={stage.w} h={stage.h} pal={stage.pal} dark={dark} />
      </View>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: tint }]} />
      <View style={[StyleSheet.absoluteFill, { borderRadius: r, borderWidth: 1,
        borderColor: dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.7)' }]} />
      <View style={{ position: 'absolute', top: 0, left: r * 0.4, right: r * 0.4, height: 1,
        backgroundColor: 'rgba(255,255,255,0.55)' }} />
      <View style={[StyleSheet.absoluteFill, { padding: 10, justifyContent: 'center' }]}>
        {children}
      </View>
    </View>
  );
}

function Preview({ width, t, blur, dark, on, pal }) {
  const h = Math.round(width * 1.2);
  const st = { w: width, h, pal };
  const g = { stage: st, t, blur, dark };
  const ink = dark ? '#fff' : '#0b1020';
  const inkDim = dark ? 'rgba(255,255,255,0.7)' : 'rgba(11,16,32,0.65)';
  const tile = (width - 24 - 24) / 4;
  return (
    <View style={{ width, height: h, borderRadius: 28, overflow: 'hidden',
      opacity: on ? 1 : 0.45, borderWidth: 1, borderColor: C.line }}>
      <Wallpaper w={width} h={h} pal={pal} dark={dark} />
      <Glass {...g} x={0} y={0} w={width} h={26} r={0}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ color: ink, fontSize: 11, fontWeight: '600' }}>9:41</Text>
          <Text style={{ color: ink, fontSize: 11 }}>5G  ▮▮▮</Text>
        </View>
      </Glass>
      <Glass {...g} x={12} y={44} w={width - 24} h={64} r={22}>
        <Text style={{ color: ink, fontSize: 13, fontWeight: '700' }}>Messages</Text>
        <Text style={{ color: inkDim, fontSize: 12 }}>Liquid OS looks great today</Text>
      </Glass>
      {[0, 1, 2, 3].map((i) => (
        <Glass key={i} {...g} x={12 + i * (tile + 8)} y={122} w={tile} h={tile} r={20}>
          <Text style={{ color: ink, fontSize: 10, textAlign: 'center' }}>
            {['Wi-Fi', 'Bluetooth', 'Torch', 'Sound'][i]}
          </Text>
        </Glass>
      ))}
      <Glass {...g} x={12} y={122 + tile + 12} w={width - 24} h={56} r={22}>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.3)' }}>
          <View style={{ width: '62%', height: 8, borderRadius: 4, backgroundColor: C.blue }} />
        </View>
      </Glass>
      <Glass {...g} x={0} y={h - 22} w={width} h={22} r={0}>
        <View style={{ alignSelf: 'center', width: 70, height: 4, borderRadius: 2,
          backgroundColor: ink, opacity: 0.7 }} />
      </Glass>
    </View>
  );
}

/* ---------- controls ---------- */
function GlassSlider({ value, onChange, onEnd }) {
  const ref = useRef(null);
  const left = useRef(0);
  const width = useRef(1);
  const cb = useRef({ onChange, onEnd });
  cb.current = { onChange, onEnd };
  const set = (px) =>
    cb.current.onChange(clamp(Math.round(((px - left.current) / width.current) * 100), 0, 100));
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => {
      const px = e.nativeEvent.pageX;
      ref.current?.measure((fx, fy, w, h, pageX) => { left.current = pageX; width.current = w || 1; set(px); });
    },
    onPanResponderMove: (e) => set(e.nativeEvent.pageX),
    onPanResponderRelease: () => cb.current.onEnd && cb.current.onEnd(),
    onPanResponderTerminate: () => cb.current.onEnd && cb.current.onEnd(),
  })).current;
  return (
    <View ref={ref} {...pan.panHandlers} style={styles.sliderHit}
      onLayout={(e) => { width.current = e.nativeEvent.layout.width; }}>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${value}%` }]} />
      </View>
      <View style={[styles.thumb, { left: `${value}%` }]} />
    </View>
  );
}

function Segmented({ options, value, onChange }) {
  return (
    <View style={styles.seg}>
      {options.map((o) => (
        <Pressable key={o.k} onPress={() => onChange(o.k)}
          style={[styles.segItem, value === o.k && styles.segOn]}>
          <Text style={[styles.segText, value === o.k && { color: '#fff' }]}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function FadeIn({ index, children }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 520, delay: index * 90, useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View style={{ opacity: v,
      transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}

const Card = ({ children, style }) => <View style={[styles.card, style]}>{children}</View>;

/* ---------- app ---------- */
export default function App() {
  const { width: W } = useWindowDimensions();
  const [s, setS] = useState({ enabled: false, transparency: 55, blur: 40, dark: true, style: 'aurora' });
  const [perm, setPerm] = useState(true);
  const [blurOk, setBlurOk] = useState(true);
  const sRef = useRef(s);
  const lastPush = useRef(0);

  const push = (next) => {
    try { LiquidGlass.setSettings(next.enabled, next.transparency, next.blur, next.dark, next.style); } catch (e) {}
  };
  const update = (patch, throttled) => {
    const next = { ...sRef.current, ...patch };
    sRef.current = next;
    setS(next);
    if (!throttled) return push(next);
    const now = Date.now();
    if (now - lastPush.current > 150) { lastPush.current = now; push(next); }
  };

  useEffect(() => {
    try {
      const saved = { style: 'aurora', ...LiquidGlass.getSettings() };
      sRef.current = saved; setS(saved);
      setPerm(LiquidGlass.hasOverlayPermission());
      setBlurOk(LiquidGlass.isBlurSupported());
    } catch (e) {}
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') {
        try {
          const ok = LiquidGlass.hasOverlayPermission();
          setPerm(ok);
          push(sRef.current); // re-apply after returning from system settings
        } catch (e) {}
      }
    });
    return () => sub.remove();
  }, []);

  const toggle = (v) => {
    update({ enabled: v });
    try {
      if (v && !LiquidGlass.hasOverlayPermission()) LiquidGlass.openOverlaySettings();
    } catch (e) {}
  };

  const [target, setTarget] = useState(0);
  const [wpState, setWpState] = useState('');
  const applyWallpaper = async () => {
    setWpState('Creating your glass wallpaper…');
    try {
      await LiquidGlass.setGlassWallpaper(sRef.current.style, target, sRef.current.dark);
      setWpState('Done. Check your lock screen and home screen.');
    } catch (e) {
      setWpState('Could not set the wallpaper on this phone.');
    }
  };

  const pw = Math.min(W - 72, 320);
  const active = s.enabled && perm;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <Blob c="#0A84FF" x={-80} y={-60} s={260} />
      <View style={styles.veil} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <FadeIn index={0}>
          <View style={styles.header}>
            <View>
              <Text style={styles.brand}>LIQUID OS</Text>
              <Text style={styles.sub}>Glass for your Galaxy</Text>
            </View>
            <View style={[styles.chip, active && styles.chipOn]}>
              <Text style={styles.chipText}>{active ? 'ACTIVE' : 'OFF'}</Text>
            </View>
          </View>
        </FadeIn>

        <FadeIn index={1}>
          <Card>
            <View style={styles.row}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={styles.h}>Liquid Glass</Text>
                <Text style={styles.p}>Master switch. Turning it off removes every effect.</Text>
              </View>
              <Switch value={s.enabled} onValueChange={toggle}
                trackColor={{ false: 'rgba(255,255,255,0.18)', true: C.blue }}
                thumbColor="#fff" />
            </View>
            {s.enabled && !perm && (
              <Pressable style={styles.warn} onPress={() => { try { LiquidGlass.openOverlaySettings(); } catch (e) {} }}>
                <Text style={styles.warnText}>
                  Allow “Display over other apps” for Liquid OS, then come back. Tap to open.
                </Text>
              </Pressable>
            )}
          </Card>
        </FadeIn>

        <FadeIn index={2}>
          <Card style={{ alignItems: 'center' }}>
            <Text style={[styles.h, { alignSelf: 'flex-start', marginBottom: 12 }]}>Live preview</Text>
            <Preview width={pw} t={s.transparency} blur={s.blur} dark={s.dark} on={s.enabled} pal={PALETTES[s.style] || PALETTES.aurora} />
          </Card>
        </FadeIn>

        <FadeIn index={3}>
          <Card>
            <Text style={styles.h}>Mode</Text>
            <View style={{ height: 10 }} />
            <Segmented value={s.dark ? 'dark' : 'light'}
              options={[{ k: 'light', label: 'Light Glass' }, { k: 'dark', label: 'Dark Glass' }]}
              onChange={(k) => update({ dark: k === 'dark' })} />
            <View style={styles.sliderHead}>
              <Text style={styles.h}>Transparency</Text>
              <Text style={styles.val}>{s.transparency}%</Text>
            </View>
            <Text style={styles.p}>Clear  ←→  Frosted</Text>
            <GlassSlider value={s.transparency}
              onChange={(v) => update({ transparency: v }, true)}
              onEnd={() => push(sRef.current)} />
            <View style={styles.sliderHead}>
              <Text style={styles.h}>Background blur</Text>
              <Text style={styles.val}>{s.blur}%</Text>
            </View>
            <Text style={styles.p}>
              {blurOk ? 'Sharp  ←→  Soft' : 'This phone has system blur turned off, so the tint is applied without blur.'}
            </Text>
            <GlassSlider value={s.blur}
              onChange={(v) => update({ blur: v }, true)}
              onEnd={() => push(sRef.current)} />
          </Card>
        </FadeIn>

        <FadeIn index={4}>
          <Card>
            <Text style={styles.h}>Lock screen & home wallpaper</Text>
            <Text style={[styles.p, { marginBottom: 12 }]}>
              Creates a Liquid Glass wallpaper in the style and mode you picked, then sets it.
            </Text>
            <View style={styles.swatchRow}>
              {Object.keys(PALETTES).map((k) => {
                const pal = PALETTES[k];
                const on = (s.style || 'aurora') === k;
                return (
                  <Pressable key={k} onPress={() => update({ style: k })} style={styles.swatchWrap}>
                    <View style={[styles.swatch, on && styles.swatchOn, { backgroundColor: pal.dark[1] }]}>
                      <Blob c={pal.blobs[0]} x={-10} y={-10} s={44} />
                      <Blob c={pal.blobs[1]} x={22} y={14} s={38} />
                      <Blob c={pal.blobs[2]} x={-6} y={26} s={32} />
                    </View>
                    <Text style={[styles.swatchLabel, on && { color: '#fff' }]}>{pal.label}</Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={{ height: 14 }} />
            <Segmented value={target}
              options={[{ k: 0, label: 'Both' }, { k: 1, label: 'Lock' }, { k: 2, label: 'Home' }]}
              onChange={setTarget} />
            <Pressable style={styles.apply} onPress={applyWallpaper}>
              <Text style={styles.applyText}>Apply glass wallpaper</Text>
            </Pressable>
            {!!wpState && <Text style={[styles.p, { marginTop: 10, textAlign: 'center' }]}>{wpState}</Text>}
          </Card>
        </FadeIn>

        <FadeIn index={5}>
          <Card>
            <Text style={styles.h}>What this can change</Text>
            <Text style={[styles.p, { marginTop: 8 }]}>
              Without root, an app can draw glass bars over the status bar and navigation area and
              set the wallpaper. The notification shade, Quick Settings, lock screen clock and app
              icons belong to Samsung. Use Good Lock (LockStar, Theme Park) or Galaxy Themes for
              those.
            </Text>
          </Card>
        </FadeIn>

        <FadeIn index={6}>
          <Pressable style={styles.remove} onPress={() => update({ enabled: false })}>
            <Text style={styles.removeText}>Remove all effects now</Text>
          </Pressable>
        </FadeIn>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  veil: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5,7,15,0.55)' },
  scroll: { padding: 20, paddingTop: 54, paddingBottom: 48 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  brand: { color: C.text, fontSize: 26, fontWeight: '800', letterSpacing: 4 },
  sub: { color: C.blue2, fontSize: 13, marginTop: 2 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1, borderColor: C.line },
  chipOn: { backgroundColor: 'rgba(10,132,255,0.35)', borderColor: C.blue2 },
  chipText: { color: C.text, fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  card: { backgroundColor: C.card, borderRadius: 26, borderWidth: 1, borderColor: C.line,
    padding: 16, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center' },
  h: { color: C.text, fontSize: 16, fontWeight: '700' },
  p: { color: C.dim, fontSize: 13, marginTop: 3, lineHeight: 18 },
  warn: { marginTop: 12, padding: 12, borderRadius: 16, backgroundColor: 'rgba(255,179,71,0.16)',
    borderWidth: 1, borderColor: 'rgba(255,179,71,0.5)' },
  warnText: { color: '#FFD9A0', fontSize: 13, lineHeight: 18 },
  seg: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: 4 },
  segItem: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  segOn: { backgroundColor: C.blue },
  segText: { color: C.dim, fontWeight: '700', fontSize: 13 },
  sliderHead: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  val: { color: C.blue2, fontWeight: '700', fontSize: 15 },
  sliderHit: { height: 40, justifyContent: 'center', marginTop: 4 },
  track: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.16)', overflow: 'hidden' },
  fill: { height: 8, backgroundColor: C.blue },
  thumb: { position: 'absolute', width: 26, height: 26, borderRadius: 13, marginLeft: -13,
    backgroundColor: '#fff', borderWidth: 3, borderColor: C.blue, top: 7 },
  swatchRow: { flexDirection: 'row', justifyContent: 'space-between' },
  swatchWrap: { alignItems: 'center', width: '24%' },
  swatch: { width: 54, height: 54, borderRadius: 18, overflow: 'hidden', borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.18)' },
  swatchOn: { borderColor: '#fff' },
  swatchLabel: { color: C.dim, fontSize: 11, marginTop: 6, fontWeight: '600' },
  apply: { marginTop: 14, alignItems: 'center', padding: 15, borderRadius: 20, backgroundColor: C.blue },
  applyText: { color: '#fff', fontWeight: '800', fontSize: 15, letterSpacing: 0.4 },
  remove: { alignItems: 'center', padding: 16, borderRadius: 22, borderWidth: 1,
    borderColor: 'rgba(255,99,99,0.5)', backgroundColor: 'rgba(255,99,99,0.12)' },
  removeText: { color: '#FF9A9A', fontWeight: '700', fontSize: 15 },
});
