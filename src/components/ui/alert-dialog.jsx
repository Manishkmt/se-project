import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "./button"

// AlertDialog Components (simplified)
const AlertDialog = ({ children, open, onOpenChange }) => {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={() => onOpenChange && onOpenChange(false)} />
      <div className="relative bg-white rounded-lg shadow-lg max-w-md w-full mx-4">
        {children}
      </div>
    </div>
  )
}

const AlertDialogContent = ({ children, className }) => (
  <div className={cn("p-6", className)}>
    {children}
  </div>
)

const AlertDialogHeader = ({ children, className }) => (
  <div className={cn("mb-4", className)}>
    {children}
  </div>
)

const AlertDialogTitle = ({ children, className }) => (
  <h2 className={cn("text-lg font-semibold", className)}>
    {children}
  </h2>
)

const AlertDialogDescription = ({ children, className }) => (
  <p className={cn("text-gray-600", className)}>
    {children}
  </p>
)

const AlertDialogFooter = ({ children, className }) => (
  <div className={cn("flex justify-end gap-2 mt-4", className)}>
    {children}
  </div>
)

const AlertDialogAction = ({ children, className, ...props }) => (
  <Button variant="destructive" className={className} {...props}>
    {children}
  </Button>
)

const AlertDialogCancel = ({ children, className, ...props }) => (
  <Button variant="outline" className={className} {...props}>
    {children}
  </Button>
)

const AlertDialogTrigger = ({ asChild, children, ...props }) => {
  return React.cloneElement(children, props)
}

export {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogTrigger
}
