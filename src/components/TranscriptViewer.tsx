import React, { useState } from 'react';
import { ArrowLeft, Download, MessageSquare, Clock, Globe, User, Bot, Sparkles, Loader, X } from 'lucide-react';
import { API_CONFIG } from '../config/api';

interface Note {
  id: string;
  role: 'assistant' | 'user';
  content: string[];
}

interface Call {
  _id: string;
  session_id: string;
  language: string;
  notes: Note[];
  ended_at: string;
}

interface TranscriptViewerProps {
  call: Call | null;
  onBack: () => void;
}

const TranscriptViewer: React.FC<TranscriptViewerProps> = ({ call, onBack }) => {
  const [showSummary, setShowSummary] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getLanguageFlag = (language: string) => {
    const flags: { [key: string]: string } = {
      'english': '🇺🇸',
      'arabic': '🇸🇦',
      'spanish': '🇪🇸',
      'french': '🇫🇷',
      'german': '🇩🇪',
      'italian': '🇮🇹',
      'portuguese': '🇵🇹',
      'russian': '🇷🇺',
      'chinese': '🇨🇳',
      'japanese': '🇯🇵',
      'korean': '🇰🇷',
      'hindi': '🇮🇳'
    };
    return flags[language.toLowerCase()] || '🌐';
  };

  const downloadTranscript = () => {
    const transcript = call.notes.map((note, index) => {
      const role = note.role === 'assistant' ? 'Acmevoice (AI Assistant)' : 'Customer';
      const content = note.content.join('\n');
      return `${index + 1}. ${role}:\n${content}\n`;
    }).join('\n');

    const fullTranscript = `Call Transcript
Session ID: ${call.session_id}
Language: ${call.language}
Date: ${formatDate(call.ended_at)}
Total Messages: ${call.notes.length}

${transcript}`;

    const blob = new Blob([fullTranscript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript-${call.session_id.slice(0, 8)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const generateGeminiSummary = async () => {
    if (!call || !call.notes || call.notes.length === 0) {
      setSummaryError('No conversation data available to summarize');
      return;
    }

    setIsGeneratingSummary(true);
    setSummaryError(null);

    try {
      // Prepare conversation text for Gemini
      const conversationText = call.notes.map(note => {
        const role = note.role === 'assistant' ? 'AI Assistant (Acmevoice)' : 'Customer';
        const content = note.content.join(' ');
        return `${role}: ${content}`;
      }).join('\n\n');

      const prompt = `Please analyze this customer service conversation and provide a comprehensive summary including:

1. **Call Overview**: Brief description of the conversation
2. **Customer Intent**: What the customer was trying to achieve
3. **Key Topics Discussed**: Main subjects covered
4. **Customer Sentiment**: Overall tone and satisfaction level
5. **Resolution Status**: Whether the issue was resolved
6. **Follow-up Required**: Any actions needed
7. **Important Details**: Specific information mentioned (prices, dates, etc.)

Conversation:
${conversationText}

Please provide a structured, professional summary suitable for a real estate customer service dashboard.`;

      // Call your backend API to get the Gemini summary
      const response = await fetch(`${API_CONFIG.BASE_URL}/gemini-summary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        throw new Error('Failed to get summary from Gemini API');
      }

      const data = await response.json();
      setSummary(data.summary);
    } catch (error) {
      console.error('Failed to generate summary:', error);
      setSummaryError('Failed to generate summary. Please try again.');
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const handleShowSummary = () => {
    if (!showSummary) {
      setShowSummary(true);
      if (!summary && !isGeneratingSummary) {
        generateGeminiSummary();
      }
    } else {
      setShowSummary(false);
    }
  };

  // Handle case where no call is selected
  if (!call) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center space-x-4">
                <button
                  onClick={onBack}
                  className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 mr-2" />
                  Back to Call Logs
                </button>
                <div className="h-6 w-px bg-gray-300" />
                <h1 className="text-xl font-semibold text-gray-900">Call Transcript</h1>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="p-8">
            <div className="text-center">
              <div className="mb-4">
                <MessageSquare className="h-12 w-12 text-gray-400 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Call Selected</h3>
              <p className="text-gray-500 mb-4">Please select a call from the call logs to view its transcript.</p>
              <button
                onClick={onBack}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Call Logs
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Call Logs
              </button>
              <div className="h-6 w-px bg-gray-300" />
              <h1 className="text-xl font-semibold text-gray-900">Call Transcript</h1>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={handleShowSummary}
                disabled={isGeneratingSummary}
                className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-4 h-4" />
                <span>{showSummary ? 'Hide AI Summary' : 'Generate AI Summary'}</span>
                {isGeneratingSummary && <Loader className="w-4 h-4 animate-spin" />}
              </button>
              <button
                onClick={downloadTranscript}
                className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* AI Summary Section - Now at the top */}
          {showSummary && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-5 h-5 text-purple-600" />
                    <h2 className="text-lg font-semibold text-gray-900">AI Summary</h2>
                  </div>
                  <button
                    onClick={() => setShowSummary(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                {isGeneratingSummary && (
                  <div className="flex items-center justify-center py-8">
                    <div className="text-center">
                      <Loader className="w-8 h-8 animate-spin text-purple-600 mx-auto mb-3" />
                      <p className="text-sm text-gray-600">Generating AI summary...</p>
                    </div>
                  </div>
                )}
                
                {summaryError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                      <p className="text-sm text-red-700">{summaryError}</p>
                    </div>
                    <button
                      onClick={generateGeminiSummary}
                      className="mt-2 text-sm text-red-600 hover:text-red-700 font-medium"
                    >
                      Try Again
                    </button>
                  </div>
                )}
                
                {summary && !isGeneratingSummary && (
                  <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
                    <div className="prose prose-sm max-w-none">
                      <div 
                        className="text-gray-700 leading-relaxed"
                        dangerouslySetInnerHTML={{ 
                          __html: summary.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                        .replace(/\n\n/g, '</p><p>')
                                        .replace(/^(.*)$/gm, '<p>$1</p>')
                                        .replace(/<p><\/p>/g, '')
                                        .replace(/• /g, '<li>')
                                        .replace(/<p><li>/g, '<ul><li>')
                                        .replace(/<\/li><\/p>/g, '</li></ul>')
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Call Details</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Session ID</label>
                  <p className="text-sm text-gray-900 font-mono">{call.session_id.slice(0, 8)}...</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Language</label>
                  <div className="flex items-center mt-1">
                    <span className="mr-2">{getLanguageFlag(call.language)}</span>
                    <p className="text-sm text-gray-900 capitalize">{call.language}</p>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Date & Time</label>
                  <p className="text-sm text-gray-900">{formatDate(call.ended_at)}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Total Messages</label>
                  <p className="text-sm text-gray-900">{call.notes.length}</p>
                </div>
              </div>
            </div>
          </div>

            <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Conversation</h2>
              </div>
              
              <div className="p-6 space-y-6 max-h-96 overflow-y-auto">
                {call.notes && call.notes.length > 0 ? call.notes.map((note, index) => (
                  <div key={note.id} className="flex space-x-4">
                    <div className="flex-shrink-0">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        note.role === 'assistant' 
                          ? 'bg-blue-100 text-blue-600' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {note.role === 'assistant' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="text-sm font-semibold text-gray-900">
                          {note.role === 'assistant' || note.sender === 'acmevoice' ? 'Acmevoice (AI Assistant)' : 'Customer'}
                        </h3>
                        <span className="text-xs text-gray-500">Message #{index + 1}</span>
                      </div>
                      
                      <div className="space-y-2">
                        {note.content.map((paragraph, pIndex) => (
                          <p key={pIndex} className="text-sm text-gray-700 leading-relaxed">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-12">
                    <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Transcript Available</h3>
                    <p className="text-gray-500 mb-4">
                      This call doesn't have any transcript data available.
                    </p>
                    <button
                      onClick={onBack}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      Back to Call Logs
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TranscriptViewer;