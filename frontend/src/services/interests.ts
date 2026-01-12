import api from './api';

export interface Interest {
  id: string;
  investorId: string;
  startupId: string;
  startup?: {
    id: string;
    companyName: string;
    founder: {
      firstName: string;
      lastName: string;
    };
  };
  createdAt: string;
}

export const interestsService = {
  async createInterest(startupId: string): Promise<Interest> {
    const response = await api.post(`/interests/startup/${startupId}`);
    return response.data;
  },

  async removeInterest(startupId: string): Promise<void> {
    await api.delete(`/interests/startup/${startupId}`);
  },

  async getMyInterests(): Promise<Interest[]> {
    const response = await api.get('/interests/my-interests');
    return response.data;
  },

  async getStartupInterests(startupId: string) {
    const response = await api.get(`/interests/startup/${startupId}`);
    return response.data;
  },

  async getAggregateInterest() {
    const response = await api.get('/interests/aggregate');
    return response.data;
  },
};

