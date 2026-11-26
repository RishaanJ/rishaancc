import { NextResponse } from "next/server"
import { redis } from "@/lib/redis"
import { limiters, check } from "@/lib/security/ratelimit"
import { getClientIp } from "@/lib/security/request"

async function readCount(): Promise<number | null> {
  try {
    return (await redis.get<number>("visitor_count")) ?? 0
  } catch {
    return null
  }
}

export async function POST(req: Request) {
  try {
    const rl = await check(limiters.visitorPerIp(), getClientIp(req))
    if (!rl.ok) return NextResponse.json({ count: await readCount() })
    const count = await redis.incr("visitor_count")
    return NextResponse.json({ count })
  } catch {
    return NextResponse.json({ count: null })
  }
}

export async function GET() {
  return NextResponse.json({ count: await readCount() })
}
