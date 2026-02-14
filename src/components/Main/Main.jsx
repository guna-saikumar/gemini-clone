import React, { useContext, useState } from "react";
import './Main.css'
import { assets } from '../../assets/assets'
import { Context } from '../../context/Context';


const Main = () => {

    const {onSent, recentPrompt, showResult, loading, resultData, setInput, input , handleMicInput, handleImageUpload, chatHistory, showProfile, setShowProfile, userProfile, updateUserProfile, logoutUser} = useContext(Context);
    
    const [showEditProfile, setShowEditProfile] = useState(false);
    const [editedName, setEditedName] = useState(userProfile.name);
    const [editedEmail, setEditedEmail] = useState(userProfile.email);

    // Dynamic cards data
    const cardsData = [
        {
            id: 1,
            text: "Suggest beautiful places to see on an upcoming road trip",
            icon: assets.compass_icon
        },
        {
            id: 2,
            text: "Briefly summarize this concept: urban planning",
            icon: assets.bulb_icon
        },
        {
            id: 3,
            text: "Brainstorm team bonding activities for our work retreat",
            icon: assets.message_icon
        },
        {
            id: 4,
            text: "Improve the readability of the following code",
            icon: assets.code_icon
        }
    ];

    // Handle card click
    const handleCardClick = (cardText) => {
        setInput(cardText);
        setTimeout(() => onSent(cardText), 100);
    };

  return (
    <div className="main">
        <div className="nav">
            <p>Gemini</p>
            <img 
                src={assets.user_icon} 
                alt="Profile" 
                style={{cursor: 'pointer'}}
                onClick={() => setShowProfile(!showProfile)}
            />
        </div>
        <div className="main-container">

            {!showResult
            ?<>
            <div className="greet">
                <p><span>Hello, Dev</span></p>
                <p>How can I help you today</p>
            </div>
            <div className="cards">
                {cardsData.map((card) => (
                    <div
                        key={card.id}
                        className="card"
                        onClick={() => handleCardClick(card.text)}
                        style={{ cursor: "pointer" }}
                    >
                        <p>{card.text}</p>
                        <img src={card.icon} alt="" />
                    </div>
                ))}
            </div>
            </>
            :<div className='result'>
                <div className="result-container" style={{ maxHeight: "500px", overflowY: "auto", paddingRight: "10px" }}>
                    {chatHistory.map((msg, index) => (
                        <div key={index} className="chat-message" style={{ marginBottom: "24px" }}>
                            {msg.role === "user" ? (
                                <div className="result-title">
                                    <img src={assets.user_icon} alt="user" />
                                    <p style={{ fontSize: "16px", fontWeight: "500", color: "#0c0a0a", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{msg.content}</p>
                                </div>
                            ) : (
                                <div className="result-data">
                                    <img src={assets.gemini_icon} alt="gemini" />
                                    <div style={{ flex: 1, overflow: "hidden" }}>
                                        <div dangerouslySetInnerHTML={{__html: msg.content}}></div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                    {loading && (
                        <div className="result-data">
                            <img src={assets.gemini_icon} alt="loading" />
                            <div className="loader">
                                <hr />
                                <hr />
                                <hr />
                            </div>
                        </div>
                    )}
                </div>
            </div>
            }


            <div className="main-bottom">
                <div className="search-box">
                    <input
                        onChange={(e) => setInput(e.target.value)}
                        value={input}
                        type="text"
                        placeholder="Enter a prompt here"
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && input.trim()) {
                                onSent();
                            }
                        }}
                    />

                    <div>
                        {/* Gallery Icon with file upload */}
                        <label>
                            <img src={assets.gallery_icon} alt="Upload" style={{ cursor: "pointer" }} />
                            <input
                                type="file"
                                accept="image/*"
                                style={{ display: "none" }}
                                onChange={(e) => handleImageUpload(e)}
                            />
                        </label>

                        {/* Microphone Icon with speech recognition */}
                        <img
                            src={assets.mic_icon}
                            alt="Mic"
                            style={{ cursor: "pointer" }}
                            onClick={handleMicInput}
                        />


                        {input ? (
                            <img onClick={() => onSent()} src={assets.send_icon} alt="Send" />
                        ) : null}
                    </div>
                </div>
                <p className="bottom-info">
                    Gemini may display inaccurate info, including about people, so double-check its responses. Your privacy and Gemini Apps
                </p>
            </div>

        </div>

        {/* Profile Modal Dropdown */}
        {showProfile && (
            <div className="profile-modal">
                <div className="profile-header">
                    <div className="profile-avatar">{userProfile.avatar}</div>
                    <div className="profile-info">
                        <h3>{userProfile.name}</h3>
                        <p>{userProfile.email}</p>
                    </div>
                </div>

                <div className="profile-menu">
                    <div className="profile-menu-icon" onClick={() => setShowEditProfile(true)}>
                        <img src={assets.user_icon} alt="Edit" style={{width: '20px', height: '20px'}} />
                        <span>Edit Profile</span>
                    </div>
                    <div className="profile-menu-item">
                        <img src={assets.setting_icon} alt="Settings" style={{width: '20px', height: '20px'}} />
                        <span>Account Settings</span>
                    </div>
                    <div className="profile-menu-item">
                        <img src={assets.bulb_icon} alt="Preferences" style={{width: '20px', height: '20px'}} />
                        <span>Preferences</span>
                    </div>
                    <div className="profile-menu-item">
                        <img src={assets.question_icon} alt="Help" style={{width: '20px', height: '20px'}} />
                        <span>Help & Support</span>
                    </div>
                    <div className="profile-menu-item" onClick={logoutUser} style={{borderTop: '1px solid #e5e5e5', color: '#d73a49'}}>
                        <img src={assets.history_icon} alt="Logout" style={{width: '20px', height: '20px'}} />
                        <span>Logout</span>
                    </div>
                </div>
            </div>
        )}

        {/* Edit Profile Modal */}
        {showEditProfile && (
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0,0,0,0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 2000
            }}>
                <div style={{
                    backgroundColor: 'white',
                    padding: '30px',
                    borderRadius: '10px',
                    maxWidth: '400px',
                    width: '90%',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
                }}>
                    <h2>Edit Profile</h2>
                    
                    <div style={{marginBottom: '15px'}}>
                        <label style={{display: 'block', marginBottom: '5px', fontWeight: 500}}>Name</label>
                        <input 
                            type="text" 
                            value={editedName}
                            onChange={(e) => setEditedName(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '10px',
                                border: '1px solid #e5e5e5',
                                borderRadius: '5px',
                                fontSize: '14px'
                            }}
                        />
                    </div>

                    <div style={{marginBottom: '15px'}}>
                        <label style={{display: 'block', marginBottom: '5px', fontWeight: 500}}>Email</label>
                        <input 
                            type="email" 
                            value={editedEmail}
                            onChange={(e) => setEditedEmail(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '10px',
                                border: '1px solid #e5e5e5',
                                borderRadius: '5px',
                                fontSize: '14px'
                            }}
                        />
                    </div>

                    <div style={{marginBottom: '15px'}}>
                        <label style={{display: 'block', marginBottom: '5px', fontWeight: 500}}>Avatar</label>
                        <div style={{display: 'flex', gap: '10px'}}>
                            {['👨‍💻', '👩‍💻', '🧑‍💼', '👨‍🎓', '👩‍🎓'].map(emoji => (
                                <button
                                    key={emoji}
                                    onClick={() => updateUserProfile({avatar: emoji})}
                                    style={{
                                        fontSize: '24px',
                                        padding: '10px',
                                        border: userProfile.avatar === emoji ? '2px solid #7366FF' : '1px solid #e5e5e5',
                                        borderRadius: '5px',
                                        cursor: 'pointer',
                                        backgroundColor: userProfile.avatar === emoji ? '#f0f0ff' : 'white'
                                    }}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{display: 'flex', gap: '10px', justifyContent: 'flex-end'}}>
                        <button onClick={() => setShowEditProfile(false)} style={{
                            padding: '10px 20px',
                            backgroundColor: '#ffffff',
                            color: '#1a1a1a',
                            border: '1px solid #e5e5e5',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            fontWeight: 500
                        }}>Cancel</button>
                        <button onClick={() => {
                            updateUserProfile({name: editedName, email: editedEmail});
                            setShowEditProfile(false);
                            setShowProfile(false);
                        }} style={{
                            padding: '10px 20px',
                            backgroundColor: '#7366FF',
                            color: 'white',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            fontWeight: 500
                        }}>Save Changes</button>
                    </div>
                </div>
            </div>
        )}
    </div>
  )
}

export default Main