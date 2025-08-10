import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Terminal as TerminalIcon, Download, Package, CheckCircle, XCircle } from 'lucide-react';

interface TerminalCommand {
  command: string;
  output: string;
  type: 'success' | 'error' | 'info';
  timestamp: Date;
}

interface TerminalProps {
  language: string;
  onLibraryInstalled?: (library: string) => void;
}

const Terminal: React.FC<TerminalProps> = ({ language, onLibraryInstalled }) => {
  const [commands, setCommands] = useState<TerminalCommand[]>([]);
  const [currentCommand, setCurrentCommand] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);

  const languageLibraries = {
    python: ['numpy', 'pandas', 'matplotlib', 'requests', 'beautifulsoup4', 'flask', 'django'],
    javascript: ['lodash', 'axios', 'moment', 'react', 'express', 'mongoose'],
    java: ['junit', 'spring-boot', 'hibernate', 'jackson', 'log4j'],
    cpp: ['boost', 'eigen', 'opencv', 'protobuf'],
    csharp: ['newtonsoft.json', 'entity-framework', 'nunit', 'serilog'],
    go: ['gin', 'gorm', 'testify', 'viper'],
    ruby: ['rails', 'rspec', 'nokogiri', 'sinatra'],
    rust: ['serde', 'tokio', 'clap', 'reqwest'],
    php: ['composer', 'symfony', 'laravel', 'guzzle'],
    swift: ['alamofire', 'swiftyjson', 'realm']
  };

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [commands]);

  const addCommand = (command: string, output: string, type: 'success' | 'error' | 'info') => {
    setCommands(prev => [...prev, {
      command,
      output,
      type,
      timestamp: new Date()
    }]);
  };

  const handleCommand = async (command: string) => {
    if (!command.trim()) return;

    setIsProcessing(true);
    const trimmedCommand = command.trim().toLowerCase();

    // Simulate package installation
    if (trimmedCommand.startsWith('install ') || trimmedCommand.startsWith('npm install ') || trimmedCommand.startsWith('pip install ')) {
      const packageName = trimmedCommand.split(' ').pop() || '';
      
      // Simulate installation delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      addCommand(command, `✅ Successfully installed ${packageName}`, 'success');
      onLibraryInstalled?.(packageName);
    } else if (trimmedCommand === 'help') {
      addCommand(command, `Available commands:
- install <package>: Install a library
- list: Show available libraries for ${language}
- clear: Clear terminal
- help: Show this help`, 'info');
    } else if (trimmedCommand === 'list') {
      const libs = languageLibraries[language as keyof typeof languageLibraries] || [];
      addCommand(command, `Popular ${language} libraries:\n${libs.map(lib => `- ${lib}`).join('\n')}`, 'info');
    } else if (trimmedCommand === 'clear') {
      setCommands([]);
    } else {
      addCommand(command, `Command not found: ${command}. Type 'help' for available commands.`, 'error');
    }

    setCurrentCommand('');
    setIsProcessing(false);
  };

  const quickInstallLibrary = async (library: string) => {
    await handleCommand(`install ${library}`);
  };

  const popularLibraries = languageLibraries[language as keyof typeof languageLibraries] || [];

  return (
    <div className="bg-black rounded-lg border border-deadpool/30 overflow-hidden">
      <div className="bg-deadpool-gray p-2 flex items-center justify-between border-b border-deadpool/30">
        <div className="flex items-center">
          <TerminalIcon className="h-4 w-4 text-white mr-2" />
          <span className="text-white text-sm font-medium">Terminal - {language}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
        </div>
      </div>
      
      <div 
        ref={terminalRef}
        className="h-64 p-4 overflow-y-auto font-mono text-sm bg-black"
      >
        <div className="text-green-400 mb-2">
          Welcome to Code Playground Terminal v3.0
        </div>
        <div className="text-gray-400 mb-4 text-xs">
          Type 'help' for available commands or 'list' to see popular {language} libraries
        </div>
        
        {commands.map((cmd, index) => (
          <div key={index} className="mb-2">
            <div className="flex items-center text-blue-400">
              <span className="text-green-500 mr-2">$</span>
              <span>{cmd.command}</span>
            </div>
            <div className={`ml-4 whitespace-pre-wrap ${
              cmd.type === 'success' ? 'text-green-400' :
              cmd.type === 'error' ? 'text-red-400' : 'text-gray-300'
            }`}>
              {cmd.output}
            </div>
          </div>
        ))}
        
        <div className="flex items-center">
          <span className="text-green-500 mr-2">$</span>
          <Input
            value={currentCommand}
            onChange={(e) => setCurrentCommand(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleCommand(currentCommand);
              }
            }}
            placeholder="Type a command..."
            className="bg-transparent border-none text-white font-mono text-sm focus:ring-0 p-0"
            disabled={isProcessing}
          />
          {isProcessing && (
            <span className="text-yellow-400 ml-2">Processing...</span>
          )}
        </div>
      </div>
      
      {popularLibraries.length > 0 && (
        <div className="border-t border-deadpool/30 p-3 bg-deadpool-black/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white text-sm font-medium flex items-center">
              <Package className="h-4 w-4 mr-1" />
              Quick Install Popular Libraries
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {popularLibraries.slice(0, 6).map((library) => (
              <Button
                key={library}
                variant="outline"
                size="sm"
                onClick={() => quickInstallLibrary(library)}
                disabled={isProcessing}
                className="text-xs border-deadpool/50 text-deadpool hover:bg-deadpool hover:text-white"
              >
                <Download className="h-3 w-3 mr-1" />
                {library}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Terminal;