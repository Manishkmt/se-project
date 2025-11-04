import React, { useState, useEffect } from 'react';
import { facultyApi } from '@/services/api';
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
import { UserCheck, Plus, Search, Edit, Trash2 } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function FacultyPage() {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, faculty: null });

  useEffect(() => {
    loadFaculty();
  }, []);

  const loadFaculty = async () => {
    try {
      const response = await facultyApi.list();
      setFaculty(response.data);
      toast.success(`Loaded ${response.data.length} faculty members`);
    } catch (error) {
      console.error('Error loading faculty:', error);
      toast.error('Failed to load faculty');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (facultyMember) => {
    setDeleteDialog({ open: true, faculty: facultyMember });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.faculty) return;
    
    try {
      await facultyApi.delete(deleteDialog.faculty.id);
      setFaculty(faculty.filter(f => f.id !== deleteDialog.faculty.id));
      toast.success(`Faculty ${deleteDialog.faculty.first_name} ${deleteDialog.faculty.last_name} deleted successfully`);
    } catch (error) {
      console.error('Error deleting faculty:', error);
      if (error.message.includes('assigned to courses')) {
        toast.error('Cannot delete faculty member assigned to courses');
      } else {
        toast.error('Failed to delete faculty member');
      }
    }
  };

  const filteredFaculty = faculty.filter(member => 
    member.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.faculty_id.toLowerCase().includes(searchTerm.toLowerCase())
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
          <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 shadow-glow animate-pulse-slow">
            <UserCheck className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold gradient-text">Faculty Management</h1>
            <p className="text-gray-600 text-lg mt-1">Manage faculty members and staff</p>
          </div>
        </div>
        <Button className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-elegant hover-lift px-6 py-3 text-white font-semibold">
          <Plus className="w-5 h-5 mr-2" />
          Add Faculty
        </Button>
      </div>

      <Card className="glass shadow-elegant hover-lift animate-slide-in" style={{ animationDelay: '200ms' }}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <UserCheck className="w-6 h-6 text-emerald-600" />
              Faculty List
            </CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <Input
                  placeholder="Search faculty..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-80 bg-white/50 backdrop-blur-sm border-white/30 focus:bg-white/70 transition-all duration-300"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4">Faculty ID</th>
                  <th className="text-left p-4">Name</th>
                  <th className="text-left p-4">Email</th>
                  <th className="text-left p-4">Department</th>
                  <th className="text-left p-4">Position</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-left p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFaculty.map((member) => (
                  <tr key={member.id} className="border-b hover:bg-gray-50">
                    <td className="p-4 font-medium">{member.faculty_id}</td>
                    <td className="p-4">{member.first_name} {member.last_name}</td>
                    <td className="p-4 text-gray-600">{member.email}</td>
                    <td className="p-4">{member.department}</td>
                    <td className="p-4">{member.position}</td>
                    <td className="p-4">
                      <Badge variant={member.status === 'active' ? 'default' : 'secondary'}>
                        {member.status}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="text-red-600 hover:text-red-700"
                          onClick={() => handleDeleteClick(member)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      
      <ConfirmationDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}
        title="Delete Faculty Member"
        description={`Are you sure you want to delete ${deleteDialog.faculty?.first_name} ${deleteDialog.faculty?.last_name}? This action cannot be undone.`}
        confirmText="Delete"
        onConfirm={handleDeleteConfirm}
      />
      
      <Toaster position="top-right" />
    </div>
  );
}
