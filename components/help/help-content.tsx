'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import {
  ArrowLeft,
  Anchor,
  Target,
  Users,
  Ship,
  LayoutGrid,
  Crosshair,
  Trophy,
  Settings,
  Copy,
  RotateCw,
  Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const steps = [
  {
    icon: Users,
    title: 'Criar ou Entrar em uma Sala',
    description:
      'Na tela inicial, escolha "Criar Sala" para gerar um codigo unico ou "Entrar na Sala" para usar o codigo de um amigo. Digite seu nome de comandante antes de prosseguir.',
  },
  {
    icon: Copy,
    title: 'Compartilhar o Codigo',
    description:
      'Ao criar uma sala, um codigo de 6 caracteres sera gerado. Compartilhe esse codigo ou o link completo com seu oponente. Ele pode clicar no link ou digitar o codigo manualmente.',
  },
  {
    icon: Ship,
    title: 'Posicionar os Navios',
    description:
      'Quando ambos os jogadores estiverem na sala, posicione seus 5 navios no tabuleiro. Clique em um navio na lista, escolha a orientacao (H = horizontal, V = vertical), e clique no tabuleiro para posicionar. Voce tambem pode usar "Auto Posicionar" para um posicionamento aleatorio.',
  },
  {
    icon: Crosshair,
    title: 'Atacar o Inimigo',
    description:
      'Na fase de batalha, clique em uma celula no tabuleiro do oponente quando for seu turno. Os resultados serao: AGUA (errou), ACERTOU (atingiu parte de um navio) ou AFUNDOU (destruiu o navio completo).',
  },
  {
    icon: Trophy,
    title: 'Vencer a Batalha',
    description:
      'O primeiro jogador a afundar todos os 5 navios do oponente vence o jogo! Apos o fim da partida, voce pode voltar ao menu e iniciar uma nova batalha.',
  },
]

const ships = [
  { name: 'Porta-Avioes', size: 5, color: 'bg-primary' },
  { name: 'Encouracado', size: 4, color: 'bg-primary/90' },
  { name: 'Cruzador', size: 3, color: 'bg-primary/80' },
  { name: 'Submarino', size: 3, color: 'bg-primary/70' },
  { name: 'Destroyer', size: 2, color: 'bg-primary/60' },
]

const faqs = [
  {
    q: 'Como conecto com alguem em outro lugar?',
    a: 'Basta criar uma sala e compartilhar o codigo de 6 caracteres ou o link completo. Seu oponente pode estar em qualquer lugar do mundo - ele so precisa do codigo para entrar.',
  },
  {
    q: 'Posso jogar no celular?',
    a: 'Sim! O jogo e totalmente responsivo e funciona em qualquer dispositivo com navegador web. Os tabuleiros se adaptam automaticamente ao tamanho da tela.',
  },
  {
    q: 'A sala tem tempo de expiracao?',
    a: 'Sim, as salas expiram apos 2 horas de inatividade. Dentro desse periodo, voce pode continuar jogando normalmente.',
  },
  {
    q: 'Como sei quando e meu turno?',
    a: 'A barra de status no topo do jogo mostra claramente de quem e o turno. Quando for sua vez, a barra ficara destacada em ciano e o tabuleiro do oponente estara clicavel.',
  },
  {
    q: 'O que significam as cores no tabuleiro?',
    a: 'Celula escura = agua (nao atacada). Circulo cinza = tiro na agua (miss). Circulo vermelho pulsante = acertou um navio. Circulo vermelho solido = navio afundado. No seu tabuleiro, celulas com blocos ciano sao seus navios.',
  },
  {
    q: 'Posso reposicionar navios depois de confirmar?',
    a: 'Nao. Apos clicar em "Pronto para Batalha", seus navios sao confirmados. Use o botao "Limpar" para reposicionar antes de confirmar.',
  },
  {
    q: 'O que acontece se eu fechar o navegador?',
    a: 'Voce precisara criar uma nova sala. Recomendamos nao fechar o navegador durante uma partida ativa.',
  },
]

export function HelpContent() {
  const router = useRouter()

  return (
    <div className="min-h-screen grid-overlay">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-border/40 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <Button
          onClick={() => router.push('/')}
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h1 className="font-display text-sm font-bold tracking-wider uppercase text-foreground">
          Como Jogar
        </h1>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8 flex flex-col gap-10">
        {/* Intro */}
        <section className="flex flex-col items-center text-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center">
            <Anchor className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground tracking-wider">
              Batalha Naval Online
            </h2>
            <p className="text-muted-foreground text-sm mt-2 max-w-md leading-relaxed">
              O classico jogo de estrategia naval, agora online! Jogue com amigos de qualquer lugar, 
              posicione seus navios e destrua a frota inimiga.
            </p>
          </div>
        </section>

        {/* Step by step */}
        <section className="flex flex-col gap-4">
          <h3 className="font-display text-sm font-bold tracking-wider uppercase text-primary flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Passo a Passo
          </h3>
          <div className="flex flex-col gap-3">
            {steps.map((step, index) => (
              <div
                key={index}
                className="flex gap-4 p-4 rounded-lg border border-border/40 bg-card/50 transition-colors hover:border-primary/20"
              >
                <div className="shrink-0 flex flex-col items-center gap-1">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <step.icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="font-display text-[10px] text-muted-foreground">{index + 1}/5</span>
                </div>
                <div className="flex flex-col gap-1">
                  <h4 className="font-display text-sm font-bold text-foreground tracking-wide">
                    {step.title}
                  </h4>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Ships reference */}
        <section className="flex flex-col gap-4">
          <h3 className="font-display text-sm font-bold tracking-wider uppercase text-primary flex items-center gap-2">
            <Ship className="w-4 h-4" />
            Navios Disponiveis
          </h3>
          <div className="p-4 rounded-lg border border-border/40 bg-card/50">
            <div className="flex flex-col gap-3">
              {ships.map((ship) => (
                <div key={ship.name} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Anchor className="w-4 h-4 text-primary shrink-0" />
                    <span className="text-sm text-foreground">{ship.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex gap-0.5">
                      {Array.from({ length: ship.size }).map((_, i) => (
                        <div key={i} className={cn('w-5 h-5 rounded-[2px]', ship.color)} />
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground font-mono w-12 text-right">
                      {ship.size} casas
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-border/30 flex justify-between">
              <span className="text-xs text-muted-foreground">Total de navios: 5</span>
              <span className="text-xs text-muted-foreground">Total de casas: 17</span>
            </div>
          </div>
        </section>

        {/* Board legend */}
        <section className="flex flex-col gap-4">
          <h3 className="font-display text-sm font-bold tracking-wider uppercase text-primary flex items-center gap-2">
            <LayoutGrid className="w-4 h-4" />
            Legenda do Tabuleiro
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <LegendItem color="bg-secondary/30 border-border/40" label="Agua (vazio)" />
            <LegendItem color="bg-primary/20 border-primary/30" label="Seu navio" inner={<div className="w-3 h-3 rounded-sm bg-primary/60" />} />
            <LegendItem color="bg-destructive/20 border-destructive/50" label="Acertou" inner={<div className="w-3 h-3 rounded-full bg-destructive animate-pulse" />} />
            <LegendItem color="bg-muted/40 border-muted-foreground/20" label="Errou" inner={<div className="w-2 h-2 rounded-full bg-muted-foreground/40" />} />
            <LegendItem color="bg-destructive/30 border-destructive/60" label="Afundou" inner={<div className="w-3 h-3 rounded-full bg-destructive" />} />
            <LegendItem color="bg-primary/30 border-primary" label="Preview posicao" />
          </div>
        </section>

        {/* Controls */}
        <section className="flex flex-col gap-4">
          <h3 className="font-display text-sm font-bold tracking-wider uppercase text-primary flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Controles
          </h3>
          <div className="p-4 rounded-lg border border-border/40 bg-card/50 flex flex-col gap-3">
            <ControlItem
              icon={<RotateCw className="w-4 h-4 text-primary" />}
              label="Rotacionar"
              description="Alterna entre horizontal (H) e vertical (V) ao posicionar navios."
            />
            <ControlItem
              icon={<Zap className="w-4 h-4 text-accent" />}
              label="Auto Posicionar"
              description="Posiciona todos os navios automaticamente em posicoes aleatorias."
            />
            <ControlItem
              icon={<Target className="w-4 h-4 text-destructive" />}
              label="Limpar"
              description="Remove todos os navios posicionados para comecar de novo."
            />
          </div>
        </section>

        {/* FAQ */}
        <section className="flex flex-col gap-4">
          <h3 className="font-display text-sm font-bold tracking-wider uppercase text-primary flex items-center gap-2">
            <Target className="w-4 h-4" />
            Perguntas Frequentes
          </h3>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`faq-${index}`} className="border-border/40">
                <AccordionTrigger className="text-sm text-foreground hover:text-primary py-3">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* Back button */}
        <div className="flex justify-center pb-8">
          <Button
            onClick={() => router.push('/')}
            className="h-12 px-8 font-display text-sm tracking-wider uppercase bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Voltar ao Jogo
          </Button>
        </div>
      </div>
    </div>
  )
}

function LegendItem({ color, label, inner }: { color: string; label: string; inner?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-md border border-border/30 bg-card/30">
      <div className={cn('w-7 h-7 rounded-sm border flex items-center justify-center', color)}>
        {inner}
      </div>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  )
}

function ControlItem({ icon, label, description }: { icon: React.ReactNode; label: string; description: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-md bg-secondary/30 border border-border/30 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <span className="text-sm font-medium text-foreground">{label}</span>
        <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </div>
  )
}
