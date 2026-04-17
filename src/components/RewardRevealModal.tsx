import { useState } from 'react';
import { REWARD_LIBRARY, RewardDefinition } from '../shared/constants';
import { getRewardImage } from '../shared/rewardAssets';
import { PixelEnvelope, PixelRewardIcon } from './PixelSprites';
import ZoomableImageModal from './ZoomableImageModal';

interface RewardRevealModalProps {
  reward: RewardDefinition;
  onClose: () => void;
}

function RewardRevealModal({ reward, onClose }: RewardRevealModalProps) {
  const image = reward.id === REWARD_LIBRARY.companion.id ? null : getRewardImage(reward.id);
  const [zoomOpen, setZoomOpen] = useState(false);
  const isLetter = reward.id === REWARD_LIBRARY.letter.id;
  const isLoveBoost = reward.id === REWARD_LIBRARY.loveBoost.id;
  const isBoostCard = reward.id === REWARD_LIBRARY.boost.id;

  return (
    <div className="modal-overlay pixel-modal-overlay neo-modal-overlay" role="dialog" aria-modal="true">
      <div className="reward-modal glass-panel polished-reward-modal pixel-reward-modal pixel-panel-soft neo-reward-modal">
        <div className="hero-badge soft pixel-badge">{reward.kind === 'boost' ? '道具触发' : '奖励解锁'}</div>
        <h3>{reward.title}</h3>
        <p>{reward.description}</p>

        <div className="reward-preview pixel-reward-preview neo-reward-preview" style={{ background: reward.accent }}>
          {isLetter ? (
            <div className="reward-letter-stack">
              <button
                type="button"
                className="reward-preview-photo reward-preview-photo-button reward-preview-letter-button pixel-photo-button neo-letter-trigger"
                onClick={() => setZoomOpen(true)}
                aria-label={`打开 ${reward.title}`}
              >
                <span className="neo-letter-trigger-inner">
                  <PixelEnvelope size={92} />
                </span>
              </button>
              <span className="reward-letter-inline-hint">点一下信封打开看看</span>
            </div>
          ) : image ? (
            <span className="reward-preview-photo reward-preview-photo-static pixel-reward-photo-frame">
              <img src={image} alt={reward.title} />
            </span>
          ) : (
            <span className="reward-preview-icon pixel-reward-icon-box">
              <PixelRewardIcon reward={reward} size={96} />
            </span>
          )}
          <div>
            <strong>{reward.frontNote}</strong>
            <small>
              {isLetter
                ? '这封小信就先放在这里，想看的时候随时打开。'
                : isLoveBoost
                  ? '收下这一程特别加速，前面的夜空会一起亮起来。'
                  : isBoostCard
                    ? '收好这一程加速，接下来会直接冲进新的风景里。'
                    : '这份礼物已经稳稳收进今天的小奖励清单里啦。'}
            </small>
          </div>
        </div>

        {isLetter && (
          <div className="reward-letter-paper pixel-letter-paper reward-letter-digital-paper">
            <h4>小信</h4>
            <p>{reward.longText}</p>
          </div>
        )}

        {!isLetter && reward.longText && (
          <div className="reward-letter-paper pixel-letter-paper">
            <h4>小信全文</h4>
            <p>{reward.longText}</p>
          </div>
        )}

        <button className="primary-button full-width" onClick={onClose}>
          {isLoveBoost ? '收到老公加速，继续往前' : isBoostCard ? '收好加速卡，继续往前' : '收好啦，继续前进'}
        </button>
      </div>

      {image && isLetter && (
        <ZoomableImageModal
          open={zoomOpen}
          src={image}
          alt={reward.title}
          onClose={() => setZoomOpen(false)}
        />
      )}
    </div>
  );
}

export default RewardRevealModal;
