import jump from '../assets/audio/jump.wav';
import speedCard from '../assets/audio/speed-card.wav';
import loveBoost from '../assets/audio/love-boost.wav';
import landSuccess from '../assets/audio/land-success.wav';
import failure from '../assets/audio/failure.wav';
import challengeSuccess from '../assets/audio/challenge-success.wav';
import rewardPickup from '../assets/audio/reward-pickup.wav';
import candleLight from '../assets/audio/candle-light.wav';
import candleBlow from '../assets/audio/candle-blow.wav';
import candleOut from '../assets/audio/candle-out.wav';
import fireworks from '../assets/audio/fireworks.wav';
import birthdaySong from '../assets/audio/birthday-song.wav';

export const AUDIO_ASSETS = {
  jump,
  speedCard,
  loveBoost,
  landSuccess,
  failure,
  challengeSuccess,
  rewardPickup,
  candleLight,
  candleBlow,
  candleOut,
  fireworks,
  birthdaySong,
} as const;

export type AudioAssetName = keyof typeof AUDIO_ASSETS;
