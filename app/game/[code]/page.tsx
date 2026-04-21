import { GameClient } from '@/components/game/game-client'

type Props = {
  params: Promise<{ code: string }>
}

export default async function GamePage({ params }: Props) {
  const { code } = await params
  return <GameClient gameCode={code} />
}
