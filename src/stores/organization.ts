import { defineStore } from 'pinia';
import { AxiosResponse } from 'axios';
import apiClient from 'src/plugins/axios';

export interface Organization {
  id: number;
  planId?: number | null;
  planName?: string | null;
  name: string;
  rut?: string | null;
  email?: string | null;
  phone?: string | null;
  status?: string;
  companiesCount?: number;
  usersCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrganizationPayload {
  id?: number;
  planId?: number | null;
  name: string;
  rut?: string;
  email?: string;
  phone?: string;
  status?: string;
}

interface OrganizationState {
  organizations: Organization[];
}

export const useOrganizationStore = defineStore('organization', {
  state: (): OrganizationState => ({
    organizations: []
  }),

  actions: {
    async getOrganizations() {
      try {
        const response: AxiosResponse<{ data: Organization[]; statusCode: number; send: string }> =
          await apiClient.get('/organizations');
        this.organizations = response.data?.data || [];
        return this.organizations;
      } catch (error) {
        console.error('Error en getOrganizations', error);
        return [];
      }
    },

    async createOrganization(payload: OrganizationPayload) {
      const response: AxiosResponse = await apiClient.post('/organizations', payload);
      return response.data;
    },

    async updateOrganization(id: number, payload: OrganizationPayload) {
      const response: AxiosResponse = await apiClient.put(`/organizations/${id}`, payload);
      return response.data;
    },

    async deleteOrganization(id: number) {
      const response: AxiosResponse = await apiClient.delete(`/organizations/${id}`);
      return response.data;
    }
  }
});
