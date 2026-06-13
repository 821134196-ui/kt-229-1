import { useRef, useState, useEffect, useCallback } from 'react';
import type { RefObject } from 'react';
import type { ChartDimensions } from '../types';

export function useChartResize<T extends HTMLElement = HTMLDivElement>(
  initialWidth = 400,
  initialHeight = 300
): {
  ref: RefObject<T>;
  dimensions: ChartDimensions;
} {
  const ref = useRef<T>(null);
  const [dimensions, setDimensions] = useState<ChartDimensions>({
    width: initialWidth,
    height: initialHeight,
  });

  const handleResize = useCallback(() => {
    if (ref.current) {
      const { clientWidth, clientHeight } = ref.current;
      setDimensions({
        width: clientWidth,
        height: clientHeight,
      });
    }
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    handleResize();

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });

    resizeObserver.observe(element);

    return () => {
      resizeObserver.disconnect();
    };
  }, [handleResize]);

  return {
    ref,
    dimensions,
  };
}
