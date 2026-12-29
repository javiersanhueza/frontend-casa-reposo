import { defineStore } from 'pinia';
import { AxiosResponse } from 'axios';
import apiClient from 'src/plugins/axios';

export interface PlanOrganizationRef {
  id: number;
  name: string;
  rut?: string | null;
  email?: string | null;
  status?: string;
}

export interface Plan {
  id: number;
  name: string;
  code: string;
  description?: string | null;
  priceMonthly: number;
  maxSites?: number | null;
  maxResidents?: number | null;
  isActive: boolean;
  organizationsCount: number;
  organizations: PlanOrganizationRef[];
  createdAt?: string;
  updatedAt?: string;
}

export interface PlanPayload {
  id?: number;
  name: string;
  code?: string;
  description?: string;
  priceMonthly: number;
  maxSites?: number | null;
  maxResidents?: number | null;
  isActive?: boolean;
}

interface PlanState {
  plans: Plan[];
}

export const usePlanStore = defineStore('plan', {
  state: (): PlanState => ({
    plans: []
  }),

  actions: {
    async getPlans(isActive?: boolean) {
      try {
        const query = isActive === undefined ? '' : `?isActive=${isActive}`;
        const response: AxiosResponse<{ data: Plan[]; statusCode: number; send: string }> =
          await apiClient.get(`/plans${query}`);
        this.plans = response.data?.data || [];
        return this.plans;
      } catch (error) {
        console.error('Error en getPlans', error);
        return [];
      }
    },

    async createPlan(payload: PlanPayload) {
      const response: AxiosResponse = await apiClient.post('/plans', payload);
      return response.data;
    },

    async updatePlan(id: number, payload: PlanPayload) {
      const response: AxiosResponse = await apiClient.put(`/plans/${id}`, payload);
      return response.data;
    },

    async togglePlanStatus(id: number) {
      const response: AxiosResponse = await apiClient.patch(`/plans/${id}/toggle`);
      return response.data;
    }
  }
});
