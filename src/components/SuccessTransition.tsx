import { useEffect, useState } from 'react';
import { PixelBalloon, PixelDog, PixelGift, PixelHeart, PixelHeroGirl } from './PixelSprites';

interface SuccessTransitionProps {
  onContinue: () => void;
  onRestart: () => void;
}

const BARRAGE_MESSAGES = [
  '淼淼好棒',
  '生日快乐',
  '你最可爱',
  '继续发光吧',
  '今晚超漂亮',
  '抱抱你一下',
  '今天也被偏爱',
  '开开心心呀',
] as const;

function SuccessTransition({ onContinue, onRestart }: SuccessTransitionProps) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const ids = [
      window.setTimeout(() => setPhase(1), 180),
      window.setTimeout(() => setPhase(2), 620),
      window.setTimeout(() => setPhase(3), 980),
    ];

    return () => ids.forEach((id) => window.clearTimeout(id));
  }, []);

  const rowA = [...BARRAGE_MESSAGES, ...BARRAGE_MESSAGES];
  const rowB = [...BARRAGE_MESSAGES.slice(3), ...BARRAGE_MESSAGES.slice(0, 3), ...BARRAGE_MESSAGES.slice(3)];

  return (
    <section className={`screen-panel success-screen glass-panel pixel-success-screen phase-${phase} pixel-panel-soft neo-success-screen compact-success-screen`}>
      <div className="success-barrage neo-success-barrage" aria-hidden="true">
        <div className="success-barrage-row success-barrage-row-a">
          {rowA.map((message, index) => (
            <span key={`a-${index}`}>{message}</span>
          ))}
        </div>
        <div className="success-barrage-row success-barrage-row-b">
          {rowB.map((message, index) => (
            <span key={`b-${index}`}>{message}</span>
          ))}
        </div>
      </div>

      <div className="pixel-success-stage neo-success-stage compact-success-stage" aria-hidden="true">
        <span className="pixel-success-star star-a"><PixelHeart size={26} /></span>
        <span className="pixel-success-star star-b"><PixelHeart size={24} /></span>
        <span className="pixel-success-star star-c"><PixelBalloon size={26} /></span>
        <span className="pixel-success-star star-d"><PixelBalloon size={22} /></span>
        <div className="pixel-success-characters compact-success-characters">
          <PixelHeroGirl size={88} />
          <PixelGift size={58} />
          <PixelDog size={70} />
        </div>
      </div>

      <div className="success-content-stack pixel-success-content neo-success-content compact-success-content">
        <h2 className="success-title-cn success-title-pixel" aria-label="挑战成功！">
          <span className="success-title-word">
            <span>挑</span>
            <span>战</span>
            <span>成</span>
            <span>功</span>
            <span>！</span>
          </span>
        </h2>
        <p className="success-title-en success-title-en-pixel">Happy Birthday, Carrie</p>
        <p className="success-copy centered-copy success-copy-premium pixel-success-copy compact-success-copy">
          礼物都已经跟着你一起走到了终点，
          <br />
          接下来去吹蜡烛吧。
        </p>

        <div className="hero-actions narrow centered-actions success-actions-wide neo-success-actions compact-success-actions">
          <button className="primary-button" onClick={onContinue}>
            继续去吹蜡烛
          </button>
          <button className="secondary-button" onClick={onRestart}>
            重新开始冒险
          </button>
        </div>
      </div>
    </section>
  );
}

export default SuccessTransition;
