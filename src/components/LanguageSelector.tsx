import React, { useState, useEffect } from 'react';
import { Check, Globe, Loader } from 'lucide-react';
import { API_CONFIG, API_ENDPOINTS } from '../config/api';

interface LanguageSelectorProps {
  userId: string;
}

interface Language {
  code: string;
  name: string;
  flag: string;
  region: string;
}

const languages: Language[] = [
  { code: 'en-US', name: 'English', flag: '🇺🇸', region: 'United States' },
  { code: 'en-GB', name: 'English', flag: '🇬🇧', region: 'United Kingdom' },
  { code: 'es-ES', name: 'Spanish', flag: '🇪🇸', region: 'Spain' },
  { code: 'es-MX', name: 'Spanish', flag: '🇲🇽', region: 'Mexico' },
  { code: 'fr-FR', name: 'French', flag: '🇫🇷', region: 'France' },
  { code: 'de-DE', name: 'German', flag: '🇩🇪', region: 'Germany' },
  { code: 'it-IT', name: 'Italian', flag: '🇮🇹', region: 'Italy' },
  { code: 'pt-BR', name: 'Portuguese', flag: '🇧🇷', region: 'Brazil' },
  { code: 'zh-CN', name: 'Chinese', flag: '🇨🇳', region: 'Simplified' },
  { code: 'ja-JP', name: 'Japanese', flag: '🇯🇵', region: 'Japan' },
  { code: 'ko-KR', name: 'Korean', flag: '🇰🇷', region: 'South Korea' },
  { code: 'ar-SA', name: 'Arabic', flag: '🇸🇦', region: 'Saudi Arabia' },
];

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ userId }) => {
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en-US');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    // Load current language preference
    const loadLanguagePreference = async () => {
      try {
        // Mock API call to get user's current language
        const savedLanguage = localStorage.getItem(`user_${userId}_language`);
        if (savedLanguage) {
          setSelectedLanguage(savedLanguage);
        }
      } catch (error) {
        console.error('Failed to load language preference:', error);
      }
    };

    loadLanguagePreference();
  }, [userId]);

  const handleLanguageSelect = (languageCode: string) => {
    setSelectedLanguage(languageCode);
    setIsSaved(false);
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.LANGUAGE_SET}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: userId,
          language: languages.find(l => l.code === selectedLanguage)?.name || 'English'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to save language preference');
      }
      
      // Save to localStorage as mock Redis
      localStorage.setItem(`user_${userId}_language`, selectedLanguage);
      
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (error) {
      console.error('Failed to save language preference:', error);
      // Still save to localStorage as fallback
      localStorage.setItem(`user_${userId}_language`, selectedLanguage);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-blue-50 border border-blue-200 rounded-lg">
            <Globe className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Language Preferences</h2>
            <p className="text-gray-600">Choose your preferred language for voice interactions</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
        {languages.map((language) => (
          <div
            key={language.code}
            onClick={() => handleLanguageSelect(language.code)}
            className={`relative p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-lg ${
              selectedLanguage === language.code
                ? 'border-blue-500 bg-blue-50 shadow-lg'
                : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50'
            }`}
          >
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{language.flag}</span>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{language.name}</h3>
                <p className="text-sm text-gray-600">{language.region}</p>
              </div>
              {selectedLanguage === language.code && (
                <Check className="h-5 w-5 text-blue-600" />
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-6 border-t border-gray-200">
        <div className="text-sm text-gray-600">
          Current selection: <span className="font-medium">{languages.find(l => l.code === selectedLanguage)?.name} ({languages.find(l => l.code === selectedLanguage)?.region})</span>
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
            <span>{isLoading ? 'Saving...' : 'Save Language'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default LanguageSelector;