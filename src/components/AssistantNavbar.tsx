import { Bot, Home } from 'lucide-react'
import { DEFAULTS } from '@/config/defaults'
import { toast } from '@/hooks/use-toast'
import ThemeToggle from './ui/ThemeToggle'
import OnboardingModal from './OnboardingModal'
import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Button } from './ui/button'
// Configuration UI removed: use environment variables / .env.local

const AssistantNavbar = () => {
  const [showOnboarding, setShowOnboarding] = useState(false)

  useEffect(() => {
    const dismissed = localStorage.getItem('onboarding_dismissed')
    if (!dismissed) setShowOnboarding(true)
  }, [])
  const navigate = useNavigate()
  const location = useLocation()
  // Configuration is only via environment variables or localStorage; UI removed

  const envPublicKey = import.meta.env.VITE_VAPI_API_KEY || (import.meta.env.MODE === 'development' ? DEFAULTS.VITE_VAPI_API_KEY : '')
  const envPrivateKey = import.meta.env.VITE_VAPI_PRIVATE_API_KEY || (import.meta.env.MODE === 'development' ? DEFAULTS.VITE_VAPI_PRIVATE_API_KEY : '')
  const envAssistantId = import.meta.env.VITE_VAPI_ASSISTANT_ID || (import.meta.env.MODE === 'development' ? DEFAULTS.VITE_VAPI_ASSISTANT_ID : '')

  const storedPublicKey = localStorage.getItem('vapi_api_key') || ''
  const storedPrivateKey = localStorage.getItem('vapi_private_api_key') || ''
  const storedAssistantId = localStorage.getItem('vapi_assistant_id') || ''

  const isConfigured = !!((envPublicKey || envPrivateKey || storedPublicKey || storedPrivateKey) && (envAssistantId || storedAssistantId))

  // Admin-only config (toggleable via VITE_ENABLE_CONFIG_UI=true in env)
  const isAdminConfigEnabled = import.meta.env.VITE_ENABLE_CONFIG_UI === 'true'

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-primary/20 bg-card/95 backdrop-blur-md shadow-sm">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div 
            className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-all group"
            onClick={() => navigate('/')}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary shadow-lg group-hover:shadow-xl transition-shadow">
              <img src='data:image/jpeg;base64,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' className="h-7 w-7 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Resume AI Assistant</h1>
              <p className="text-xs text-muted-foreground">Multilingual • Scheduling • Smart Analysis</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {location.pathname === '/assistant' ? (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate('/')}
                className="gap-2"
              >
                <Button className="h-4 w-4" />
                Chat with AI
              </Button>
            ) : (
              <Button 
                size="sm"
                onClick={() => navigate('/chat')}
                className="gap-2"
              >
                <Bot className="h-4 w-4" />
                Chat with AI
              </Button>
            )}
            <div className="ml-3 text-sm flex items-center gap-3">
              {isConfigured ? (
                <div className="flex items-center gap-2 text-green-600">
                  <span className="w-2 h-2 bg-green-600 rounded-full inline-block" />
                  <span>Configured</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="w-2 h-2 bg-muted rounded-full inline-block" />
                  <span>Not configured</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 ml-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={async () => {
                  const storedKey = localStorage.getItem('vapi_private_api_key') || ''
                  const envKey = import.meta.env.VITE_VAPI_PRIVATE_API_KEY || ''
                  const key = storedKey || envKey || (import.meta.env.MODE === 'development' ? DEFAULTS.VITE_VAPI_PRIVATE_API_KEY : '')
                  const assistantId = localStorage.getItem('vapi_assistant_id') || import.meta.env.VITE_VAPI_ASSISTANT_ID || (import.meta.env.MODE === 'development' ? DEFAULTS.VITE_VAPI_ASSISTANT_ID : '')
                  if (!key || !assistantId) {
                    toast({ title: 'Test failed', description: 'No private key or assistant ID configured' })
                    return
                  }

                  try {
                    const res = await fetch('https://api.vapi.ai/chat', {
                      method: 'POST',
                      headers: {
                        Authorization: `Bearer ${key}`,
                        'Content-Type': 'application/json'
                      },
                      body: JSON.stringify({ assistantId, input: 'ping' })
                    })
                    if (!res.ok) {
                      const errText = await res.text()
                      toast({ title: 'Connection failed', description: `${res.status} ${errText}` })
                      return
                    }
                    toast({ title: 'Connection OK', description: 'Successfully connected to Vapi Chat' })
                  } catch (err) {
                    toast({ title: 'Connection error', description: String(err) })
                  }
                }}
              >
                Test
              </Button>
              <ThemeToggle />
            </div>
            <div className="ml-2">
              <Button size="sm" variant="ghost" onClick={() => setShowOnboarding(true)}>Tour</Button>
            </div>

            {/* (Config UI removed) */}
            {isAdminConfigEnabled && (
              <div className="ml-4">
                {/* Admin configuration modal */}
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline">Admin Config</Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl">
                    <DialogHeader>
                      <DialogTitle>Admin Configuration</DialogTitle>
                    </DialogHeader>
                    <div className="mt-2">
                      <Tabs defaultValue="voice">
                        <TabsList>
                          <TabsTrigger value="voice">Voice</TabsTrigger>
                          <TabsTrigger value="chat">Chat</TabsTrigger>
                        </TabsList>
                        <TabsContent value="voice">
                          <ConfigPanel
                            onConfigChange={(apiKey, assistantId) => {
                              localStorage.setItem('vapi_api_key', apiKey)
                              localStorage.setItem('vapi_assistant_id', assistantId)
                              window.location.reload()
                            }}
                            isConfigured={isConfigured}
                          />
                        </TabsContent>
                        <TabsContent value="chat">
                          <ChatConfigPanel
                            onConfigChange={(privateApiKey, assistantId) => {
                              localStorage.setItem('vapi_private_api_key', privateApiKey)
                              localStorage.setItem('vapi_assistant_id', assistantId)
                              window.location.reload()
                            }}
                            isConfigured={isConfigured}
                          />
                        </TabsContent>
                      </Tabs>
                    </div>
                    <DialogFooter>
                      <div className="w-full text-right">
                        <Button variant="ghost" size="sm" onClick={() => {localStorage.removeItem('vapi_api_key'); localStorage.removeItem('vapi_private_api_key'); localStorage.removeItem('vapi_assistant_id'); window.location.reload()}}>Clear Config</Button>
                      </div>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            )}
          </div>
        </div>
      </div>
      <OnboardingModal open={showOnboarding} onClose={() => setShowOnboarding(false)} />
    </nav>
  )
}

export default AssistantNavbar
