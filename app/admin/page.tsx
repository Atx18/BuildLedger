"use client"
import { CreateProjectForm } from "@/components/ui/login-form"
export default function LoginPage() {
  return (
    <div className=" flex min-h-svh flex-col items-center justify-center p-6 md:p-10 bg-gray-400">
      <div className="w-full max-w-sm md:max-w-3xl">
        <CreateProjectForm />
      </div>
    </div>
  )
}
