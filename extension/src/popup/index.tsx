import { useState, useEffect } from "react"
import { getSettings, saveSettings, Settings } from "../services/storage"
import { healthCheck } from "../services/api"

function Popup() {
  const [settings, setSettings] = useState<Settings>({
    targetLanguage: "en",
    sourceLanguage: "auto",
    enabled: true,
    showOriginal: true,
    translateOnHover: true
  })
  const [serverStatus, setServerStatus] = useState<"checking" | "online" | "offline">("checking")
  
  useEffect(() => {
    loadSettings()
    checkServer()
  }, [])
  
  async function loadSettings() {
    const saved = await getSettings()
    setSettings(saved)
  }
  
  async function checkServer() {
    const isOnline = await healthCheck()
    setServerStatus(isOnline ? "online" : "offline")
  }
  
  async function handleToggle() {
    const newSettings = { ...settings, enabled: !settings.enabled }
    setSettings(newSettings)
    await saveSettings(newSettings)
  }
  
  async function handleLanguageChange(lang: string) {
    const newSettings = { ...settings, targetLanguage: lang }
    setSettings(newSettings)
    await saveSettings(newSettings)
  }
  
  return (
    <div style={{ width: 280, padding: 16, fontFamily: "system-ui, sans-serif" }}>
      <h2 style={{ margin: "0 0 16px 0", fontSize: 18, display: "flex", alignItems: "center", gap: 8 }}>
        WhatsApp Translator
        <span style={{
          fontSize: 10,
          padding: "2px 6px",
          borderRadius: 4,
          background: serverStatus === "online" ? "#00a884" : "#ccc",
          color: "white"
        }}>
          {serverStatus === "checking" ? "..." : serverStatus}
        </span>
      </h2>
      
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={handleToggle}
            style={{ width: 18, height: 18 }}
          />
          <span>Enable Translation</span>
        </label>
      </div>
      
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: "block", marginBottom: 4, fontSize: 13, color: "#666" }}>
          Target Language
        </label>
        <select
          value={settings.targetLanguage}
          onChange={(e) => handleLanguageChange(e.target.value)}
          style={{
            width: "100%",
            padding: 8,
            borderRadius: 4,
            border: "1px solid #ddd",
            fontSize: 14
          }}
        >
          <option value="en">English</option>
          <option value="es">Spanish</option>
          <option value="fr">French</option>
          <option value="de">German</option>
          <option value="pt">Portuguese</option>
          <option value="it">Italian</option>
          <option value="ja">Japanese</option>
          <option value="zh">Chinese</option>
          <option value="ar">Arabic</option>
          <option value="hi">Hindi</option>
        </select>
      </div>
      
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={settings.showOriginal}
            onChange={async () => {
              const newSettings = { ...settings, showOriginal: !settings.showOriginal }
              setSettings(newSettings)
              await saveSettings(newSettings)
            }}
            style={{ width: 18, height: 18 }}
          />
          <span>Show Original Text</span>
        </label>
      </div>
      
      <div style={{ borderTop: "1px solid #eee", paddingTop: 12, marginTop: 16 }}>
        <button
          onClick={checkServer}
          style={{
            width: "100%",
            padding: 8,
            background: "#00a884",
            color: "white",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
            fontSize: 14
          }}
        >
          Check Server Status
        </button>
      </div>
    </div>
  )
}

export default Popup
