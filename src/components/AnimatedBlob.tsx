const AnimatedBlob = ({ className = '' }: { className?: string }) => {
  return (
    <div className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}>
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[460px] h-[460px] rounded-full bg-gradient-to-r from-primary to-secondary opacity-20 blur-3xl animate-blob" />
      <div style={{ animationDelay: '2s' }} className="absolute top-48 left-10 w-[300px] h-[300px] rounded-full bg-gradient-to-r from-accent to-secondary opacity-10 blur-2xl animate-blob" />
    </div>
  )
}

export default AnimatedBlob
