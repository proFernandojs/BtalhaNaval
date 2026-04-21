import { Redis } from '@upstash/redis'

type SetOptions = {
  ex?: number
}

type RedisLike = {
  get: (key: string) => Promise<string | null>
  set: (key: string, value: string, options?: SetOptions) => Promise<'OK'>
}

const redisUrl = process.env.KV_REST_API_URL
const redisToken = process.env.KV_REST_API_TOKEN

const hasUpstashConfig = Boolean(redisUrl && redisToken)

const inMemoryStore = new Map<string, { value: string; expiresAt?: number }>()

function getMemoryValue(key: string): string | null {
  const entry = inMemoryStore.get(key)
  if (!entry) return null

  if (entry.expiresAt && entry.expiresAt <= Date.now()) {
    inMemoryStore.delete(key)
    return null
  }

  return entry.value
}

const memoryRedis: RedisLike = {
  async get(key) {
    return getMemoryValue(key)
  },
  async set(key, value, options) {
    const expiresAt = options?.ex ? Date.now() + options.ex * 1000 : undefined
    inMemoryStore.set(key, { value, expiresAt })
    return 'OK'
  },
}

if (!hasUpstashConfig) {
  console.warn('[redis] KV_REST_API_URL/KV_REST_API_TOKEN ausentes. Usando armazenamento em memória (somente desenvolvimento local).')
}

export const redis: RedisLike = hasUpstashConfig
  ? (new Redis({
      url: redisUrl!,
      token: redisToken!,
    }) as unknown as RedisLike)
  : memoryRedis
