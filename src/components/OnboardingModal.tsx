import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'

export const OnboardingModal = ({ open, onClose }: { open: boolean, onClose: () => void }) => {
  const [step, setStep] = useState(0)
  const [dontShow, setDontShow] = useState(false)

  useEffect(() => {
    if (!open) setStep(0)
  }, [open])

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) { if (dontShow) localStorage.setItem('onboarding_dismissed', '1'); onClose() } }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Welcome to Resume AI Assistant</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {step === 0 && (
            <div>
              <h3 className="text-lg font-bold">Quick tour</h3>
              <p className="text-sm text-muted-foreground">This assistant supports voice calls, text chat, sessions, and more.</p>
            </div>
          )}
          {step === 1 && (
            <div>
              <h3 className="text-lg font-bold">Configure</h3>
              <p className="text-sm text-muted-foreground">Use environment variables or localStorage to configure your Vapi credentials (see README).</p>
            </div>
          )}
          {step === 2 && (
            <div>
              <h3 className="text-lg font-bold">Sessions</h3>
              <p className="text-sm text-muted-foreground">Save and load chat sessions to reuse conversations later.</p>
            </div>
          )}
          {step === 3 && (
            <div>
              <h3 className="text-lg font-bold">Shortcuts</h3>
              <p className="text-sm text-muted-foreground">Use keyboard shortcuts and quick actions in the navbar to get started fast.</p>
            </div>
          )}
        </div>
        <DialogFooter>
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <Checkbox checked={dontShow} onCheckedChange={(v) => setDontShow(Boolean(v))} />
              <div className="text-sm">Don't show again</div>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>Back</Button>
              {step < 3 ? (
                <Button onClick={() => setStep(step + 1)}>Next</Button>
              ) : (
                <Button onClick={() => { if (dontShow) localStorage.setItem('onboarding_dismissed', '1'); onClose() }}>Finish</Button>
              )}
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default OnboardingModal
