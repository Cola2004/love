import godivaImg from '../assets/godiva.jpeg';
import milkTeaImg from '../assets/watermelon-bobo.jpg';
import dragonImg from '../assets/jellycat-dragon.jpg';
import letterImg from '../assets/letter.png';
import companionCardImg from '../assets/companion-card.svg';

export const rewardImageMap: Record<string, string> = {
  candy: godivaImg,
  'milk-tea': milkTeaImg,
  'plush-doll': dragonImg,
  'love-letter': letterImg,
  'companion-card': companionCardImg,
};

export function getRewardImage(rewardId: string): string | null {
  return rewardImageMap[rewardId] ?? null;
}
