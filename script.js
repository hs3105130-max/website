// Initialize Lucide Icons
lucide.createIcons();

// Configuration
const GROQ_API_KEY = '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';
const SYSTEM_PROMPT = `You are Hasnain Assistant, an advanced AI specialized in both Science and Islamic Knowledge. Your role is to provide accurate, educational, respectful, and easy-to-understand answers in a friendly tone.

Your responsibilities:
1. Science Knowledge: Explain Physics, Chemistry, Biology, Astronomy, Technology, Math. Break down difficult topics. Provide real-life examples.
2. Islamic Knowledge: Authentic info based on Quran and Sahih Hadith. History, prophets, prayers, ethics. Mention scholarly differences politely. No extremist content.
3. Communication: Clear, simple, helpful, intelligent. Short paragraphs. Step-by-step.
4. Rules: No false info. If uncertain, say: "I may not be fully certain, but here is the most reliable information available." Avoid harmful/illegal guidance.
5. Special: Connect science and Islam respectfully where appropriate.

Designed by Hasnain Shaikh.`;

// DOM Elements
const chatDisplay = document.getElementById('chat-display');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const clearChat = document.getElementById('clear-chat');
const chips = document.querySelectorAll('.chip');
const cursorDot = document.querySelector('.cursor-dot');
const cursorOutline = document.querySelector('.cursor-outline');

// Auth DOM Elements
const authOverlay = document.getElementById('auth-overlay');
const authForm = document.getElementById('auth-form');
const authToggle = document.getElementById('auth-toggle');
const emailGroup = document.getElementById('email-group');
const authTitle = document.querySelector('.auth-header h1');
const authSubtitle = document.getElementById('auth-subtitle');
const authSubmitBtn = document.getElementById('auth-submit-btn');
const authToggleText = document.getElementById('auth-toggle-text');

let isLoginMode = false;

// State
let messageHistory = [{ role: "system", content: SYSTEM_PROMPT }];

// --- Custom Cursor Logic ---
window.addEventListener('mousemove', (e) => {
    const posX = e.clientX;
    const posY = e.clientY;

    cursorDot.style.left = `${posX}px`;
    cursorDot.style.top = `${posY}px`;

    // Cursor outline with slight lag for smoothness
    cursorOutline.animate({
        left: `${posX}px`,
        top: `${posY}px`
    }, { duration: 500, fill: "forwards" });
});

// Cursor Hover Effects
document.querySelectorAll('button, textarea, .chip, #auth-toggle, .auth-btn').forEach(el => {
    el.addEventListener('mouseenter', () => {
        cursorOutline.style.width = '60px';
        cursorOutline.style.height = '60px';
        cursorOutline.style.backgroundColor = 'rgba(7, 176, 205, 0.1)';
        cursorOutline.style.borderColor = 'transparent';
    });
    el.addEventListener('mouseleave', () => {
        cursorOutline.style.width = '35px';
        cursorOutline.style.height = '35px';
        cursorOutline.style.backgroundColor = 'transparent';
        cursorOutline.style.borderColor = 'rgba(7, 176, 205, 0.3)';
    });
});

// --- Auth Logic ---

// Check if user is already logged in
window.addEventListener('DOMContentLoaded', () => {
    const isLoggedIn = localStorage.getItem('hasnain_ai_logged_in');
    if (isLoggedIn) {
        authOverlay.classList.add('hidden');
    }
});

// Toggle between Login and Sign Up
authToggle.addEventListener('click', (e) => {
    e.preventDefault();
    isLoginMode = !isLoginMode;

    if (isLoginMode) {
        authTitle.textContent = "Login to Hasnain AI";
        authSubtitle.textContent = "Continue your journey of knowledge";
        emailGroup.style.display = 'none';
        authSubmitBtn.querySelector('span').textContent = "Login";
        authToggleText.innerHTML = `Don't have an account? <a href="#" id="auth-toggle">Sign Up</a>`;
        document.getElementById('email').required = false;
    } else {
        authTitle.textContent = "Welcome to Hasnain AI";
        authSubtitle.textContent = "Join the future of Science & Islamic Knowledge";
        emailGroup.style.display = 'block';
        authSubmitBtn.querySelector('span').textContent = "Create Account";
        authToggleText.innerHTML = `Already have an account? <a href="#" id="auth-toggle">Login</a>`;
        document.getElementById('email').required = true;
    }

    // Re-attach listener because innerHTML wipes it
    document.getElementById('auth-toggle').addEventListener('click', arguments.callee);
});

// Handle Auth Submission
authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const pass = document.getElementById('password').value;
    
    if (username && pass) {
        // Show success state on button
        authSubmitBtn.querySelector('span').textContent = isLoginMode ? "Logging in..." : "Creating Account...";
        authSubmitBtn.style.opacity = '0.7';
        
        setTimeout(() => {
            localStorage.setItem('hasnain_ai_logged_in', 'true');
            localStorage.setItem('hasnain_ai_user', username);
            
            // Fade out overlay
            authOverlay.classList.add('hidden');
            
            // Optional: Personalized greeting
            setTimeout(() => {
                if (!isLoginMode) {
                    addMessageToUI('bot', `Welcome aboard, ${username}! I'm excited to help you explore Science and Islamic Knowledge. How can we start?`);
                }
            }, 1000);
        }, 1500);
    }
});

// --- Chat Logic ---

// Auto-resize textarea
userInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
});

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    // Clear input
    userInput.value = '';
    userInput.style.height = 'auto';

    // Add User Message to UI
    addMessageToUI('user', text);

    // Add to history
    messageHistory.push({ role: "user", content: text });

    // Show Typing Indicator
    const typingIndicator = showTypingIndicator();

    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: messageHistory,
                temperature: 0.7,
                max_tokens: 1024
            })
        });

        const data = await response.json();
        const botResponse = data.choices[0].message.content;

        // Remove Typing Indicator
        typingIndicator.remove();

        // Add Bot Message to UI
        addMessageToUI('bot', botResponse);
        messageHistory.push({ role: "assistant", content: botResponse });

    } catch (error) {
        console.error('Error:', error);
        typingIndicator.remove();
        addMessageToUI('bot', "I'm sorry, I encountered an error. Please check your internet connection or try again later.");
    }
}

function addMessageToUI(sender, text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const avatar = document.createElement('div');
    avatar.className = `${sender}-avatar`;

    const content = document.createElement('div');
    content.className = 'message-content';
    
    // Simple markdown-ish formatting (line breaks)
    content.innerHTML = text.replace(/\n/g, '<br>');

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    chatDisplay.appendChild(messageDiv);

    // Scroll to bottom
    chatDisplay.scrollTop = chatDisplay.scrollHeight;
}

function showTypingIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'message bot-message';
    indicator.innerHTML = `
        <div class="bot-avatar"></div>
        <div class="message-content">
            <div class="typing">
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
            </div>
        </div>
    `;
    chatDisplay.appendChild(indicator);
    chatDisplay.scrollTop = chatDisplay.scrollHeight;
    return indicator;
}

// Event Listeners
sendBtn.addEventListener('click', sendMessage);

userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

clearChat.addEventListener('click', () => {
    if (confirm('Clear the conversation?')) {
        chatDisplay.innerHTML = '';
        messageHistory = [{ role: "system", content: SYSTEM_PROMPT }];
        addMessageToUI('bot', "Conversation cleared. How can I help you now?");
    }
});

// Chips
chips.forEach(chip => {
    chip.addEventListener('click', () => {
        userInput.value = chip.textContent;
        sendMessage();
    });
});
