import { useState, useEffect } from 'react'
import { DEFAULTS } from '@/config/defaults'
import { MessageSquare, Phone } from 'lucide-react'
import { useVapi } from '@/hooks/useVapi'
import { useVapiChat2 as useVapiChat } from '@/hooks/useVapiChat2'
import { ChatInterface } from '@/components/ChatInterface'
import { VoiceCallInterface } from '@/components/VoiceCallInterface'
// Configuration UI removed - use .env.local or host env to configure
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import AssistantNavbar from '@/components/AssistantNavbar'
import AnimatedBlob from '@/components/AnimatedBlob'

import SessionsPanel from '@/components/SessionsPanel'

const VapiAssistant = () => {
  const [apiKey, setApiKey] = useState<string | null>(null)
  const [assistantId, setAssistantId] = useState<string | null>(null)
  const [isConfigured, setIsConfigured] = useState(false)
  const [configuredFromEnv, setConfiguredFromEnv] = useState(false)
  
  // Auto-configure from environment variables on mount (if present)
  useEffect(() => {
    const envApiKey = import.meta.env.VITE_VAPI_API_KEY || (import.meta.env.MODE === 'development' ? DEFAULTS.VITE_VAPI_API_KEY : null)
    const envAssistantId = import.meta.env.VITE_VAPI_ASSISTANT_ID || (import.meta.env.MODE === 'development' ? DEFAULTS.VITE_VAPI_ASSISTANT_ID : null)

    if (!isConfigured && envApiKey && envAssistantId) {
      setApiKey(envApiKey)
      setAssistantId(envAssistantId)
      setIsConfigured(true)
      setConfiguredFromEnv(true)
      // Persist to localStorage so the UI and other components pick it up
      localStorage.setItem('vapi_api_key', envApiKey)
      localStorage.setItem('vapi_assistant_id', envAssistantId)
    }
    // We intentionally run this only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [activeTab, setActiveTab] = useState<'voice' | 'chat'>('voice')

  const {
    isConnected,
    isSpeaking,
    isListening,
    transcript,
    error,
    callDuration,
    startCall,
    endCall,
    addTextMessage
  } = useVapi(apiKey, assistantId)

  const {
    messages: chatMessages,
    isLoading: chatIsLoading,
    error: chatError,
    sendMessage,
    sessions,
    saveSession,
    loadSession,
    deleteSession,
    renameSession,
    currentSessionId
  } = useVapiChat(apiKey, assistantId)

  // NOTE: For voice assistant we use the same session hook for chat-side features if needed
  // (We only implement session features on chat when not in voice mode)

  const handleConfigChange = (newApiKey: string, newAssistantId: string) => {
    setApiKey(newApiKey)
    setAssistantId(newAssistantId)
    setIsConfigured(true)
  }

  const handleSendMessage = (message: string) => {
    addTextMessage(message, 'user')
    // In a real implementation, you might send this to the assistant
    // For now, it just adds to the transcript....,
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5 relative overflow-hidden">
      <AssistantNavbar />
      <AnimatedBlob />
      <div className="container mx-auto p-6 max-w-6xl">
        {/* Header */}
        <div className="mb-8 text-center pt-8">
          <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
            Resume AI Assistant
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Schedule meetings, get multilingual summaries, and receive expert guidance through AI-powered voice and chat
          </p>
        </div>

        {/* Hero CTA */}
        <div className="mb-6 text-center">
          <div className="inline-flex items-center gap-3 bg-gradient-to-r from-primary/10 to-secondary/10 p-4 rounded-lg">
            <div className="text-left">
              <h2 className="text-lg font-semibold">Get started with your AI Assistant</h2>
              <p className="text-sm text-muted-foreground">Start a voice call or text-only conversation instantly</p>
            </div>
            <div className="flex gap-2"> 
              <button onClick={() => setActiveTab('voice')} className="px-4 py-2 bg-primary text-white rounded-md">Start Voice Call</button>
              <button onClick={() => setActiveTab('chat')} className="px-4 py-2 border border-primary text-primary rounded-md">Open Chat</button>
            </div>
          </div>
        </div>

        {/* Configuration UI removed: uses .env.local or host environment variables */}

        {/* Notice if loaded from env */}
        {configuredFromEnv && (
          <div className="mb-4 text-sm text-green-600 text-center">
            Vapi configuration loaded from environment variables.
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Main Interface */}
        {isConfigured && (
          <Tabs value={activeTab} onValueChange={(val: string) => setActiveTab(val as 'voice' | 'chat')} className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
              <TabsTrigger value="voice" className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                Voice Call
              </TabsTrigger>
              <TabsTrigger value="chat" className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Chat
              </TabsTrigger>
            </TabsList>

            <TabsContent value="voice" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <VoiceCallInterface
                  isConnected={isConnected}
                  isSpeaking={isSpeaking}
                  isListening={isListening}
                  callDuration={callDuration}
                  onStartCall={startCall}
                  onEndCall={endCall}
                />
                <ChatInterface
                  messages={transcript}
                  disabled={true}
                />
              </div>
            </TabsContent>

            <TabsContent value="chat">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 max-w-3xl mx-auto">
                  <ChatInterface
                    messages={chatMessages}
                    onSendMessage={(m) => sendMessage(m)}
                    disabled={isConnected || chatIsLoading}
                  />
                  {isConnected && (
                    <p className="text-sm text-muted-foreground text-center mt-4">
                      Chat is disabled during an active voice call
                    </p>
                  )}
                </div>
                <div className="md:col-span-1">
                  <SessionsPanel
                    sessions={sessions}
                    currentSessionId={currentSessionId}
                    onLoad={(id) => loadSession(id)}
                    onSave={(name) => saveSession(name)}
                    onDelete={(id) => deleteSession(id)}
                    onRename={(id, name) => renameSession(id, name)}
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>
        )}

        {!isConfigured && (
          <div className="text-center py-12 text-muted-foreground">
            <p>Please provide Vapi credentials via environment variables (see README).</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default VapiAssistant