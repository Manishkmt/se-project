import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { User } from "@/entities/all";
import { createPageUrl } from "@/lib/utils";
import { 
  GraduationCap, 
  Users, 
  BookOpen, 
  UserCheck, 
  ClipboardList, 
  FileText, 
  DollarSign, 
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
  Button
} from "@/components/ui";

const roleNavigation = {
  admin: [
    { title: "Dashboard", url: "Dashboard", icon: BarChart3 },
    { title: "Student Management", url: "Students", icon: Users },
    { title: "Faculty Management", url: "Faculty", icon: UserCheck },
    { title: "Course Management", url: "Courses", icon: BookOpen },
    { title: "Attendance", url: "Attendance", icon: ClipboardList },
    { title: "Exams & Results", url: "Exams", icon: FileText },
    { title: "Fee Management", url: "Fees", icon: DollarSign },
    { title: "Reports", url: "Reports", icon: BarChart3 },
  ],
  faculty: [
    { title: "Dashboard", url: "Dashboard", icon: BarChart3 },
    { title: "My Courses", url: "MyCourses", icon: BookOpen },
    { title: "Attendance", url: "Attendance", icon: ClipboardList },
    { title: "Exams & Results", url: "Exams", icon: FileText },
    { title: "Students", url: "Students", icon: Users },
  ],
  student: [
    { title: "Dashboard", url: "Dashboard", icon: BarChart3 },
    { title: "My Courses", url: "MyCourses", icon: BookOpen },
    { title: "My Results", url: "MyResults", icon: FileText },
    { title: "Fee Status", url: "MyFees", icon: DollarSign },
  ]
};

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
    } catch (error) {
      console.error("User not authenticated");
    }
    setIsLoading(false);
  };

  const handleLogout = async () => {
    await User.logout();
    window.location.reload();
  };

  const getUserRole = () => {
    return user?.role || 'student';
  };

  const navigation = roleNavigation[getUserRole()] || [];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">College Management System</h1>
          <p className="text-gray-600 mb-6">Please sign in to access your account</p>
          <Button 
            onClick={() => User.login()}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            Sign In with Google
          </Button>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 animate-fade-in">
        <style>
          {`
            :root {
              --primary: 216 87% 47%;
              --primary-foreground: 0 0% 100%;
              --secondary: 210 40% 96%;
              --secondary-foreground: 222.2 84% 4.9%;
              --muted: 210 40% 96%;
              --muted-foreground: 215.4 16.3% 46.9%;
              --accent: 210 40% 96%;
              --accent-foreground: 222.2 84% 4.9%;
              --border: 214.3 31.8% 91.4%;
              --ring: 216 87% 47%;
            }
          `}
        </style>

        <Sidebar className="glass border-r border-white/20 backdrop-blur-xl">
          <SidebarHeader className="border-b border-white/20 p-6">
            <div className="flex items-center gap-3 animate-slide-in">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-glow animate-pulse-slow">
                <GraduationCap className="w-7 h-7 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900 text-lg gradient-text">EduManage</h2>
                <p className="text-sm text-gray-600 capitalize font-medium">{getUserRole()} Portal</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3">
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 py-2">
                Navigation
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navigation.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-blue-700 transition-all duration-300 rounded-xl mb-2 hover-lift group ${
                          location.pathname === createPageUrl(item.url) ? 'bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 font-semibold shadow-elegant' : 'hover:shadow-md'
                        }`}
                      >
                        <Link to={createPageUrl(item.url)} className="flex items-center gap-4 px-4 py-3">
                          <item.icon className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${
                            location.pathname === createPageUrl(item.url) ? 'text-blue-600' : ''
                          }`} />
                          <span className="font-medium">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-gray-200 p-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3 px-2">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {user?.full_name?.split(' ').map(n => n[0]).join('') || 'U'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm truncate">{user?.full_name}</p>
                  <p className="text-xs text-gray-500 truncate capitalize">{getUserRole()}</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleLogout}
                className="w-full justify-start gap-2 text-gray-600"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </Button>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          <header className="bg-white border-b border-gray-200 px-6 py-4 md:hidden">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-gray-100 p-2 rounded-lg transition-colors duration-200" />
              <h1 className="text-xl font-bold">EduManage</h1>
            </div>
          </header>

          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}