import { useEffect, useRef, useState } from 'react';

export default function GoldLensCursor() {
  const dotRef = useRef(null);
  const lensRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState('');

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (!fine) return;

    document.body.classList.add('gold-cursor-on');
    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const lag = { x: pos.x, y: pos.y };
    let rafId;

    const onMove = (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      setVisible(true);
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      }
      const el = e.target instanceof Element ? e.target.closest('[data-lens]') : null;
      setLabel(el ? el.getAttribute('data-lens') || '' : '');
    };

    const onLeave = () => setVisible(false);
    const loop = () => {
      lag.x += (pos.x - lag.x) * 0.14;
      lag.y += (pos.y - lag.y) * 0.14;
      if (lensRef.current) {
        lensRef.current.style.transform = `translate3d(${lag.x}px, ${lag.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(loop);

    return () => {
      document.body.classList.remove('gold-cursor-on');
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        className={`gold-dot ${!visible || label ? 'is-hidden' : ''}`}
        aria-hidden="true"
      />
      <div
        ref={lensRef}
        className={`gold-lens ${label ? 'has-label' : ''} ${!visible ? 'is-hidden' : ''}`}
        aria-hidden="true"
      >
        {label}
      </div>
    </>
  );
}
