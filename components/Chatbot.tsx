import React, { useState, useRef, useEffect } from 'react';
import { Send, X, Bot, Sparkles, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

interface ChatbotProps {
  isOpen: boolean;
  onClose: () => void;
}

const Chatbot: React.FC<ChatbotProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hello! I'm your AI Civic Assistant. I can help you draft complaint letters, upload photos, or track existing issues. How can I assist you today?",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const responseText = getBotResponse(inputText);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: responseText,
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1000);
  };

  const getBotResponse = (input: string): string => {
    const lowerInput = input.toLowerCase();

    // 1. Greetings
    if (lowerInput.match(/\b(hi|hello|hey|good morning|good evening|greetings)\b/)) {
      return "Hello! I'm here to help you with CivicFlow. You can ask me about filing complaints, VIP accounts, or recovering your password.";
    }

    // 2. Login / Signup / Account
    if (lowerInput.includes('login') || lowerInput.includes('sign in')) {
      return "To log in, click the 'Get Started' button in the top right corner. You can sign in using your email or phone number.";
    }
    if (lowerInput.includes('sign up') || lowerInput.includes('register') || lowerInput.includes('create account')) {
      return "You can create a new account by clicking 'Get Started' and selecting the 'Sign Up' option. It only takes a minute!";
    }
    if (lowerInput.includes('password') || lowerInput.includes('forgot')) {
      return "If you've forgotten your password, please go to the login page and click on 'Forgot Password' to receive a reset link.";
    }

    // 3. Complaints
    if (lowerInput.includes('complaint') || lowerInput.includes('report') || lowerInput.includes('issue') || lowerInput.includes('problem')) {
      return "To submit a complaint, go to your Dashboard and click 'New Complaint'. You'll proceed through a simple wizard to describe the issue and generate a formal letter.";
    }
    if (lowerInput.includes('track') || lowerInput.includes('status')) {
      return "You can track the status of your complaints directly from your Dashboard. We update the status as it changes.";
    }

    // 4. VIP / Official
    if (lowerInput.includes('vip') || lowerInput.includes('official') || lowerInput.includes('mla') || lowerInput.includes('mayor')) {
      return "VIP accounts are designed for government officials (MLAs, Mayors, etc.). You can apply for VIP status in your Profile settings by providing valid government user ID proof.";
    }

    // 5. Features / App
    if (lowerInput.includes('feature') || lowerInput.includes('what can you do')) {
      return "CivicFlow helps you generate professional complaint letters using AI, find relevant authority contacts, and track your issues effectively.";
    }
    if (lowerInput.includes('cost') || lowerInput.includes('price') || lowerInput.includes('free')) {
      return "CivicFlow is currently free for all citizens! We believe in empowering everyone to have their voice heard.";
    }

    // 6. Admin
    if (lowerInput.includes('admin')) {
      return "The Admin panel is restricted to authorized personnel for managing users and platform content.";
    }

    // 7. Support
    if (lowerInput.includes('support') || lowerInput.includes('help') || lowerInput.includes('contact')) {
      return "If you need human assistance, you can email us at support@civicflow.ai. usage the specific contact form in the footer.";
    }

    // 8. Thank you
    if (lowerInput.includes('thank')) {
      return "You're welcome! Let me know if there's anything else I can help you with.";
    }

    // Fallback
    return "I’m not sure about that yet, but I can help you with CivicFlow features like filing complaints, account management, and VIP verification.";
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-24 right-6 w-full max-w-[400px] z-50 animate-fade-in-up">
      <div className="bg-[#1e293b] rounded-3xl shadow-2xl border border-slate-700 overflow-hidden flex flex-col h-[600px] max-h-[80vh]">

        {/* Header - Dark Civic Assistant Style */}
        <div className="bg-[#0f172a] p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center border border-slate-700">
              <Bot className="w-6 h-6 text-slate-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white text-lg">Civic Assistant</h3>
                <Sparkles className="w-3 h-3 text-yellow-400" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                <span className="text-xs font-medium text-slate-400">Online Status</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages Rendering */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-[#1e293b] scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {message.sender === 'bot' ? (
                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 mt-1 flex-shrink-0">
                  <Bot className="w-4 h-4 text-slate-300" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center border border-slate-600 mt-1 flex-shrink-0">
                  <User className="w-4 h-4 text-slate-300" />
                </div>
              )}

              <div
                className={`max-w-[80%] rounded-2xl p-4 text-sm leading-relaxed ${message.sender === 'user'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-[#283548] text-slate-200 border border-slate-700 shadow-sm'
                  }`}
              >
                {message.text}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 mt-1 flex-shrink-0">
                <Bot className="w-4 h-4 text-slate-300" />
              </div>
              <div className="bg-[#283548] border border-slate-700 rounded-2xl p-4 flex items-center gap-1">
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></span>
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-[#0f172a] border-t border-slate-800">
          <div className="relative">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="w-full bg-[#1e293b] border border-slate-700 text-slate-200 placeholder-slate-500 rounded-xl py-3 pl-4 pr-12 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
            />
            <button
              onClick={handleSend}
              disabled={!inputText.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-blue-500 disabled:opacity-50 disabled:hover:text-slate-400 transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>

          <div className="text-center mt-3 flex items-center justify-center gap-2 text-xs text-slate-500 font-medium">
            <Sparkles className="w-3 h-3" />
            AI-Powered Resolution Assistant
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
