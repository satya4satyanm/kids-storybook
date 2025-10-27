import React, { useState } from 'react';

const LearningObjectives = ({ storyContent }) => {
  const [objectives, setObjectives] = useState([]);
  const [newObjective, setNewObjective] = useState({
    description: '',
    category: 'literacy',
    ageGroup: '3-5',
    completed: false
  });
  const [editIndex, setEditIndex] = useState(null);
  const [showDetails, setShowDetails] = useState(null);

  const categories = [
    { id: 'literacy', name: 'Literacy', icon: '📚' },
    { id: 'numeracy', name: 'Numeracy', icon: '🔢' },
    { id: 'science', name: 'Science', icon: '🔬' },
    { id: 'social', name: 'Social Skills', icon: '👥' },
    { id: 'creativity', name: 'Creativity', icon: '🎨' },
    { id: 'emotional', name: 'Emotional Intelligence', icon: '❤️' }
  ];

  const ageGroups = [
    { id: '0-2', name: 'Infant (0-2 years)' },
    { id: '3-5', name: 'Preschool (3-5 years)' },
    { id: '6-8', name: 'Early Elementary (6-8 years)' },
    { id: '9-12', name: 'Late Elementary (9-12 years)' }
  ];

  const handleAddObjective = () => {
    if (newObjective.description.trim() === '') return;
    
    if (editIndex !== null) {
      // Update existing objective
      const updatedObjectives = [...objectives];
      updatedObjectives[editIndex] = { ...newObjective };
      setObjectives(updatedObjectives);
      setEditIndex(null);
    } else {
      // Add new objective
      setObjectives([...objectives, { ...newObjective, id: Date.now() }]);
    }
    
    // Reset form
    setNewObjective({
      description: '',
      category: 'literacy',
      ageGroup: '3-5',
      completed: false
    });
  };

  const handleEdit = (index) => {
    setNewObjective({ ...objectives[index] });
    setEditIndex(index);
  };

  const handleDelete = (index) => {
    setObjectives(objectives.filter((_, i) => i !== index));
    if (editIndex === index) {
      setEditIndex(null);
      setNewObjective({
        description: '',
        category: 'literacy',
        ageGroup: '3-5',
        completed: false
      });
    }
  };

  const toggleObjectiveCompletion = (index) => {
    const updatedObjectives = [...objectives];
    updatedObjectives[index].completed = !updatedObjectives[index].completed;
    setObjectives(updatedObjectives);
  };

  const getCategoryIcon = (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.icon : '📝';
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.name : 'Other';
  };

  const getAgeGroupName = (ageGroupId) => {
    const ageGroup = ageGroups.find(ag => ag.id === ageGroupId);
    return ageGroup ? ageGroup.name : 'All Ages';
  };

  const generateSuggestedObjectives = () => {
    // In a real implementation, this would analyze the story content
    // For now, we'll provide generic suggestions based on common children's book objectives
    
    const suggestedObjectives = [
      {
        id: Date.now() + 1,
        description: 'Identify and name the main characters in the story',
        category: 'literacy',
        ageGroup: '3-5',
        completed: false
      },
      {
        id: Date.now() + 2,
        description: 'Retell the story in the correct sequence',
        category: 'literacy',
        ageGroup: '6-8',
        completed: false
      },
      {
        id: Date.now() + 3,
        description: 'Understand and discuss the moral or lesson of the story',
        category: 'emotional',
        ageGroup: '6-8',
        completed: false
      },
      {
        id: Date.now() + 4,
        description: 'Practice counting the animals in the story',
        category: 'numeracy',
        ageGroup: '3-5',
        completed: false
      }
    ];
    
    setObjectives([...objectives, ...suggestedObjectives]);
  };

  const renderObjectiveDetails = (objective, index) => {
    if (showDetails !== index) return null;
    
    return (
      <div className="pl-8 pr-4 py-3 bg-gray-50">
        <p className="mb-2">
          <span className="font-medium">Category:</span> {getCategoryName(objective.category)}
        </p>
        <p className="mb-2">
          <span className="font-medium">Age Group:</span> {getAgeGroupName(objective.ageGroup)}
        </p>
        <p className="mb-4">
          <span className="font-medium">Status:</span> {objective.completed ? 'Complete' : 'Incomplete'}
        </p>
        
        <div className="flex gap-2">
          <button
            onClick={() => handleEdit(index)}
            className="px-3 py-1 bg-blue-100 text-blue-800 rounded text-sm"
          >
            Edit
          </button>
          <button
            onClick={() => handleDelete(index)}
            className="px-3 py-1 bg-red-100 text-red-800 rounded text-sm"
          >
            Delete
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold mb-4">Learning Objectives</h3>
      
      <div className="mb-6">
        <h4 className="font-medium mb-3">Add New Learning Objective</h4>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <input
              type="text"
              value={newObjective.description}
              onChange={(e) => setNewObjective({...newObjective, description: e.target.value})}
              className="w-full p-2 border rounded"
              placeholder="Enter learning objective"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Category</label>
              <select
                value={newObjective.category}
                onChange={(e) => setNewObjective({...newObjective, category: e.target.value})}
                className="w-full p-2 border rounded"
              >
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.icon} {category.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Age Group</label>
              <select
                value={newObjective.ageGroup}
                onChange={(e) => setNewObjective({...newObjective, ageGroup: e.target.value})}
                className="w-full p-2 border rounded"
              >
                {ageGroups.map(ageGroup => (
                  <option key={ageGroup.id} value={ageGroup.id}>
                    {ageGroup.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={handleAddObjective}
              className="px-4 py-2 bg-deepseablue text-white rounded hover:bg-blue-700"
            >
              {editIndex !== null ? 'Update Objective' : 'Add Objective'}
            </button>
            
            <button
              onClick={generateSuggestedObjectives}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Generate Suggestions
            </button>
            
            {editIndex !== null && (
              <button
                onClick={() => {
                  setEditIndex(null);
                  setNewObjective({
                    description: '',
                    category: 'literacy',
                    ageGroup: '3-5',
                    completed: false
                  });
                }}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>
      
      <div>
        <h4 className="font-medium mb-3">Current Learning Objectives</h4>
        
        {objectives.length === 0 ? (
          <p className="text-gray-500 italic">No learning objectives added yet.</p>
        ) : (
          <div className="border rounded overflow-hidden">
            {objectives.map((objective, index) => (
              <div key={objective.id || index}>
                <div 
                  className={`flex items-center px-4 py-3 border-b ${
                    objective.completed ? 'bg-green-50' : ''
                  } ${index === objectives.length - 1 ? 'border-b-0' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={objective.completed}
                    onChange={() => toggleObjectiveCompletion(index)}
                    className="mr-3"
                  />
                  
                  <span className="mr-2">{getCategoryIcon(objective.category)}</span>
                  
                  <span 
                    className={`flex-grow ${objective.completed ? 'line-through text-gray-500' : ''}`}
                  >
                    {objective.description}
                  </span>
                  
                  <button
                    onClick={() => setShowDetails(showDetails === index ? null : index)}
                    className="text-sm text-blue-600"
                  >
                    {showDetails === index ? 'Hide' : 'Details'}
                  </button>
                </div>
                
                {renderObjectiveDetails(objective, index)}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LearningObjectives;
