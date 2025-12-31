import React, { useRef, useEffect, useState } from 'react';
import * as faceapi from 'face-api.js';
import { Camera, Check, AlertCircle, RefreshCw } from 'lucide-react';
//signup 
interface InlineFaceCaptureProps {
  onCapture: (faceDescriptor: number[]) => void;
  onError?: (error: string) => void;
}

export const InlineFaceCapture: React.FC<InlineFaceCaptureProps> = ({ onCapture, onError }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'capturing' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Loading camera...');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [captured, setCaptured] = useState(false);

  useEffect(() => {
    loadModelsAndCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const loadModelsAndCamera = async () => {
    try {
      setMessage('Loading AI models...');
      
      // Use the standard face-api.js models from jsdelivr CDN
      const MODEL_URL = 'https://justadudewhohacks.github.io/face-api.js/models';
      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
      await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
      await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
      
      setMessage('Starting camera...');
      await startCamera();
      
      setStatus('ready');
      setMessage('Look at the camera and click "Capture Face"');
    } catch (error) {
      console.error('Error loading models:', error);
      setStatus('error');
      setMessage('Failed to load. Please refresh.');
      if (onError) onError('Failed to initialize camera');
    }
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      throw new Error('Camera access denied');
    }
  };

  const captureFace = async () => {
    if (!videoRef.current) return;

    setStatus('capturing');
    setMessage('Detecting face...');

    try {
      const detections = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detections && detections.descriptor) {
        setMessage('Face captured successfully! ✓');
        setStatus('success');
        setCaptured(true);
        
        const faceDescriptor = Array.from(detections.descriptor);
        onCapture(faceDescriptor);
      } else {
        setStatus('error');
        setMessage('No face detected. Please try again.');
        setTimeout(() => {
          setStatus('ready');
          setMessage('Look at the camera and click "Capture Face"');
        }, 2000);
      }
    } catch (error) {
      console.error('Error detecting face:', error);
      setStatus('error');
      setMessage('Detection failed. Please try again.');
      setTimeout(() => {
        setStatus('ready');
        setMessage('Look at the camera and click "Capture Face"');
      }, 2000);
    }
  };

  const retake = () => {
    setCaptured(false);
    setStatus('ready');
    setMessage('Look at the camera and click "Capture Face"');
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        Face Photo (Required)
      </label>
      
      <div className="relative bg-gray-900 rounded-lg overflow-hidden" style={{ aspectRatio: '4/3' }}>
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover"
        />
        
        {captured && (
          <div className="absolute inset-0 bg-green-500 bg-opacity-20 flex items-center justify-center">
            <div className="bg-green-500 text-white p-4 rounded-full">
              <Check className="w-12 h-12" />
            </div>
          </div>
        )}
      </div>

      <div className={`p-3 rounded-lg flex items-center gap-2 text-sm ${
        status === 'error' ? 'bg-red-50 text-red-700' :
        status === 'success' ? 'bg-green-50 text-green-700' :
        'bg-blue-50 text-blue-700'
      }`}>
        {status === 'error' && <AlertCircle className="w-4 h-4" />}
        {status === 'success' && <Check className="w-4 h-4" />}
        {(status === 'loading' || status === 'capturing') && (
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
        )}
        <span>{message}</span>
      </div>

      <div className="flex gap-2">
        {!captured ? (
          <button
            type="button"
            onClick={captureFace}
            disabled={status !== 'ready'}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
              status === 'ready'
                ? 'bg-purple-600 hover:bg-purple-700 text-white'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Camera className="w-4 h-4" />
            Capture Face
          </button>
        ) : (
          <button
            type="button"
            onClick={retake}
            className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Retake Photo
          </button>
        )}
      </div>

      <p className="text-xs text-gray-500">
        💡 Tip: Ensure good lighting and look directly at the camera
      </p>
    </div>
  );
};
