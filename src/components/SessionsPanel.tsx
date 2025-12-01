import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Trash2, Download, Save } from 'lucide-react'
import type { Session } from '@/hooks/useVapiChat2'

interface SessionsPanelProps {
  sessions: Session[]
  currentSessionId?: string | null
  onLoad: (id: string) => void
  onSave: (name?: string) => void
  onDelete: (id: string) => void
  onRename: (id: string, name: string) => void
}

export const SessionsPanel = ({ sessions, currentSessionId, onLoad, onSave, onDelete, onRename }: SessionsPanelProps) => {
  const [filter, setFilter] = useState('')
  const [renameId, setRenameId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')

  const filtered = useMemo(() => {
    const q = filter.toLowerCase().trim()
    if (!q) return sessions
    return sessions.filter(s => s.name.toLowerCase().includes(q) || s.id.includes(q))
  }, [filter, sessions])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Session History</span>
          <div className="flex items-center gap-2">
            <Input placeholder="Search sessions" value={filter} onChange={(e) => setFilter(e.target.value)} />
            <Button onClick={() => onSave()} variant="ghost" size="sm" title="Save current messages">
              <Save className="w-4 h-4" />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {filtered.length === 0 && (
            <div className="text-sm text-muted-foreground">No sessions yet</div>
          )}
          {filtered.map(s => (
            <div className={`flex items-center justify-between p-2 rounded-md ${currentSessionId === s.id ? 'bg-primary/10' : 'bg-transparent'}`} key={s.id}>
              <div className="flex items-center gap-3">
                <div className="text-sm">
                  <div className="font-medium">{s.name}</div>
                  <div className="text-xs text-muted-foreground">{new Date(s.updatedAt).toLocaleString()}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {renameId === s.id ? (
                  <div className="flex items-center gap-2">
                    <Input value={renameValue} onChange={(e) => setRenameValue(e.target.value)} className="w-40" />
                    <Button size="sm" onClick={() => { onRename(s.id, renameValue); setRenameId(null) }}>Save</Button>
                  </div>
                ) : (
                  <>
                    <Button size="sm" variant="outline" onClick={() => onLoad(s.id)}>Load</Button>
                    <Button size="sm" variant="ghost" onClick={() => { setRenameId(s.id); setRenameValue(s.name) }}>Rename</Button>
                    <Button size="sm" variant="destructive" onClick={() => onDelete(s.id)}><Trash2 className="w-4 h-4" /></Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default SessionsPanel
