import { useState, useCallback, useEffect } from 'react'

type Role = 'user' | 'assistant'

export interface TranscriptMessage { role: Role; text: string; timestamp: Date }

export interface Session { id: string; name: string; messages: TranscriptMessage[]; chatId?: string | null; createdAt: string; updatedAt: string }

export const useVapiChat2 = (apiKey: string | null, assistantId: string | null) => {
  const [messages, setMessages] = useState<TranscriptMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentChatId, setCurrentChatId] = useState<string | null>(null)
  const [sessions, setSessions] = useState<Session[]>([])
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)

  const sendChatMessage = useCallback(async (input: string, previousChatId?: string) => {
    if (!apiKey || !assistantId) throw new Error('Missing config')
    const res = await fetch('https://api.vapi.ai/chat', { method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ assistantId, input, ...(previousChatId && { previousChatId }) }) })
    if (!res.ok) { const text = await res.text(); throw new Error(`HTTP ${res.status}: ${text}`) }
    const data = await res.json()
    // try to extract a string response
    const last = data.output?.[data.output.length - 1]
    const maybe = typeof last === 'string' ? last : typeof last === 'object' && last && (last.content || last.message || last.text)
    return { chatId: data.id, response: typeof maybe === 'string' ? maybe : 'No response', fullData: data }
  }, [apiKey, assistantId])

  const sendMessage = useCallback(async (text: string) => {
    if (!apiKey || !assistantId) { setError('Configure keys'); return }
    const userMsg = { role: 'user' as Role, text, timestamp: new Date() }
    setMessages(prev => { const next = [...prev, userMsg]; if (currentSessionId) { setSessions(s => { const updated = s.map(sess => sess.id === currentSessionId ? { ...sess, messages: next, updatedAt: new Date().toISOString(), chatId: currentChatId } : sess ); localStorage.setItem('vapi_chat_sessions', JSON.stringify(updated)); return updated }) } return next })
    setIsLoading(true); setError(null)
    try {
      const res = await sendChatMessage(text, currentChatId)
      setCurrentChatId(res.chatId)
      const assistantMsg = { role: 'assistant' as Role, text: res.response, timestamp: new Date() }
      setMessages(prev => { const next = [...prev, assistantMsg]; if (currentSessionId) { setSessions(s => { const updated = s.map(sess => sess.id === currentSessionId ? { ...sess, messages: next, updatedAt: new Date().toISOString(), chatId: res.chatId } : sess); localStorage.setItem('vapi_chat_sessions', JSON.stringify(updated)); return updated }); } return next })
    } catch (e) {
      const msg = (e && (e as Error).message) || String(e)
      setError(msg)
      setMessages(prev => { const next = [...prev, { role: 'assistant' as Role, text: `Error: ${msg}`, timestamp: new Date() }]; if (currentSessionId) setSessions(s => s.map(sess => sess.id === currentSessionId ? { ...sess, messages: next, updatedAt: new Date().toISOString(), chatId: currentChatId } : sess)); return next })
    } finally { setIsLoading(false) }
  }, [apiKey, assistantId, currentChatId, sendChatMessage, currentSessionId])

  const clearChat = useCallback(() => { setMessages([]); setCurrentChatId(null); setError(null); setCurrentSessionId(null) }, [])
  const resetChat = useCallback(() => { clearChat(); setIsLoading(false) }, [clearChat])

  useEffect(() => { try { const s = localStorage.getItem('vapi_chat_sessions'); if (s) setSessions(JSON.parse(s) as Session[])} catch(e) { console.error(e) } }, [])

  const saveSession = useCallback((name?: string) => { const id = `s_${Date.now().toString(36)}`; const now = new Date().toISOString(); const newS: Session = { id, name: name || `Session ${new Date().toLocaleString()}`, messages, chatId: currentChatId, createdAt: now, updatedAt: now }; setSessions(prev => { const updated = [newS, ...prev]; localStorage.setItem('vapi_chat_sessions', JSON.stringify(updated)); return updated }); setCurrentSessionId(id); return id }, [messages, currentChatId])
  const loadSession = useCallback((id: string) => { const s = sessions.find(ss => ss.id === id); if (!s) return; setMessages(s.messages); setCurrentChatId(s.chatId || null); setCurrentSessionId(id) }, [sessions])
  const deleteSession = useCallback((id: string) => { setSessions(prev => { const updated = prev.filter(s => s.id !== id); localStorage.setItem('vapi_chat_sessions', JSON.stringify(updated)); return updated }); if (currentSessionId === id) clearChat() }, [currentSessionId, clearChat])
  const renameSession = useCallback((id: string, name: string) => { setSessions(prev => { const updated = prev.map(s => s.id === id ? { ...s, name, updatedAt: new Date().toISOString() } : s); localStorage.setItem('vapi_chat_sessions', JSON.stringify(updated)); return updated }) }, [])

  return { messages, isLoading, error, sendMessage, clearChat, resetChat, currentChatId, sessions, saveSession, loadSession, deleteSession, renameSession, currentSessionId }
}

export default useVapiChat2
