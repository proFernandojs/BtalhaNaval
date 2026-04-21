import { NextRequest, NextResponse } from 'next/server'
import { networkInterfaces } from 'node:os'

function isPrivateLanIPv4(address: string): boolean {
  if (address.startsWith('10.')) return true
  if (address.startsWith('192.168.')) return true

  const match = /^172\.(\d{1,3})\./.exec(address)
  if (!match) return false

  const secondOctet = Number(match[1])
  return secondOctet >= 16 && secondOctet <= 31
}

function getLocalIPv4(): string | null {
  const interfaces = networkInterfaces()
  const candidates: string[] = []

  for (const key of Object.keys(interfaces)) {
    const entries = interfaces[key]
    if (!entries) continue

    for (const entry of entries) {
      const familyV4Value = typeof entry.family === 'string' ? entry.family === 'IPv4' : entry.family === 4
      if (!familyV4Value) continue
      if (entry.internal) continue
      if (entry.address.startsWith('169.254.')) continue

      candidates.push(entry.address)
    }
  }

  if (candidates.length === 0) return null

  const preferred = candidates.find(isPrivateLanIPv4)
  return preferred ?? candidates[0]
}

export async function GET(request: NextRequest) {
  const host = request.headers.get('host') ?? 'localhost:3000'
  const port = host.includes(':') ? host.split(':').pop() ?? '3000' : '3000'
  const ip = getLocalIPv4()

  return NextResponse.json({
    lanOrigin: ip ? `http://${ip}:${port}` : null,
  })
}
