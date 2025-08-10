import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MessageSquare, Settings, X } from 'lucide-react';
import { toast } from '@/components/ui/sonner';

interface FloatingDeadpoolButtonProps {
  onOpenChat: () => void;
  geminiApiKey: string;
  onApiKeyChange: (key: string) => void;
}

const FloatingDeadpoolButton: React.FC<FloatingDeadpoolButtonProps> = ({
  onOpenChat,
  geminiApiKey,
  onApiKeyChange
}) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [tempApiKey, setTempApiKey] = useState(geminiApiKey);

  const handleSaveApiKey = () => {
    onApiKeyChange(tempApiKey);
    localStorage.setItem("gemini_api_key", tempApiKey);
    setIsSettingsOpen(false);
    toast.success("Gemini API key saved successfully!");
  };

  return (
    <>
      {/* Floating Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <div className="flex flex-col items-end space-y-2">
          {/* Settings Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsSettingsOpen(true)}
            className="bg-deadpool-black/90 border-deadpool/50 text-deadpool hover:bg-deadpool hover:text-white shadow-lg"
          >
            <Settings className="h-4 w-4" />
          </Button>
          
          {/* Main Deadpool Chat Button */}
          <Button
            onClick={onOpenChat}
            className="bg-deadpool hover:bg-deadpool-dark text-white shadow-lg transform hover:scale-105 transition-all duration-300 rounded-full w-14 h-14 flex items-center justify-center"
          >
            <div className="text-center">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center mb-1">
                <span className="text-deadpool text-xs font-bold">DP</span>
              </div>
            </div>
          </Button>
        </div>
      </div>

      {/* Settings Dialog */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent className="sm:max-w-[500px] bg-deadpool-black border-deadpool text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Settings className="mr-2 h-5 w-5 text-deadpool" />
                <span className="text-deadpool">Deadpool AI Settings</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsSettingsOpen(false)}
                className="border-deadpool/50 text-deadpool hover:bg-deadpool hover:text-white"
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="space-y-3">
              <div className="bg-deadpool-gray p-4 rounded-lg border border-deadpool/30">
                <h3 className="text-lg font-medium text-white mb-2">🤖 About Deadpool AI</h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Deadpool AI tumhara coding buddy hai! Main Hinglish mein baat karta hun aur coding problems solve karta hun. 
                  Gemini API se powered hun, toh mujhe smart banane ke liye API key dena padega! 🎭
                </p>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-200">
                  Gemini API Key *
                </label>
                <Input
                  type="password"
                  placeholder="AIza... (Your Gemini API key)"
                  value={tempApiKey}
                  onChange={(e) => setTempApiKey(e.target.value)}
                  className="bg-deadpool-gray border-deadpool/30 text-white"
                />
                <p className="text-xs text-gray-400">
                  🔑 Get your free API key from{' '}
                  <a 
                    href="https://aistudio.google.com/app/apikey" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-deadpool hover:text-deadpool-light underline"
                  >
                    Google AI Studio
                  </a>
                </p>
              </div>

              <div className="bg-blue-900/20 p-3 rounded border-l-4 border-blue-500">
                <h4 className="text-blue-300 font-medium text-sm mb-1">💡 Deadpool can help with:</h4>
                <ul className="text-blue-200 text-xs space-y-1">
                  <li>• Code explanation in simple Hinglish</li>
                  <li>• Error debugging and fixes</li>
                  <li>• Programming concept clarification</li>
                  <li>• Best practices suggestions</li>
                  <li>• Fun coding conversations!</li>
                </ul>
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setIsSettingsOpen(false)}
                className="border-deadpool/50 text-deadpool hover:bg-deadpool hover:text-white"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveApiKey}
                className="deadpool-btn"
                disabled={!tempApiKey.trim()}
              >
                Save Settings
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default FloatingDeadpoolButton;