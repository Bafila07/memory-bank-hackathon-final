import React, { useState, useRef } from 'react';
import { X, Upload, Image, Video, Music, FileText, Smile, Calendar } from 'lucide-react';
import { useMemory } from '../contexts/MemoryContext';
import { useAuth } from '../contexts/AuthContext';

interface AddMemoryModalProps {
  onClose: () => void;
}

const emotions = ['happy', 'joyful', 'peaceful', 'nostalgic', 'loving', 'grateful', 'neutral'];

export const AddMemoryModal: React.FC<AddMemoryModalProps> = ({ onClose }) => {
  const { user } = useAuth();
  const { addMemory } = useMemory();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [memoryDate, setMemoryDate] = useState(new Date().toISOString().split('T')[0]);
  const [mediaType, setMediaType] = useState<'text' | 'image' | 'video' | 'audio'>('text');
  const [tags, setTags] = useState('');
  const [emotion, setEmotion] = useState('happy');
  // Removed unused mediaFile state
  const [mediaPreview, setMediaPreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) return;

    addMemory({
      patientId: user.id,
      title,
      description,
      memoryDate,
      mediaType,
      mediaUrl: mediaPreview,
      mediaThumbnail: mediaPreview,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
      emotion,
      createdBy: user.id,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">Add New Memory</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Memory Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., Birthday celebration with family"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-24 resize-none"
              placeholder="Share the details of this precious moment..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Memory Date *
              </label>
              <input
                type="date"
                value={memoryDate}
                onChange={(e) => setMemoryDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Smile className="w-4 h-4 inline mr-1" />
                Emotion
              </label>
              <select
                value={emotion}
                onChange={(e) => setEmotion(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent capitalize"
              >
                {emotions.map((em) => (
                  <option key={em} value={em} className="capitalize">
                    {em}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Media Type
            </label>
            <div className="grid grid-cols-4 gap-3">
              <button
                type="button"
                onClick={() => setMediaType('text')}
                className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all ${
                  mediaType === 'text'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <FileText className="w-6 h-6" />
                <span className="text-xs font-medium">Text</span>
              </button>
              <button
                type="button"
                onClick={() => setMediaType('image')}
                className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all ${
                  mediaType === 'image'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Image className="w-6 h-6" />
                <span className="text-xs font-medium">Image</span>
              </button>
              <button
                type="button"
                onClick={() => setMediaType('video')}
                className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all ${
                  mediaType === 'video'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Video className="w-6 h-6" />
                <span className="text-xs font-medium">Video</span>
              </button>
              <button
                type="button"
                onClick={() => setMediaType('audio')}
                className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all ${
                  mediaType === 'audio'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Music className="w-6 h-6" />
                <span className="text-xs font-medium">Audio</span>
              </button>
            </div>
          </div>

          {mediaType !== 'text' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload {mediaType}
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={
                    mediaType === 'image'
                      ? 'image/*'
                      : mediaType === 'video'
                      ? 'video/*'
                      : 'audio/*'
                  }
                  onChange={handleFileChange}
                  className="hidden"
                />
                {mediaPreview ? (
                  <div className="space-y-3">
                    {mediaType === 'image' && (
                      <img
                        src={mediaPreview}
                        alt="Preview"
                        className="max-h-48 mx-auto rounded-lg"
                      />
                    )}
                    {mediaType === 'video' && (
                      <video
                        src={mediaPreview}
                        controls
                        className="max-h-48 mx-auto rounded-lg"
                      />
                    )}
                    {mediaType === 'audio' && (
                      <audio src={mediaPreview} controls className="mx-auto" />
                    )}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      Change file
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center gap-2"
                  >
                    <Upload className="w-10 h-10 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      Click to upload {mediaType}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., family, birthday, celebration"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Save Memory
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
