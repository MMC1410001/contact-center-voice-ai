import React, { useState, useEffect } from 'react';
import { Check, Volume2, Play, Pause, Loader } from 'lucide-react';
import { API_CONFIG, API_ENDPOINTS } from '../config/api';

interface VoiceSelectorProps {
  userId: string;
}

interface Voice {
  id: string;
  name: string;
  gender: string;
  accent: string;
  description: string;
  previewUrl: string;
  category: 'professional' | 'friendly' | 'casual';
}

const voices: Voice[] = [
  {
    id: 'voice_1',
    name: 'Sarah',
    gender: 'Female',
    accent: 'American',
    description: 'Professional and clear voice, perfect for business calls',
    previewUrl: '/audio/sarah-preview.mp3',
    category: 'professional'
  },
  {
    id: 'voice_2',
    name: 'David',
    gender: 'Male',
    accent: 'American',
    description: 'Warm and friendly voice with a professional tone',
    previewUrl: '/audio/david-preview.mp3',
    category: 'professional'
  },
  {
    id: 'voice_3',
    name: 'Emma',
    gender: 'Female',
    accent: 'British',
    description: 'Sophisticated British accent with friendly delivery',
    previewUrl: '/audio/emma-preview.mp3',
    category: 'friendly'
  },
  {
    id: 'voice_4',
    name: 'James',
    gender: 'Male',
    accent: 'British',
    description: 'Distinguished and articulate voice',
    previewUrl: '/audio/james-preview.mp3',
    category: 'professional'
  },
  {
    id: 'voice_5',
    name: 'Maria',
    gender: 'Female',
    accent: 'Spanish',
    description: 'Bilingual voice with clear pronunciation',
    previewUrl: '/audio/maria-preview.mp3',
    category: 'friendly'
  },
  {
    id: 'voice_6',
    name: 'Alex',
    gender: 'Male',
    accent: 'Australian',
    description: 'Relaxed and approachable voice',
    previewUrl: '/audio/alex-preview.mp3',
    category: 'casual'
  }
];

const VoiceSelector: React.FC<VoiceSelectorProps> = ({ userId }) => {
  const [selectedVoice, setSelectedVoice] = useState<string>('voice_1');
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    // Load current voice preference
    const loadVoicePreference = async () => {
      try {
        const savedVoice = localStorage.getItem(`user_${userId}_voice`);
        if (savedVoice) {
          setSelectedVoice(savedVoice);
        }
      } catch (error) {
        console.error('Failed to load voice preference:', error);
      }
    };

    loadVoicePreference();
  }, [userId]);

  const handleVoiceSelect = (voiceId: string) => {
    setSelectedVoice(voiceId);
    setIsSaved(false);
  };

  const handlePreview = (voiceId: string) => {
    // Mock audio preview - in real implementation, this would play the actual audio
    setPlayingVoice(voiceId);
    setTimeout(() => {
      setPlayingVoice(null);
    }, 3000);
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const selectedVoiceName = voices.find(v => v.id === selectedVoice)?.name || 'Sarah';
      
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.VOICE_SET}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: userId,
          voice: selectedVoiceName
        })
      });

      if (!response.ok) {
        throw new Error('Failed to save voice preference');
      }
      
      // Save to localStorage as backup
      localStorage.setItem(`user_${userId}_voice`, selectedVoice);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (error) {
      console.error('Failed to save voice preference:', error);
      // Still save to localStorage as fallback
      localStorage.setItem(`user_${userId}_voice`, selectedVoice);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'professional': return 'bg-blue-100 text-blue-800';
      case 'friendly': return 'bg-green-100 text-green-800';
      case 'casual': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-blue-50 border border-blue-200 rounded-lg">
            <Volume2 className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Voice Selection</h2>
            <p className="text-gray-600">Choose your preferred AI voice for better interactions</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {voices.map((voice) => (
          <div
            key={voice.id}
            onClick={() => handleVoiceSelect(voice.id)}
            className={`relative p-6 border-2 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-lg ${
              selectedVoice === voice.id
                ? 'border-blue-500 bg-blue-50 shadow-lg'
                : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50'
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{voice.name}</h3>
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-sm text-gray-600">{voice.gender} • {voice.accent}</span>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(voice.category)}`}>
                    {voice.category}
                  </span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{voice.description}</p>
              </div>
              
              {selectedVoice === voice.id && (
                <Check className="h-5 w-5 text-blue-600 mt-1" />
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePreview(voice.id);
                }}
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors duration-200"
              >
                {playingVoice === voice.id ? (
                  <>
                    <Pause className="h-4 w-4" />
                    <span className="text-sm font-medium">Playing...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span className="text-sm font-medium">Preview</span>
                  </>
                )}
              </button>

              <div className="w-2 h-2 rounded-full bg-gray-300"></div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-6 border-t border-gray-200">
        <div className="text-sm text-gray-600">
          Current selection: <span className="font-medium">{voices.find(v => v.id === selectedVoice)?.name}</span>
        </div>
        
        <div className="flex items-center space-x-3">
          {isSaved && (
            <div className="flex items-center space-x-2 text-green-600">
              <Check className="h-4 w-4" />
              <span className="text-sm font-medium">Saved successfully</span>
            </div>
          )}
          
          <button
            onClick={handleSave}
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 shadow-sm"
          >
            {isLoading && <Loader className="h-4 w-4 animate-spin" />}
            <span>{isLoading ? 'Saving...' : 'Save Voice'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoiceSelector;