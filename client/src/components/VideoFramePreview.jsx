import { useState, useRef, useEffect } from 'react';

export default function VideoFramePreview({
  videoUrl,
  aspectRatio,
  paddingColor,
  topCaption,
  bottomCaption,
  captionFontSize,
  captionColor,
  captionFont,
  logoUrl,
  // Position props from parent
  topCaptionX = 50,
  topCaptionY = 10,
  bottomCaptionX = 50,
  bottomCaptionY = 90,
  logoX = 85,
  logoY = 15,
  onCaptionPositionChange,
  onLogoPositionChange
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  // Start with 16:9 default, update when video loads
  const [videoDimensions, setVideoDimensions] = useState({ width: 1920, height: 1080 });
  const [dragging, setDragging] = useState(null);

  // Get current positions (from props or during drag)
  const positions = {
    topCaption: { x: Number(topCaptionX), y: Number(topCaptionY) },
    bottomCaption: { x: Number(bottomCaptionX), y: Number(bottomCaptionY) },
    logo: { x: Number(logoX), y: Number(logoY) }
  };

  // Calculate frame dimensions based on aspect ratio (matching server logic)
  const getFrameDimensions = () => {
    const containerWidth = containerSize.width || 400;
    const inputWidth = videoDimensions.width;
    const inputHeight = videoDimensions.height;
    const inputAspect = inputWidth / inputHeight;

    let outputWidth, outputHeight, videoWidth, videoHeight, padX, padY;
    let targetRatio;

    // Video stays at original size, canvas extends to achieve target ratio
    videoWidth = inputWidth;
    videoHeight = inputHeight;

    if (aspectRatio === '1:1') {
      targetRatio = 1;
      // Square: use the larger dimension
      const size = Math.max(inputWidth, inputHeight);
      outputWidth = size;
      outputHeight = size;
    } else if (aspectRatio === '16:9') {
      targetRatio = 16 / 9;
      if (inputAspect > targetRatio) {
        // Input is wider than 16:9 - extend height
        outputWidth = inputWidth;
        outputHeight = Math.round(inputWidth / targetRatio);
      } else {
        // Input is taller than 16:9 - extend width
        outputHeight = inputHeight;
        outputWidth = Math.round(inputHeight * targetRatio);
      }
    } else if (aspectRatio === '9:16') {
      targetRatio = 9 / 16;
      if (inputAspect > targetRatio) {
        // Input is wider than 9:16 - extend height significantly
        outputWidth = inputWidth;
        outputHeight = Math.round(inputWidth / targetRatio);
      } else {
        // Input is taller than 9:16 - extend width
        outputHeight = inputHeight;
        outputWidth = Math.round(inputHeight * targetRatio);
      }
    } else {
      // Original
      targetRatio = inputAspect;
      outputWidth = inputWidth;
      outputHeight = inputHeight;
    }

    // Calculate padding
    padX = Math.round((outputWidth - videoWidth) / 2);
    padY = Math.round((outputHeight - videoHeight) / 2);

    // Scale to container
    const scale = containerWidth / outputWidth;
    const frameWidth = containerWidth;
    const frameHeight = outputHeight * scale;
    const scaledVideoWidth = videoWidth * scale;
    const scaledVideoHeight = videoHeight * scale;
    const scaledPadX = padX * scale;
    const scaledPadY = padY * scale;

    return {
      frameWidth,
      frameHeight,
      videoWidth: scaledVideoWidth,
      videoHeight: scaledVideoHeight,
      padX: scaledPadX,
      padY: scaledPadY,
      outputWidth,
      outputHeight,
      scale
    };
  };

  const dims = getFrameDimensions();

  // Update container size on resize
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight
        });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Update video dimensions when video metadata loads
  const handleVideoLoaded = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      if (video.videoWidth && video.videoHeight) {
        setVideoDimensions({
          width: video.videoWidth,
          height: video.videoHeight
        });
      }
    }
  };

  // Handle drag start
  const handleDragStart = (element, e) => {
    e.preventDefault();
    setDragging(element);
  };

  // Handle drag move
  useEffect(() => {
    if (!dragging) return;

    const handleMouseMove = (e) => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / dims.frameWidth) * 100;
      const y = ((e.clientY - rect.top) / dims.frameHeight) * 100;

      // Clamp values
      const clampedX = Math.max(5, Math.min(95, x));
      const clampedY = Math.max(5, Math.min(95, y));

      // Update parent state directly during drag for real-time feedback
      if (dragging === 'topCaption' || dragging === 'bottomCaption') {
        onCaptionPositionChange?.(dragging, { x: clampedX, y: clampedY });
      } else if (dragging === 'logo') {
        onLogoPositionChange?.({ x: clampedX, y: clampedY });
      }
    };

    const handleMouseUp = () => {
      setDragging(null);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragging, dims.frameWidth, dims.frameHeight, onCaptionPositionChange, onLogoPositionChange]);

  // Font family mapping
  const fontMap = {
    'sans-serif': 'Arial, sans-serif',
    'serif': 'Georgia, serif',
    'monospace': 'Courier New, monospace',
    'arial': 'Arial, sans-serif',
    'helvetica': 'Helvetica, Arial, sans-serif',
    'times': 'Times New Roman, serif',
    'georgia': 'Georgia, serif',
    'impact': 'Impact, sans-serif'
  };

  // Scale font size to match output proportions
  const scaledFontSize = Math.max(10, Math.round(captionFontSize * dims.scale));

  return (
    <div className="video-frame-preview">
      <div
        ref={containerRef}
        className="preview-container"
        style={{
          width: '100%',
          height: dims.frameHeight || 300,
          backgroundColor: paddingColor,
          position: 'relative',
          borderRadius: '4px',
          overflow: 'hidden'
        }}
      >
        {/* Video area */}
        <div
          className="video-area"
          style={{
            position: 'absolute',
            left: dims.padX,
            top: dims.padY,
            width: dims.videoWidth,
            height: dims.videoHeight,
            backgroundColor: '#1a1a1a',
            overflow: 'hidden'
          }}
        >
          {videoUrl ? (
            <video
              ref={videoRef}
              src={videoUrl}
              autoPlay
              loop
              muted
              playsInline
              onLoadedMetadata={handleVideoLoaded}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          ) : (
            <div style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#666',
              fontSize: '12px',
              textAlign: 'center'
            }}>
              No video selected
            </div>
          )}
        </div>

        {/* Top Caption */}
        {topCaption && (
          <div
            className={`preview-caption preview-draggable ${dragging === 'topCaption' ? 'dragging' : ''}`}
            style={{
              position: 'absolute',
              left: `${positions.topCaption.x}%`,
              top: `${positions.topCaption.y}%`,
              transform: 'translate(-50%, -50%)',
              fontSize: `${scaledFontSize}px`,
              color: captionColor,
              fontFamily: fontMap[captionFont] || 'sans-serif',
              textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
              cursor: 'move',
              userSelect: 'none',
              whiteSpace: 'nowrap',
              padding: '2px 6px',
              borderRadius: '4px',
              backgroundColor: dragging === 'topCaption' ? 'rgba(52, 152, 219, 0.3)' : 'transparent'
            }}
            onMouseDown={(e) => handleDragStart('topCaption', e)}
          >
            {topCaption}
          </div>
        )}

        {/* Bottom Caption */}
        {bottomCaption && (
          <div
            className={`preview-caption preview-draggable ${dragging === 'bottomCaption' ? 'dragging' : ''}`}
            style={{
              position: 'absolute',
              left: `${positions.bottomCaption.x}%`,
              top: `${positions.bottomCaption.y}%`,
              transform: 'translate(-50%, -50%)',
              fontSize: `${scaledFontSize}px`,
              color: captionColor,
              fontFamily: fontMap[captionFont] || 'sans-serif',
              textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
              cursor: 'move',
              userSelect: 'none',
              whiteSpace: 'nowrap',
              padding: '2px 6px',
              borderRadius: '4px',
              backgroundColor: dragging === 'bottomCaption' ? 'rgba(52, 152, 219, 0.3)' : 'transparent'
            }}
            onMouseDown={(e) => handleDragStart('bottomCaption', e)}
          >
            {bottomCaption}
          </div>
        )}

        {/* Logo */}
        {logoUrl && (
          <div
            className={`preview-logo preview-draggable ${dragging === 'logo' ? 'dragging' : ''}`}
            style={{
              position: 'absolute',
              left: `${positions.logo.x}%`,
              top: `${positions.logo.y}%`,
              transform: 'translate(-50%, -50%)',
              cursor: 'move',
              userSelect: 'none',
              padding: '4px',
              borderRadius: '4px',
              backgroundColor: dragging === 'logo' ? 'rgba(52, 152, 219, 0.3)' : 'transparent'
            }}
            onMouseDown={(e) => handleDragStart('logo', e)}
          >
            <img
              src={logoUrl}
              alt="Logo"
              style={{
                maxWidth: dims.frameWidth * 0.15,
                maxHeight: dims.frameHeight * 0.15,
                objectFit: 'contain'
              }}
              draggable={false}
            />
          </div>
        )}

        {/* Instructions */}
        <div className="preview-instructions">
          Drag captions and logo to position
        </div>

        {/* Debug info */}
        <div style={{
          position: 'absolute',
          bottom: 2,
          left: 2,
          fontSize: '9px',
          color: '#888',
          background: 'rgba(0,0,0,0.5)',
          padding: '2px 4px',
          borderRadius: '2px'
        }}>
          {videoDimensions.width}x{videoDimensions.height} → {dims.outputWidth}x{dims.outputHeight} |
          Top: {Math.round(positions.topCaption.x)}%,{Math.round(positions.topCaption.y)}% |
          Logo: {Math.round(positions.logo.x)}%,{Math.round(positions.logo.y)}%
        </div>
      </div>
    </div>
  );
}
