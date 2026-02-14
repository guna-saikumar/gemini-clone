import React, { useContext, useState } from 'react'
import './Sidebar.css'
import { assets } from '../../assets/assets'
import { Context } from '../../context/Context'

const Sidebar = () => {

    const [extended, setExtended] = useState(false)
    const [showHelp, setShowHelp] = useState(false)
    const [showSettings, setShowSettings] = useState(false)
    const [showActivity, setShowActivity] = useState(false)
    const {onSent, conversations, loadConversation, newChat, chatHistory, setChatHistory, setShowProfile} = useContext(Context);

    // Settings state
    const [enableHistory, setEnableHistory] = useState(true);
    const [darkMode, setDarkMode] = useState(false);
    const [notifications, setNotifications] = useState(false);

    // Load settings from localStorage on mount
    React.useEffect(() => {
        const savedSettings = localStorage.getItem('appSettings');
        if (savedSettings) {
            const settings = JSON.parse(savedSettings);
            setEnableHistory(settings.enableHistory ?? true);
            setDarkMode(settings.darkMode ?? false);
            setNotifications(settings.notifications ?? false);
        }
    }, []);

    // Save settings to localStorage whenever they change
    const saveSettings = (newSettings) => {
        const settings = {
            enableHistory: newSettings.enableHistory ?? enableHistory,
            darkMode: newSettings.darkMode ?? darkMode,
            notifications: newSettings.notifications ?? notifications
        };
        localStorage.setItem('appSettings', JSON.stringify(settings));
    };

    // Toggle settings handlers
    const handleToggleHistory = (value) => {
        setEnableHistory(value);
        saveSettings({ enableHistory: value });
        if (!value) {
            // If disabling history, prompt to clear
            if (window.confirm('Disable chat history? Previous conversations will still be accessible but new ones won\'t be saved.')) {
                // Continue with disabled history
            }
        }
    };

    const handleToggleDarkMode = (value) => {
        setDarkMode(value);
        saveSettings({ darkMode: value });
        // Apply dark mode to document
        const root = document.getElementById('root');
        if (value) {
            root.classList.add('dark-mode');
            document.documentElement.style.colorScheme = 'dark';
        } else {
            root.classList.remove('dark-mode');
            document.documentElement.style.colorScheme = 'light';
        }
    };

    const handleToggleNotifications = (value) => {
        setNotifications(value);
        saveSettings({ notifications: value });
        if (value && 'Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    };

    const handleClearHistory = () => {
        if (window.confirm('Are you sure you want to clear all conversation history? This action cannot be undone.')) {
            // Clear conversations from context
            setChatHistory([]);
            // Can also clear from localStorage if needed
            localStorage.removeItem('conversationHistory');
            alert('Chat history cleared successfully!');
        }
    };

    // Generate title from current chat
    const getCurrentChatTitle = () => {
        if (!chatHistory || chatHistory.length === 0) return "";
        
        // Find first user message
        const firstUserMsg = chatHistory.find(msg => msg.role === "user");
        if (!firstUserMsg) return "Current Chat";
        
        const title = firstUserMsg.content.slice(0, 35);
        return title + (firstUserMsg.content.length > 35 ? "..." : "");
    };

    // FAQ search state
    const [faqSearch, setFaqSearch] = useState("");

    // FAQ data
    const faqData = [
        {
            id: 1,
            section: "🚀 Getting Started",
            question: "How do I start a new conversation?",
            answer: "Click the 'New Chat' button in the sidebar to start a fresh conversation. Your previous chats are automatically saved in the Recent section."
        },
        {
            id: 2,
            section: "🚀 Getting Started",
            question: "How do I send a message?",
            answer: "Type your message in the input box at the bottom and press Enter or click the send button (arrow icon)."
        },
        {
            id: 3,
            section: "⚡ Features",
            question: "📂 How do I upload images?",
            answer: "Click the gallery icon in the input area to select and upload images. Gemini will analyze them for you."
        },
        {
            id: 4,
            section: "⚡ Features",
            question: "🎤 Can I use voice input?",
            answer: "Yes! Click the microphone icon to start voice input. Speak your message and it will be transcribed automatically."
        },
        {
            id: 5,
            section: "⚡ Features",
            question: "💡 What are the quick action cards?",
            answer: "These are pre-built prompts that help you get started. Click any card to send that prompt to Gemini."
        },
        {
            id: 6,
            section: "💾 Chat History",
            question: "Where are my conversations saved?",
            answer: "All your conversations are automatically saved in the 'Recent' section of the sidebar for easy access. You can manage history in Settings."
        }
    ];

    // Filter FAQ based on search
    const filteredFAQ = faqData.filter(item =>
        item.question.toLowerCase().includes(faqSearch.toLowerCase()) ||
        item.answer.toLowerCase().includes(faqSearch.toLowerCase())
    );

    // Group FAQ by section
    const groupedFAQ = filteredFAQ.reduce((acc, item) => {
        const section = acc.find(s => s.section === item.section);
        if (section) {
            section.items.push(item);
        } else {
            acc.push({ section: item.section, items: [item] });
        }
        return acc;
    }, []);

    // Handler functions
    const handleLoadConversation = (conversation) => {
        loadConversation(conversation);
    }

    const handleHelpClick = () => {
        setShowHelp(true);
    }

    const handleActivityClick = () => {
        setShowActivity(true);
    }

    const handleSettingsClick = () => {
        setShowSettings(true);
    }


  return (
    <div className={`sidebar ${extended ? "extended" : ""}`} onMouseEnter={() => setExtended(true)} onMouseLeave={() => setExtended(false)}>
        <div className="top">
            <img onClick={() => {setExtended(prev => !prev)}} className="menu" src={assets.menu_icon} alt="" />
            <div onClick={() => newChat()} className="new-chat">
                <img src={assets.plus_icon} alt="" />
                {extended ? <p>New Chat</p> : null}
            </div>
            {extended ? 
                <div className="recent">
                    <p className="recent-title">Recent</p>
                    {/* Show current active chat if it has messages */}
                    {chatHistory.length > 0 && (
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '10px 12px',
                            border: '1px solid #d7d0d0',
                            borderRadius: '5px',
                            marginBottom: '10px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '500',
                            color: '#010101'
                        }}>
                            <img src={assets.message_icon} alt="" style={{width: '20px', height: '20px', flexShrink: 0}} />
                            <span style={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{getCurrentChatTitle()}</span>
                        </div>
                    )}
                    {/* Show saved conversations */}
                    {conversations.length === 0 && chatHistory.length === 0 && (
                        <p style={{fontSize: '12px', color: '#999', fontStyle: 'italic'}}>No recent chats yet</p>
                    )}
                    {conversations.map((conversation) => {
                        return (
                            <div key={conversation.id} onClick={() => handleLoadConversation(conversation)} className="recent-entry" style={{cursor: 'pointer'}}>
                                <img src={assets.message_icon} alt="" style={{width: '20px', height: '20px', flexShrink: 0}} />
                                <p style={{margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{conversation.title}</p>
                            </div>
                        )
                    })}
                </div>
                : null
            }
        </div>
        <div className="bottom">
            <div className="bottom-item recent-entry" onClick={handleHelpClick} style={{cursor: 'pointer'}}>
                <img src={assets.question_icon} alt="" />
                {extended ? <p>Help</p> : null}
            </div>
            <div className="bottom-item recent-entry" onClick={handleActivityClick} style={{cursor: 'pointer'}}>
                <img src={assets.history_icon} alt="" />
                {extended ? <p>Activity</p> : null}
            </div>
            <div className="bottom-item recent-entry" onClick={handleSettingsClick} style={{cursor: 'pointer'}}>
                <img src={assets.setting_icon} alt="" />
                {extended ? <p>Settings</p> : null}
            </div>
        </div>

        {/* Help Modal */}
        {showHelp && (
            <div className="modal-overlay">
                <div className="modal-container help-faq-modal">
                    <div className="modal-header">
                        <h2>Help & FAQ</h2>
                        <button className="modal-close" onClick={() => setShowHelp(false)}>×</button>
                    </div>
                    
                    <div className="modal-content">
                        <div className="faq-search-box">
                            <input
                                type="text"
                                placeholder="🔍 Search FAQs..."
                                value={faqSearch}
                                onChange={(e) => setFaqSearch(e.target.value)}
                                className="faq-search-input"
                            />
                        </div>

                        {filteredFAQ.length === 0 ? (
                            <div className="empty-state" style={{ marginTop: '32px' }}>
                                <p className="empty-message">No results found</p>
                                <p className="empty-subtext">Try searching for different keywords</p>
                            </div>
                        ) : (
                            <>
                                {groupedFAQ.map((section) => (
                                    <div key={section.section} className="faq-section">
                                        <h3 className="faq-section-title">{section.section}</h3>
                                        {section.items.map((item) => (
                                            <div key={item.id} className="faq-item">
                                                <p className="faq-question">{item.question}</p>
                                                <p className="faq-answer">{item.answer}</p>
                                            </div>
                                        ))}
                                    </div>
                                ))}
                            </>
                        )}

                        {faqSearch.length === 0 && (
                            <div className="faq-section">
                                <h3 className="faq-section-title">❓ Need More Help?</h3>
                                <p className="faq-help-text">For additional support, check your Settings or contact our support team. You can also use the search box above to find answers quickly.</p>
                            </div>
                        )}
                    </div>

                    <div className="modal-footer">
                        <button className="btn-secondary" onClick={() => setShowHelp(false)}>Close</button>
                    </div>
                </div>
            </div>
        )}

        {/* Settings Modal */}
        {showSettings && (
            <div className="modal-overlay">
                <div className="modal-container">
                    <div className="modal-header">
                        <h2>Settings</h2>
                        <button className="modal-close" onClick={() => setShowSettings(false)}>×</button>
                    </div>

                    <div className="modal-content">
                        <div className="settings-group">
                            <h3>Preferences</h3>
                            <div className="settings-item">
                                <label className="settings-label">
                                    <input 
                                        type="checkbox" 
                                        checked={enableHistory}
                                        onChange={(e) => handleToggleHistory(e.target.checked)}
                                        className="settings-checkbox" 
                                    />
                                    <span>Enable Chat History</span>
                                </label>
                                <p className="settings-description">Keep a record of all your conversations</p>
                            </div>
                            <div className="settings-item">
                                <label className="settings-label">
                                    <input 
                                        type="checkbox" 
                                        checked={darkMode}
                                        onChange={(e) => handleToggleDarkMode(e.target.checked)}
                                        className="settings-checkbox" 
                                    />
                                    <span>Dark Mode</span>
                                </label>
                                <p className="settings-description">Use dark theme for better readability at night</p>
                            </div>
                            <div className="settings-item">
                                <label className="settings-label">
                                    <input 
                                        type="checkbox" 
                                        checked={notifications}
                                        onChange={(e) => handleToggleNotifications(e.target.checked)}
                                        className="settings-checkbox" 
                                    />
                                    <span>Desktop Notifications</span>
                                </label>
                                <p className="settings-description">Get notified when Gemini responds</p>
                            </div>
                        </div>

                        <div className="settings-group danger-zone">
                            <h3>Danger Zone</h3>
                            <p className="settings-warning">These actions cannot be undone</p>
                            <button className="btn-danger" onClick={handleClearHistory}>
                                🗑️ Clear Chat History
                            </button>
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button className="btn-secondary" onClick={() => setShowSettings(false)}>Close</button>
                    </div>
                </div>
            </div>
        )}

        {/* Activity Modal */}
        {showActivity && (
            <div className="modal-overlay">
                <div className="modal-container activity-modal">
                    <div className="modal-header">
                        <h2>Activity</h2>
                        <button className="modal-close" onClick={() => setShowActivity(false)}>×</button>
                    </div>

                    <div className="modal-content">
                        <div className="activity-stats">
                            <div className="stat-card">
                                <div className="stat-icon">💬</div>
                                <div className="stat-info">
                                    <p className="stat-label">Total Conversations</p>
                                    <p className="stat-value">{conversations.length}</p>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon">📝</div>
                                <div className="stat-info">
                                    <p className="stat-label">Messages Today</p>
                                    <p className="stat-value">{chatHistory.length}</p>
                                </div>
                            </div>
                        </div>

                        <div className="activity-section">
                            <h3 className="activity-section-title">📊 Recent Conversations</h3>
                            {conversations.length === 0 ? (
                                <div className="empty-state">
                                    <p className="empty-message">No conversations yet</p>
                                    <p className="empty-subtext">Start a new chat to see your activity here</p>
                                </div>
                            ) : (
                                <div className="activity-list">
                                    {conversations.slice(0, 5).map((conv, index) => (
                                        <div 
                                            key={conv.id} 
                                            className="activity-item"
                                            onClick={() => {
                                                loadConversation(conv);
                                                setShowActivity(false);
                                            }}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <div className="activity-number">{index + 1}</div>
                                            <div className="activity-details">
                                                <p className="activity-title">{conv.title}</p>
                                                <p className="activity-timestamp">{conv.history?.length || 0} messages</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="activity-section">
                            <h3 className="activity-section-title">⏱️ Usage Stats</h3>
                            <div className="usage-stats">
                                <div className="usage-item">
                                    <span className="usage-label">Active Sessions:</span>
                                    <span className="usage-value">1</span>
                                </div>
                                <div className="usage-item">
                                    <span className="usage-label">Last Activity:</span>
                                    <span className="usage-value">{chatHistory.length > 0 ? 'Now' : 'No activity'}</span>
                                </div>
                                <div className="usage-item">
                                    <span className="usage-label">History Status:</span>
                                    <span className="usage-value" style={{ color: enableHistory ? '#7366ff' : '#d73a49' }}>
                                        {enableHistory ? 'Enabled' : 'Disabled'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button className="btn-secondary" onClick={() => setShowActivity(false)}>Close</button>
                    </div>
                </div>
            </div>
        )}
    </div>
  )
}

export default Sidebar