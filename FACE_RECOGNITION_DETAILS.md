# Face Recognition: Full Implementation & Code Walkthrough

This document explains, line by line, how face recognition is implemented in your project. It covers all relevant files, code, and logic for both signup and login.

---

## 1. Overview
- Uses [face-api.js](https://github.com/justadudewhohacks/face-api.js) in the browser
- Models are loaded from `/public/models/`
- Face descriptor (128-float array) is captured and stored in the user's profile
- During login, a new descriptor is captured and compared to all stored descriptors
- If a match is found (Euclidean distance < 0.6), the user is auto-logged in

---

## 2. Key Files
- `src/components/InlineFaceCapture.tsx` (face capture during signup)
- `src/components/FaceRecognitionLogin.tsx` (face login modal)
- `src/contexts/AuthContext.tsx` (face descriptor save, match, and login logic)
- `public/models/` (face-api.js models)

---

## 3. Code: InlineFaceCapture.tsx (Signup Face Capture)

```tsx
import React, { useRef, useEffect, useState } from 'react';
import * as faceapi from 'face-api.js';

// ...props and state setup...

useEffect(() => {
  loadModelsAndCamera();
  return () => {
    if (stream) stream.getTracks().forEach(track => track.stop());
  };
}, []);

const loadModelsAndCamera = async () => {
  setMessage('Loading AI models...');
  const MODEL_URL = '/models';
  await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
  await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
  await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
  setMessage('Starting camera...');
  await startCamera();
  setStatus('ready');
  setMessage('Look at the camera and click "Capture Face"');
};

const startCamera = async () => {
  const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
  if (videoRef.current) videoRef.current.srcObject = mediaStream;
  setStream(mediaStream);
};

const captureFace = async () => {
  setStatus('detecting');
  setMessage('Detecting face...');
  const detection = await faceapi
    .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks()
    .withFaceDescriptor();
  if (detection && detection.descriptor) {
    setMessage('Face captured!');
    setStatus('success');
    onCapture(Array.from(detection.descriptor));
  } else {
    setStatus('error');
    setMessage('No face detected. Try again.');
  }
};
```

**Explanation:**
- Loads models from `/models` (public folder)
- Starts camera and shows video preview
- On "Capture Face", detects face and extracts descriptor
- Calls `onCapture(descriptor)` to parent (AuthForm)

---

## 4. Code: FaceRecognitionLogin.tsx (Face Login Modal)

```tsx
import React, { useRef, useEffect, useState } from 'react';
import * as faceapi from 'face-api.js';

// ...props and state setup...

useEffect(() => {
  loadModels();
  return () => {
    if (stream) stream.getTracks().forEach(track => track.stop());
  };
}, [stream]);

const loadModels = async () => {
  setMessage('Loading AI models...');
  const MODEL_URL = '/models';
  await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
  await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
  await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
  setMessage('Starting camera...');
  await startCamera();
  setStatus('ready');
  setMessage('Position your face in the frame');
};

const detectFace = async () => {
  setIsProcessing(true);
  setStatus('detecting');
  setMessage('Detecting face...');
  const detections = await faceapi
    .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks()
    .withFaceDescriptor();
  if (detections && detections.descriptor) {
    setMessage('Face detected! Verifying...');
    setStatus('success');
    onSuccess(Array.from(detections.descriptor));
  } else {
    setStatus('error');
    setMessage('No face detected. Please try again.');
    setIsProcessing(false);
  }
};
```

**Explanation:**
- Loads models and starts camera
- On "Scan Face", detects face and extracts descriptor
- Calls `onSuccess(descriptor)` to parent (AuthForm)

---

## 5. Code: AuthContext.tsx (Descriptor Save & Match)

### Saving Face Descriptor (Signup)
```tsx
const saveFaceDescriptor = async (faceDescriptor: number[], email: string, password: string) => {
  setIsLoading(true);
  // Login to get session
  const { data: authData, error: loginError } = await supabase.auth.signInWithPassword({ email, password });
  if (loginError) throw loginError;
  // Save descriptor and password to profile
  const { error: updateError } = await supabase
    .from('profiles')
    .update({ face_descriptor: JSON.stringify(faceDescriptor), face_login_password: password })
    .eq('id', authData.user.id);
  if (updateError) throw updateError;
  await loadUserProfile(authData.user.id);
  setIsLoading(false);
};
```

### Matching Face Descriptor (Login)
```tsx
const loginWithFace = async (faceDescriptor: number[]): Promise<void> => {
  setIsLoading(true);
  // Get all profiles with face descriptors
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('id, face_descriptor, email, face_login_password')
    .not('face_descriptor', 'is', null);
  if (error) throw error;
  // Compare input descriptor to all stored descriptors
  let match = null;
  for (const profile of profiles) {
    if (!profile.face_descriptor) continue;
    const stored = JSON.parse(profile.face_descriptor);
    const distance = euclideanDistance(faceDescriptor, stored);
    if (distance < 0.6) {
      match = profile;
      break;
    }
  }
  if (!match) throw new Error('No matching face found');
  // Auto-login with stored password
  await login(match.email, match.face_login_password);
  setIsLoading(false);
};

function euclideanDistance(a: number[], b: number[]): number {
  return Math.sqrt(a.reduce((sum, v, i) => sum + (v - b[i]) ** 2, 0));
}
```

**Explanation:**
- On signup, saves face descriptor and password to the user's profile
- On face login, fetches all profiles, compares input descriptor to each using Euclidean distance
- If a match is found (distance < 0.6), logs in with stored password (password-free)

---

## 6. Models: public/models/
- Contains all required model files for face-api.js:
  - `tiny_face_detector_model-weights_manifest.json`, `tiny_face_detector_model-shard1`
  - `face_landmark_68_model-weights_manifest.json`, `face_landmark_68_model-shard1`
  - `face_recognition_model-weights_manifest.json`, `face_recognition_model-shard1`, `face_recognition_model-shard2`

---

## 7. Flow Summary
- **Signup**: User captures face → descriptor saved to profile
- **Login**: User scans face → descriptor compared to all profiles → if match, auto-login
- **Threshold**: Euclidean distance < 0.6 = match

---

## 8. Security Note
- Password is stored in profile for auto-login (for demo/dev only)
- In production, use a secure, token-based approach

---

**End of Face Recognition Details**
