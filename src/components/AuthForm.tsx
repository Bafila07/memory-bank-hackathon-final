import React, { useState } from 'react';
import { LogIn, UserPlus, Scan } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { FaceRecognitionLogin } from './FaceRecognitionLogin';
import { InlineFaceCapture } from './InlineFaceCapture';

export const AuthForm: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'patient' | 'guardian'>('patient');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showFaceLogin, setShowFaceLogin] = useState(false);
  const [faceDescriptor, setFaceDescriptor] = useState<number[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { login, signup, loginWithFace, saveFaceDescriptor } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        if (!faceDescriptor) {
          setError('Please capture your face photo before creating account');
          setIsLoading(false);
          return;
        }

        await signup(email, password, fullName, role);
        await saveFaceDescriptor(faceDescriptor, email, password);
        
        setSuccess('Account created successfully with face recognition!');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFaceLogin = async (descriptor: number[]) => {
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      await loginWithFace(descriptor);
      // Success! User is auto-logged in
      setSuccess('✅ Face recognized! Logging you in...');
    } catch (err: any) {
      setError(err.message || 'Face not recognized.');
      setIsLoading(false);
      setShowFaceLogin(false);
    }
  };

  const handleFaceCapture = (descriptor: number[]) => {
    setFaceDescriptor(descriptor);
    setError('');
    console.log('✅ Face captured, descriptor length:', descriptor.length);
  };

  const handleFaceCaptureError = (errorMessage: string) => {
    setError(errorMessage);
  };

  if (showFaceLogin) {
    return (
      <FaceRecognitionLogin
        onSuccess={handleFaceLogin}
        onCancel={() => setShowFaceLogin(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Memory Bank</h1>
          <p className="text-gray-600">Preserving precious moments together</p>
        </div>

        <div className="flex gap-4 mb-6">
          <button
            onClick={() => {
              setIsLogin(true);
              setError('');
              setSuccess('');
              setFaceDescriptor(null);
            }}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
              isLogin
                ? 'bg-gray-200 text-gray-900'
                : 'bg-transparent text-gray-600 hover:bg-gray-100'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => {
              setIsLogin(false);
              setError('');
              setSuccess('');
              setFaceDescriptor(null);
            }}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
              !isLogin
                ? 'bg-blue-600 text-white'
                : 'bg-transparent text-gray-600 hover:bg-gray-100'
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  I am a
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'patient' | 'guardian')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="patient">Patient</option>
                  <option value="guardian">Guardian</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your password"
              required
            />
          </div>

          {!isLogin && (
            <InlineFaceCapture
              onCapture={handleFaceCapture}
              onError={handleFaceCaptureError}
            />
          )}

          <button
            type="submit"
            disabled={isLoading || (!isLogin && !faceDescriptor)}
            className={`w-full py-3 px-4 rounded-lg font-medium text-white transition-colors flex items-center justify-center gap-2 ${
              isLoading || (!isLogin && !faceDescriptor)
                ? 'bg-gray-400 cursor-not-allowed'
                : isLogin
                ? 'bg-gray-900 hover:bg-gray-800'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Processing...
              </>
            ) : isLogin ? (
              <>
                <LogIn className="w-5 h-5" />
                Login
              </>
            ) : (
              <>
                <UserPlus className="w-5 h-5" />
                Create Account
              </>
            )}
          </button>
        </form>

        {/* Face Login Option for Login Tab */}
        {isLogin && (
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowFaceLogin(true)}
              className="mt-4 w-full py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <Scan className="w-5 h-5" />
              Login with Face Recognition
            </button>
          </div>
        )}

        <div className="mt-6 text-center text-sm text-gray-600">
          {isLogin ? (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setIsLogin(false)}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Sign Up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setIsLogin(true)}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Login
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
