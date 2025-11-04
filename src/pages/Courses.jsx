import React, { useState, useEffect } from 'react';
import { courseApi } from '@/services/api';
import { 
  Button,
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  Input,
  Badge,
  Progress
} from '@/components/ui';
import ConfirmationDialog from '@/components/ui/confirmation-dialog';
import { BookOpen, Plus, Search, Edit, Trash2, Users, Clock, Star } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, course: null });

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const response = await courseApi.list();
      setCourses(response.data);
      toast.success(`Loaded ${response.data.length} courses`);
    } catch (error) {
      console.error('Error loading courses:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (course) => {
    setDeleteDialog({ open: true, course });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.course) return;
    
    try {
      await courseApi.delete(deleteDialog.course.id);
      setCourses(courses.filter(c => c.id !== deleteDialog.course.id));
      toast.success(`Course ${deleteDialog.course.course_name} deleted successfully`);
    } catch (error) {
      console.error('Error deleting course:', error);
      if (error.message.includes('enrolled students')) {
        toast.error('Cannot delete course with enrolled students');
      } else {
        toast.error('Failed to delete course');
      }
    }
  };

  const filteredCourses = courses.filter(course => 
    course.course_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.course_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between animate-slide-in">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 shadow-glow animate-pulse-slow">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold gradient-text">Course Management</h1>
            <p className="text-gray-600 text-lg mt-1">Manage academic courses and curriculum</p>
          </div>
        </div>
        <Button className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-elegant hover-lift px-6 py-3 text-white font-semibold">
          <Plus className="w-5 h-5 mr-2" />
          Add Course
        </Button>
      </div>

      {/* Search and Filters */}
      <Card className="glass shadow-elegant animate-slide-in" style={{ animationDelay: '100ms' }}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <Input
                placeholder="Search courses by name, code, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-96 bg-white/50 backdrop-blur-sm border-white/30 focus:bg-white/70 transition-all duration-300"
              />
            </div>
            <div className="text-sm text-gray-600">
              Showing {filteredCourses.length} of {courses.length} courses
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map((course, index) => {
          const enrollmentPercentage = (course.enrolled_students / course.max_students) * 100;
          const departmentColors = {
            'Computer Science': 'from-blue-500 to-cyan-500',
            'Business': 'from-emerald-500 to-teal-500',
            'Engineering': 'from-orange-500 to-red-500',
            'default': 'from-purple-500 to-indigo-500'
          };
          const colorClass = departmentColors[course.department] || departmentColors.default;
          
          return (
            <Card key={course.id} className="hover-lift shadow-elegant glass animate-slide-in group" style={{ animationDelay: `${(index + 2) * 100}ms` }}>
              <CardContent className="p-6">
                {/* Course Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl bg-gradient-to-r ${colorClass} shadow-glow`}>
                      <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
                        {course.course_code}
                      </h3>
                      <p className="text-sm text-gray-600">{course.department}</p>
                    </div>
                  </div>
                  <Badge 
                    className={`px-2 py-1 text-xs font-semibold ${
                      course.status === 'active' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {course.status}
                  </Badge>
                </div>

                {/* Course Name */}
                <h4 className="font-semibold text-gray-900 mb-3 line-clamp-2">{course.course_name}</h4>

                {/* Course Stats */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      Enrollment
                    </span>
                    <span className="font-medium">{course.enrolled_students}/{course.max_students}</span>
                  </div>
                  <Progress value={enrollmentPercentage} className="h-2" />
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 flex items-center gap-1">
                      <Star className="w-4 h-4" />
                      Credits
                    </span>
                    <span className="font-medium">{course.credits}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      Semester
                    </span>
                    <span className="font-medium">{course.semester}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 pt-3 border-t border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <Button size="sm" variant="outline" className="flex-1 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all duration-200">
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 hover:border-red-200 transition-all duration-200"
                    onClick={() => handleDeleteClick(course)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredCourses.length === 0 && (
        <Card className="glass shadow-elegant animate-slide-in">
          <CardContent className="p-12 text-center">
            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No courses found</h3>
            <p className="text-gray-600">Try adjusting your search terms or add a new course.</p>
          </CardContent>
        </Card>
      )}
      
      <ConfirmationDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}
        title="Delete Course"
        description={`Are you sure you want to delete ${deleteDialog.course?.course_name}? This action cannot be undone.`}
        confirmText="Delete"
        onConfirm={handleDeleteConfirm}
      />
      
      <Toaster position="top-right" />
    </div>
  );
}
