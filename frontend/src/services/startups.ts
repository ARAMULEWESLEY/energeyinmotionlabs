import api from './api';

export interface Startup {
  id: string;
  companyName: string;
  description: string;
  industry: string;
  tractionMetrics?: string;
  pitchDeckUrl?: string;
  demoVideoUrl?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  founderId: string;
  founder: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
  updatedAt: string;
  _count?: {
    interests: number;
  };
}

export interface CreateStartupDto {
  companyName: string;
  description: string;
  industry: string;
  tractionMetrics?: string;
}

export const startupsService = {
  async create(data: CreateStartupDto): Promise<Startup> {
    const response = await api.post('/startups', data);
    return response.data;
  },

  async findAll(): Promise<Startup[]> {
    const response = await api.get('/startups');
    return response.data;
  },

  async findOne(id: string): Promise<Startup> {
    const response = await api.get(`/startups/${id}`);
    return response.data;
  },

  async findMyStartup(): Promise<Startup | null> {
    const response = await api.get('/startups/my-startup');
    return response.data;
  },

  async uploadPitchDeck(id: string, file: File): Promise<Startup> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post(`/startups/${id}/pitch-deck`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async uploadDemoVideo(id: string, file: File): Promise<Startup> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post(`/startups/${id}/demo-video`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async updateStatus(id: string, status: 'PENDING' | 'APPROVED' | 'REJECTED'): Promise<Startup> {
    const response = await api.put(`/startups/${id}/status`, { status });
    return response.data;
  },

  async getAnalytics() {
    const response = await api.get('/startups/analytics');
    return response.data;
  },
};

