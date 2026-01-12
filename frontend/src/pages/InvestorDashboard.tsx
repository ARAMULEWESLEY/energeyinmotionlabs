import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { interestsService, Interest } from '../services/interests';

export default function InvestorDashboard() {
  const [interests, setInterests] = useState<Interest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInterests();
  }, []);

  const loadInterests = async () => {
    try {
      const data = await interestsService.getMyInterests();
      setInterests(data);
    } catch (error) {
      console.error('Failed to load interests:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Investor Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Your private investment interests. Browse the{' '}
          <Link to="/" className="text-blue-600 hover:text-blue-800 underline">
            Demo Floor
          </Link>{' '}
          to discover more startups.
        </p>
      </div>

      {interests.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-500 mb-4">You haven't expressed interest in any startups yet.</p>
          <Link
            to="/"
            className="inline-block bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
          >
            Browse Demo Floor
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {interests.map((interest) => (
            <div
              key={interest.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <Link
                    to={`/startup/${interest.startupId}`}
                    className="text-xl font-semibold text-gray-900 hover:text-blue-600"
                  >
                    {interest.startup?.companyName}
                  </Link>
                  {interest.startup?.founder && (
                    <p className="text-gray-600 mt-1">
                      Founder: {interest.startup.founder.firstName} {interest.startup.founder.lastName}
                    </p>
                  )}
                  <p className="text-sm text-gray-500 mt-2">
                    Interest expressed: {new Date(interest.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <Link
                  to={`/startup/${interest.startupId}`}
                  className="ml-4 text-blue-600 hover:text-blue-800 underline"
                >
                  View Details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

