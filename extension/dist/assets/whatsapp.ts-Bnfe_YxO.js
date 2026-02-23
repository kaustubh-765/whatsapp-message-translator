(function(){const d="trans_",f="wa_translator_settings",C={targetLanguage:"en",sourceLanguage:"auto",enabled:!0,showOriginal:!0,translateOnHover:!0};async function x(){const t=await chrome.storage.local.get(f);return{...C,...t[f]}}async function w(t){const e=y(t);return(await chrome.storage.local.get(`${d}${e}`))[`${d}${e}`]||null}async function A(t,e){const n=y(t);await chrome.storage.local.set({[`${d}${n}`]:e})}function y(t){let e=0;for(let n=0;n<t.length;n++){const o=t.charCodeAt(n);e=(e<<5)-e+o,e=e&e}return Math.abs(e).toString(36)}var M={};const L=M.PLASMO_PUBLIC_API_URL||"http://localhost:3000";async function T(t,e,n=[]){const o=await w(t);if(o)return{success:!0,translation:o};try{const s=await(await fetch(`${L}/api/translate`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:t,targetLang:e,context:n})})).json();return s.success&&s.translation&&await A(t,s.translation),s}catch{return{success:!1,error:"Network error"}}}const l={messageContainer:'[data-testid="conversation-panel-messages"]',messageBubble:"[data-pre-plain-text]",messageText:'span[dir="ltr"]',inputField:'[data-testid="conversation-compose-box-input"]',sendButton:'[data-testid="send-message-btn"]'};function k(t){var o;const e=t.textContent||"",n=((o=t.closest(l.messageBubble))==null?void 0:o.getAttribute("data-pre-plain-text"))||"";return btoa(encodeURIComponent(e+n)).slice(0,32)}function g(t){var b;const e=t.closest(l.messageBubble);if(!e)return null;const n=e.querySelector(l.messageText);if(!n)return null;const o=((b=n.textContent)==null?void 0:b.trim())||"";if(!o)return null;const a=t.closest('[data-testid="msg-container"]'),s=(a==null?void 0:a.classList.toString().includes("message-out"))||!1,r=e.getAttribute("data-pre-plain-text")||"",c=r.match(/\[(\d{1,2}:\d{2})\]/),p=r.match(/^([^:]+):/);return{id:k(t),text:o,element:e,isOutgoing:s,sender:p?p[1].trim():void 0,timestamp:c?c[1]:void 0}}function E(){return document.querySelector(l.inputField)}const i={isObserving:!1,observer:null,callbacks:new Set,processedMessages:new Set};function I(t){for(const e of t)if(e.type==="childList")for(const n of Array.from(e.addedNodes)){if(!(n instanceof HTMLElement))continue;const o=n.matches(l.messageBubble)?[n]:Array.from(n.querySelectorAll(l.messageBubble));for(const a of o){const s=g(a);s&&!i.processedMessages.has(s.id)&&(i.processedMessages.add(s.id),i.callbacks.forEach(r=>r(s)))}}}function O(){const t=document.querySelectorAll(l.messageContainer);for(const e of t)if(e.offsetParent!==null)return e;return null}function B(t){if(i.callbacks.add(t),!i.isObserving){const e=O();e&&(i.observer=new MutationObserver(I),i.observer.observe(e,{childList:!0,subtree:!0}),i.isObserving=!0,e.querySelectorAll(l.messageBubble).forEach(o=>{const a=g(o);a&&!i.processedMessages.has(a.id)&&(i.processedMessages.add(a.id),i.callbacks.forEach(s=>s(a)))}))}return()=>{i.callbacks.delete(t),i.callbacks.size===0&&i.observer&&(i.observer.disconnect(),i.observer=null,i.isObserving=!1)}}console.log("[WA Translator] Content script loaded");const u=new Map;function _(t,e){const n=document.createElement("div");n.className="wa-translate-btn-container";const o=n.attachShadow({mode:"open"}),a=document.createElement("style");a.textContent=`
    .btn {
      background: #00a884;
      color: white;
      border: none;
      padding: 4px 8px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 11px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin-top: 4px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      transition: background 0.2s;
    }
    .btn:hover {
      background: #008f6f;
    }
    .btn:disabled {
      background: #ccc;
      cursor: not-allowed;
    }
    .loading {
      animation: spin 1s linear infinite;
    }
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `,o.appendChild(a);const s=document.createElement("button");return s.className="btn",s.textContent="🌐 Translate",o.appendChild(s),s.addEventListener("click",async()=>{s.disabled=!0,s.innerHTML='<span class="loading">⟳</span> Translating...';try{const r=await e();r.success&&r.translation?(N(t,r.translation),s.textContent="✓ Translated"):(s.textContent="❌ "+(r.error||"Error"),setTimeout(()=>{s.textContent="🌐 Translate",s.disabled=!1},2e3))}catch(r){console.error("[WA Translator] Error:",r),s.textContent="❌ Error",setTimeout(()=>{s.textContent="🌐 Translate",s.disabled=!1},2e3)}}),n}function N(t,e){const n=u.get(t.id);n&&n.remove();const o=document.createElement("div");o.className="wa-translation-overlay";const a=o.attachShadow({mode:"open"}),s=document.createElement("style");s.textContent=`
    .overlay {
      background: #f0f0f0;
      border-left: 3px solid #00a884;
      padding: 8px 12px;
      margin-top: 4px;
      border-radius: 4px;
      font-size: 14px;
      color: #333;
      position: relative;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .translation-label {
      font-size: 11px;
      color: #666;
      margin-bottom: 4px;
    }
    .close-btn {
      position: absolute;
      top: 4px;
      right: 8px;
      background: none;
      border: none;
      cursor: pointer;
      font-size: 16px;
      color: #999;
    }
    .close-btn:hover {
      color: #333;
    }
  `,a.appendChild(s);const r=document.createElement("div");r.className="overlay",r.innerHTML=`
    <button class="close-btn">×</button>
    <div class="translation-label">Translation:</div>
    <div class="translation-text"></div>
  `,r.querySelector(".translation-text").textContent=e,a.appendChild(r);const c=r.querySelector(".close-btn");c==null||c.addEventListener("click",()=>{o.remove(),u.delete(t.id)}),t.element.appendChild(o),u.set(t.id,o)}async function S(t){if(t.isOutgoing||t.element.querySelector(".wa-translate-btn-container"))return;const n=await x();if(!n.enabled)return;console.log("[WA Translator] Injecting button for message:",t.text.substring(0,30));const o=_(t,async()=>T(t.text,n.targetLanguage));t.element.appendChild(o)}function m(){const t=E();if(!t){console.log("[WA Translator] Input field not found");return}t.hasAttribute("data-translator-setup")||(t.setAttribute("data-translator-setup","true"),console.log("[WA Translator] Input interceptor setup complete"),t.addEventListener("keydown",async e=>{var n;if(e.key==="Enter"&&!e.shiftKey){const o=await x();if(o.enabled){const a=t,s=(n=a.textContent)==null?void 0:n.trim();if(s&&s.length>0){e.preventDefault(),e.stopPropagation();const r=await T(s,o.targetLanguage);r.success&&r.translation&&(a.textContent=r.translation,a.dispatchEvent(new InputEvent("input",{bubbles:!0}))),setTimeout(()=>{const c=document.querySelector(l.sendButton);c==null||c.click()},50)}}}},!0))}function h(){console.log("[WA Translator] Scanning for existing messages...");const t=document.querySelectorAll(l.messageBubble);console.log("[WA Translator] Found",t.length,"message bubbles"),t.forEach(e=>{const n=g(e);n&&!n.isOutgoing&&S(n)})}function v(){console.log("[WA Translator] Initializing..."),h(),B(async e=>{await S(e)}),m(),new MutationObserver(()=>{const e=E();e&&!e.hasAttribute("data-translator-setup")&&m()}).observe(document.body,{childList:!0,subtree:!0}),setInterval(h,2e3)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",v):v();
})()
