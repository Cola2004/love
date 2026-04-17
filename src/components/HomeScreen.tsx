import { PixelBalloon, PixelCake, PixelGift, PixelHeart, PixelHeroGirl } from './PixelSprites';

interface HomeScreenProps {
  onStart: () => void;
  onPeek: () => void;
}

const decoOffsets = [
  { left: '8%', top: '16%', type: 'heart' },
  { left: '14%', top: '33%', type: 'balloon' },
  { left: '86%', top: '18%', type: 'heart' },
  { left: '90%', top: '40%', type: 'balloon' },
  { left: '10%', top: '74%', type: 'heart' },
  { left: '88%', top: '78%', type: 'heart' },
] as const;

function HomeScreen({ onStart, onPeek }: HomeScreenProps) {
  return (
    <section className="screen-panel home-screen glass-panel centered-home-screen full-screen-panel pixel-home-screen pixel-panel-soft neo-home-screen">
      <div className="pixel-home-stars" aria-hidden="true">
        {decoOffsets.map((item, index) => (
          <span key={`${item.type}-${index}`} className={`pixel-home-star pixel-home-star-${item.type}`} style={{ left: item.left, top: item.top }}>
            {item.type === 'heart' ? <PixelHeart size={34} /> : <PixelBalloon size={34} />}
          </span>
        ))}
      </div>

      <div className="pixel-home-marquee">WELCOME TO CARRIE’S PIXEL PARTY</div>

      <div className="pixel-home-stage neo-home-stage refined-home-stage" aria-hidden="true">
        <div className="pixel-home-skyline refined-home-skyline">
          <span className="pixel-cloud pixel-cloud-a" />
          <span className="pixel-cloud pixel-cloud-b" />
          <span className="pixel-cloud pixel-cloud-c" />
          <span className="pixel-sun centered-home-sun" />
        </div>

        <div className="pixel-home-stage-row">
          <div className="pixel-home-platform pixel-home-platform-left neo-home-platform compact-home-platform">
            <span className="pixel-home-item-tag">主角</span>
            <span className="pixel-home-figure-wrap pixel-home-figure-hero">
              <PixelHeroGirl size={132} className="pixel-home-girl" />
            </span>
          </div>

          <div className="pixel-home-platform pixel-home-platform-mid neo-home-platform compact-home-platform">
            <span className="pixel-home-item-tag">礼物包</span>
            <span className="pixel-home-figure-wrap pixel-home-figure-gift">
              <PixelGift size={104} className="pixel-home-gift" />
            </span>
          </div>

          <div className="pixel-home-platform pixel-home-platform-right neo-home-platform compact-home-platform">
            <span className="pixel-home-item-tag">蛋糕</span>
            <span className="pixel-home-figure-wrap pixel-home-figure-cake">
              <PixelCake size={108} className="pixel-home-cake" />
            </span>
          </div>
        </div>

        <div className="pixel-home-ground" />
      </div>

      <div className="pixel-home-copy-wrap">
        <div className="home-top-wish pixel-home-title">祝你生日快乐，Carrie</div>
        <div className="hero-badge hero-badge-signature pixel-home-signature">for Carrie · 常淼淼</div>
        <p className="hero-copy pixel-home-copy">
          前面有礼物、有彩蛋，也有一路慢慢亮起来的小惊喜。
        </p>
        <p className="home-redeem-reminder pixel-home-reminder">闯完关记得带着这些礼物来找我兑换哦。</p>
      </div>

      <div className="hero-actions centered-actions home-actions-wide pixel-home-actions">
        <button className="primary-button" onClick={onStart}>
          进入生日冒险
        </button>
        <button className="secondary-button" onClick={onPeek}>
          偷看一下奖励
        </button>
      </div>
    </section>
  );
}

export default HomeScreen;
