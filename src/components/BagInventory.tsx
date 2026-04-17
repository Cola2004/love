import { CSSProperties } from 'react';
import { RewardDefinition } from '../shared/constants';
import { getRewardImage } from '../shared/rewardAssets';
import { PixelGift, PixelRewardIcon } from './PixelSprites';

interface BagInventoryProps {
  permanentRewards: RewardDefinition[];
  trinkets: RewardDefinition[];
  droppedTrinkets: RewardDefinition[];
  totalCollectible: number;
}

const rewardOrder = [
  'candy',
  'praise-a',
  'milk-tea',
  'praise-b',
  'love-letter',
  'praise-c',
  'companion-card',
  'plush-doll',
];

const bagSlots = [
  { left: 22, top: 20, rotate: -8 },
  { left: 50, top: 14, rotate: 0 },
  { left: 78, top: 20, rotate: 8 },
  { left: 34, top: 46, rotate: -6 },
  { left: 66, top: 46, rotate: 6 },
  { left: 22, top: 74, rotate: -8 },
  { left: 50, top: 82, rotate: 0 },
  { left: 78, top: 74, rotate: 8 },
] as const;

function getOrbitStyle(index: number): CSSProperties {
  const slot = bagSlots[index] ?? bagSlots[bagSlots.length - 1];
  return {
    left: `${slot.left}%`,
    top: `${slot.top}%`,
    transform: `translate(-50%, -50%) rotate(${slot.rotate}deg)`,
  };
}

function BagInventory({ permanentRewards, trinkets, totalCollectible }: BagInventoryProps) {
  const merged = [...permanentRewards, ...trinkets].filter((item) => item.kind !== 'boost');
  const unique = merged.filter((reward, index, list) => list.findIndex((item) => item.id === reward.id) === index);
  const ordered = [...unique].sort((a, b) => rewardOrder.indexOf(a.id) - rewardOrder.indexOf(b.id));
  const collectedCount = Math.min(ordered.length, totalCollectible);

  return (
    <section className="bag-panel glass-panel polished-bag-panel pixel-bag-panel pixel-panel-soft neo-bag-panel">
      <div className="bag-header pixel-bag-header">
        <div>
          <span className="section-kicker">一路收下来的小惊喜</span>
          <h3>礼物小仓库</h3>
          <p>每次稳稳落地，礼物就会一份份进到这里。</p>
        </div>
        <div className="bag-visual" aria-hidden="true">
          <div className={`bag-shape pixel-bag-showcase bag-level-${Math.min(8, Math.max(1, ordered.length))}`}>
            <span className="bag-shape-grid" />
            <PixelGift size={94} className="bag-main-pixel-gift" />
            <div className="bag-charms bag-charms-ringed bag-charms-eight">
              {ordered.slice(0, 8).map((reward, index) => {
                const image = reward.id === 'companion-card' ? null : getRewardImage(reward.id);
                const style = getOrbitStyle(index);
                return image ? (
                  <i key={reward.id} className="bag-charm-photo pixel-orbit-card" style={style}>
                    <img src={image} alt={reward.title} />
                  </i>
                ) : (
                  <i key={reward.id} className="bag-charm-tag pixel-orbit-card" style={style}>
                    <PixelRewardIcon reward={reward} size={42} />
                  </i>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="bag-meta pixel-bag-meta">
        <span>已收集 {collectedCount} / {totalCollectible}</span>
        <span>带问号的格子落稳后会自动揭晓</span>
      </div>

      <div className="bag-grid single-column pixel-bag-grid">
        <div>
          <h4>小惊喜清单</h4>
          <ul>
            {ordered.length === 0 ? (
              <li className="pixel-empty-row">前几格很快就会掉出第一份小惊喜。</li>
            ) : (
              ordered.map((reward) => {
                const image = reward.id === 'companion-card' ? null : getRewardImage(reward.id);
                return (
                  <li key={reward.id} className={image ? 'has-photo pixel-list-row' : 'pixel-list-row'}>
                    {image ? (
                      <span className="reward-photo-chip pixel-reward-chip"><img src={image} alt={reward.title} /></span>
                    ) : (
                      <span className="reward-photo-chip reward-text-chip pixel-reward-chip">
                        <PixelRewardIcon reward={reward} size={52} />
                      </span>
                    )}
                    <div>
                      <strong>{reward.title}</strong>
                      <small>{reward.frontNote}</small>
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default BagInventory;
