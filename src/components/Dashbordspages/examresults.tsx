import React, { useState, useEffect, useMemo } from 'react';

// Backend data interfaces
interface UserExamResult {
  examTitle: string;
  subject: string;
  date: string;
  time: string;
  percentage: number | null;
  certificateUrl: string | null;
}

interface RegisteredExam {
  examId: string;
  examTitle: string;
  subject: string;
  date: string;
  time: string;
  status: string;
}

interface ExamResult {
  id: string;
  examName: string;
  subject: string;
  examType: string;
  createdBy: string;
  duration: string;
  score: string;
  percentage: number;
  date: string;
  status: 'completed' | 'pending';
  certificateUrl?: string | null;
}

interface ExamResultsPageProps {
  userType: 'student' | 'admin' | 'school' | 'sales';
}

// Function to get logged-in user data from localStorage or sessionStorage
const getLoggedInUser = () => {
  const userData = localStorage.getItem("user") || sessionStorage.getItem("user");
  if (userData) {
    try {
      const user = JSON.parse(userData);
      return user;
    } catch (err) {
      console.error("Error parsing user data:", err);
      return null;
    }
  }
  return null;
};

// Function to calculate grade from percentage
const calculateGrade = (percentage: number): string => {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 50) return "C";
  return "F";
};

// Utility to add timeout to fetch requests
const fetchWithTimeout = async (url: string, options: RequestInit, timeout = 10000) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
};

const ExamResultsPage: React.FC<ExamResultsPageProps> = ({ userType = 'student' }) => {
  const [results, setResults] = useState<ExamResult[]>([]);
  const [registeredExams, setRegisteredExams] = useState<RegisteredExam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Memoize loggedInUser to prevent unnecessary re-renders
  const loggedInUser = useMemo(() => getLoggedInUser(), []);

  // Fetch data (exam results and registered exams)
  useEffect(() => {
    const fetchData = async () => {
      if (userType !== 'student') {
        setResults([]);
        setRegisteredExams([]);
        setLoading(false);
        return;
      }

      if (!loggedInUser || !loggedInUser.id) {
        setError("User not logged in or missing user ID");
        setLoading(false);
        return;
      }

      console.log("Logged in user ID:", loggedInUser.id); // Debug log

      try {
        setLoading(true);
        setError(null);

        // Fetch exam results
        let examResults: UserExamResult[] = [];
        try {
          const examResultsResponse = await fetchWithTimeout(
            `http://localhost:9595/api/users/${loggedInUser.id}/exam-results`,
            {
              method: "GET",
              headers: { "Content-Type": "application/json" },
            },
            10000
          );
          if (!examResultsResponse.ok) {
            console.error(`Exam results fetch failed: ${examResultsResponse.status} ${examResultsResponse.statusText}`);
          } else {
            examResults = await examResultsResponse.json();
            console.log("Exam results data:", examResults); // Debug log
          }
        } catch (err) {
          console.error("Exam results fetch error:", err);
        }

        // Fetch registered exams
        let registeredExamsData: { examId: string; title: string; subject: string; date: string; paymentStatus: string | null }[] = [];
        try {
          const registeredExamsResponse = await fetchWithTimeout(
            `http://localhost:9595/api/exam-registration/full-list?userId=${loggedInUser.id}`,
            {
              method: "GET",
              headers: { "Content-Type": "application/json" },
            },
            10000
          );
          if (!registeredExamsResponse.ok) {
            console.error(`Registered exams fetch failed: ${registeredExamsResponse.status} ${registeredExamsResponse.statusText}`);
          } else {
            registeredExamsData = await registeredExamsResponse.json();
            console.log("Registered exams data:", registeredExamsData); // Debug log
          }
        } catch (err) {
          console.error("Registered exams fetch error:", err);
        }

        // Transform exam results
        const transformedResults: ExamResult[] = examResults.map((result, index) => ({
          id: `${index + 1}`,
          examName: result.examTitle,
          subject: result.subject,
          examType: "Objective",
          createdBy: "System",
          duration: result.time || "60 MIN",
          score: result.percentage ? `${result.percentage}/100` : "N/A",
          percentage: result.percentage || 0,
          date: result.date,
          status: 'completed' as const,
          certificateUrl: result.certificateUrl,
        }));

        // Transform and deduplicate registered exams
        const uniqueRegisteredExams = Array.from(
          new Map(
            registeredExamsData.map((exam) => [
              `${exam.examId}-${exam.title}-${exam.date}-${exam.paymentStatus}`,
              exam,
            ])
          ).values()
        );

        const transformedRegisteredExams: RegisteredExam[] = uniqueRegisteredExams.map((exam) => ({
          examId: exam.examId,
          examTitle: exam.title,
          subject: exam.subject,
          date: exam.date,
          time: "N/A",
          status: exam.paymentStatus || "UNKNOWN",
        }));

        console.log("Transformed registered exams:", transformedRegisteredExams); // Debug log

        setResults(transformedResults);
        setRegisteredExams(transformedRegisteredExams);

        // Set error if no data is available
        if (examResults.length === 0 && registeredExamsData.length === 0) {
          setError("No data available from both exam results and registered exams");
        } else if (registeredExamsData.length === 0) {
          setError("No registered exams available");
        }

      } catch (err) {
        console.error("General fetch error:", err);
        setError(err instanceof Error ? err.message : "Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userType, loggedInUser]);

  // Calculate statistics from results
  const totalExams = results.length;
  const averageScore = totalExams > 0
    ? Math.round(results.reduce((acc, curr) => acc + curr.percentage, 0) / totalExams)
    : 0;
  const bestScore = totalExams > 0
    ? Math.max(...results.map(result => result.percentage))
    : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading exam results...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 mb-4">
          <svg className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Results</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="p-3 sm:p-4 md:p-6">
        {/* Statistics Cards */}
        <div className="mb-4 md:mb-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
          <div className="bg-white p-4 md:p-6 rounded-lg shadow-sm border border-gray-100">
            <h3 className="text-sm font-medium text-gray-500 mb-1">Total Exams</h3>
            <p className="text-2xl font-semibold">{totalExams}</p>
          </div>
          <div className="bg-white p-4 md:p-6 rounded-lg shadow-sm border border-gray-100">
            <h3 className="text-sm font-medium text-gray-500 mb-1">Average Score</h3>
            <p className="text-2xl font-semibold">
              {averageScore}
              <span className="text-sm text-gray-500">%</span>
            </p>
          </div>
          <div className="bg-white p-4 md:p-6 rounded-lg shadow-sm border border-gray-100">
            <h3 className="text-sm font-medium text-gray-500 mb-1">Best Score</h3>
            <p className="text-2xl font-semibold">
              {bestScore}
              <span className="text-sm text-gray-500">%</span>
            </p>
          </div>
        </div>

        {registeredExams.length > 0 ? (
          <div className="mb-6 bg-white p-4 md:p-6 rounded-lg shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold mb-4">Registered Exams</h2>
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead>
                  <tr className="text-left border-b border-gray-200">
                    <th className="px-4 py-2 text-sm text-gray-500 font-medium">Exam Title</th>
                    <th className="px-4 py-2 text-sm text-gray-500 font-medium">Subject</th>
                    <th className="px-4 py-2 text-sm text-gray-500 font-medium">Date</th>
                    <th className="px-4 py-2 text-sm text-gray-500 font-medium">Time</th>
                    <th className="px-4 py-2 text-sm text-gray-500 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {registeredExams.map((exam, idx) => (
                    <tr key={`${exam.examId}-${idx}`} className="border-b border-gray-100">
                      <td className="px-4 py-2 text-sm">{exam.examTitle}</td>
                      <td className="px-4 py-2 text-sm">{exam.subject}</td>
                      <td className="px-4 py-2 text-sm">{new Date(exam.date).toLocaleDateString()}</td>
                      <td className="px-4 py-2 text-sm">{exam.time}</td>
                      <td className="px-4 py-2 text-sm capitalize">
                        <span
                          className={`text-xs font-medium px-2 py-1 rounded-full ${
                            exam.status === 'SUCCESS'
                              ? 'bg-green-100 text-green-700'
                              : exam.status === 'PENDING'
                              ? 'bg-yellow-100 text-yellow-700'
                              : exam.status === 'FAILED' || exam.status === 'USER_DROPPED'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {exam.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="mb-6 bg-white p-4 md:p-6 rounded-lg shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold mb-4">Registered Exams</h2>
            <p className="text-gray-600">No registered exams available.</p>
          </div>
        )}

        {results.length > 0 ? (
          <div className="mb-6 bg-white p-4 md:p-6 rounded-lg shadow-sm border border-gray-100">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 sm:gap-0">
              <h2 className="text-lg font-semibold">Exam Results</h2>
            </div>

            <div className="hidden md:block overflow-x-auto -mx-3 sm:mx-0">
              <table className="w-full table-auto min-w-full">
                <thead>
                  <tr className="text-left border-b border-gray-200">
                    <th className="px-4 py-3 text-sm font-medium text-gray-500">Exam Name</th>
                    <th className="px-4 py-3 text-sm font-medium text-gray-500">Subject</th>
                    <th className="px-4 py-3 text-sm font-medium text-gray-500">Date</th>
                    <th className="px-4 py-3 text-sm font-medium text-gray-500">Score</th>
                    <th className="px-4 py-3 text-sm font-medium text-gray-500">Grade</th>
                    <th className="px-4 py-3 text-sm font-medium text-gray-500">Certificate</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((result) => (
                    <tr key={result.id} className="border-b border-gray-100">
                      <td className="px-4 py-3 text-sm font-medium">{result.examName}</td>
                      <td className="px-4 py-3 text-sm">{result.subject}</td>
                      <td className="px-4 py-3 text-sm">{new Date(result.date).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-sm">
                        <span
                          className={`font-semibold ${
                            result.percentage >= 80 ? 'text-green-600' : result.percentage >= 60 ? 'text-yellow-600' : 'text-red-600'
                          }`}
                        >
                          {result.percentage}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            result.percentage >= 80 ? 'bg-green-100 text-green-800' : result.percentage >= 60 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {calculateGrade(result.percentage)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {result.certificateUrl ? (
                          <a
                            href={result.certificateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1 bg-blue-50 text-blue-600 rounded-md text-xs font-medium hover:bg-blue-100"
                          >
                            Download
                          </a>
                        ) : (
                          <span className="text-gray-400 text-xs">Not Available</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden space-y-3 mt-4">
              {results.map((result) => (
                <div key={result.id} className="bg-gray-50 p-3 rounded-lg shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium">{result.examName}</h3>
                    <span
                      className={`text-sm font-semibold ${
                        result.percentage >= 80 ? 'text-green-600' : result.percentage >= 60 ? 'text-yellow-600' : 'text-red-600'
                      }`}
                    >
                      {result.percentage}%
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mb-3">
                    <div>
                      <p className="text-gray-500">Subject</p>
                      <p>{result.subject}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Grade</p>
                      <p>{calculateGrade(result.percentage)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Date</p>
                      <p>{new Date(result.date).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Certificate</p>
                      {result.certificateUrl ? (
                        <a
                          href={result.certificateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 text-xs"
                        >
                          Download
                        </a>
                      ) : (
                        <span className="text-gray-400 text-xs">N/A</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mb-6 bg-white p-4 md:p-6 rounded-lg shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold mb-4">Exam Results</h2>
            <p className="text-gray-600">No exam results available.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExamResultsPage;