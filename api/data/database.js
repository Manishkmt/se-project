import { v4 as uuidv4 } from 'uuid';

// In-memory database (in production, you'd use a real database)
// Starting with empty data - all records will be added manually by users
export const database = {
  students: [
    {
      id: '1',
      first_name: 'John',
      last_name: 'Doe',
      email: 'john.doe@university.edu',
      student_id: 'STU2024001',
      phone: '+1-555-0123',
      program: 'Computer Science',
      year_level: '2nd Year',
      admission_status: 'approved',
      admission_date: '2024-01-15',
      created_at: new Date('2024-01-15').toISOString(),
      updated_at: new Date('2024-01-15').toISOString()
    },
    {
      id: '2',
      first_name: 'Jane',
      last_name: 'Smith',
      email: 'jane.smith@university.edu',
      student_id: 'STU2024002',
      phone: '+1-555-0124',
      program: 'Business Administration',
      year_level: '1st Year',
      admission_status: 'approved',
      admission_date: '2024-01-15',
      created_at: new Date('2024-01-15').toISOString(),
      updated_at: new Date('2024-01-15').toISOString()
    },
    {
      id: '3',
      first_name: 'Mike',
      last_name: 'Johnson',
      email: 'mike.johnson@university.edu',
      student_id: 'STU2024003',
      phone: '+1-555-0125',
      program: 'Engineering',
      year_level: '3rd Year',
      admission_status: 'approved',
      admission_date: '2024-01-15',
      created_at: new Date('2024-01-15').toISOString(),
      updated_at: new Date('2024-01-15').toISOString()
    }
  ],

  faculty: [
    {
      id: '1',
      first_name: 'Dr. Sarah',
      last_name: 'Wilson',
      email: 'sarah.wilson@university.edu',
      faculty_id: 'FAC001',
      phone: '+1-555-1001',
      department: 'Computer Science',
      position: 'Professor',
      status: 'active',
      created_at: new Date('2024-01-01').toISOString(),
      updated_at: new Date('2024-01-01').toISOString()
    },
    {
      id: '2',
      first_name: 'Prof. Robert',
      last_name: 'Brown',
      email: 'robert.brown@university.edu',
      faculty_id: 'FAC002',
      phone: '+1-555-1002',
      department: 'Business Administration',
      position: 'Associate Professor',
      status: 'active',
      created_at: new Date('2024-01-01').toISOString(),
      updated_at: new Date('2024-01-01').toISOString()
    },
    {
      id: '3',
      first_name: 'Dr. Emily',
      last_name: 'Davis',
      email: 'emily.davis@university.edu',
      faculty_id: 'FAC003',
      phone: '+1-555-1003',
      department: 'Engineering',
      position: 'Assistant Professor',
      status: 'active',
      created_at: new Date('2024-01-01').toISOString(),
      updated_at: new Date('2024-01-01').toISOString()
    }
  ],

  courses: [
    {
      id: '1',
      course_code: 'CS101',
      course_name: 'Introduction to Computer Science',
      department: 'Computer Science',
      credits: 3,
      semester: 'Fall 2024',
      instructor_id: 'FAC001',
      max_students: 30,
      enrolled_students: 25,
      status: 'active',
      created_at: new Date('2024-01-01').toISOString(),
      updated_at: new Date('2024-01-01').toISOString()
    },
    {
      id: '2',
      course_code: 'BUS201',
      course_name: 'Business Management',
      department: 'Business Administration',
      credits: 4,
      semester: 'Fall 2024',
      instructor_id: 'FAC002',
      max_students: 35,
      enrolled_students: 32,
      status: 'active',
      created_at: new Date('2024-01-01').toISOString(),
      updated_at: new Date('2024-01-01').toISOString()
    },
    {
      id: '3',
      course_code: 'ENG301',
      course_name: 'Advanced Engineering Principles',
      department: 'Engineering',
      credits: 4,
      semester: 'Fall 2024',
      instructor_id: 'FAC003',
      max_students: 25,
      enrolled_students: 20,
      status: 'active',
      created_at: new Date('2024-01-01').toISOString(),
      updated_at: new Date('2024-01-01').toISOString()
    }
  ]
  ,

  fees: [
    {
      id: 'fee-1',
      student_id: 'STU2024001',
      fee_type: 'tuition',
      amount: 5000,
      paid_amount: 3000,
      due_date: '2024-11-30',
      status: 'partial',
      created_at: new Date('2024-10-01').toISOString(),
      updated_at: new Date('2024-10-20').toISOString()
    },
    {
      id: 'fee-2',
      student_id: 'STU2024002',
      fee_type: 'exam',
      amount: 500,
      paid_amount: 500,
      due_date: '2024-10-15',
      status: 'paid',
      created_at: new Date('2024-10-05').toISOString(),
      updated_at: new Date('2024-10-15').toISOString()
    },
    {
      id: 'fee-3',
      student_id: 'STU2024003',
      fee_type: 'library',
      amount: 200,
      paid_amount: 0,
      due_date: '2024-12-01',
      status: 'pending',
      created_at: new Date('2024-10-10').toISOString(),
      updated_at: new Date('2024-10-10').toISOString()
    }
  ]
  ,

  attendance: [
    {
      id: 'att-1',
      student_id: 'STU2024001',
      student_name: 'John Doe',
      course: 'CS101',
      date: '2024-09-25',
      status: 'present',
      time: '09:00 AM',
      created_at: new Date('2024-09-25').toISOString(),
      updated_at: new Date('2024-09-25').toISOString()
    },
    {
      id: 'att-2',
      student_id: 'STU2024002',
      student_name: 'Jane Smith',
      course: 'CS101',
      date: '2024-09-25',
      status: 'absent',
      time: '09:00 AM',
      created_at: new Date('2024-09-25').toISOString(),
      updated_at: new Date('2024-09-25').toISOString()
    },
    {
      id: 'att-3',
      student_id: 'STU2024003',
      student_name: 'Mike Johnson',
      course: 'CS101',
      date: '2024-09-25',
      status: 'late',
      time: '09:15 AM',
      created_at: new Date('2024-09-25').toISOString(),
      updated_at: new Date('2024-09-25').toISOString()
    }
  ]
  ,

  exams: [
    {
      id: 'exam-1',
      student_id: 'STU2024001',
      student_name: 'John Doe',
      course: 'CS101',
      exam_type: 'midterm',
      exam_date: '2024-10-10',
      score: 85,
      grade: 'B',
      status: 'pass',
      created_at: new Date('2024-10-10').toISOString(),
      updated_at: new Date('2024-10-10').toISOString()
    },
    {
      id: 'exam-2',
      student_id: 'STU2024002',
      student_name: 'Jane Smith',
      course: 'CS101',
      exam_type: 'midterm',
      exam_date: '2024-10-10',
      score: 68,
      grade: 'D',
      status: 'fail',
      created_at: new Date('2024-10-10').toISOString(),
      updated_at: new Date('2024-10-10').toISOString()
    },
    {
      id: 'exam-3',
      student_id: 'STU2024003',
      student_name: 'Mike Johnson',
      course: 'CS101',
      exam_type: 'midterm',
      exam_date: '2024-10-10',
      score: 92,
      grade: 'A',
      status: 'pass',
      created_at: new Date('2024-10-10').toISOString(),
      updated_at: new Date('2024-10-10').toISOString()
    }
  ]
};

// Database helper functions
export const findById = (collection, id) => {
  return database[collection].find(item => item.id === id);
};

export const findByField = (collection, field, value) => {
  return database[collection].find(item => item[field] === value);
};

export const deleteById = (collection, id) => {
  const index = database[collection].findIndex(item => item.id === id);
  if (index > -1) {
    const deleted = database[collection].splice(index, 1)[0];
    return deleted;
  }
  return null;
};

export const create = (collection, data) => {
  // Check for duplicates for students
  if (collection === 'students') {
    // Check for duplicate email
    const existingByEmail = database[collection].find(item => item.email === data.email);
    if (existingByEmail) {
      throw new Error('A student with this email already exists');
    }
    
    // Check for duplicate student_id
    const existingById = database[collection].find(item => item.student_id === data.student_id);
    if (existingById) {
      throw new Error('A student with this student ID already exists');
    }
  }
  
  const newItem = {
    id: uuidv4(),
    ...data,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  database[collection].push(newItem);
  return newItem;
};

export const update = (collection, id, data) => {
  const index = database[collection].findIndex(item => item.id === id);
  if (index > -1) {
    // Check for duplicates during update for students
    if (collection === 'students') {
      // Check for duplicate email (excluding current record)
      if (data.email) {
        const existingByEmail = database[collection].find(item => 
          item.email === data.email && item.id !== id
        );
        if (existingByEmail) {
          throw new Error('A student with this email already exists');
        }
      }
      
      // Check for duplicate student_id (excluding current record)
      if (data.student_id) {
        const existingById = database[collection].find(item => 
          item.student_id === data.student_id && item.id !== id
        );
        if (existingById) {
          throw new Error('A student with this student ID already exists');
        }
      }
    }
    
    database[collection][index] = {
      ...database[collection][index],
      ...data,
      updated_at: new Date().toISOString()
    };
    return database[collection][index];
  }
  return null;
};
