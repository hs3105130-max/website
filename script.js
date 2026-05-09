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
document.querySelectorAll('button, textarea, .chip').forEach(el => {
    el.addEventListener('mouseenter', () => {
        cursorOutline.style.width = '60px';
        cursorOutline.style.height = '60px';
        cursorOutline.style.backgroundColor = 'rgba(6, 182, 212, 0.1)';
        cursorOutline.style.borderColor = 'transparent';
    });
    el.addEventListener('mouseleave', () => {
        cursorOutline.style.width = '35px';
        cursorOutline.style.height = '35px';
        cursorOutline.style.backgroundColor = 'transparent';
        cursorOutline.style.borderColor = 'rgba(6, 182, 212, 0.3)';
    });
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
