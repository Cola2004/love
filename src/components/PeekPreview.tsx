import { REWARD_LIBRARY } from '../shared/constants';
import { getRewardImage } from '../shared/rewardAssets';
import { PixelEnvelope, PixelGift, PixelQuestionMarker, PixelRewardIcon } from './PixelSprites';

interface PeekPreviewProps {
  onStart: () => void;
  onBack: () => void;
}

const previewRewards = [
  REWARD_LIBRARY.milkTea,
  REWARD_LIBRARY.candy,
  REWARD_LIBRARY.plush,
  REWARD_LIBRARY.praiseA,
  REWARD_LIBRARY.letter,
];

function PeekPreview({ onStart, onBack }: PeekPreviewProps) {
  return (
    <section className="screen-panel preview-screen glass-panel centered-peek-screen full-screen-panel pixel-preview-screen pixel-panel-soft neo-preview-screen">
      <div className="hero-badge soft pixel-badge">偷看一下</div>
      <h2 className="pixel-preview-title">前面有彩蛋，也有奖励。</h2>
      <p className="preview-copy narrow-preview-copy pixel-preview-copy">先远远看一眼，真正拿到的时候会更好看。</p>

      <div className="pixel-preview-board pixel-preview-board-mosaic" aria-hidden="true">
        <div className="pixel-preview-board-top">
          <PixelGift size={64} />
          <span>奖励展示板</span>
          <PixelQuestionMarker size={54} />
        </div>

        <div className="pixel-preview-grid pixel-preview-grid-mosaic">
          {previewRewards.map((gift) => {
            const image = gift.id === REWARD_LIBRARY.letter.id ? null : getRewardImage(gift.id);
            return (
              <div key={gift.id} className="pixel-preview-slot pixel-preview-slot-mosaic">
                <div className="pixel-preview-slot-inner pixel-mosaic-box">
                  {gift.id === REWARD_LIBRARY.letter.id ? (
                    <PixelEnvelope size={82} className="pixel-preview-icon pixel-preview-hiddenish" />
                  ) : image ? (
                    <span className="pixel-preview-photo-window pixel-preview-photo-window-mosaic">
                      <img src={image} alt="" />
                    </span>
                  ) : (
                    <PixelRewardIcon reward={gift} size={86} className="pixel-preview-icon pixel-preview-hiddenish" />
                  )}
                  <span className="pixel-mosaic-overlay" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="hero-actions centered-actions home-actions-wide preview-actions-tight">
        <button className="primary-button" onClick={onStart}>
          好，去闯关
        </button>
        <button className="secondary-button" onClick={onBack}>
          回到上一页
        </button>
      </div>
    </section>
  );
}

export default PeekPreview;
