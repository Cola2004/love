import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { AUDIO_ASSETS, type AudioAssetName } from './audioAssets';

type SfxName = Exclude<AudioAssetName, 'birthdaySong'>;
type MusicName = Extract<AudioAssetName, 'birthdaySong'>;

type PlaySfxOptions = {
  volume?: number;
  playbackRate?: number;
  detune?: number;
};

type PlayMusicOptions = {
  volume?: number;
  loop?: boolean;
  fadeIn?: number;
};

type AudioContextValue = {
  enabled: boolean;
  unlock: () => Promise<void>;
  toggleEnabled: () => Promise<void>;
  playSfx: (name: SfxName, options?: PlaySfxOptions) => void;
  playMusic: (name: MusicName, options?: PlayMusicOptions) => void;
  stopMusic: (fadeOutSeconds?: number) => void;
};

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

const STORAGE_KEY = 'carries-birthday-sound-enabled';
const DEFAULT_SFX_VOLUMES: Record<SfxName, number> = {
  jump: 0.44,
  speedCard: 0.54,
  loveBoost: 0.58,
  landSuccess: 0.44,
  failure: 0.46,
  challengeSuccess: 0.62,
  rewardPickup: 0.5,
  candleLight: 0.42,
  candleBlow: 0.46,
  candleOut: 0.48,
  fireworks: 0.6,
};
const DEFAULT_MUSIC_VOLUMES: Record<MusicName, number> = {
  birthdaySong: 0.3,
};

const AudioCtx = createContext<AudioContextValue | null>(null);

function getStoredEnabled() {
  if (typeof window === 'undefined') return true;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  return raw === null ? true : raw === 'true';
}

export function AudioProvider({ children }: PropsWithChildren) {
  const [enabled, setEnabled] = useState(getStoredEnabled);
  const ctxRef = useRef<AudioContext | null>(null);
  const buffersRef = useRef<Partial<Record<AudioAssetName, AudioBuffer>>>({});
  const loadingPromiseRef = useRef<Promise<void> | null>(null);
  const musicSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const musicGainRef = useRef<GainNode | null>(null);
  const currentMusicNameRef = useRef<MusicName | null>(null);

  const ensureContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!ctxRef.current) {
      const Ctx = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctx) return null;
      ctxRef.current = new Ctx();
    }
    return ctxRef.current;
  }, []);

  const loadBuffers = useCallback(async (context: AudioContext) => {
    if (loadingPromiseRef.current) {
      await loadingPromiseRef.current;
      return;
    }

    loadingPromiseRef.current = (async () => {
      const entries = Object.entries(AUDIO_ASSETS) as [AudioAssetName, string][];
      await Promise.all(
        entries.map(async ([name, url]) => {
          if (buffersRef.current[name]) return;
          const response = await fetch(url);
          const arrayBuffer = await response.arrayBuffer();
          const decoded = await context.decodeAudioData(arrayBuffer.slice(0));
          buffersRef.current[name] = decoded;
        }),
      );
    })();

    try {
      await loadingPromiseRef.current;
    } finally {
      loadingPromiseRef.current = null;
    }
  }, []);

  const unlock = useCallback(async () => {
    const context = ensureContext();
    if (!context) return;

    if (context.state === 'suspended') {
      try {
        await context.resume();
      } catch {
        return;
      }
    }

    try {
      await loadBuffers(context);
    } catch {
      // Ignore transient fetch/decode issues; the next gesture can retry.
    }
  }, [ensureContext, loadBuffers]);

  const stopMusic = useCallback((fadeOutSeconds = 0.18) => {
    const context = ctxRef.current;
    const source = musicSourceRef.current;
    const gainNode = musicGainRef.current;
    if (!context || !source || !gainNode) {
      musicSourceRef.current = null;
      musicGainRef.current = null;
      currentMusicNameRef.current = null;
      return;
    }

    const now = context.currentTime;
    const currentValue = gainNode.gain.value || 0.0001;
    gainNode.gain.cancelScheduledValues(now);
    gainNode.gain.setValueAtTime(currentValue, now);
    gainNode.gain.linearRampToValueAtTime(0.0001, now + Math.max(0.01, fadeOutSeconds));

    try {
      source.stop(now + Math.max(0.02, fadeOutSeconds) + 0.02);
    } catch {
      // source may already be ended
    }

    source.onended = () => {
      try {
        source.disconnect();
        gainNode.disconnect();
      } catch {
        // no-op
      }
    };

    musicSourceRef.current = null;
    musicGainRef.current = null;
    currentMusicNameRef.current = null;
  }, []);

  const playSfx = useCallback(
    (name: SfxName, options: PlaySfxOptions = {}) => {
      if (!enabled) return;

      void (async () => {
        const context = ensureContext();
        if (!context) return;
        if (context.state === 'suspended') {
          try {
            await context.resume();
          } catch {
            return;
          }
        }
        await loadBuffers(context);
        const buffer = buffersRef.current[name];
        if (!buffer) return;

        const source = context.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.value = options.playbackRate ?? 1;
        source.detune.value = options.detune ?? 0;

        const gainNode = context.createGain();
        gainNode.gain.value = options.volume ?? DEFAULT_SFX_VOLUMES[name];

        source.connect(gainNode);
        gainNode.connect(context.destination);
        source.start();
        source.onended = () => {
          try {
            source.disconnect();
            gainNode.disconnect();
          } catch {
            // no-op
          }
        };
      })();
    },
    [enabled, ensureContext, loadBuffers],
  );

  const playMusic = useCallback(
    (name: MusicName, options: PlayMusicOptions = {}) => {
      if (!enabled) return;
      if (currentMusicNameRef.current === name && musicSourceRef.current && musicGainRef.current) return;

      void (async () => {
        const context = ensureContext();
        if (!context) return;
        if (context.state === 'suspended') {
          try {
            await context.resume();
          } catch {
            return;
          }
        }
        await loadBuffers(context);
        const buffer = buffersRef.current[name];
        if (!buffer) return;

        stopMusic(0.08);

        const source = context.createBufferSource();
        source.buffer = buffer;
        source.loop = options.loop ?? true;

        const gainNode = context.createGain();
        const targetVolume = options.volume ?? DEFAULT_MUSIC_VOLUMES[name];
        const fadeIn = Math.max(0, options.fadeIn ?? 0.45);
        const now = context.currentTime;
        gainNode.gain.setValueAtTime(0.0001, now);
        gainNode.gain.linearRampToValueAtTime(targetVolume, now + Math.max(0.02, fadeIn));

        source.connect(gainNode);
        gainNode.connect(context.destination);
        source.start();

        musicSourceRef.current = source;
        musicGainRef.current = gainNode;
        currentMusicNameRef.current = name;

        source.onended = () => {
          try {
            source.disconnect();
            gainNode.disconnect();
          } catch {
            // no-op
          }
          if (musicSourceRef.current === source) {
            musicSourceRef.current = null;
            musicGainRef.current = null;
            currentMusicNameRef.current = null;
          }
        };
      })();
    },
    [enabled, ensureContext, loadBuffers, stopMusic],
  );

  const toggleEnabled = useCallback(async () => {
    const nextEnabled = !enabled;
    setEnabled(nextEnabled);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, String(nextEnabled));
    }

    if (!nextEnabled) {
      stopMusic(0.08);
      const context = ctxRef.current;
      if (context && context.state === 'running') {
        try {
          await context.suspend();
        } catch {
          // no-op
        }
      }
      return;
    }

    await unlock();
  }, [enabled, stopMusic, unlock]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleFirstInteraction = () => {
      if (!enabled) return;
      void unlock();
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    window.addEventListener('touchstart', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction);

    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      stopMusic(0.08);
      const context = ctxRef.current;
      if (context) {
        void context.close().catch(() => undefined);
        ctxRef.current = null;
      }
    };
  }, [enabled, stopMusic, unlock]);

  const value = useMemo<AudioContextValue>(
    () => ({ enabled, unlock, toggleEnabled, playSfx, playMusic, stopMusic }),
    [enabled, unlock, toggleEnabled, playSfx, playMusic, stopMusic],
  );

  return <AudioCtx.Provider value={value}>{children}</AudioCtx.Provider>;
}

export function useAudio() {
  const context = useContext(AudioCtx);
  if (!context) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
}
