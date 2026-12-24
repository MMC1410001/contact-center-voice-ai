import React, { useState, useEffect } from 'react';
import { 
  Languages, 
  Volume2, 
  Phone, 
  FileText, 
  MessageCircle,
  Menu,
  X,
  Home,
  Settings,
  Clock,
  User
} from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import VoiceSelector from './VoiceSelector';
import CallLogs from './CallLogs';
import TranscriptViewer from './TranscriptViewer';
import AccountPage from './AccountPage';
import { CallData } from './CallLogs';

interface DashboardProps {
  userId: string;
  user: { id: string; name: string; email: string };
  onLogout: () => void;
}

type TabType = 'overview' | 'language' | 'voice' | 'calls' | 'transcript' | 'account';

const Dashboard: React.FC<DashboardProps> = ({ userId = 'user123', user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [selectedCall, setSelectedCall] = useState<CallData | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigationItems = [
    { id: 'overview' as TabType, label: 'Overview', icon: Home },
    { id: 'language' as TabType, label: 'Language', icon: Languages },
    { id: 'voice' as TabType, label: 'Voice', icon: Volume2 },
    { id: 'calls' as TabType, label: 'Call Logs', icon: Phone },
    { id: 'transcript' as TabType, label: 'Transcript', icon: FileText },
    { id: 'account' as TabType, label: 'Account', icon: User },
  ];

  const handleViewTranscript = (call: CallData) => {
    setSelectedCall(call);
    setActiveTab('transcript');
    setSidebarOpen(false);
  };

  const renderOverview = () => (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {user.name}
        </h1>
        <p className="text-gray-600 text-lg">
          Your intelligent voice agent dashboard
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 p-6 rounded-xl shadow-sm hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-600 rounded-lg group-hover:bg-blue-700 transition-colors duration-300">
              <Phone className="h-6 w-6 text-white" />
            </div>
            <span className="text-3xl font-bold text-blue-900 group-hover:text-blue-800 transition-colors duration-300">24</span>
          </div>
          <h3 className="text-lg font-semibold mb-1 text-blue-900 group-hover:text-blue-800 transition-colors duration-300">Total Calls</h3>
          <p className="text-blue-600 text-sm font-medium group-hover:text-blue-700 transition-colors duration-300">This month</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 p-6 rounded-xl shadow-sm hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-600 rounded-lg group-hover:bg-green-700 transition-colors duration-300">
              <Languages className="h-6 w-6 text-white" />
            </div>
            <span className="text-3xl font-bold text-green-900 group-hover:text-green-800 transition-colors duration-300">12</span>
          </div>
          <h3 className="text-lg font-semibold mb-1 text-green-900 group-hover:text-green-800 transition-colors duration-300">Languages Available</h3>
          <p className="text-green-600 text-sm font-medium group-hover:text-green-700 transition-colors duration-300">Supported languages</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 p-6 rounded-xl shadow-sm hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-600 rounded-lg group-hover:bg-purple-700 transition-colors duration-300">
              <Volume2 className="h-6 w-6 text-white" />
            </div>
            <span className="text-3xl font-bold text-purple-900 group-hover:text-purple-800 transition-colors duration-300">6</span>
          </div>
          <h3 className="text-lg font-semibold mb-1 text-purple-900 group-hover:text-purple-800 transition-colors duration-300">Voices Available</h3>
          <p className="text-purple-600 text-sm font-medium group-hover:text-purple-700 transition-colors duration-300">AI voice options</p>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 p-6 rounded-xl shadow-sm hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-orange-600 rounded-lg group-hover:bg-orange-700 transition-colors duration-300">
              <Clock className="h-6 w-6 text-white" />
            </div>
            <span className="text-3xl font-bold text-orange-900 group-hover:text-orange-800 transition-colors duration-300">3,247</span>
          </div>
          <h3 className="text-lg font-semibold mb-1 text-orange-900 group-hover:text-orange-800 transition-colors duration-300">Minutes Used</h3>
          <p className="text-orange-600 text-sm font-medium group-hover:text-orange-700 transition-colors duration-300">of 10,000 total</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-center space-x-2 mb-6">
            <div className="p-1 bg-blue-50 rounded hover:bg-blue-100 transition-colors duration-300">
              <div className="w-4 h-4 bg-blue-600 rounded-sm"></div>
            </div>
            <h3 className="text-xl font-semibold text-gray-900">Usage Analytics</h3>
          </div>
          
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-900">Monthly Minutes</span>
                <span className="text-sm text-gray-500">3,247 / 10,000</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div className="bg-blue-600 h-2 rounded-full transition-all duration-1000 ease-out hover:bg-blue-700" style={{ width: '32.47%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-900">Peak Usage Day</span>
                <span className="text-sm text-orange-500 bg-orange-50 px-2 py-1 rounded hover:bg-orange-100 transition-colors duration-300 cursor-pointer">Yesterday</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">156 min</div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-900">Top Language</span>
                <span className="text-sm text-purple-600 bg-purple-50 px-2 py-1 rounded hover:bg-purple-100 transition-colors duration-300 cursor-pointer">English</span>
              </div>
              <div className="text-sm text-gray-500">45% of conversations</div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-900">Avg. Call Duration</span>
                <span className="text-lg font-semibold text-gray-900">7:23</span>
              </div>
              <div className="flex items-center text-sm text-green-600 hover:text-green-700 transition-colors duration-300">
                <span className="mr-1">↗</span>
                <span>+12% from last month</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors duration-300">
              <Settings className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900">Quick Actions</h3>
          </div>
          
          <div className="space-y-4">
            <button
              onClick={() => setActiveTab('language')}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-lg hover:from-blue-100 hover:to-blue-200 hover:shadow-md transition-all duration-300 group"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-600 rounded-lg group-hover:bg-blue-700 transition-colors duration-300">
                  <Languages className="h-5 w-5 text-white" />
                </div>
                <div className="text-left">
                  <h4 className="font-semibold text-gray-900 group-hover:text-blue-900 transition-colors duration-300">Configure Languages</h4>
                  <p className="text-sm text-gray-600 group-hover:text-blue-700 transition-colors duration-300">Set your preferred language</p>
                </div>
              </div>
              <div className="text-blue-600 group-hover:text-blue-700 group-hover:translate-x-1 transition-all duration-300">→</div>
            </button>

            <button
              onClick={() => setActiveTab('voice')}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-200 rounded-lg hover:from-purple-100 hover:to-purple-200 hover:shadow-md transition-all duration-300 group"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-600 rounded-lg group-hover:bg-purple-700 transition-colors duration-300">
                  <Volume2 className="h-5 w-5 text-white" />
                </div>
                <div className="text-left">
                  <h4 className="font-semibold text-gray-900 group-hover:text-purple-900 transition-colors duration-300">Configure Voice</h4>
                  <p className="text-sm text-gray-600 group-hover:text-purple-700 transition-colors duration-300">Choose your AI voice</p>
                </div>
              </div>
              <div className="text-purple-600 group-hover:text-purple-700 group-hover:translate-x-1 transition-all duration-300">→</div>
            </button>

            <button
              onClick={() => setActiveTab('calls')}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-lg hover:from-green-100 hover:to-green-200 hover:shadow-md transition-all duration-300 group"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-600 rounded-lg group-hover:bg-green-700 transition-colors duration-300">
                  <Phone className="h-5 w-5 text-white" />
                </div>
                <div className="text-left">
                  <h4 className="font-semibold text-gray-900 group-hover:text-green-900 transition-colors duration-300">View Call Logs</h4>
                  <p className="text-sm text-gray-600 group-hover:text-green-700 transition-colors duration-300">Access call history</p>
                </div>
              </div>
              <div className="text-green-600 group-hover:text-green-700 group-hover:translate-x-1 transition-all duration-300">→</div>
            </button>

          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'language':
        return <LanguageSelector userId={userId} />;
      case 'voice':
        return <VoiceSelector userId={userId} />;
      case 'calls':
        return <CallLogs userId={userId} onViewTranscript={handleViewTranscript} />;
      case 'transcript':
        return <TranscriptViewer call={selectedCall} onBack={() => setActiveTab('calls')} />;
      case 'account':
        return <AccountPage user={user} />;
      default:
        return renderOverview();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-25 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center hover:bg-blue-700 transition-colors duration-300">
              <span className="text-white font-bold text-sm">V</span>
            </div>
            <span className="text-gray-900 font-bold text-xl">Acmeai</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-400 hover:text-gray-600 transition-colors duration-200"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="p-4 space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm transform scale-105'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 hover:scale-102'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
        </div>
      </div>

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Top bar */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 hover:shadow-sm transition-shadow duration-300">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-gray-400 hover:text-gray-600 hover:scale-110 transition-all duration-200"
            >
              <Menu className="h-6 w-6" />
            </button>
            
            <div className="flex items-center space-x-4">
              <div className="hidden sm:block">
                <h2 className="text-xl font-semibold text-gray-900 capitalize">
                  {activeTab === 'overview' ? 'Dashboard Overview' : 
                   activeTab === 'language' ? 'Language Settings' :
                   activeTab === 'voice' ? 'Voice Configuration' :
                   activeTab === 'calls' ? 'Call History' :
                   activeTab === 'transcript' ? 'Call Transcript' :
                   activeTab === 'chatbot' ? 'AI Assistant' :
                   'Account Settings'}
                </h2>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-600 text-sm font-medium hover:text-green-700 transition-colors duration-300">Online</span>
            </div>
          </div>
        </div>

        {/* Page content */}
        <div className="min-h-[calc(100vh-73px)]">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;