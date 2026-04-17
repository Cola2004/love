import { useState } from 'react';
import { RewardDefinition } from '../shared/constants';

interface RewardCardProps {
  reward: RewardDefinition;
}

function RewardCard({ reward }: RewardCardProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <button
      type="button"
      className={`reward-card ${flipped ? 'is-flipped' : ''}`}
      onClick={() => setFlipped((value) => !value)}
      aria-label={`查看 ${reward.title}`}
    >
      <span className="reward-card-hint">点击翻面</span>
      <div className="reward-card-inner">
        <div className="reward-face reward-face-front" style={{ background: reward.accent }}>
          <div className="reward-icon">{reward.icon}</div>
          <strong>{reward.title}</strong>
          <p>{reward.frontNote}</p>
        </div>

        <div className="reward-face reward-face-back">
          <span className="reward-chip">{reward.kind === 'boost' ? '加速道具' : '小惊喜'}</span>
          <strong>{reward.title}</strong>
          <p>{reward.description}</p>
        </div>
      </div>
    </button>
  );
}

export default RewardCard;
