import { useEffect, useRef, useState, type PointerEvent, type PointerEventHandler, type WheelEventHandler } from 'react';

interface ZoomableImageModalProps {
  open: boolean;
  src: string;
  alt: string;
  onClose: () => void;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function getDistance(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function ZoomableImageModal({ open, src, alt, onClose }: ZoomableImageModalProps) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ distance: number; scale: number } | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setScale(1);
    setOffset({ x: 0, y: 0 });

    return () => {
      document.body.style.overflow = previousOverflow;
      pointersRef.current.clear();
      pinchStartRef.current = null;
      dragStartRef.current = null;
    };
  }, [open]);

  if (!open) return null;

  const handlePointerDown: PointerEventHandler<HTMLDivElement> = (event) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointersRef.current.size === 1 && scale > 1) {
      dragStartRef.current = {
        x: event.clientX,
        y: event.clientY,
        offsetX: offset.x,
        offsetY: offset.y,
      };
    }

    if (pointersRef.current.size === 2) {
      const [first, second] = Array.from(pointersRef.current.values());
      pinchStartRef.current = {
        distance: getDistance(first, second),
        scale,
      };
      dragStartRef.current = null;
    }
  };

  const handlePointerMove: PointerEventHandler<HTMLDivElement> = (event) => {
    if (!pointersRef.current.has(event.pointerId)) return;

    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointersRef.current.size >= 2 && pinchStartRef.current) {
      const [first, second] = Array.from(pointersRef.current.values());
      const nextDistance = getDistance(first, second);
      const nextScale = clamp((nextDistance / pinchStartRef.current.distance) * pinchStartRef.current.scale, 1, 4);

      setScale(nextScale);
      if (nextScale <= 1.02) {
        setOffset({ x: 0, y: 0 });
      }
      return;
    }

    if (pointersRef.current.size === 1 && dragStartRef.current && scale > 1) {
      const drag = dragStartRef.current;
      setOffset({
        x: drag.offsetX + (event.clientX - drag.x),
        y: drag.offsetY + (event.clientY - drag.y),
      });
    }
  };

  const finishPointer = (event: PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId);
    if (pointersRef.current.size < 2) pinchStartRef.current = null;
    if (pointersRef.current.size === 0) dragStartRef.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };

  const handleWheel: WheelEventHandler<HTMLDivElement> = (event) => {
    event.preventDefault();
    const nextScale = clamp(scale + (event.deltaY < 0 ? 0.18 : -0.18), 1, 4);
    setScale(nextScale);
    if (nextScale <= 1.02) setOffset({ x: 0, y: 0 });
  };

  const toggleZoom = () => {
    if (scale > 1.2) {
      setScale(1);
      setOffset({ x: 0, y: 0 });
    } else {
      setScale(2);
    }
  };

  return (
    <div className="zoom-modal-overlay" role="dialog" aria-modal="true">
      <div className="zoom-modal-toolbar">
        <button type="button" className="secondary-button zoom-toolbar-button" onClick={onClose}>
          关闭
        </button>
        <span>双指可放大，拖动可查看细节</span>
        <button
          type="button"
          className="secondary-button zoom-toolbar-button"
          onClick={() => {
            setScale(1);
            setOffset({ x: 0, y: 0 });
          }}
        >
          还原
        </button>
      </div>

      <div
        className="zoom-modal-stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointer}
        onPointerCancel={finishPointer}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') finishPointer(event);
        }}
        onWheel={handleWheel}
        onDoubleClick={toggleZoom}
      >
        <img
          src={src}
          alt={alt}
          className="zoom-modal-image"
          draggable={false}
          style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}
        />
      </div>
    </div>
  );
}

export default ZoomableImageModal;
