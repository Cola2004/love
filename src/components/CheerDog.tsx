import { PixelBalloon, PixelDog, PixelHeart } from './PixelSprites';

interface CheerDogProps {
  message: string;
  mode?: 'idle' | 'cheer' | 'soft';
  compact?: boolean;
}

function CheerDog({ message, mode = 'idle', compact = false }: CheerDogProps) {
  return (
    <aside className={`cheer-dog cheer-${mode} ${compact ? 'compact' : ''}`}>
      <div className="cheer-speech">{message}</div>
      <div className="cheer-canvas-wrap cheer-pixel-wrap" aria-hidden="true">
        <span className="cheer-pixel-float float-heart-a"><PixelHeart size={22} /></span>
        <span className="cheer-pixel-float float-heart-b"><PixelHeart size={18} /></span>
        <span className="cheer-pixel-float float-balloon"><PixelBalloon size={26} /></span>
        <div className={`cheer-pixel-dog cheer-pixel-dog-${mode}`}>
          <PixelDog size={compact ? 92 : 122} />
        </div>
        <div className="cheer-pixel-ground" />
      </div>
    </aside>
  );
}

export default CheerDog;
