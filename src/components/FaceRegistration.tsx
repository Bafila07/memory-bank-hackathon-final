import React, { useRef, useEffect, useState } from 'react';
import * as faceapi from 'face-api.js';
import { Camera, X, Check, AlertCircle } from 'lucide-react';

interface FaceRegistrationProps {
  onSuccess: (faceDescriptor: number[]) => void;
  onSkip?: () => void;
  onClose: () => void;
}

export const FaceRegistration: React.FC<FaceRegistrationProps> = ({ 
  onSuccess, 
  onSkip,
  onClose 
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'capturing' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Initializing camera...');
  const [stream, setStream] = useState<MediaStream | null>(null);

  console.log('🎭 FaceRegistration component mounted');

  useEffect(() => {
    console.log('🎭 FaceRegistration useEffect running, calling loadModels...');
    loadModels();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const loadModels = async () => {
    try {
      setMessage('Loading AI models...');
      
      // Try loading from CDN first (more reliable)
      const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';
      
      console.log('Loading TinyFaceDetector model...');
      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
      console.log('✓ TinyFaceDetector loaded');
      
      console.log('Loading FaceLandmark68 model...');
      await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
      console.log('✓ FaceLandmark68 loaded');
      
      console.log('Loading FaceRecognition model...');
      await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
      console.log('✓ FaceRecognition loaded');
      
      setMessage('Starting camera...');
      await startCamera();
      
      setStatus('ready');
      setMessage('Position your face in the frame');
    } catch (error) {
      console.error('❌ Error loading models:', error);
      console.error('Error details:', {
        name: error instanceof Error ? error.name : 'Unknown',
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      setStatus('error');
      setMessage('Failed to load AI models. Please refresh and try again.');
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
    setMessage('Capturing your face...');

    try {
      const detections = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detections) {
        setMessage('Face captured successfully!');
        setStatus('success');
        
        // Convert Float32Array to regular array for JSON storage
        const descriptorArray = Array.from(detections.descriptor);
        
        setTimeout(() => {
          onSuccess(descriptorArray);
        }, 1000);
      } else {
        setStatus('error');
        setMessage('No face detected. Please try again.');
        setTimeout(() => {
          setStatus('ready');
          setMessage('Position your face in the frame');
        }, 2000);
      }
    } catch (error) {
      console.error('Error capturing face:', error);
      setStatus('error');
      setMessage('Capture failed. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Camera className="w-6 h-6 text-white" />
            <h2 className="text-xl font-bold text-white">Register Your Face</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Camera View */}
        <div className="p-6 space-y-4">
          <div className="relative bg-gray-900 rounded-lg overflow-hidden aspect-video">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            
            {/* Capture Overlay */}
            {status === 'capturing' && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-64 h-64 border-4 border-pink-500 rounded-full animate-pulse"></div>
              </div>
            )}
          </div>

          {/* Status Message */}
          <div className={`p-4 rounded-lg flex items-center gap-3 ${
            status === 'error' ? 'bg-red-50 text-red-700' :
            status === 'success' ? 'bg-green-50 text-green-700' :
            'bg-purple-50 text-purple-700'
          }`}>
            {status === 'error' && <AlertCircle className="w-5 h-5" />}
            {status === 'success' && <Check className="w-5 h-5" />}
            {(status === 'loading' || status === 'capturing') && (
              <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
            )}
            <p className="text-sm font-medium">{message}</p>
          </div>

          {/* Instructions */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <p className="text-sm font-semibold text-gray-700">Instructions:</p>
            <ul className="text-xs text-gray-600 space-y-1 list-disc list-inside">
              <li>Look directly at the camera</li>
              <li>Ensure good lighting on your face</li>
              <li>Remove glasses if possible</li>
              <li>Keep your face centered in the frame</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={onSkip || onClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Skip for Now
            </button>
            <button
              onClick={captureFace}
              disabled={status !== 'ready'}
              className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors ${
                status === 'ready'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {status === 'capturing' ? 'Capturing...' : 'Capture Face'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
