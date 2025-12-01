import { useState, useCallback, useEffect } from 'react'
import { DEFAULTS } from '@/config/defaults'
import { MessageSquare, Trash2, RotateCcw } from 'lucide-react'
import { useVapiChat2 as useVapiChat } from '@/hooks/useVapiChat2'
import SessionsPanel from '@/components/SessionsPanel'
import { ChatInterface } from '@/components/ChatInterface'
// Config UI removed: use .env or localStorage for configuration
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import AssistantNavbar from '@/components/AssistantNavbar'
import AnimatedBlob from '@/components/AnimatedBlob'
import { toast } from '@/hooks/use-toast'

const VapiChatOnly = () => {
  const [apiKey, setApiKey] = useState<string | null>(null)
  const [assistantId, setAssistantId] = useState<string | null>(null)
  const [isConfigured, setIsConfigured] = useState(false)
  const [configuredFromEnv, setConfiguredFromEnv] = useState(false)

  // Auto-configure from environment variables on mount (if present)
  useEffect(() => {
    const envPrivateKey = import.meta.env.VITE_VAPI_PRIVATE_API_KEY || (import.meta.env.MODE === 'development' ? DEFAULTS.VITE_VAPI_PRIVATE_API_KEY : null)
    const envAssistantId = import.meta.env.VITE_VAPI_ASSISTANT_ID || (import.meta.env.MODE === 'development' ? DEFAULTS.VITE_VAPI_ASSISTANT_ID : null)

    if (!isConfigured && envPrivateKey && envAssistantId) {
      setApiKey(envPrivateKey)
      setAssistantId(envAssistantId)
      setIsConfigured(true)
      setConfiguredFromEnv(true)
      // Persist to localStorage so other components can access
      localStorage.setItem('vapi_private_api_key', envPrivateKey)
      localStorage.setItem('vapi_assistant_id', envAssistantId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat,
    resetChat,
    currentChatId
    ,
    sessions,
    saveSession,
    loadSession,
    deleteSession,
    renameSession,
    currentSessionId
  } = useVapiChat(apiKey, assistantId)

  const handleConfigChange = useCallback((newApiKey: string, newAssistantId: string) => {
    setApiKey(newApiKey)
    setAssistantId(newAssistantId)
    setIsConfigured(true)
    // Reset chat when configuration changes
    resetChat()
  }, [resetChat])

  const handleSendMessage = useCallback(async (message: string) => {
    await sendMessage(message)
  }, [sendMessage])

  // Keyboard shortcuts: N - new session, S - save session
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'n') {
        resetChat();
        toast({ title: 'New session', description: 'Chat reset' })
      }
      if (e.key.toLowerCase() === 's') {
        const id = saveSession();
        toast({ title: 'Session saved', description: `Saved session ${id}` })
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [resetChat, saveSession])

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5 relative overflow-hidden">
      <AssistantNavbar />
      <AnimatedBlob />
      <div className="container mx-auto p-6 max-w-4xl">
        {/* Header */}
        <div className="mb-8 pt-8">
          <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
            Vapi Chat Assistant
          </h1>
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-muted-foreground text-lg">
            Text-only AI assistant powered by Vapi Chat API - No call credits used!
            </p>
            <div className="flex justify-center gap-2 mt-4">
            <Badge variant="secondary" className="flex items-center gap-1">
              <MessageSquare className="w-3 h-3" />
              Text Only
            </Badge>
            <Badge variant="outline">No Call Credits</Badge>
          </div>
            <div className="flex items-center justify-center gap-3 mt-6">
              <Button onClick={() => { resetChat(); toast({ title: 'New session', description: 'Session reset' }) }}>New Session</Button>
              <Button variant="outline" onClick={() => window.location.assign('/assistant')}>Start Voice</Button>
            </div>
          </div>
        </div>

        {configuredFromEnv && (
          <div className="mb-4 text-sm text-green-600 text-center">
            Vapi configuration loaded from environment variables.
          </div>
        )}

          {/* Configuration UI removed: uses .env.local or host environment variables. */}

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Chat Interface */}
        {isConfigured ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
            {/* Chat Controls */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Chat Session
                  </CardTitle>
                  <div className="flex gap-2">
                    {currentChatId && (
                      <Badge variant="outline" className="text-xs">
                        Session: {currentChatId.substring(0, 8)}...
                      </Badge>
                    )}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={clearChat}
                      disabled={messages.length === 0}
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Clear
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={resetChat}
                      disabled={messages.length === 0}
                    >
                      <RotateCcw className="w-4 h-4 mr-1" />
                      Reset
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ChatInterface
                  messages={messages}
                  onSendMessage={handleSendMessage}
                //   disabled={isLoading}
                />
                {isLoading && (
                  <div className="text-center mt-2">
                    <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                      Assistant is thinking...
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Usage Info */}
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm text-muted-foreground space-y-2">
                  <h4 className="font-medium text-foreground">💡 How it works:</h4>
                  <ul className="space-y-1 ml-4">
                    <li>• Uses Vapi Chat API - no voice call credits consumed</li>
                    <li>• Maintains conversation context throughout the session</li>
                    <li>• Clear or reset to start a new conversation</li>
                    <li>• All messages are processed as text-only interactions</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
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
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg mb-2">Ready to start chatting!</p>
            <p>Please provide Vapi credentials via environment variables (see README)</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default VapiChatOnly
