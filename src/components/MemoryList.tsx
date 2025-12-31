import React from 'react';
import { useMemory } from '../contexts/MemoryContext';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, Tag, Smile, Image, Video, Music, FileText, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

const getMediaIcon = (type: string) => {
  switch (type) {
    case 'image':
      return <Image className="w-5 h-5" />;
    case 'video':
      return <Video className="w-5 h-5" />;
    case 'audio':
      return <Music className="w-5 h-5" />;
    default:
      return <FileText className="w-5 h-5" />;
  }
};

const getEmotionColor = (emotion: string) => {
  const colors: Record<string, string> = {
    happy: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    joyful: 'bg-orange-100 text-orange-700 border-orange-200',
    peaceful: 'bg-green-100 text-green-700 border-green-200',
    nostalgic: 'bg-purple-100 text-purple-700 border-purple-200',
    loving: 'bg-pink-100 text-pink-700 border-pink-200',
    grateful: 'bg-blue-100 text-blue-700 border-blue-200',
    neutral: 'bg-gray-100 text-gray-700 border-gray-200',
  };
  return colors[emotion] || colors.neutral;
};

export const MemoryList: React.FC = () => {
  const { user } = useAuth();
  const { memories, deleteMemory } = useMemory();

  const userMemories = user ? memories.filter((m) => m.patientId === user.id) : [];

  if (userMemories.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
          <FileText className="w-10 h-10 text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">No memories yet</h3>
        <p className="text-gray-600">Start preserving your precious moments by adding your first memory</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {userMemories.map((memory) => (
        <div
          key={memory.id}
          className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow"
        >
          <div className="flex justify-between items-start mb-3">
            <div className="flex items-start gap-3 flex-1">
              <div className="bg-blue-100 p-2 rounded-lg">
                {getMediaIcon(memory.mediaType)}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-800 mb-1">{memory.title}</h3>
                {memory.description && (
                  <p className="text-gray-600 text-sm mb-2">{memory.description}</p>
                )}
              </div>
            </div>
            <button
              onClick={() => deleteMemory(memory.id)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete memory"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>

          {memory.mediaUrl && memory.mediaType === 'image' && (
            <div className="mb-3 rounded-lg overflow-hidden">
              <img
                src={memory.mediaUrl}
                alt={memory.title}
                className="w-full max-h-64 object-cover"
              />
            </div>
          )}

          {memory.mediaUrl && memory.mediaType === 'video' && (
            <div className="mb-3 rounded-lg overflow-hidden">
              <video
                src={memory.mediaUrl}
                controls
                className="w-full max-h-64"
              />
            </div>
          )}

          {memory.mediaUrl && memory.mediaType === 'audio' && (
            <div className="mb-3">
              <audio src={memory.mediaUrl} controls className="w-full" />
            </div>
          )}

          <div className="flex flex-wrap gap-3 items-center text-sm">
            <div className="flex items-center gap-1.5 text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>{format(new Date(memory.memoryDate), 'MMM dd, yyyy')}</span>
            </div>

            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${getEmotionColor(memory.emotion)}`}>
              <Smile className="w-4 h-4" />
              <span className="capitalize font-medium">{memory.emotion}</span>
            </div>

            {memory.tags.length > 0 && (
              <div className="flex items-center gap-1.5 text-gray-600">
                <Tag className="w-4 h-4" />
                <div className="flex gap-1.5">
                  {memory.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="bg-gray-100 px-2 py-0.5 rounded-full text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
