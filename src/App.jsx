import React, { useState } from 'react';

// Main App component
export default function App() {
  const [employees, setEmployees] = useState([
    { id: 1, name: 'John Doe', email: 'john.doe@example.com', role: 'Software Engineer' },
    { id: 2, name: 'Jane Smith', email: 'jane.smith@example.com', role: 'Project Manager' },
    { id: 3, name: 'Sam Wilson', email: 'sam.wilson@example.com', role: 'UX Designer' },
  ]);

  const [isFormVisible, setIsFormVisible] = useState(false);
  const [currentEmployee, setCurrentEmployee] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', role: '' });
  const [notification, setNotification] = useState({ message: '', type: '', visible: false });

  // State for the LLM-powered features
  const [isDrafting, setIsDrafting] = useState(false);
  const [isGeneratingNotice, setIsGeneratingNotice] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState('');

  // Handle input changes in the form
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle form submission (Add/Edit)
  const handleSubmit = (e) => {
    e.preventDefault();
    if (currentEmployee) {
      setEmployees(
        employees.map((emp) =>
          emp.id === currentEmployee.id ? { ...formData, id: currentEmployee.id } : emp
        )
      );
      setNotification({
        message: 'Employee updated successfully!',
        type: 'success',
        visible: true,
      });
      setCurrentEmployee(null);
    } else {
      const newEmployee = { ...formData, id: employees.length + 1 };
      setEmployees([...employees, newEmployee]);
      setNotification({
        message: 'New employee added successfully!',
        type: 'success',
        visible: true,
      });
    }
    setFormData({ name: '', email: '', role: '' });
    setIsFormVisible(false);
    setTimeout(() => setNotification({ ...notification, visible: false }), 3000);
  };

  const handleDelete = (id) => {
    setEmployees(employees.filter((emp) => emp.id !== id));
    setNotification({
      message: 'Employee deleted successfully!',
      type: 'error',
      visible: true,
    });
    setTimeout(() => setNotification({ ...notification, visible: false }), 3000);
  };

  const handleEdit = (employee) => {
    setCurrentEmployee(employee);
    setFormData(employee);
    setIsFormVisible(true);
  };

  const handleCancel = () => {
    setIsFormVisible(false);
    setCurrentEmployee(null);
    setFormData({ name: '', email: '', role: '' });
  };

  const sendMessageToEmployee = (employeeName) => {
    setNotification({
      message: `Simulating message sent to ${employeeName}.`,
      type: 'info',
      visible: true,
    });
    setTimeout(() => setNotification({ ...notification, visible: false }), 3000);
  };

  const sendNoticeToAll = () => {
    setNotification({
      message: 'Simulating notice sent to all employees.',
      type: 'info',
      visible: true,
    });
    setTimeout(() => setNotification({ ...notification, visible: false }), 3000);
  };

  // --- Gemini API Integration ---
  const generateWelcomeEmail = async (name, role) => {
    setIsDrafting(true);
    setModalContent('');
    setModalVisible(true);
    
    // Construct the prompt for Gemini API
    const systemPrompt = "Act as a helpful HR assistant. Draft a welcoming email for a new employee. The email should be professional, friendly, and include a warm welcome to the team.";
    const userQuery = `Draft a welcome email for a new employee named ${name} who is joining as a ${role}.`;
    
    const apiKey = ""; 
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

    const payload = {
        contents: [{ parts: [{ text: userQuery }] }],
        systemInstruction: {
            parts: [{ text: systemPrompt }]
        },
    };

    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`API call failed with status: ${response.status}`);
        }

        const result = await response.json();
        const generatedText = result.candidates?.[0]?.content?.parts?.[0]?.text || "Failed to generate content.";
        setModalContent(generatedText);
    } catch (error) {
        console.error("Error generating welcome email:", error);
        setModalContent("Sorry, an error occurred while generating the email draft. Please try again.");
    } finally {
        setIsDrafting(false);
    }
  };

  const generateTeamNotice = async () => {
    setIsGeneratingNotice(true);
    setModalContent('');
    setModalVisible(true);
    
    // Construct the prompt with all employee names and roles
    const employeeList = employees.map(emp => `${emp.name} (${emp.role})`).join(', ');
    const systemPrompt = "Act as a company leader. Generate a concise and uplifting internal notice for all employees. The notice should be motivational and acknowledge the team's hard work.";
    const userQuery = `Write a short company-wide notice for the team. The current team members are: ${employeeList}. The notice should be positive and encouraging.`;

    const apiKey = ""; 
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

    const payload = {
        contents: [{ parts: [{ text: userQuery }] }],
        systemInstruction: {
            parts: [{ text: systemPrompt }]
        },
    };

    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`API call failed with status: ${response.status}`);
        }

        const result = await response.json();
        const generatedText = result.candidates?.[0]?.content?.parts?.[0]?.text || "Failed to generate content.";
        setModalContent(generatedText);
    } catch (error) {
        console.error("Error generating team notice:", error);
        setModalContent("Sorry, an error occurred while generating the notice. Please try again.");
    } finally {
        setIsGeneratingNotice(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans antialiased">
      {/* Notification Toast */}
      {notification.visible && (
        <div
          className={`fixed top-4 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full text-white shadow-lg transition-opacity duration-300 ${
            notification.type === 'success' ? 'bg-green-500' :
            notification.type === 'error' ? 'bg-red-500' :
            'bg-blue-500'
          }`}
        >
          {notification.message}
        </div>
      )}

      {/* Modal for AI-generated content */}
      {modalVisible && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-2xl w-full">
            <h3 className="text-xl font-bold mb-4">AI Generated Content</h3>
            {isDrafting || isGeneratingNotice ? (
              <div className="flex justify-center items-center h-48">
                <svg className="animate-spin -ml-1 mr-3 h-8 w-8 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Generating content...</span>
              </div>
            ) : (
              <p className="whitespace-pre-wrap text-gray-700">{modalContent}</p>
            )}
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setModalVisible(false)}
                className="px-6 py-2 text-sm font-medium bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="mb-8">
        <h1 className="text-4xl md:text-5xl font-extrabold text-center text-gray-800 tracking-tight">
          Employee Management
        </h1>
      </header>
      
      <main className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
          <h2 className="text-2xl font-bold text-gray-700">Employee List</h2>
          <div className="flex space-x-4">
            <button
              onClick={generateTeamNotice}
              className="px-6 py-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
            >
              ✨ Generate Notice
            </button>
            <button
              onClick={sendNoticeToAll}
              className="px-6 py-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
            >
              Simulate Notice to All
            </button>
            <button
              onClick={() => setIsFormVisible(true)}
              className="px-6 py-3 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50"
            >
              Add New Employee
            </button>
          </div>
        </div>

        {isFormVisible && (
          <div className="bg-white p-8 rounded-2xl shadow-xl mb-8">
            <h3 className="text-xl font-bold text-gray-700 mb-4">
              {currentEmployee ? 'Edit Employee' : 'Add New Employee'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    id="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    id="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                    Role
                  </label>
                  <input
                    type="text"
                    name="role"
                    id="role"
                    value={formData.role}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>
              <div className="flex justify-between">
                <button
                    type="button"
                    onClick={() => generateWelcomeEmail(formData.name, formData.role)}
                    disabled={isDrafting || !formData.name || !formData.role}
                    className={`px-6 py-2 text-sm font-medium text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500
                        ${isDrafting || !formData.name || !formData.role ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}
                >
                    ✨ Draft Welcome Email
                </button>
                <div className="flex space-x-4">
                    <button
                        type="button"
                        onClick={handleCancel}
                        className="px-6 py-2 text-sm font-medium text-gray-700 rounded-lg border border-gray-300 hover:bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="px-6 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        {currentEmployee ? 'Update Employee' : 'Add Employee'}
                    </button>
                </div>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Communication</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {employees.length > 0 ? (
                employees.map((employee) => (
                  <tr key={employee.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{employee.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{employee.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{employee.role}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleEdit(employee)}
                        className="text-indigo-600 hover:text-indigo-900 mr-4 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(employee.id)}
                        className="text-red-600 hover:text-red-900 transition-colors"
                      >
                        Delete
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => sendMessageToEmployee(employee.name)}
                        className="text-blue-600 hover:text-blue-900 transition-colors"
                      >
                        Simulate Message
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-500">
                    No employees found. Add a new one to get started!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
