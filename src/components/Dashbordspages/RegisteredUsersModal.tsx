import React, { useState, useEffect } from 'react';
import { X, Users, AlertCircle } from 'lucide-react';

interface RegisteredUser {
  userId: number;
  name: string;
  email: string;
  phone: string;
  paymentStatus: string;
}

interface RegisteredUsersModalProps {
  examId: string;
  examTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

const RegisteredUsersModal: React.FC<RegisteredUsersModalProps> = ({
  examId,
  examTitle,
  isOpen,
  onClose,
}) => {
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const fetchRegisteredUsers = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `http://localhost:9595/api/exam-registration/users?examId=${examId}`,
          {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
          }
        );
        if (!response.ok) {
          throw new Error(`Failed to fetch registered users: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        console.log('Registered users data:', data); // Debug log
        setRegisteredUsers(data);
      } catch (err) {
        console.error('Error fetching registered users:', err);
        setError(err instanceof Error ? err.message : 'Failed to load registered users');
      } finally {
        setIsLoading(false);
      }
    };

    fetchRegisteredUsers();
  }, [examId, isOpen]);

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Registered Users</h2>
                <p className="text-blue-100 mt-1">{examTitle}</p>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:text-gray-300 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
          </div>

          <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Loading registered users...</span>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Error</h3>
                <p className="text-gray-500">{error}</p>
              </div>
            ) : registeredUsers.length > 0 ? (
              <div>
                <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-semibold text-blue-800 mb-2">Summary</h3>
                  <p className="text-blue-700">
                    Total Registered: <span className="font-bold">{registeredUsers.length}</span>
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-700">User ID</th>
                        <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-700">Name</th>
                        <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-700">Email</th>
                        <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-700">Phone</th>
                        <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-700">Payment Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registeredUsers.map((user, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="border border-gray-300 px-4 py-3 text-sm">{user.userId}</td>
                          <td className="border border-gray-300 px-4 py-3 text-sm">{user.name}</td>
                          <td className="border border-gray-300 px-4 py-3 text-sm">{user.email}</td>
                          <td className="border border-gray-300 px-4 py-3 text-sm">{user.phone}</td>
                          <td className="border border-gray-300 px-4 py-3 text-sm">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                user.paymentStatus === 'SUCCESS'
                                  ? 'bg-green-100 text-green-800'
                                  : user.paymentStatus === 'PENDING'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : user.paymentStatus === 'FAILED' || user.paymentStatus === 'USER_DROPPED'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {user.paymentStatus || 'N/A'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Registered Users</h3>
                <p className="text-gray-500">No users have registered for this exam yet.</p>
              </div>
            )}
          </div>

          <div className="bg-gray-50 px-6 py-4 border-t">
            <div className="flex justify-end">
              <button
                onClick={onClose}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RegisteredUsersModal;