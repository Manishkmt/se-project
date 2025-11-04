import * as React from "react"
import { cn } from "@/lib/utils"

// Button Component
const Button = React.forwardRef(({ className, variant = "default", size = "default", ...props }, ref) => {
  const baseClasses = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
  
  const variants = {
    default: "bg-blue-600 text-white hover:bg-blue-700",
    destructive: "bg-red-600 text-white hover:bg-red-700", 
    outline: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
    secondary: "bg-gray-100 text-gray-900 hover:bg-gray-200",
    ghost: "hover:bg-gray-100 text-gray-900",
    link: "text-blue-600 underline-offset-4 hover:underline"
  }
  
  const sizes = {
    default: "h-10 px-4 py-2",
    sm: "h-9 rounded-md px-3 text-sm",
    lg: "h-11 rounded-md px-8",
    icon: "h-10 w-10"
  }
  
  return (
    <button
      className={cn(baseClasses, variants[variant], sizes[size], className)}
      ref={ref}
      {...props}
    />
  )
})
Button.displayName = "Button"

// Input Component
const Input = React.forwardRef(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Input.displayName = "Input"

// Label Component
const Label = React.forwardRef(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70", className)}
    {...props}
  />
))
Label.displayName = "Label"

// Card Components
const Card = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("rounded-lg border border-gray-200 bg-white text-gray-950 shadow-sm", className)}
    {...props}
  />
))
Card.displayName = "Card"

const CardHeader = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />
))
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn("text-2xl font-semibold leading-none tracking-tight", className)}
    {...props}
  />
))
CardTitle.displayName = "CardTitle"

const CardContent = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
CardContent.displayName = "CardContent"

// Badge Component
const Badge = ({ className, variant = "default", ...props }) => {
  const variants = {
    default: "bg-gray-900 text-white",
    secondary: "bg-gray-100 text-gray-900",
    destructive: "bg-red-600 text-white", 
    outline: "border border-gray-300 text-gray-700"
  }
  
  return (
    <div
      className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", variants[variant], className)}
      {...props}
    />
  )
}

// Progress Component
const Progress = React.forwardRef(({ className, value = 0, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("relative h-4 w-full overflow-hidden rounded-full bg-gray-100", className)}
    {...props}
  >
    <div
      className="h-full w-full flex-1 bg-blue-600 transition-all"
      style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
    />
  </div>
))
Progress.displayName = "Progress"

// Select Components
const Select = ({ children, value, onValueChange }) => {
  const [isOpen, setIsOpen] = React.useState(false)
  
  return (
    <div className="relative">
      {React.Children.map(children, child => {
        if (child && child.type && child.type.displayName === 'SelectTrigger') {
          return React.cloneElement(child, { 
            onClick: () => setIsOpen(!isOpen),
            value
          })
        }
        if (child && child.type && child.type.displayName === 'SelectContent' && isOpen) {
          return React.cloneElement(child, { 
            onValueChange: (val) => {
              onValueChange?.(val)
              setIsOpen(false)
            }
          })
        }
        return child
      })}
    </div>
  )
}

const SelectTrigger = React.forwardRef(({ className, children, onClick, ...props }, ref) => (
  <button
    type="button"
    ref={ref}
    className={cn("flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50", className)}
    onClick={onClick}
    {...props}
  >
    <span>{children}</span>
    <span>▼</span>
  </button>
))
SelectTrigger.displayName = "SelectTrigger"

const SelectValue = ({ placeholder }) => (
  <span className="text-gray-500">{placeholder}</span>
)

const SelectContent = ({ children, onValueChange }) => (
  <div className="absolute z-10 w-full mt-1 rounded-md border border-gray-300 bg-white shadow-lg">
    {React.Children.map(children, child => 
      React.cloneElement(child, { onValueChange })
    )}
  </div>
)
SelectContent.displayName = "SelectContent"

const SelectItem = ({ value, children, onValueChange }) => (
  <div
    className="cursor-pointer px-3 py-2 text-sm hover:bg-gray-100"
    onClick={() => onValueChange?.(value)}
  >
    {children}
  </div>
)

// Dialog Components
const Dialog = ({ children, open, onOpenChange }) => {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={() => onOpenChange?.(false)} />
      <div className="relative bg-white rounded-lg shadow-lg max-w-lg w-full mx-4">
        {children}
      </div>
    </div>
  )
}

const DialogContent = ({ children, className }) => (
  <div className={cn("p-6", className)}>
    {children}
  </div>
)

const DialogHeader = ({ children, className }) => (
  <div className={cn("mb-4", className)}>
    {children}
  </div>
)

const DialogTitle = ({ children, className }) => (
  <h2 className={cn("text-lg font-semibold", className)}>
    {children}
  </h2>
)

// AlertDialog Components
const AlertDialog = ({ children, open, onOpenChange }) => {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={() => onOpenChange?.(false)} />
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

// Sidebar Components
const SidebarProvider = ({ children }) => <div>{children}</div>
const Sidebar = ({ className, children }) => (
  <aside className={cn("w-64 bg-white border-r border-gray-200", className)}>
    {children}
  </aside>
)
const SidebarHeader = ({ className, children }) => (
  <div className={cn("p-4 border-b border-gray-200", className)}>
    {children}
  </div>
)
const SidebarContent = ({ className, children }) => (
  <div className={cn("flex-1 overflow-y-auto", className)}>
    {children}
  </div>
)
const SidebarFooter = ({ className, children }) => (
  <div className={cn("p-4 border-t border-gray-200", className)}>
    {children}
  </div>
)
const SidebarGroup = ({ children }) => <div>{children}</div>
const SidebarGroupLabel = ({ className, children }) => (
  <div className={cn("px-2 py-1 text-xs font-semibold text-gray-500 uppercase", className)}>
    {children}
  </div>
)
const SidebarGroupContent = ({ children }) => <div>{children}</div>
const SidebarMenu = ({ children }) => <div className="space-y-1">{children}</div>
const SidebarMenuItem = ({ children }) => <div>{children}</div>
const SidebarMenuButton = ({ asChild, className, children, ...props }) => {
  if (asChild) return React.cloneElement(children, { className: cn("block w-full text-left p-2 rounded hover:bg-gray-100", className), ...props })
  return (
    <button className={cn("block w-full text-left p-2 rounded hover:bg-gray-100", className)} {...props}>
      {children}
    </button>
  )
}
const SidebarTrigger = ({ className, ...props }) => (
  <button className={cn("p-2 hover:bg-gray-100 rounded", className)} {...props}>
    <span>☰</span>
  </button>
)

export {
  Button,
  Input,
  Label,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Badge,
  Progress,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger
}