import React, { useState } from 'react';

const StudentProgressTracker = () => {
  const [students, setStudents] = useState([
    { 
      id: 1, 
      name: 'Emma Johnson', 
      age: 7,
      grade: '2nd Grade',
      avatar: '👧',
      progress: {
        storiesRead: 3,
        quizzesCompleted: 2,
        flashcardsMastered: 12,
        puzzlesSolved: 1,
        totalPoints: 180
      }
    },
    { 
      id: 2, 
      name: 'Noah Smith', 
      age: 8,
      grade: '3rd Grade',
      avatar: '👦',
      progress: {
        storiesRead: 5,
        quizzesCompleted: 4,
        flashcardsMastered: 20,
        puzzlesSolved: 3,
        totalPoints: 320
      }
    },
    { 
      id: 3, 
      name: 'Olivia Williams', 
      age: 6,
      grade: '1st Grade',
      avatar: '👧',
      progress: {
        storiesRead: 2,
        quizzesCompleted: 1,
        flashcardsMastered: 8,
        puzzlesSolved: 0,
        totalPoints: 90
      }
    }
  ]);
  
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: '',
    age: '',
    grade: '',
    avatar: '👶'
  });
  
  const avatarOptions = ['👶', '👧', '👦', '👨', '👩', '🧒', '👱‍♀️', '👱'];
  
  const handleAddStudent = () => {
    if (!newStudent.name || !newStudent.age || !newStudent.grade) {
      alert('Please fill in all required fields');
      return;
    }
    
    const newStudentObj = {
      id: Date.now(),
      name: newStudent.name,
      age: parseInt(newStudent.age),
      grade: newStudent.grade,
      avatar: newStudent.avatar,
      progress: {
        storiesRead: 0,
        quizzesCompleted: 0,
        flashcardsMastered: 0,
        puzzlesSolved: 0,
        totalPoints: 0
      }
    };
    
    setStudents([...students, newStudentObj]);
    setNewStudent({
      name: '',
      age: '',
      grade: '',
      avatar: '👶'
    });
    setShowAddForm(false);
  };
  
  const handleUpdateProgress = (studentId, field, value) => {
    const updatedStudents = students.map(student => {
      if (student.id === studentId) {
        return {
          ...student,
          progress: {
            ...student.progress,
            [field]: parseInt(value)
          }
        };
      }
      return student;
    });
    
    setStudents(updatedStudents);
  };
  
  const calculateTotalPoints = (progress) => {
    // Point values for different activities
    const pointValues = {
      storiesRead: 30,
      quizzesCompleted: 25,
      flashcardsMastered: 5,
      puzzlesSolved: 20
    };
    
    let total = 0;
    for (const [key, value] of Object.entries(progress)) {
      if (key !== 'totalPoints') {
        total += value * (pointValues[key] || 0);
      }
    }
    
    return total;
  };
  
  const updateTotalPoints = () => {
    const updatedStudents = students.map(student => ({
      ...student,
      progress: {
        ...student.progress,
        totalPoints: calculateTotalPoints(student.progress)
      }
    }));
    
    setStudents(updatedStudents);
  };
  
  // Award badges based on progress
  const getBadges = (progress) => {
    const badges = [];
    
    if (progress.storiesRead >= 5) badges.push({ name: 'Bookworm', icon: '📚' });
    if (progress.quizzesCompleted >= 3) badges.push({ name: 'Quiz Master', icon: '🏆' });
    if (progress.flashcardsMastered >= 15) badges.push({ name: 'Vocabulary Wizard', icon: '🔤' });
    if (progress.puzzlesSolved >= 3) badges.push({ name: 'Puzzle Solver', icon: '🧩' });
    if (progress.totalPoints >= 300) badges.push({ name: 'Star Student', icon: '⭐' });
    
    return badges;
  };
  
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold mb-4">Student Progress Tracker</h3>
      
      <div className="flex justify-between items-center mb-6">
        <p className="text-gray-600">{students.length} Students</p>
        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Add Student
          </button>
        )}
      </div>
      
      {showAddForm && (
        <div className="bg-gray-50 p-4 rounded mb-6 border">
          <h4 className="font-bold mb-3">Add New Student</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1">Student Name*</label>
              <input
                type="text"
                value={newStudent.name}
                onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                className="w-full p-2 border rounded"
                placeholder="Enter student name"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Age*</label>
              <input
                type="number"
                value={newStudent.age}
                onChange={(e) => setNewStudent({...newStudent, age: e.target.value})}
                className="w-full p-2 border rounded"
                min="3"
                max="12"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Grade*</label>
              <select
                value={newStudent.grade}
                onChange={(e) => setNewStudent({...newStudent, grade: e.target.value})}
                className="w-full p-2 border rounded"
              >
                <option value="">Select grade</option>
                <option value="Preschool">Preschool</option>
                <option value="Kindergarten">Kindergarten</option>
                <option value="1st Grade">1st Grade</option>
                <option value="2nd Grade">2nd Grade</option>
                <option value="3rd Grade">3rd Grade</option>
                <option value="4th Grade">4th Grade</option>
                <option value="5th Grade">5th Grade</option>
                <option value="6th Grade">6th Grade</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Avatar</label>
              <div className="flex flex-wrap gap-2">
                {avatarOptions.map((avatar, index) => (
                  <span
                    key={index}
                    onClick={() => setNewStudent({...newStudent, avatar})}
                    className={`text-2xl cursor-pointer p-1 rounded ${
                      newStudent.avatar === avatar ? 'bg-blue-100 border border-blue-300' : ''
                    }`}
                  >
                    {avatar}
                  </span>
                ))}
              </div>
            </div>
          </div>
          
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1 border rounded"
            >
              Cancel
            </button>
            <button
              onClick={handleAddStudent}
              className="px-3 py-1 bg-green-600 text-white rounded"
            >
              Add Student
            </button>
          </div>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {students.map(student => (
          <div 
            key={student.id}
            onClick={() => setSelectedStudent(student.id === selectedStudent ? null : student.id)}
            className={`border rounded-lg p-4 cursor-pointer transition-colors ${
              student.id === selectedStudent ? 'bg-blue-50 border-blue-300' : 'hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">{student.avatar}</span>
              <div>
                <h4 className="font-bold">{student.name}</h4>
                <p className="text-sm text-gray-600">
                  {student.age} years • {student.grade}
                </p>
              </div>
              <div className="ml-auto text-right">
                <div className="text-xl font-bold">{student.progress.totalPoints}</div>
                <div className="text-xs text-gray-500">points</div>
              </div>
            </div>
            
            {student.id === selectedStudent && (
              <div className="mt-4">
                <div className="mb-4">
                  <h5 className="font-medium mb-2">Progress</h5>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-600">Stories Read</label>
                      <input
                        type="number"
                        value={student.progress.storiesRead}
                        onChange={(e) => handleUpdateProgress(student.id, 'storiesRead', e.target.value)}
                        min="0"
                        className="w-full p-1 border rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600">Quizzes Completed</label>
                      <input
                        type="number"
                        value={student.progress.quizzesCompleted}
                        onChange={(e) => handleUpdateProgress(student.id, 'quizzesCompleted', e.target.value)}
                        min="0"
                        className="w-full p-1 border rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600">Flashcards Mastered</label>
                      <input
                        type="number"
                        value={student.progress.flashcardsMastered}
                        onChange={(e) => handleUpdateProgress(student.id, 'flashcardsMastered', e.target.value)}
                        min="0"
                        className="w-full p-1 border rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600">Puzzles Solved</label>
                      <input
                        type="number"
                        value={student.progress.puzzlesSolved}
                        onChange={(e) => handleUpdateProgress(student.id, 'puzzlesSolved', e.target.value)}
                        min="0"
                        className="w-full p-1 border rounded text-sm"
                      />
                    </div>
                  </div>
                  <button
                    onClick={updateTotalPoints}
                    className="w-full mt-3 py-1 bg-blue-600 text-white rounded text-sm"
                  >
                    Update Points
                  </button>
                </div>
                
                <div>
                  <h5 className="font-medium mb-2">Badges Earned</h5>
                  <div className="flex flex-wrap gap-2">
                    {getBadges(student.progress).map((badge, index) => (
                      <div key={index} className="flex items-center gap-1 bg-yellow-50 border border-yellow-200 rounded px-2 py-1">
                        <span className="text-xl">{badge.icon}</span>
                        <span className="text-xs font-medium">{badge.name}</span>
                      </div>
                    ))}
                    {getBadges(student.progress).length === 0 && (
                      <p className="text-sm text-gray-500 italic">No badges earned yet.</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      
      {students.length > 0 && (
        <div>
          <h4 className="font-medium mb-3">Class Progress Overview</h4>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse border">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border p-2 text-left">Student</th>
                  <th className="border p-2 text-center">Stories</th>
                  <th className="border p-2 text-center">Quizzes</th>
                  <th className="border p-2 text-center">Flashcards</th>
                  <th className="border p-2 text-center">Puzzles</th>
                  <th className="border p-2 text-center">Total Points</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => (
                  <tr key={student.id}>
                    <td className="border p-2">
                      <div className="flex items-center gap-2">
                        <span>{student.avatar}</span>
                        <span>{student.name}</span>
                      </div>
                    </td>
                    <td className="border p-2 text-center">{student.progress.storiesRead}</td>
                    <td className="border p-2 text-center">{student.progress.quizzesCompleted}</td>
                    <td className="border p-2 text-center">{student.progress.flashcardsMastered}</td>
                    <td className="border p-2 text-center">{student.progress.puzzlesSolved}</td>
                    <td className="border p-2 text-center font-bold">{student.progress.totalPoints}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentProgressTracker;
