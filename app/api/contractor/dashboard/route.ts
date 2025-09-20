import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { prisma } from "@/lib/db"
import { authOptions } from "../../auth/[...nextauth]/route"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== "contractor") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Fetch assigned projects
  const projects = await prisma.project.findMany({
    where: {
      users: {
        some: {
          userId: session.user.id,
          role: "contractor"
        }
      }
    },
    include: { ward: true }
  })
  console.log(projects)

  // KPIs
  const totalProjects = projects.length
  const inProgress = projects.filter(p => p.status.toLowerCase() === "in progress").length
  const completed = projects.filter(p => p.status.toLowerCase() === "completed").length

  // Ward performance
  const wardMap: Record<string, { name: string; number: number; completion: number; budget: number }> = {}
  for (const p of projects) {
    if (!wardMap[p.wardId]) {
      wardMap[p.wardId] = {
        name: p.ward.name,
        number: p.ward.number,
        completion: 0,
        budget: 0
      }
    }
    wardMap[p.wardId].completion += p.completion || 0
    wardMap[p.wardId].budget += p.spent || 0
  }
  const wardPerformance = Object.entries(wardMap).map(([_, w]) => ({
    name: `Ward ${w.number}`,
    completion: Math.round(w.completion / totalProjects),
    budget: Math.round(w.budget / totalProjects)
  }))

  // Project status
  const projectStatus = [
    { name: "Planning", value: projects.filter(p => p.status.toLowerCase() === "planning").length },
    { name: "Tendering", value: projects.filter(p => p.status.toLowerCase() === "tendering").length },
    { name: "In Progress", value: projects.filter(p => p.status.toLowerCase() === "in progress").length },
    { name: "Completed", value: projects.filter(p => p.status.toLowerCase() === "completed").length },
  ]

  // Budget allocation
  const budgetAllocation = Object.entries(wardMap).map(([_, w]) => ({
    name: w.name,
    value: w.budget
  }))

  // System health (dummy for now)
  const systemHealth = {
    cpu: 15,
    memory: 28,
    storage: 41,
    status: "Normal"
  }

  // Activities (dummy for now)
  const activities = []

  return NextResponse.json({
    kpis: {
      totalProjects,
      inProgress,
      completed
    },
    wardPerformance,
    projectStatus,
    budgetAllocation,
    systemHealth,
    projects,
    activities
  })
}
