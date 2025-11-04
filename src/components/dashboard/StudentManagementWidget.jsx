import React, { useState, useEffect } from 'react';
import { Student } from '@/entities/all';
import { studentApi } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import StudentForm from '@/components/students/studentform';
import ConfirmationDialog from '@/components/ui/confirmation-dialog';
import { 
  Users, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  UserCheck, 
  UserX, 
  Eye,
  RefreshCw,
  TrendingUp,
  Clock
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

export default function StudentManagementWidget() {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, student: null });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadStudentData();
  }, []);

  const loadStudentData = async () => {
    setLoading(true);
    try {
      const [studentsResponse, statsResponse] = await Promise.all([
        Student.list({ limit: 5 }), // Get recent 5 students
        Student.getStats()
      ]);

      setStudents(studentsResponse || []);
      setStats(statsResponse || {});
    } catch (error) {
      console.error('Error loading student data:', error);
      toast.error('Failed to load student data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddStudent = async (formData) => {
    setIsSubmitting(true);
    try {
      const newStudent = await Student.create(formData);
      setStudents(prev => [newStudent, ...prev.slice(0, 4)]); // Add to top, keep only 5
      setShowAddForm(false);
      await loadStudentData(); // Refresh data
      toast.success(`Student ${newStudent.first_name} ${newStudent.last_name} added successfully!`);
    } catch (error) {
      console.error('Error adding student:', error);
      toast.error('Failed to add student');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditStudent = async (formData) => {
    if (!editingStudent) return;
    
    setIsSubmitting(true);
    try {
      const updatedStudent = await Student.update(editingStudent.id, formData);
      setStudents(prev => prev.map(s => s.id === editingStudent.id ? updatedStudent : s));
      setEditingStudent(null);
      await loadStudentData(); // Refresh data
      toast.success(`Student updated successfully!`);
    } catch (error) {
      console.error('Error updating student:', error);
      toast.error('Failed to update student');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteStudent = async () => {
    if (!deleteDialog.student) return;

    try {
      await Student.delete(deleteDialog.student.id);
      setStudents(prev => prev.filter(s => s.id !== deleteDialog.student.id));
      setDeleteDialog({ open: false, student: null });
      await loadStudentData(); // Refresh data
      toast.success(`Student ${deleteDialog.student.first_name} ${deleteDialog.student.last_name} removed successfully!`);
    } catch (error) {
      console.error('Error deleting student:', error);
      toast.error('Failed to delete student');
    }
  };

  const filteredStudents = students.filter(student =>
    student.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.student_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <Card className="col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Student Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            Student Management
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadStudentData}
              className="flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
            <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
              <DialogTrigger asChild>
                <Button size="sm" className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Add Student
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add New Student</DialogTitle>
                </DialogHeader>
                <StudentForm
                  onSubmit={handleAddStudent}
                  onCancel={() => setShowAddForm(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-blue-50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-blue-600">
              {stats.total_students || 0}
            </div>
            <div className="text-xs text-blue-600">Total Students</div>
          </div>
          <div className="bg-green-50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-green-600">
              {stats.by_status?.approved || 0}
            </div>
            <div className="text-xs text-green-600">Approved</div>
          </div>
          <div className="bg-yellow-50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {stats.by_status?.pending || 0}
            </div>
            <div className="text-xs text-yellow-600">Pending</div>
          </div>
          <div className="bg-purple-50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-purple-600">
              {Object.keys(stats.by_program || {}).length}
            </div>
            <div className="text-xs text-purple-600">Programs</div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <Input
            placeholder="Search students..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Recent Students */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-gray-900">Recent Students</h4>
            <Link to="/students" className="text-sm text-blue-600 hover:text-blue-700">
              View All
            </Link>
          </div>
          
          {filteredStudents.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
              {students.length === 0 ? (
                <div className="space-y-2">
                  <p className="font-medium text-gray-700">No students in the system</p>
                  <p className="text-sm">Click "Add Student" to get started!</p>
                </div>
              ) : (
                <p>No students match your search</p>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredStudents.slice(0, 5).map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                      {student.first_name?.[0]}{student.last_name?.[0]}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">
                        {student.first_name} {student.last_name}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center gap-4">
                        <span>{student.student_id}</span>
                        <span>{student.program}</span>
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${
                            student.admission_status === 'approved' 
                              ? 'bg-green-50 text-green-700 border-green-200' 
                              : student.admission_status === 'pending'
                                ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                                : 'bg-gray-50 text-gray-700'
                          }`}
                        >
                          {student.admission_status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingStudent(student)}
                      className="h-8 w-8 p-0"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteDialog({ open: true, student })}
                      className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="flex justify-between pt-2 border-t">
          <Link to="/students">
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Manage All
            </Button>
          </Link>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Analytics
            </Button>
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Reports
            </Button>
          </div>
        </div>
      </CardContent>

      {/* Edit Student Dialog */}
      <Dialog open={!!editingStudent} onOpenChange={(open) => !open && setEditingStudent(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Student</DialogTitle>
          </DialogHeader>
          {editingStudent && (
            <StudentForm
              student={editingStudent}
              onSubmit={handleEditStudent}
              onCancel={() => setEditingStudent(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmationDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}
        title="Remove Student"
        description={`Are you sure you want to remove ${deleteDialog.student?.first_name} ${deleteDialog.student?.last_name}? This action cannot be undone.`}
        confirmText="Remove"
        onConfirm={handleDeleteStudent}
        variant="destructive"
      />
    </Card>
  );
}