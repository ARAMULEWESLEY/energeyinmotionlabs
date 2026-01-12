import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { startupsService, Startup } from '../services/startups';
import { CreateStartupDto } from '../services/startups';

export default function FounderDashboard() {
  const [startup, setStartup] = useState<Startup | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState<'pitch' | 'video' | null>(null);
  const [formData, setFormData] = useState<CreateStartupDto>({
    companyName: '',
    description: '',
    industry: '',
    tractionMetrics: '',
  });
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  useEffect(() => {
    loadMyStartup();
  }, []);

  const loadMyStartup = async () => {
    try {
      const data = await startupsService.findMyStartup();
      setStartup(data);
      if (data) {
        setShowForm(false);
      } else {
        setShowForm(true);
      }
    } catch (error: any) {
      if (error.response?.status === 404) {
        setStartup(null);
        setShowForm(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newStartup = await startupsService.create(formData);
      setStartup(newStartup);
      setShowForm(false);
      alert('Startup created successfully!');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create startup');
    }
  };

  const handleFileUpload = async (type: 'pitch' | 'video', file: File) => {
    if (!startup) return;

    setUploading(type);
    try {
      if (type === 'pitch') {
        await startupsService.uploadPitchDeck(startup.id, file);
      } else {
        await startupsService.uploadDemoVideo(startup.id, file);
      }
      await loadMyStartup();
      alert(`${type === 'pitch' ? 'Pitch deck' : 'Demo video'} uploaded successfully!`);
    } catch (error: any) {
      alert(error.response?.data?.message || `Failed to upload ${type}`);
    } finally {
      setUploading(null);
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
        <h1 className="text-3xl font-bold text-gray-900">My Startup</h1>
        <p className="mt-2 text-gray-600">Manage your startup profile and demo submission</p>
      </div>

      {showForm ? (
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-semibold mb-6">Create Your Startup Profile</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company Name *
              </label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                required
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Industry *
              </label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                value={formData.industry}
                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Traction Metrics
              </label>
              <textarea
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                value={formData.tractionMetrics}
                onChange={(e) => setFormData({ ...formData, tractionMetrics: e.target.value })}
                placeholder="Revenue, users, growth metrics, etc."
              />
            </div>

            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
            >
              Create Startup Profile
            </button>
          </form>
        </div>
      ) : startup ? (
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">{startup.companyName}</h2>
              <p className="text-gray-600 mt-1">{startup.industry}</p>
            </div>
            <span className={`px-3 py-1 text-sm font-medium rounded ${getStatusBadge(startup.status)}`}>
              {startup.status}
            </span>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2">Description</h3>
            <p className="text-gray-700">{startup.description}</p>
          </div>

          {startup.tractionMetrics && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-2">Traction Metrics</h3>
              <p className="text-gray-700 whitespace-pre-wrap">{startup.tractionMetrics}</p>
            </div>
          )}

          <div className="space-y-4 mb-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">Pitch Deck</h3>
              {startup.pitchDeckUrl ? (
                <div>
                  <a
                    href={`${API_URL}${startup.pitchDeckUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 underline mr-4"
                  >
                    View Current Pitch Deck
                  </a>
                  <label className="inline-block">
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload('pitch', file);
                      }}
                      disabled={uploading === 'pitch'}
                    />
                    <span className="text-sm text-blue-600 hover:text-blue-800 cursor-pointer underline">
                      {uploading === 'pitch' ? 'Uploading...' : 'Replace'}
                    </span>
                  </label>
                </div>
              ) : (
                <label className="block">
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload('pitch', file);
                    }}
                    disabled={uploading === 'pitch'}
                  />
                  <span className="inline-block bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 cursor-pointer">
                    {uploading === 'pitch' ? 'Uploading...' : 'Upload Pitch Deck (PDF)'}
                  </span>
                </label>
              )}
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Demo Video</h3>
              {startup.demoVideoUrl ? (
                <div>
                  <video
                    src={`${API_URL}${startup.demoVideoUrl}`}
                    controls
                    className="w-full max-w-md rounded-lg mb-2"
                  >
                    Your browser does not support the video tag.
                  </video>
                  <label className="block">
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload('video', file);
                      }}
                      disabled={uploading === 'video'}
                    />
                    <span className="text-sm text-blue-600 hover:text-blue-800 cursor-pointer underline">
                      {uploading === 'video' ? 'Uploading...' : 'Replace Video'}
                    </span>
                  </label>
                </div>
              ) : (
                <label className="block">
                  <input
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload('video', file);
                    }}
                    disabled={uploading === 'video'}
                  />
                  <span className="inline-block bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 cursor-pointer">
                    {uploading === 'video' ? 'Uploading...' : 'Upload Demo Video'}
                  </span>
                </label>
              )}
            </div>
          </div>

          <div className="text-sm text-gray-500 mt-6">
            Status: {startup.status === 'PENDING' && 'Your demo is under review by our team.'}
            {startup.status === 'APPROVED' && 'Your demo has been approved and is visible on the Demo Floor!'}
            {startup.status === 'REJECTED' && 'Your demo was not approved. Please review and resubmit.'}
          </div>

          {startup.status === 'APPROVED' && (
            <div className="mt-4">
              <Link
                to={`/startup/${startup.id}`}
                className="text-blue-600 hover:text-blue-800 underline"
              >
                View on Demo Floor →
              </Link>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

