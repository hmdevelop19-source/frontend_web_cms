import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react';
import { useEffect, useRef, useState } from 'react';

export default function ResizableImageNodeView({ node, updateAttributes, selected }: NodeViewProps) {
  const [resizing, setResizing] = useState(false);
  const [width, setWidth] = useState<string>((node.attrs.width as string) || 'auto');
  const [liveWidthPx, setLiveWidthPx] = useState<number>(0);
  const imgRef = useRef<HTMLImageElement>(null);
  const widthRef = useRef<string>((node.attrs.width as string) || 'auto');

  useEffect(() => {
    const newWidth = (node.attrs.width as string) || 'auto';
    widthRef.current = newWidth;
    const timer = setTimeout(() => setWidth(newWidth), 0);
    return () => clearTimeout(timer);
  }, [node.attrs.width]);

  const onMouseDown = (event: React.MouseEvent) => {
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = imgRef.current?.clientWidth || 0;
    setLiveWidthPx(startWidth);
    setResizing(true);

    const onMouseMove = (moveEvent: MouseEvent) => {
      const newWidth = Math.max(50, Math.round(startWidth + (moveEvent.clientX - startX)));
      const widthPx = `${newWidth}px`;
      setWidth(widthPx);
      setLiveWidthPx(newWidth);
      widthRef.current = widthPx;
    };

    const onMouseUp = () => {
      setResizing(false);
      updateAttributes({ width: widthRef.current });
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  return (
    <NodeViewWrapper
      className={`resizable-image-container relative leading-none max-w-full my-4 flex ${
        node.attrs.textAlign === 'center'
          ? 'justify-center'
          : node.attrs.textAlign === 'right'
          ? 'justify-end'
          : 'justify-start'
      }`}
    >
      <div
        className={`relative transition-shadow duration-300 ${
          selected ? 'ring-2 ring-primary ring-offset-2 z-10' : ''
        }`}
        style={{ width, maxWidth: '100%' }}
      >
        <img
          ref={imgRef}
          src={node.attrs.src as string}
          alt={(node.attrs.alt as string) || ''}
          title={node.attrs.title as string | undefined}
          className="block w-full h-auto rounded-lg shadow-sm"
          style={{ width: '100%' }}
        />

        {selected && (
          <>
            <div
              onMouseDown={onMouseDown}
              className="absolute -bottom-2 -right-2 w-5 h-5 bg-primary border-2 border-white rounded-full cursor-nwse-resize shadow-xl z-50 flex items-center justify-center hover:scale-125 transition-transform"
            >
              <div className="w-1.5 h-1.5 bg-white rounded-full" />
            </div>

            {resizing && (
              <div className="absolute inset-0 bg-primary/20 backdrop-blur-[1px] flex items-center justify-center rounded-lg pointer-events-none z-40">
                <span className="bg-primary text-white text-[10px] font-semibold px-3 py-1.5 rounded-full shadow-lg uppercase tracking-wider">
                  {Number.parseInt(width, 10) || liveWidthPx} PX
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </NodeViewWrapper>
  );
}
