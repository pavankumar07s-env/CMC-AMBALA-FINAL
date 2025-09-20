import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "../auth/[...nextauth]/route"

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const wards = await prisma.ward.findMany({
      select: {
        id: true,
        name: true,
        number: true,
      },
      orderBy: {
        number: 'asc'
      }
    })

    return NextResponse.json(wards)
  } catch (error) {
    console.error("Failed to fetch wards:", error)
    return NextResponse.json({ error: "Failed to fetch wards" }, { status: 500 })
  }
}