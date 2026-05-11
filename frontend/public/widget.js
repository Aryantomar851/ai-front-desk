(function() {
  // Config
  const API_URL = "http://localhost:8000/api";
  let businessId = null;
  let sessionId = localStorage.getItem("ai_front_desk_session");
  
  if (!sessionId) {
    sessionId = 'sess_' + Math.random().toString(36).substring(2, 15);
    localStorage.setItem("ai_front_desk_session", sessionId);
  }

  // Find the script tag to get the business ID
  const scripts = document.getElementsByTagName('script');
  for (let i = 0; i < scripts.length; i++) {
    if (scripts[i].src.includes('widget.js')) {
      businessId = scripts[i].getAttribute('data-business-id');
      break;
    }
  }

  if (!businessId) {
    console.error("AI Front Desk: Missing data-business-id on script tag");
    return;
  }

  // Inject CSS
  const styles = `
    #ai-front-desk-widget {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }
    #ai-fd-bubble {
      width: 60px;
      height: 60px;
      border-radius: 30px;
      background: #2563eb;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      transition: transform 0.2s;
    }
    #ai-fd-bubble:hover {
      transform: scale(1.05);
    }
    #ai-fd-window {
      display: none;
      width: 350px;
      height: 500px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.15);
      position: absolute;
      bottom: 80px;
      right: 0;
      flex-direction: column;
      overflow: hidden;
      border: 1px solid #e2e8f0;
    }
    #ai-fd-header {
      background: #2563eb;
      color: white;
      padding: 16px;
      font-weight: 600;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    #ai-fd-close {
      cursor: pointer;
      background: none;
      border: none;
      color: white;
      font-size: 20px;
    }
    #ai-fd-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      background: #f8fafc;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .ai-fd-msg {
      max-width: 80%;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 14px;
      line-height: 1.4;
    }
    .ai-fd-msg.user {
      background: #2563eb;
      color: white;
      align-self: flex-end;
      border-bottom-right-radius: 4px;
    }
    .ai-fd-msg.bot {
      background: white;
      color: #1e293b;
      align-self: flex-start;
      border-bottom-left-radius: 4px;
      border: 1px solid #e2e8f0;
    }
    #ai-fd-input-area {
      padding: 12px;
      background: white;
      border-top: 1px solid #e2e8f0;
      display: flex;
      gap: 8px;
    }
    #ai-fd-input {
      flex: 1;
      padding: 10px;
      border: 1px solid #cbd5e1;
      border-radius: 20px;
      outline: none;
      font-size: 14px;
    }
    #ai-fd-input:focus {
      border-color: #2563eb;
    }
    #ai-fd-send {
      background: #2563eb;
      color: white;
      border: none;
      width: 40px;
      height: 40px;
      border-radius: 20px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    #ai-fd-send:disabled {
      background: #94a3b8;
    }
  `;
  const styleTag = document.createElement('style');
  styleTag.innerHTML = styles;
  document.head.appendChild(styleTag);

  // Inject HTML
  const widgetHtml = `
    <div id="ai-front-desk-widget">
      <div id="ai-fd-window">
        <div id="ai-fd-header">
          <span>AI Receptionist</span>
          <button id="ai-fd-close">×</button>
        </div>
        <div id="ai-fd-messages">
          <div class="ai-fd-msg bot">Hi there! How can I help you today?</div>
        </div>
        <form id="ai-fd-input-area">
          <input type="text" id="ai-fd-input" placeholder="Type your message..." autocomplete="off" />
          <button type="submit" id="ai-fd-send">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          </button>
        </form>
      </div>
      <div id="ai-fd-bubble">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
      </div>
    </div>
  `;
  const container = document.createElement('div');
  container.innerHTML = widgetHtml;
  document.body.appendChild(container);

  // Logic
  const bubble = document.getElementById('ai-fd-bubble');
  const windowEl = document.getElementById('ai-fd-window');
  const closeBtn = document.getElementById('ai-fd-close');
  const form = document.getElementById('ai-fd-input-area');
  const input = document.getElementById('ai-fd-input');
  const messagesEl = document.getElementById('ai-fd-messages');
  const sendBtn = document.getElementById('ai-fd-send');

  let isOpen = false;

  bubble.addEventListener('click', () => {
    isOpen = true;
    windowEl.style.display = 'flex';
    bubble.style.display = 'none';
    input.focus();
  });

  closeBtn.addEventListener('click', () => {
    isOpen = false;
    windowEl.style.display = 'none';
    bubble.style.display = 'flex';
  });

  function addMessage(text, sender) {
    const msg = document.createElement('div');
    msg.className = 'ai-fd-msg ' + sender;
    msg.innerText = text;
    messagesEl.appendChild(msg);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    addMessage(text, 'user');
    input.value = '';
    input.disabled = true;
    sendBtn.disabled = true;

    try {
      const response = await fetch(API_URL + '/widget/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business_id: parseInt(businessId),
          session_id: sessionId,
          message: text
        })
      });

      const data = await response.json();
      if (response.ok) {
        addMessage(data.reply, 'bot');
      } else {
        addMessage('Sorry, I am having trouble connecting right now.', 'bot');
      }
    } catch (err) {
      addMessage('Sorry, there was a network error.', 'bot');
    } finally {
      input.disabled = false;
      sendBtn.disabled = false;
      input.focus();
    }
  });

})();
