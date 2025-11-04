import React, { useState, useEffect } from 'react';
import { Student } from '@/entities/all';
import { 
  Button, 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  Input,
  Badge
} from '@/components/ui';
import ConfirmationDialog from '@/components/ui/confirmation-dialog';
import StudentForm from '@/components/students/StudentForm';
import { Users, Plus, Search, Edit, Trash2, UserPlus, RefreshCw } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, student: null });
  const [studentForm, setStudentForm] = useState({ open: false, student: null });

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      const studentsData = await Student.list();
      setStudents(studentsData || []);
      toast.success(`Loaded ${(studentsData || []).length} students`);
    } catch (error) {
      console.error('Error loading students:', error);
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (student) => {
    setDeleteDialog({ open: true, student });
  };

  const handleAddStudent = () => {
    setStudentForm({ open: true, student: null });
  };

  const handleEditStudent = (student) => {
    setStudentForm({ open: true, student });
  };

  const handleStudentFormSuccess = (newStudent) => {
    if (studentForm.student) {
      // Update existing student
      setStudents(students.map(s => s.id === newStudent.id ? newStudent : s));
    } else {
      // Add new student
      setStudents([...students, newStudent]);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.student) return;
    
    try {
      await Student.delete(deleteDialog.student.id);
      setStudents(students.filter(s => s.id !== deleteDialog.student.id));
      setDeleteDialog({ open: false, student: null });
      toast.success(`Student ${deleteDialog.student.first_name} ${deleteDialog.student.last_name} removed successfully`);
    } catch (error) {
      console.error('Error deleting student:', error);
      toast.error('Failed to delete student');
    }
  };

  const filteredStudents = students.filter(student => 
    student.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.student_id.toLowerCase().includes(searchTerm.toLowerCase())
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
      <div className="flex items-center justify-between animate-slide-in">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-glow animate-pulse-slow">
            <Users className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold gradient-text">Student Management</h1>
            <p className="text-gray-600 text-lg mt-1">Manage your institution's students</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={loadStudents}
            variant="outline"
            disabled={loading}
            className="hover-lift"
            title="Refresh students list"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </Button>
          <Button 
            onClick={handleAddStudent}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-elegant hover-lift px-6 py-3 text-white font-semibold"
          >
            <UserPlus className="w-5 h-5 mr-2" />
            Add Student
          </Button>
        </div>
      </div>

      <Card className="glass shadow-elegant hover-lift animate-slide-in" style={{ animationDelay: '200ms' }}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Users className="w-6 h-6 text-blue-600" />
              Students List
            </CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <Input
                  placeholder="Search students..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-80 bg-white/50 backdrop-blur-sm border-white/30 focus:bg-white/70 transition-all duration-300"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            {filteredStudents.length === 0 ? (
              <div className="text-center py-16">
                <Users className="w-20 h-20 mx-auto mb-4 text-gray-300" />
                {students.length === 0 ? (
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold text-gray-700">No Students Yet</h3>
                    <p className="text-gray-500 max-w-md mx-auto">
                      Welcome to your student management system! Get started by adding your first student.
                    </p>
                    <Button 
                      onClick={handleAddStudent}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                    >
                      <UserPlus className="w-5 h-5 mr-2" />
                      Add Your First Student
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold text-gray-700">No Students Found</h3>
                    <p className="text-gray-500">No students match your search criteria. Try adjusting your search.</p>
                  </div>
                )}
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200/50">
                    <th className="text-left p-6 font-semibold text-gray-700 bg-gradient-to-r from-blue-50/30 to-indigo-50/30">Student ID</th>
                    <th className="text-left p-6 font-semibold text-gray-700 bg-gradient-to-r from-blue-50/30 to-indigo-50/30">Name</th>
                    <th className="text-left p-6 font-semibold text-gray-700 bg-gradient-to-r from-blue-50/30 to-indigo-50/30">Email</th>
                    <th className="text-left p-6 font-semibold text-gray-700 bg-gradient-to-r from-blue-50/30 to-indigo-50/30">Program</th>
                    <th className="text-left p-6 font-semibold text-gray-700 bg-gradient-to-r from-blue-50/30 to-indigo-50/30">Year</th>
                    <th className="text-left p-6 font-semibold text-gray-700 bg-gradient-to-r from-blue-50/30 to-indigo-50/30">Status</th>
                    <th className="text-left p-6 font-semibold text-gray-700 bg-gradient-to-r from-blue-50/30 to-indigo-50/30">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student, index) => (
                  <tr key={student.id} className="border-b border-gray-100/50 hover:bg-gradient-to-r hover:from-blue-50/20 hover:to-indigo-50/20 transition-all duration-300 group animate-slide-in" style={{ animationDelay: `${(index + 3) * 50}ms` }}>
                    <td className="p-6">
                      <div className="font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-sm inline-block">
                        {student.student_id}
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                          {student.first_name[0]}{student.last_name[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{student.first_name} {student.last_name}</p>
                          <p className="text-sm text-gray-500">{student.program}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <span className="text-gray-600 bg-gray-50 px-3 py-1 rounded-lg text-sm">{student.email}</span>
                    </td>
                    <td className="p-6">
                      <span className="font-medium text-gray-900">{student.program}</span>
                    </td>
                    <td className="p-6">
                      <span className="font-medium text-gray-700">{student.year_level}</span>
                    </td>
                    <td className="p-6">
                      <Badge 
                        variant={student.admission_status === 'approved' ? 'default' : 'secondary'}
                        className={`px-3 py-1 text-xs font-semibold ${
                          student.admission_status === 'approved' 
                            ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                            : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                        } transition-colors duration-200`}
                      >
                        {student.admission_status}
                      </Badge>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all duration-200"
                          onClick={() => handleEditStudent(student)}
                          title="Edit student"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 hover:border-red-200 transition-all duration-200"
                          onClick={() => handleDeleteClick(student)}
                          title="Delete student"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </CardContent>
      </Card>
      
      <StudentForm
        open={studentForm.open}
        onOpenChange={(open) => setStudentForm({ ...studentForm, open })}
        student={studentForm.student}
        onSuccess={handleStudentFormSuccess}
      />
      
      <ConfirmationDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}
        title="Delete Student"
        description={`Are you sure you want to delete ${deleteDialog.student?.first_name} ${deleteDialog.student?.last_name}? This action cannot be undone.`}
        confirmText="Delete"
        onConfirm={handleDeleteConfirm}
      />
      
      <Toaster position="top-right" />
    </div>
  );
}
