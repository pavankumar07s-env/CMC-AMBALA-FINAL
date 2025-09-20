"use client"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface ProjectFiltersProps {
  filters: {
    status: string
    ward: string
    type: string
    budget: string
  }
  onFilter: (filters: ProjectFiltersProps["filters"]) => void
  onReset: () => void
}

export function ProjectFilters({ filters, onFilter, onReset }: ProjectFiltersProps) {
  if (!filters) return null;
  return (
    <Card>
      <CardContent className="grid gap-4 p-6 grid-cols-1 md:grid-cols-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Status</label>
          <Select
            value={filters.status}
            onValueChange={value => onFilter({ ...filters, status: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Planning">Planning</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
              <SelectItem value="Tendering">Tendering</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Ward</label>
          <Select
            value={filters.ward}
            onValueChange={value => onFilter({ ...filters, ward: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select ward" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Wards</SelectItem>
              <SelectItem value="1">Ward 1 - Central</SelectItem>
              <SelectItem value="5">Ward 5 - Cantt</SelectItem>
              <SelectItem value="8">Ward 8 - Mahesh Nagar</SelectItem>
              <SelectItem value="12">Ward 12 - Sector 7</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Budget Range</label>
          <Select
            value={filters.budget}
            onValueChange={value => onFilter({ ...filters, budget: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Ranges</SelectItem>
              <SelectItem value="low">Below 1 Cr</SelectItem>
              <SelectItem value="medium">1-2 Cr</SelectItem>
              <SelectItem value="high">Above 2 Cr</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-end gap-2">
          <Button className="flex-1" onClick={() => onFilter(filters)}>Apply Filters</Button>
          <Button variant="outline" onClick={onReset}>Reset</Button>
        </div>
      </CardContent>
    </Card>
  )
}