'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { generatePlayerId } from '@/lib/game/types'
import { Anchor, Plus, LogIn, Copy, Check, HelpCircle, Waves } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Lobby() {
  const router = useRouter()
  const [playerName, setPlayerName] = useState('')
  const [gameCode, setGameCode] = useState('')
  const [mode, setMode] = useState<'menu' | 'create' | 'join'>('menu')
  const [createdCode, setCreatedCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleCreate = async () => {
    if (!playerName.trim()) {
      setError('Digite seu nome')
      return
    }
    setLoading(true)
    setError('')
    try {
      const playerId = generatePlayerId()
      localStorage.setItem('playerId', playerId)
      localStorage.setItem('playerName', playerName.trim())

      const res = await fetch('/api/game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          playerName: playerName.trim(),
          playerId,
        }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)

      setCreatedCode(data.gameCode)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar sala')
    } finally {
      setLoading(false)
    }
  }

  const handleJoin = async () => {
    if (!playerName.trim()) {
      setError('Digite seu nome')
      return
    }
    if (!gameCode.trim()) {
      setError('Digite o codigo da sala')
      return
    }
    setLoading(true)
    setError('')
    try {
      const playerId = generatePlayerId()
      localStorage.setItem('playerId', playerId)
      localStorage.setItem('playerName', playerName.trim())

      const res = await fetch('/api/game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'join',
          gameCode: gameCode.trim().toUpperCase(),
          playerName: playerName.trim(),
          playerId,
        }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)

      router.push(`/game/${gameCode.trim().toUpperCase()}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao entrar na sala')
    } finally {
      setLoading(false)
    }
  }

  const handleEnterCreated = () => {
    router.push(`/game/${createdCode}`)
  }

  const handleCopy = async () => {
    let baseOrigin = window.location.origin

    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      try {
        const res = await fetch('/api/network')
        if (res.ok) {
          const data = await res.json()
          if (data?.lanOrigin) {
            baseOrigin = data.lanOrigin
          }
        }
      } catch {
      }
    }

    const url = `${baseOrigin}/game/${createdCode}`

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url)
      } else {
        // Fallback for browsers that don't support Clipboard API
        const textArea = document.createElement('textarea')
        textArea.value = url
        textArea.style.position = 'fixed'
        textArea.style.left = '-999999px'
        textArea.style.top = '-999999px'
        document.body.appendChild(textArea)
        textArea.focus()
        textArea.select()
        document.execCommand('copy')
        document.body.removeChild(textArea)
      }
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy URL:', err)
      // Fallback: show alert with URL
      alert(`Copie este link: ${url}`)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 grid-overlay relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/3 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md flex flex-col items-center gap-8">
        {/* Logo */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center animate-float">
              <Anchor className="w-10 h-10 text-primary" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-accent flex items-center justify-center">
              <Waves className="w-3 h-3 text-accent-foreground" />
            </div>
          </div>
          <div className="text-center">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground tracking-wider">
              BATALHA NAVAL
            </h1>
            <p className="text-muted-foreground text-sm mt-2">Desafie seus amigos em batalhas online</p>
          </div>
        </div>

        {/* Menu */}
        {mode === 'menu' && (
          <div className="w-full flex flex-col gap-3">
            <Button
              onClick={() => setMode('create')}
              size="lg"
              className="h-14 font-display text-sm tracking-wider uppercase bg-primary text-primary-foreground hover:bg-primary/90 transition-all hover:shadow-[0_0_20px_hsl(190_90%_50%/0.3)]"
            >
              <Plus className="w-5 h-5 mr-2" />
              Criar Sala
            </Button>
            <Button
              onClick={() => setMode('join')}
              variant="outline"
              size="lg"
              className="h-14 font-display text-sm tracking-wider uppercase border-border/60 hover:border-primary hover:text-primary transition-all"
            >
              <LogIn className="w-5 h-5 mr-2" />
              Entrar na Sala
            </Button>
            <Button
              onClick={() => router.push('/help')}
              variant="ghost"
              size="lg"
              className="h-12 font-display text-xs tracking-wider uppercase text-muted-foreground hover:text-primary"
            >
              <HelpCircle className="w-4 h-4 mr-2" />
              Como Jogar
            </Button>
          </div>
        )}

        {/* Create */}
        {mode === 'create' && !createdCode && (
          <div className="w-full flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-display tracking-wider uppercase text-muted-foreground">
                Seu Nome
              </label>
              <Input
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Comandante..."
                maxLength={20}
                className="h-12 bg-secondary/30 border-border/40 focus:border-primary text-foreground placeholder:text-muted-foreground/50"
              />
            </div>
            {error && <p className="text-destructive text-xs">{error}</p>}
            <Button
              onClick={handleCreate}
              disabled={loading}
              className="h-12 font-display text-sm tracking-wider uppercase bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {loading ? 'Criando...' : 'Criar Sala'}
            </Button>
            <Button
              onClick={() => { setMode('menu'); setError('') }}
              variant="ghost"
              className="text-muted-foreground hover:text-foreground text-xs"
            >
              Voltar
            </Button>
          </div>
        )}

        {/* Created - Show Code */}
        {mode === 'create' && createdCode && (
          <div className="w-full flex flex-col items-center gap-5">
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs font-display tracking-wider uppercase text-muted-foreground">
                Codigo da Sala
              </span>
              <div className="flex items-center gap-3 px-6 py-4 rounded-xl border border-primary/30 bg-primary/5">
                <span className="font-display text-3xl font-bold tracking-[0.3em] text-primary">
                  {createdCode}
                </span>
                <button
                  onClick={handleCopy}
                  className="p-2 rounded-md hover:bg-primary/10 transition-colors"
                  aria-label="Copiar link"
                >
                  {copied ? (
                    <Check className="w-5 h-5 text-accent" />
                  ) : (
                    <Copy className="w-5 h-5 text-primary" />
                  )}
                </button>
              </div>
              <p className="text-muted-foreground text-xs text-center mt-1">
                Compartilhe o codigo ou link com seu oponente
              </p>
            </div>
            <Button
              onClick={handleEnterCreated}
              className="w-full h-12 font-display text-sm tracking-wider uppercase bg-primary text-primary-foreground hover:bg-primary/90 animate-pulse-glow"
            >
              Entrar na Sala
            </Button>
          </div>
        )}

        {/* Join */}
        {mode === 'join' && (
          <div className="w-full flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-display tracking-wider uppercase text-muted-foreground">
                Seu Nome
              </label>
              <Input
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Comandante..."
                maxLength={20}
                className="h-12 bg-secondary/30 border-border/40 focus:border-primary text-foreground placeholder:text-muted-foreground/50"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-display tracking-wider uppercase text-muted-foreground">
                Codigo da Sala
              </label>
              <Input
                value={gameCode}
                onChange={(e) => setGameCode(e.target.value.toUpperCase())}
                placeholder="Ex: ABC123"
                maxLength={6}
                className="h-12 bg-secondary/30 border-border/40 focus:border-primary text-foreground font-mono tracking-widest text-center text-lg placeholder:text-muted-foreground/50 placeholder:text-sm placeholder:tracking-normal"
              />
            </div>
            {error && <p className="text-destructive text-xs">{error}</p>}
            <Button
              onClick={handleJoin}
              disabled={loading}
              className="h-12 font-display text-sm tracking-wider uppercase bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
            <Button
              onClick={() => { setMode('menu'); setError('') }}
              variant="ghost"
              className="text-muted-foreground hover:text-foreground text-xs"
            >
              Voltar
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
