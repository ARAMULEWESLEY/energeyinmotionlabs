import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { startupsService, Startup } from '../services/startups';
import { interestsService } from '../services/interests';
import { authService } from '../services/auth';

export default function StartupDetail() {
  const { id } = useParams<{ id: string }>();
  const [startup, setStartup] = useState<Startup | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasInterest, setHasInterest] = useState(false);
  const [loadingInterest, setLoadingInterest] = useState(false);
  const user = authService.getCurrentUser();
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  useEffect(() => {
    if (id) {
      loadStartup();
      checkInterest();
    }
  }, [id]);

  const loadStartup = async () => {
    try {
      const data = await startupsService.findOne(id!);
      setStartup(data);
    } catch (error) {
      console.error('Failed to load startup:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkInterest = async () => {
    if (user?.role !== 'INVESTOR') return;

    try {
      const interests = await interestsService.getMyInterests();
      setHasInterest(interests.some((i) => i.startupId === id));
    } catch (error) {
      console.error('Failed to check interest:', error);
    }
  };

  const handleInterestToggle = async () => {
    if (!id || user?.role !== 'INVESTOR') return;

    setLoadingInterest(true);
    try {
      if (hasInterest) {
        await interestsService.removeInterest(id);
        setHasInterest(false);
      } else {
        await interestsService.createInterest(id);
        setHasInterest(true);
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update interest');
    } finally {
      setLoadingInterest(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  if (!startup) {
    return <div className="text-center py-12">Startup not found</div>;
  }

  const getStatusBadge = (status: string) => {
    const badges = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      APPROVED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
    };
    return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{startup.companyName}</h1>
            <p className="text-gray-600 mt-2">{startup.industry}</p>
          </div>
          <span className={`px-3 py-1 text-sm font-medium rounded ${getStatusBadge(startup.status)}`}>
            {startup.status}
          </span>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Description</h2>
          <p className="text-gray-700">{startup.description}</p>
        </div>

        {startup.tractionMetrics && (
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Traction Metrics</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{startup.tractionMetrics}</p>
          </div>
        )}

        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Founder</h2>
          <p className="text-gray-700">
            {startup.founder.firstName} {startup.founder.lastName}
          </p>
        </div>

        {startup.pitchDeckUrl && (
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Pitch Deck</h2>
            <a
              href={`${API_URL}${startup.pitchDeckUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 underline"
            >
              View Pitch Deck (PDF)
            </a>
          </div>
        )}

        {startup.demoVideoUrl && (
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Demo Video</h2>
            <video
              src={`${API_URL}${startup.demoVideoUrl}`}
              controls
              className="w-full rounded-lg"
            >
              Your browser does not support the video tag.
            </video>
          </div>
        )}

        {user?.role === 'INVESTOR' && startup.status === 'APPROVED' && (
          <div className="mt-6 pt-6 border-t">
            <button
              onClick={handleInterestToggle}
              disabled={loadingInterest}
              className={`px-6 py-2 rounded-md font-medium ${
                hasInterest
                  ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {loadingInterest ? 'Loading...' : hasInterest ? 'Remove Interest' : 'Express Interest'}
            </button>
          </div>
        )}

        <div className="mt-6 pt-6 border-t">
          <Link to="/" className="text-blue-600 hover:text-blue-800">
            ← Back to Demo Floor
          </Link>
        </div>
      </div>
    </div>
  );
}

