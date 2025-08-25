import { useEffect, useRef } from 'react';
import { useSquiggleStore } from '@/store/useSquiggleStore';
import '@/styles/Background.css';

export const Background = () => {
  const canvasRef = useRef(null);

  const {
    points,
    xOffset,
    yOffset,
    lineSize,
    useGradient,
    setPoints,
    setXOffset,
    setYOffset,
    setLineSize,
    setUseGradient,
    redraw
  } = useSquiggleStore();

  useEffect(() => {
    if (!canvasRef.current) return;
    const ctx = (canvasRef.current as HTMLCanvasElement)?.getContext('2d');
    if (ctx) redraw(ctx);

    const handleResize = () => ctx && redraw(ctx);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [points, xOffset, yOffset, lineSize, useGradient, redraw]);

  return (
    <div className='background-effect'>
      <canvas ref={canvasRef} width='900' height='500'></canvas>
      <div className='options'>
        <div className='group'>
          <div className='option'>
            <label>
              Points: <span>{points}</span>
            </label>
            <input
              type='range'
              min='5'
              max='100'
              value={points}
              onChange={e => setPoints(Number(e.target.value))}
            />
          </div>
          <div className='option'>
            <label>
              Line Size: <span>{lineSize}</span>
            </label>
            <input
              type='range'
              min='1'
              max='20'
              value={lineSize}
              onChange={e => setLineSize(Number(e.target.value))}
            />
          </div>
        </div>
        <div className='group'>
          <div className='option'>
            <label>
              Offset X: <span>{xOffset}</span>
            </label>
            <input
              type='range'
              min='0'
              max='100'
              value={xOffset}
              onChange={e => setXOffset(Number(e.target.value))}
            />
          </div>
          <div className='option'>
            <label>
              Offset Y: <span>{yOffset}</span>
            </label>
            <input
              type='range'
              min='0'
              max='100'
              value={yOffset}
              onChange={e => setYOffset(Number(e.target.value))}
            />
          </div>
        </div>
        <div className='group'>
          <div className='option'>
            <input
              type='radio'
              id='colorSolid'
              name='colorMode'
              checked={!useGradient}
              onChange={() => setUseGradient(false)}
            />
            <label htmlFor='colorSolid'>Random Color</label>
          </div>
          <div className='option'>
            <input
              type='radio'
              id='colorGradient'
              name='colorMode'
              checked={useGradient}
              onChange={() => setUseGradient(true)}
            />
            <label htmlFor='colorGradient'>Random Gradient</label>
          </div>
        </div>
        <button
          onClick={() =>
            redraw((canvasRef.current! as HTMLCanvasElement).getContext('2d'))
          }
        >
          Redraw Squiggle
        </button>
      </div>
    </div>
  );
};
