import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useRouter } from "next/navigation"
import React, { useState } from "react"

export function CreateProjectForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()

  const [projectId, setProjectId] = useState("")
  const [name, setName] = useState("")
  const [location, setLocation] = useState("")
  const [microLocation, setMicroLocation] = useState("")
  const [description, setDescription] = useState("")
  const [saving, setSaving] = useState(false)

  function handleBack() {
    router.back()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch("/api/project", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          name,
          location,
          microLocation,
          // optional defaults
          projectImageUrl: "",
          amenities: [],
          dateOfCompletion: null,
          developerName: "",
          provisionalBookingAmount: 0,
          description,
          projectstatus: "draft",
        }),
      })
      if (!res.ok) throw new Error(res.statusText)
      const json = await res.json()
      const created = json.data
      // navigate to project info page
      router.push(`/admin/dashboard/${created.projectId}/ProjectInfo`)
    } catch (err) {
      console.error("Failed to create project:", err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid grid-cols-1 md:grid-cols-2 p-0">
          <form onSubmit={handleSubmit} className="p-6 md:p-8 flex flex-col gap-6">
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold">Create a new project</h1>
              <p className="text-sm text-muted-foreground">
                Create a new project with all the basic details. Click Create Project when you’re done.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="project-id">
                Project ID <span className="text-destructive">*</span>
              </Label>
              <Input
                id="project-id"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                placeholder="e.g. PT003"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="name">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Blue Sky Heights"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <Label htmlFor="location">
                  Location <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Kolkata"
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="micro-location">
                  Micro Location <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="micro-location"
                  value={microLocation}
                  onChange={(e) => setMicroLocation(e.target.value)}
                  placeholder="e.g. Joka"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="project-description">
                Description <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="project-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Type your message here"
                rows={4}
                required
              />
            </div>

            <div className="mt-4 flex justify-end space-x-2">
              <Button variant="ghost" onClick={handleBack} type="button">
                Back
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Creating…" : "Create Project"}
              </Button>
            </div>
          </form>

          <div className="hidden md:block bg-muted relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/construction.png"
              alt="Project Illustration"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/20" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
