import React from 'react';

export default function FacultyAIAssistant({ faculty, courses, onFacultyUpdated, onAssistantClose }) {
  return (
    <div className="p-6">
      <h3 className="text-lg font-semibold mb-4">AI Faculty Assistant</h3>
      <p className="text-gray-600 mb-4">
        AI Assistant functionality coming soon! This will help you with:
      </p>
      <ul className="list-disc list-inside text-gray-600 mb-4">
        <li>Faculty workload analysis</li>
        <li>Course assignment optimization</li>
        <li>Performance insights</li>
        <li>Scheduling recommendations</li>
      </ul>
      <button 
        onClick={onAssistantClose}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Close
      </button>
    </div>
  );
}