import React, { useEffect, useState } from 'react';
import { Exam } from '@/entities/all';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export default function Exams() {
  const [exams, setExams] = useState([]);
  const [stats, setStats] = useState({ total_exams: 0, average_score: 0, pass_count: 0, fail_count: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [list, s] = await Promise.all([
          Exam.list({ limit: 100 }),
          Exam.getStats({})
        ]);
        setExams(list);
        setStats(s || { total_exams: 0, average_score: 0, pass_count: 0, fail_count: 0 });
      } catch (err) {
        console.error('Failed to load exams:', err);
        setError('Failed to load exams');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredExams = exams.filter(r =>
    r.student_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.student_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.exam_type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="h-24 bg-gray-200 rounded"></div>
            <div className="h-24 bg-gray-200 rounded"></div>
            <div className="h-24 bg-gray-200 rounded"></div>
            <div className="h-24 bg-gray-200 rounded"></div>
          </div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Exams</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Total Exams</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats?.total_exams ?? 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Average Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats?.average_score ?? 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Pass Count</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats?.pass_count ?? 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Fail Count</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats?.fail_count ?? 0}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Exam Records</CardTitle>
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search exams..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4">Student ID</th>
                  <th className="text-left p-4">Student Name</th>
                  <th className="text-left p-4">Course</th>
                  <th className="text-left p-4">Exam Type</th>
                  <th className="text-left p-4">Exam Date</th>
                  <th className="text-left p-4">Score</th>
                  <th className="text-left p-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredExams.map((record) => (
                  <tr key={record.id} className="border-b hover:bg-gray-50">
                    <td className="p-4 font-medium">{record.student_id}</td>
                    <td className="p-4">{record.student_name}</td>
                    <td className="p-4">{record.course}</td>
                    <td className="p-4 capitalize">{record.exam_type}</td>
                    <td className="p-4">{new Date(record.exam_date).toLocaleDateString()}</td>
                    <td className="p-4">{record.score != null ? record.score : '-'}</td>
                    <td className="p-4">{record.status || 'pending'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}