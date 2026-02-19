import { useState, useEffect } from "react";
import { MessageCircle, X, Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

interface ChatbotSettings {
  businessName: string;
  welcomeMessage: string;
  supportEmail: string;
  supportPhone: string;
  whatsappNumber: string;
  genericReply: string;
  storeHours: string;
  isActive: boolean;
}

interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    id: "1",
    category: "General",
    question: "What is Vasstra?",
    answer: "Vasstra is a premium ethnic fashion brand offering handpicked collections of ethnic wear, western wear, and seasonal collections. We pride ourselves on quality fabrics, traditional designs, and excellent customer service."
  },
  {
    id: "2",
    category: "General",
    question: "Is Vasstra available as a mobile app?",
    answer: "Yes! You can install Vasstra as a Progressive Web App (PWA) on your mobile device. Just visit our website and select 'Install App' from your browser menu. You'll get app-like experience with offline browsing capabilities."
  },
  {
    id: "3",
    category: "Orders",
    question: "How do I place an order?",
    answer: "Browse our collections, select your preferred items, choose size and color, add to cart, and proceed to checkout. You can pay using credit/debit cards, UPI, or other payment methods."
  },
  {
    id: "4",
    category: "Orders",
    question: "Can I modify my order after placing it?",
    answer: "If your order hasn't been dispatched yet, you can cancel it and place a new one. Once dispatched, modifications aren't possible. Contact our support team immediately for assistance."
  },
  {
    id: "5",
    category: "Shipping",
    question: "What are the shipping charges?",
    answer: "Free shipping on orders above ₹499. Orders below ₹499 have a flat shipping charge of ₹50. Delivery is within 4-6 business days across India."
  },
  {
    id: "6",
    category: "Shipping",
    question: "How can I track my order?",
    answer: "Once your order is dispatched, you'll receive a tracking ID via email. Use it on our 'Track Order' page or on the courier's website to track your package in real-time."
  },
  {
    id: "7",
    category: "Returns",
    question: "What is your return policy?",
    answer: "You can return items within 14 days of delivery if they're unused, unwashed, and in original condition with tags intact. Return shipping is free. Refunds are processed within 5-7 business days."
  },
  {
    id: "8",
    category: "Returns",
    question: "How do I initiate a return?",
    answer: "Log into your account, go to your order history, select the item to return, and click 'Return/Exchange'. You'll receive a free return label via email. Pack the item and drop it at any courier pickup point."
  },
  {
    id: "9",
    category: "Payments",
    question: "What payment methods do you accept?",
    answer: "We accept all major credit and debit cards (Visa, Mastercard, American Express), UPI, net banking, and digital wallets. All payments are secure and encrypted."
  },
  {
    id: "10",
    category: "Payments",
    question: "Is my payment information secure?",
    answer: "Yes, absolutely. We use SSL encryption and PCI DSS compliance to protect your payment information. We never store your full card details on our servers."
  },
  {
    id: "11",
    category: "Size & Fit",
    question: "How do I know my size?",
    answer: "Check our detailed size guide available on product pages. We provide measurements in centimeters for accurate sizing. If unsure, consider exchanging for a different size - it's free!"
  },
  {
    id: "12",
    category: "Size & Fit",
    question: "Do you offer size exchanges?",
    answer: "Yes! If the size doesn't fit, you can exchange it for a different size free of charge. The new item will be dispatched within 2-3 business days of receiving your return."
  },
  {
    id: "13",
    category: "Products",
    question: "Are the products genuine and high quality?",
    answer: "Yes, all our products are 100% genuine. We source premium fabrics and work with skilled artisans to ensure the highest quality. Each item is quality-checked before shipping."
  },
  {
    id: "14",
    category: "Products",
    question: "Do you provide care instructions?",
    answer: "Yes, each product comes with detailed care instructions. We recommend hand washing in cold water for most ethnic wear. Dry cleaning is available for delicate fabrics."
  },
  {
    id: "15",
    category: "Account",
    question: "How do I create an account?",
    answer: "Click 'Sign Up' on our website or app, enter your email/phone number and password, and verify your account. You can also sign up using your Google or social media accounts."
  },
  {
    id: "16",
    category: "Account",
    question: "What are the benefits of having an account?",
    answer: "With an account, you can track orders, save addresses, manage returns, view order history, save items to wishlist, and receive exclusive offers and updates."
  },
  {
    id: "17",
    category: "Discounts",
    question: "How do I get discount codes?",
    answer: "Subscribe to our newsletter to receive exclusive discount codes. We also offer seasonal sales, special promotions, and loyalty discounts for regular customers."
  },
  {
    id: "18",
    category: "Discounts",
    question: "Can I use multiple coupon codes?",
    answer: "Typically, only one coupon code can be applied per order. However, during special promotions, additional discounts might be available. Check the Terms & Conditions."
  }
];

const getQuickQuestions = (settings: ChatbotSettings | null) => [
  { label: "Store timing?", reply: `Our store hours are:\n${settings?.storeHours || 'Monday - Saturday: 10:00 AM - 7:00 PM\nSunday: Closed'}\n\nYou can shop online 24/7!` },
  { label: "Delivery charges?", reply: "Free shipping on orders above ₹499. Orders below ₹499 have a flat shipping charge of ₹50. Delivery is within 4-6 business days across India." },
  { label: "Return policy?", reply: "You can return items within 14 days of delivery if they're unused, unwashed, and in original condition with tags intact. Return shipping is free." },
  { label: "Payment options?", reply: "We accept Credit Cards, Debit Cards, UPI, Net Banking, and digital wallets. All payments are secure and encrypted." },
  { label: "How to track my order?", reply: "Once your order is dispatched, you'll receive a tracking ID via email. Use it on our 'Track Order' page or on the courier's website to track your package in real-time." },
  { label: "Do you have size guides?", reply: "Yes! We have detailed size guides for all products. Check the size chart on each product page to find your perfect fit." },
  { label: "Can I cancel my order?", reply: "If your order hasn't been dispatched yet, you can cancel it and place a new one. Once dispatched, you can return it." },
  { label: "Bulk orders?", reply: "Yes, we offer special discounts on bulk orders. Please contact our support team for bulk inquiries." },
];

// Function to find best matching FAQ answer
const findAnswerForQuestion = (userInput: string): string | null => {
  const lowerInput = userInput.toLowerCase().trim();

  // Check for exact or partial matches
  for (const faq of faqs) {
    const lowerQuestion = faq.question.toLowerCase();
    const lowerAnswer = faq.answer.toLowerCase();

    // Check if user input contains key words from the question
    const questionWords = lowerQuestion.split(' ').filter(w => w.length > 3);
    const matchedWords = questionWords.filter(word => lowerInput.includes(word));

    if (matchedWords.length > 0) {
      return faq.answer;
    }
  }

  // Check for quick question matches
  const quickQuestions = getQuickQuestions(null);
  for (const q of quickQuestions) {
    const lowerLabel = q.label.toLowerCase();
    if (lowerInput.includes(lowerLabel) || lowerLabel.includes(lowerInput)) {
      return q.reply;
    }
  }

  return null;
};

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState<ChatbotSettings | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL || '/api';

  // Fetch chatbot settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch(`${API_URL}/chatbot-settings`);
        const data = await response.json();
        if (data.success) {
          setSettings(data.settings);
          // Initialize messages with welcome message
          setMessages([
            {
              id: "welcome",
              text: data.settings.welcomeMessage,
              sender: "bot",
              timestamp: new Date(),
            },
          ]);
        }
      } catch (error) {
        console.error('Error fetching chatbot settings:', error);
        // Use default settings on error
        const defaultSettings: ChatbotSettings = {
          businessName: 'Shree RadheKrishna Collection',
          welcomeMessage: 'Namaste! 🙏 Welcome to our store. I\'m here to help you with any questions.',
          supportEmail: 'support@vasstra.com',
          supportPhone: '+91 98765 43210',
          whatsappNumber: '919876543210',
          genericReply: 'Thanks for your message! Our team will get back to you shortly.',
          storeHours: 'Monday - Saturday: 10:00 AM - 7:00 PM',
          isActive: true,
        };
        setSettings(defaultSettings);
        setMessages([
          {
            id: "welcome",
            text: defaultSettings.welcomeMessage,
            sender: "bot",
            timestamp: new Date(),
          },
        ]);
      } finally {
        setSettingsLoading(false);
      }
    };

    fetchSettings();
  }, [API_URL]);

  const handleQuickQuestion = (question: string, reply: string) => {
    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: question,
      sender: "user",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    // Simulate bot thinking
    setIsLoading(true);
    setTimeout(() => {
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: reply,
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
      setIsLoading(false);
    }, 800);
  };

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: "user",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    const currentInput = inputValue;
    setInputValue("");

    // Simulate bot thinking
    setIsLoading(true);
    setTimeout(() => {
      // Try to find a matching answer from FAQs
      const matchedAnswer = findAnswerForQuestion(currentInput);
      const reply = matchedAnswer || (settings?.genericReply?.replace('{email}', settings?.supportEmail || 'support@vasstra.com').replace('{whatsapp}', `WhatsApp ${settings?.supportPhone || '+91 98765 43210'}`) || 'Thanks for your message! Our team will get back to you shortly.');

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: reply,
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
      setIsLoading(false);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "fixed bottom-24 right-6 h-14 w-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110",
          "bg-emerald-500 text-white hover:bg-emerald-600 z-40"
        )}
        title="Chat with us"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-40 right-6 w-96 bg-white rounded-lg shadow-2xl flex flex-col z-40 max-h-[600px] animate-in fade-in slide-in-from-bottom-4 duration-300">
          {/* Chat Header */}
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white p-4 rounded-t-lg">
            <h3 className="font-semibold text-lg">{settings?.businessName || 'Shree RadheKrishna Collection'}</h3>
            <p className="text-xs text-emerald-100">Usually replies instantly</p>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.sender === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-xs px-4 py-2 rounded-lg text-sm",
                    message.sender === "user"
                      ? "bg-blue-600 text-white rounded-br-none"
                      : "bg-white text-gray-800 border border-gray-200 rounded-bl-none"
                  )}
                >
                  <p className="break-words">{message.text}</p>
                  <p
                    className={cn(
                      "text-xs mt-1",
                      message.sender === "user" ? "text-blue-100" : "text-gray-500"
                    )}
                  >
                    {message.timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white text-gray-800 border border-gray-200 px-4 py-2 rounded-lg rounded-bl-none">
                  <div className="flex gap-1">
                    <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div
                      className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Questions - Show if only welcome message or first interaction */}
          {messages.length === 1 && (
            <div className="px-4 py-3 bg-white border-t border-gray-200">
              <p className="text-xs font-semibold text-gray-700 mb-2">Quick questions:</p>
              <div className="grid grid-cols-2 gap-2">
                {getQuickQuestions(settings).map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleQuickQuestion(q.label, q.reply)}
                    className="text-xs bg-emerald-100 text-emerald-700 hover:bg-emerald-200 px-3 py-2 rounded transition-colors font-medium"
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="border-t border-gray-200 p-3 bg-white rounded-b-lg flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-emerald-500"
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
              className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-300 text-white rounded-full p-2 transition-colors"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
