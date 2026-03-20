import { useState, useRef, useCallback } from 'react';

export default function CameraCapture({ onCapture }) {
  const [hasCamera, setHasCamera] = useState(true);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraError('');
    } catch (err) {
      console.error('Camera error:', err);
      setHasCamera(false);
      setCameraError('无法访问摄像头，请检查权限设置');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  const capture = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    const imageDataUrl = canvas.toDataURL('image/jpeg', 0.9);
    onCapture(imageDataUrl);
    stopCamera();
  }, [onCapture, stopCamera]);

  // Start camera on mount, stop on unmount
  useState(() => {
    startCamera();
    return () => stopCamera();
  });

  if (!hasCamera) {
    return (
      <div className="section">
        <div className="section-title">拍照</div>
        <div className="ocr-empty">{cameraError || '未检测到摄像头'}</div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="section-title">拍照</div>
      <div className="camera-wrapper">
        <video
          ref={videoRef}
          className="camera-video"
          autoPlay
          playsInline
          muted
          onCanPlay={() => startCamera()}
        />
        <canvas ref={canvasRef} className="camera-canvas" />
      </div>
      <button className="camera-btn" onClick={capture}>
        📸 拍照识别
      </button>
    </div>
  );
}
