import { createContext, useRef, useState, useEffect } from "react";
import runChat from "../config/gemini";

export const Context = createContext();

const ContextProvider = (props) => {
    const [input, setInput] = useState("");
    const [recentPrompt, setRecentPrompt] = useState("");
    const [prevPrompts, setPrevPrompts] = useState([]);
    const [showResult, setShowResult] = useState(false);
    const [loading, setLoading] = useState(false);
    const [resultData, setResultData] = useState("");
    const [chatHistory, setChatHistory] = useState([]); // 💬 Store chat history
    const [conversations, setConversations] = useState([]); // 📋 Store completed conversations

    // 📂 File uploads
    const [selectedFile, setSelectedFile] = useState(null);
    const fileInputRef = useRef(null);

    // 🎤 Speech recognition
    const [listening, setListening] = useState(false);

    // 👤 Profile settings
    const [showProfile, setShowProfile] = useState(false);
    const [userProfile, setUserProfile] = useState({
        name: "Dev User",
        email: "developer@example.com",
        avatar: "👨‍💻",
        theme: "light"
    });

    // Load dark mode preference on mount
    useEffect(() => {
        const savedSettings = localStorage.getItem('appSettings');
        if (savedSettings) {
            const settings = JSON.parse(savedSettings);
            if (settings.darkMode) {
                const root = document.getElementById('root');
                root?.classList.add('dark-mode');
                document.documentElement.style.colorScheme = 'dark';
            }
        }
    }, []);

    // Word-by-word animation
    const delayPara = (index, nextWord) => {
        setTimeout(() => {
            setResultData((prev) => prev + nextWord);
        }, 50 * index); // slightly faster for better UX
    };

    const generateChatTitle = (history) => {
        // Generate a meaningful title from chat history
        const userMessages = history.filter(msg => msg.role === "user");
        
        if (userMessages.length === 0) return "New Chat";
        
        // Use first user message as base
        let firstMessage = userMessages[0].content;
        
        // If there are multiple messages, try to create a better title
        if (userMessages.length > 1) {
            // Combine first and last message themes
            const lastMessage = userMessages[userMessages.length - 1].content;
            
            // Extract key words from first message
            const words = firstMessage.split(' ').slice(0, 4).join(' ');
            
            if (words.length > 0) {
                const title = words.slice(0, 40);
                return title + (title.length > 35 ? "..." : "");
            }
        }
        
        // Single message - use as title
        const title = firstMessage.slice(0, 40);
        return title + (firstMessage.length > 40 ? "..." : "");
    };

    const newChat = () => {
        // Save current chat to conversations if it has messages
        if (chatHistory.length > 0) {
            const conversationTitle = generateChatTitle(chatHistory);
            setConversations((prev) => [{
                id: Date.now(),
                title: conversationTitle,
                history: chatHistory
            }, ...prev]);
        }
        
        setLoading(false);
        setShowResult(false);
        setResultData("");
        setInput("");
        setChatHistory([]); // Clear chat history
        setRecentPrompt("");
    };

    // Helper function to escape HTML
    const escapeHtml = (text) => {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    };

    const parseMarkdownToHTML = (text) => {
        let html = text;
        
        // Code blocks (``` ... ```)
        html = html.replace(/```([\s\S]*?)```/g, (match, code) => {
            const language = code.split('\n')[0].trim();
            const codeContent = code.replace(language, '').trim();
            return `<pre><code>${escapeHtml(codeContent)}</code></pre>`;
        });
        
        // Tables
        html = html.replace(/\|(.+)\n\|[-\s|:]+\n([\s\S]*?)(?=\n\n|\n[^|]|$)/g, (match, header, body) => {
            const headerCells = header.split('|').filter(cell => cell.trim());
            const rows = body.trim().split('\n').filter(row => row.trim());
            
            let table = '<table><thead><tr>';
            headerCells.forEach(cell => {
                table += `<th>${cell.trim()}</th>`;
            });
            table += '</tr></thead><tbody>';
            
            rows.forEach(row => {
                const cells = row.split('|').filter(cell => cell.trim());
                table += '<tr>';
                cells.forEach(cell => {
                    table += `<td>${cell.trim()}</td>`;
                });
                table += '</tr>';
            });
            
            table += '</tbody></table>';
            return table;
        });
        
        // Headings
        html = html.replace(/^###### (.*$)/gm, '<h6>$1</h6>');
        html = html.replace(/^##### (.*$)/gm, '<h5>$1</h5>');
        html = html.replace(/^#### (.*$)/gm, '<h4>$1</h4>');
        html = html.replace(/^### (.*$)/gm, '<h3>$1</h3>');
        html = html.replace(/^## (.*$)/gm, '<h2>$1</h2>');
        html = html.replace(/^# (.*$)/gm, '<h1>$1</h1>');
        
        // Images
        html = html.replace(/!\[(.*?)\]\((.*?)\)/g, '<img alt="$1" src="$2" />');
        
        // Links
        html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>');
        
        // Bold (strong)
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');
        
        // Italic
        html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
        html = html.replace(/_(.*?)_/g, '<em>$1</em>');
        
        // Strikethrough
        html = html.replace(/~~(.*?)~~/g, '<del>$1</del>');
        
        // Inline code
        html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
        
        // Blockquotes
        html = html.replace(/^\s*>\s+(.*)/gm, '<blockquote>$1</blockquote>');
        
        // Unordered lists
        html = html.replace(/^\s*[-*]\s+(.*)/gm, '<li>$1</li>');
        
        // Ordered lists
        html = html.replace(/^\s*\d+\.\s+(.*)/gm, '<li>$1</li>');
        
        // Wrap consecutive list items
        html = html.replace(/(<li>.*?<\/li>)/s, '<ul>$1</ul>');
        html = html.replace(/<\/ul>\n<ul>/g, '');
        
        // Horizontal line
        html = html.replace(/^\s*[-*_]{3,}\s*$/gm, '<hr />');
        
        // Paragraph breaks and line breaks
        html = html.replace(/\n\n/g, '</p><p>');
        html = html.replace(/\n/g, '<br />');
        html = '<p>' + html + '</p>';
        html = html.replace(/<p><\/p>/g, '');
        
        // Unwrap headings, lists, tables, blockquotes, code blocks, hr from paragraphs
        html = html.replace(/<p>(<h[1-6]>.*?<\/h[1-6]>)<\/p>/g, '$1');
        html = html.replace(/<p>(<ul>.*?<\/ul>)<\/p>/g, '$1');
        html = html.replace(/<p>(<table>[\s\S]*?<\/table>)<\/p>/g, '$1');
        html = html.replace(/<p>(<blockquote>.*?<\/blockquote>)<\/p>/g, '$1');
        html = html.replace(/<p>(<pre>[\s\S]*?<\/pre>)<\/p>/g, '$1');
        html = html.replace(/<p><hr \/><\/p>/g, '<hr />');
        
        return html;
    };

    const onSent = async (prompt) => {
        setLoading(true);
        setShowResult(true);

        let userMessage;
        if (prompt !== undefined) {
            userMessage = prompt;
            setRecentPrompt(prompt);
        } else {
            userMessage = input;
            setRecentPrompt(input);
        }

        // Add user message to chat history
        const updatedHistory = [...chatHistory, { role: "user", content: userMessage }];
        setChatHistory(updatedHistory);
        setInput("");

        try {
            // Send the entire chat history to the API
            const response = await runChat(updatedHistory);

            // Convert markdown to HTML
            const formattedResponse = parseMarkdownToHTML(response);

            // Add AI response to chat history
            const finalHistory = [...updatedHistory, { role: "assistant", content: formattedResponse }];
            setChatHistory(finalHistory);
        } catch (error) {
            console.error("Error sending message:", error);
        }

        setLoading(false);
    };

    // 📂 File picker trigger
    const handleGalleryClick = () => {
        fileInputRef.current.click();
    };

    // 📂 File selection handler
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            console.log("Selected file:", file);
            setSelectedFile(file);
            // TODO: upload/preview logic
        }
    };

    // 🎤 Microphone input handler
    const handleMicInput = () => {
        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            alert("Speech recognition not supported in this browser.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = "en-US";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => setListening(true);
        recognition.onend = () => setListening(false);

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setInput(transcript);
        };

        recognition.onerror = (event) => {
            console.error("Speech recognition error:", event.error);
            setListening(false);
        };

        recognition.start();
    };

    // Press Enter to send
    const handleKeyPress = (e) => {
        if (e.key === "Enter" && input.trim() !== "") {
            onSent();
        }
    };

    // Load a previous conversation
    const loadConversation = (conversation) => {
        setChatHistory(conversation.history);
        setShowResult(true);
        if (conversation.history.length > 0) {
            const firstUserMsg = conversation.history.find(msg => msg.role === "user");
            setRecentPrompt(firstUserMsg?.content || "");
        }
    };

    // 👤 Profile functions
    const updateUserProfile = (updates) => {
        setUserProfile(prev => ({...prev, ...updates}));
    };

    const logoutUser = () => {
        // Clear all user data
        setUserProfile({
            name: "Dev User",
            email: "developer@example.com",
            avatar: "👨‍💻",
            theme: "light"
        });
        newChat();
        setShowProfile(false);
    };

    const contextValue = {
        input,
        setInput,
        recentPrompt,
        setRecentPrompt,
        prevPrompts,
        setPrevPrompts,
        showResult,
        loading,
        resultData,
        onSent,
        newChat,
        selectedFile,
        handleGalleryClick,
        handleFileChange,
        fileInputRef,
        handleMicInput,
        listening,
        handleKeyPress,
        chatHistory,
        setChatHistory,
        conversations,
        loadConversation,
        showProfile,
        setShowProfile,
        userProfile,
        updateUserProfile,
        logoutUser
    };

    return (
        <Context.Provider value={contextValue}>
            {props.children}

            {/* Hidden file input for gallery uploads */}
            <input
                type="file"
                ref={fileInputRef}
                style={{ display: "none" }}
                accept="image/*"
                onChange={handleFileChange}
            />
        </Context.Provider>
    );
};

export default ContextProvider;
