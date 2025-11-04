import React, { useState, useEffect } from 'react';
import { 
  Button, 
  Input, 
  Label, 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui';
import { Student } from '@/entities/all';
import toast from 'react-hot-toast';
import { User, Mail, Phone, GraduationCap, Calendar, UserCheck } from 'lucide-react';

const StudentForm = ({ open, onOpenChange, student, onSuccess }) => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    student_id: '',
    phone: '',
    program: '',
    year_level: '',
    admission_status: 'pending',
    admission_date: new Date().toISOString().split('T')[0]
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const programs = [
    'Computer Science',
    'Business Administration', 
    'Engineering',
    'Medicine',
    'Arts',
    'Sciences'
  ];

  const yearLevels = [
    '1st Year',
    '2nd Year', 
    '3rd Year',
    '4th Year',
    '5th Year'
  ];

  const admissionStatuses = [
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'suspended', label: 'Suspended' }
  ];

  useEffect(() => {
    if (student) {
      setFormData({
        first_name: student.first_name || '',
        last_name: student.last_name || '',
        email: student.email || '',
        student_id: student.student_id || '',
        phone: student.phone || '',
        program: student.program || '',
        year_level: student.year_level || '',
        admission_status: student.admission_status || 'pending',
        admission_date: student.admission_date || new Date().toISOString().split('T')[0]
      });
    } else {
      // Generate new student ID for new students
      const currentYear = new Date().getFullYear();
      const randomNum = Math.floor(Math.random() * 9999) + 1;
      setFormData({
        first_name: '',
        last_name: '',
        email: '',
        student_id: `STU${currentYear}${randomNum.toString().padStart(4, '0')}`,
        phone: '',
        program: '',
        year_level: '',
        admission_status: 'pending',
        admission_date: new Date().toISOString().split('T')[0]
      });
    }
    setErrors({});
  }, [student, open]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required';
    }
    
    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.student_id.trim()) {
      newErrors.student_id = 'Student ID is required';
    } else if (!/^STU\d{7}$/.test(formData.student_id)) {
      newErrors.student_id = 'Student ID must follow format STU followed by 7 digits';
    }
    
    if (!formData.program) {
      newErrors.program = 'Program is required';
    }
    
    if (!formData.year_level) {
      newErrors.year_level = 'Year level is required';
    }
    
    if (formData.phone && !/^[\+]?[\d\s\-\(\)]{10,}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setLoading(true);

    try {
      let result;
      if (student) {
        // Update existing student
        result = await Student.update(student.id, formData);
        toast.success(`Student ${formData.first_name} ${formData.last_name} updated successfully`);
      } else {
        // Create new student
        result = await Student.create(formData);
        toast.success(`Student ${formData.first_name} ${formData.last_name} added successfully`);
      }
      
      onSuccess(result);
      onOpenChange(false);
    } catch (error) {
      console.error('Error saving student:', error);
      if (error.message.includes('already exists')) {
        if (error.message.includes('email')) {
          setErrors({ email: 'This email is already registered' });
        } else if (error.message.includes('student_id')) {
          setErrors({ student_id: 'This student ID already exists' });
        }
        toast.error('Student with this information already exists');
      } else {
        toast.error(`Failed to ${student ? 'update' : 'add'} student`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600">
              <User className="w-6 h-6 text-white" />
            </div>
            {student ? 'Edit Student' : 'Add New Student'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Personal Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first_name" className="text-sm font-medium text-gray-700">
                  First Name *
                </Label>
                <Input
                  id="first_name"
                  value={formData.first_name}
                  onChange={(e) => handleInputChange('first_name', e.target.value)}
                  placeholder="Enter first name"
                  className={errors.first_name ? 'border-red-500 focus:border-red-500' : ''}
                />
                {errors.first_name && (
                  <p className="text-sm text-red-600">{errors.first_name}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="last_name" className="text-sm font-medium text-gray-700">
                  Last Name *
                </Label>
                <Input
                  id="last_name"
                  value={formData.last_name}
                  onChange={(e) => handleInputChange('last_name', e.target.value)}
                  placeholder="Enter last name"
                  className={errors.last_name ? 'border-red-500 focus:border-red-500' : ''}
                />
                {errors.last_name && (
                  <p className="text-sm text-red-600">{errors.last_name}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-gray-700 flex items-center gap-1">
                <Mail className="w-4 h-4" />
                Email Address *
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="Enter email address"
                className={errors.email ? 'border-red-500 focus:border-red-500' : ''}
              />
              {errors.email && (
                <p className="text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="student_id" className="text-sm font-medium text-gray-700">
                  Student ID *
                </Label>
                <Input
                  id="student_id"
                  value={formData.student_id}
                  onChange={(e) => handleInputChange('student_id', e.target.value.toUpperCase())}
                  placeholder="STU2024001"
                  className={errors.student_id ? 'border-red-500 focus:border-red-500' : ''}
                />
                {errors.student_id && (
                  <p className="text-sm text-red-600">{errors.student_id}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <Phone className="w-4 h-4" />
                  Phone Number
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="Enter phone number"
                  className={errors.phone ? 'border-red-500 focus:border-red-500' : ''}
                />
                {errors.phone && (
                  <p className="text-sm text-red-600">{errors.phone}</p>
                )}
              </div>
            </div>
          </div>

          {/* Academic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Academic Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <GraduationCap className="w-4 h-4" />
                  Program *
                </Label>
                <Select value={formData.program} onValueChange={(value) => handleInputChange('program', value)}>
                  <SelectTrigger className={errors.program ? 'border-red-500 focus:border-red-500' : ''}>
                    <SelectValue placeholder="Select program" />
                  </SelectTrigger>
                  <SelectContent>
                    {programs.map(program => (
                      <SelectItem key={program} value={program}>
                        {program}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.program && (
                  <p className="text-sm text-red-600">{errors.program}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Year Level *
                </Label>
                <Select value={formData.year_level} onValueChange={(value) => handleInputChange('year_level', value)}>
                  <SelectTrigger className={errors.year_level ? 'border-red-500 focus:border-red-500' : ''}>
                    <SelectValue placeholder="Select year level" />
                  </SelectTrigger>
                  <SelectContent>
                    {yearLevels.map(year => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.year_level && (
                  <p className="text-sm text-red-600">{errors.year_level}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <UserCheck className="w-4 h-4" />
                  Admission Status
                </Label>
                <Select value={formData.admission_status} onValueChange={(value) => handleInputChange('admission_status', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {admissionStatuses.map(status => (
                      <SelectItem key={status.value} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="admission_date" className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Admission Date
                </Label>
                <Input
                  id="admission_date"
                  type="date"
                  value={formData.admission_date}
                  onChange={(e) => handleInputChange('admission_date', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  {student ? 'Updating...' : 'Adding...'}
                </div>
              ) : (
                student ? 'Update Student' : 'Add Student'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default StudentForm;