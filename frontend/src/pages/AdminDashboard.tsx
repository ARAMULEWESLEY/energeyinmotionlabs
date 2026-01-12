import { useEffect, useState } from 'react';
import { startupsService, Startup } from '../services/startups';
import { interestsService } from '../services/interests';

type DemoStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export default function AdminDashboard() {
  const [startups, setStartups] = useState<Startup[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [aggregateInterests, setAggregateInterests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [startupsData, analyticsData, interestsData] = await Promise.all([
        startupsService.findAll(),
        startupsService.getAnalytics(),
        interestsService.getAggregateInterest(),
      ]);
      setStartups(startupsData);
      setAnalytics(analyticsData);
      setAggregateInterests(interestsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, status: DemoStatus) => {
    setUpdating(id);
    try {
      await startupsService.updateStatus(id, status);
      await loadData();
      alert('Status updated successfully!');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdating(null);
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
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-2 text-gray-600">Manage demos, view analytics, and curate the platform</p>
      </div>

      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Total Demos</h3>
            <p className="text-3xl font-bold text-gray-900 mt-2">{analytics.total}</p>
          </div>
          <div className="bg-yellow-50 rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-yellow-700">Pending</h3>
            <p className="text-3xl font-bold text-yellow-900 mt-2">{analytics.pending}</p>
          </div>
          <div className="bg-green-50 rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-green-700">Approved</h3>
            <p className="text-3xl font-bold text-green-900 mt-2">{analytics.approved}</p>
          </div>
          <div className="bg-red-50 rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-red-700">Rejected</h3>
            <p className="text-3xl font-bold text-red-900 mt-2">{analytics.rejected}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Top Interest</h2>
          {aggregateInterests.length === 0 ? (
            <p className="text-gray-500">No interests yet</p>
          ) : (
            <div className="space-y-3">
              {aggregateInterests.slice(0, 5).map((item) => (
                <div key={item.id} className="flex justify-between items-center">
                  <span className="text-gray-700">{item.companyName}</span>
                  <span className="font-semibold text-blue-600">{item.interestCount} interests</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">All Demos</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Industry
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Interests
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {startups.map((startup) => (
                <tr key={startup.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{startup.companyName}</div>
                    <div className="text-sm text-gray-500">{startup.founder.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {startup.industry}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${getStatusBadge(startup.status)}`}>
                      {startup.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {startup._count?.interests || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    {startup.status !== 'APPROVED' && (
                      <button
                        onClick={() => handleStatusChange(startup.id, 'APPROVED')}
                        disabled={updating === startup.id}
                        className="text-green-600 hover:text-green-900"
                      >
                        {updating === startup.id ? 'Updating...' : 'Approve'}
                      </button>
                    )}
                    {startup.status !== 'REJECTED' && (
                      <button
                        onClick={() => handleStatusChange(startup.id, 'REJECTED')}
                        disabled={updating === startup.id}
                        className="text-red-600 hover:text-red-900"
                      >
                        {updating === startup.id ? 'Updating...' : 'Reject'}
                      </button>
                    )}
                    {startup.status !== 'PENDING' && (
                      <button
                        onClick={() => handleStatusChange(startup.id, 'PENDING')}
                        disabled={updating === startup.id}
                        className="text-yellow-600 hover:text-yellow-900"
                      >
                        {updating === startup.id ? 'Updating...' : 'Reset'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

