import React, { useState, useEffect } from 'react';
import { Phone, Search, Filter, Calendar, Globe, ChevronDown, Eye } from 'lucide-react';
import { API_CONFIG, API_ENDPOINTS } from '../config/api';

interface CallLogsProps {
  userId: string;
  onViewTranscript: (call: CallData) => void;
}

interface CallData {
  _id: string;
  session_id: string;
  language: string;
  notes: Array<{
    id: string;
    role: 'assistant' | 'user';
    content: string[];
  }>;
  ended_at: string;
}

const CallLogs: React.FC<CallLogsProps> = ({ userId, onViewTranscript }) => {
  const [calls, setCalls] = useState<CallData[]>([]);
  const [filteredCalls, setFilteredCalls] = useState<CallData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'language' | 'session'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchCalls();
  }, [userId]);

  useEffect(() => {
    filterAndSortCalls();
  }, [calls, searchTerm, languageFilter, sortBy, sortOrder]);

  const fetchCalls = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.CALLS}`);
      if (!response.ok) {
        throw new Error('Failed to fetch calls');
      }
      const data = await response.json();
      
      // Filter and normalize the data to only include calls with the expected structure
      const normalizedCalls: CallData[] = data
        .filter((call: any) => call.session_id && call.ended_at)
        .map((call: any) => ({
          _id: call._id,
          session_id: call.session_id,
          language: call.language || 'english',
          notes: call.notes || call.messages || [],
          ended_at: call.ended_at
        }));
      
      setCalls(normalizedCalls);
    } catch (error) {
      console.error('Failed to fetch calls:', error);
      setCalls([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filterAndSortCalls = () => {
    let filtered = calls.filter(call => {
      const matchesSearch = call.session_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           call.language.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesLanguage = languageFilter === 'all' || call.language === languageFilter;
      
      return matchesSearch && matchesLanguage;
    });

    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.ended_at).getTime() - new Date(b.ended_at).getTime();
          break;
        case 'language':
          comparison = a.language.localeCompare(b.language);
          break;
        case 'session':
          comparison = a.session_id.localeCompare(b.session_id);
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    setFilteredCalls(filtered);
  };

  const getLanguageFlag = (language: string) => {
    switch (language.toLowerCase()) {
      case 'english': return '🇺🇸';
      case 'arabic': return '🇸🇦';
      case 'spanish': return '🇪🇸';
      case 'french': return '🇫🇷';
      default: return '🌐';
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      }),
      time: date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })
    };
  };

  const truncateSessionId = (sessionId: string) => {
    return `${sessionId.substring(0, 8)}...${sessionId.substring(sessionId.length - 4)}`;
  };

  const getUniqueLanguages = () => {
    const languages = [...new Set(calls.map(call => call.language))];
    return languages;
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-blue-50 border border-blue-200 rounded-lg">
            <Phone className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Call History</h2>
            <p className="text-gray-600">View and manage your conversation logs</p>
          </div>
        </div>

        {/* Search and Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search by session ID or language..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
            />
          </div>

          <div className="flex gap-3">
            <div className="relative">
              <select
                value={languageFilter}
                onChange={(e) => setLanguageFilter(e.target.value)}
                className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              >
                <option value="all">All Languages</option>
                {getUniqueLanguages().map(lang => (
                  <option key={lang} value={lang}>
                    {lang.charAt(0).toUpperCase() + lang.slice(1)}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [field, order] = e.target.value.split('-');
                  setSortBy(field as 'date' | 'language' | 'session');
                  setSortOrder(order as 'asc' | 'desc');
                }}
                className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              >
                <option value="date-desc">Latest First</option>
                <option value="date-asc">Oldest First</option>
                <option value="language-asc">Language A-Z</option>
                <option value="language-desc">Language Z-A</option>
                <option value="session-asc">Session ID A-Z</option>
                <option value="session-desc">Session ID Z-A</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Call Logs Table */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading call history...</p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Session ID
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Language
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Messages
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCalls.map((call) => {
                  const dateTime = formatDateTime(call.ended_at);
                  return (
                    <tr key={call._id} className="hover:bg-gray-50 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {truncateSessionId(call.session_id)}
                        </div>
                        <div className="text-xs text-gray-500">
                          ID: {call._id.substring(0, 8)}...
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">{getLanguageFlag(call.language)}</span>
                          <span className="text-sm text-gray-900 capitalize">
                            {call.language}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{dateTime.date}</div>
                        <div className="text-xs text-gray-500">{dateTime.time}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {call.notes && call.notes.length > 0 ? `${call.notes.length} messages` : 'No transcript'}
                        </div>
                        <div className="text-xs text-gray-500">
                          {call.notes && call.notes.length > 0 ? (
                            <>
                              {call.notes.filter(note => note.role === 'user' || note.sender === 'user').length} user, {' '}
                              {call.notes.filter(note => note.role === 'assistant' || note.sender === 'acmevoice').length} assistant
                            </>
                          ) : (
                            'No messages available'
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {call.notes && call.notes.length > 0 ? (
                          <button
                            onClick={() => onViewTranscript(call)}
                            className="inline-flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors duration-200"
                          >
                            <Eye className="h-4 w-4" />
                            <span>View Transcript</span>
                          </button>
                        ) : (
                          <span className="text-gray-400 text-sm">No transcript available</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredCalls.length === 0 && !isLoading && (
              <div className="text-center py-12">
                <Phone className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No calls found</h3>
                <p className="text-gray-500">
                  {searchTerm || languageFilter !== 'all' 
                    ? 'Try adjusting your search or filter criteria'
                    : 'Your call history will appear here once you start making calls'
                  }
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export type { CallData };
export default CallLogs;