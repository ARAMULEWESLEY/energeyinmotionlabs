import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { startupsService, Startup } from '../services/startups';
import { authService } from '../services/auth';

export default function DemoFloor() {
  const [startups, setStartups] = useState<Startup[]>([]);
  const [loading, setLoading] = useState(true);
  const user = authService.getCurrentUser();

  useEffect(() => {
    loadStartups();
  }, []);

  const loadStartups = async () => {
    try {
      const data = await startupsService.findAll();
      setStartups(data);
    } catch (error) {
      console.error('Failed to load startups:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      APPROVED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
    };
    return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Demo Floor</h1>
        <p className="mt-2 text-gray-600">
          Browse approved startup demos. {user?.role === 'FOUNDER' && 'Submit your own demo to get started!'}
        </p>
      </div>

      {startups.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <p className="text-gray-500">No demos available yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {startups.map((startup) => (
            <Link
              key={startup.id}
              to={`/startup/${startup.id}`}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6"
            >
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-semibold text-gray-900">{startup.companyName}</h2>
                <span className={`px-2 py-1 text-xs font-medium rounded ${getStatusBadge(startup.status)}`}>
                  {startup.status}
                </span>
              </div>
              <p className="text-gray-600 text-sm mb-4 line-clamp-3">{startup.description}</p>
              <div className="flex items-center justify-between text-sm text-gray-500">
                <span>{startup.industry}</span>
                {startup._count && startup._count.interests > 0 && (
                  <span className="text-blue-600">{startup._count.interests} interests</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

