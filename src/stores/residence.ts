import { defineStore } from 'pinia';
import { AxiosResponse } from 'axios';

import apiClient from 'src/plugins/axios';
import { Company, NewCompany } from 'src/interfaces/companies/companies.interfaces';

export interface ResidenceTotals {
  residences: number;
  residents: number;
  employees: number;
  admins: number;
}

export interface OrganizationPlanSummary {
  id: number;
  name: string;
  maxSites: number | null;
  maxResidents: number | null;
  sitesUsed: number;
  residentsUsed: number;
}

interface ResidenceState {
  residences: Company[] | null;
  residence: Company | null;
  limit: number;
  offset: number;
  order: string;
  orderBy: string;
  totalPage: number | null;
  searchFilter: string;
  activeOrganizationId: number | null;
  totals: ResidenceTotals;
  currentPlan: OrganizationPlanSummary | null;
}

export const useResidenceStore = defineStore('residence', {
  state: (): ResidenceState => ({
    residences: [],
    residence: null,
    limit: 10,
    offset: 0,
    order: 'ASC',
    orderBy: 'rut',
    totalPage: null,
    searchFilter: '',
    activeOrganizationId: null,
    currentPlan: null,
    totals: {
      residences: 0,
      residents: 0,
      employees: 0,
      admins: 0
    }
  }),

  actions: {
    async getResidencesPagination(params?: { search?: string; organizationId?: number | null }) {
      try {
        if (params?.search !== undefined) {
          this.searchFilter = params.search;
        }
        if (params?.organizationId !== undefined) {
          this.activeOrganizationId = params.organizationId;
        }

        const response: AxiosResponse<{
          data: {
            count: number;
            rows: Company[];
            totals?: ResidenceTotals;
            plan?: OrganizationPlanSummary | null;
          };
          statusCode: number;
          send: string;
        }> = await apiClient.post(
          '/companies/pagination',
          {
            limit: this.limit,
            offset: this.offset,
            order: this.order,
            orderBy: this.orderBy,
            search: this.searchFilter,
            ...(this.activeOrganizationId ? { organizationId: this.activeOrganizationId } : {})
          }
        );

        const count = response.data.data.count;
        this.residences = response.data.data.rows;
        this.totalPage = count / this.limit < 1 ? 1 : Math.ceil(count / this.limit);

        if (response.data.data.totals) {
          this.totals = response.data.data.totals;
        }
        if (response.data.data.plan !== undefined) {
          this.currentPlan = response.data.data.plan;
        }
      } catch (error) {
        console.log('Error en getResidencesPagination', error);
      }
    },

    async getResidences() {
      await this.getResidencesPagination();
    },

    async getResidence(companyId: number) {
      try {
        const response: AxiosResponse<{ data: Company; statusCode: number; send: string }> = await apiClient.get(
          `/companies/${companyId}`,
        );

        this.residence = response.data.data;
        return response.data.data;
      } catch (error) {
        console.log('Error en getResidence', error);
      }
    },

    async createResidence(newCompany: NewCompany) {
      try {
        const response: AxiosResponse = await apiClient.post(
          '/companies',
          {
            ...newCompany,
            companyName: newCompany.name,
            companyRut: newCompany.rut
          }
        );

        if (response.data?.statusCode === 201 || response.status === 201) {
          return response.data;
        }
        return response;
      } catch (error) {
        console.error('Error en createResidence', error);
        throw error;
      }
    },

    async updateResidence(companyEdit: NewCompany) {
      try {
        const targetId = companyEdit.companyId;
        const response: AxiosResponse = await apiClient.put(
          `/companies/${targetId}`,
          {
            ...companyEdit,
            companyName: companyEdit.name,
            companyRut: companyEdit.rut
          }
        );

        if (response.data?.statusCode === 200 || response.data?.statusCode === 201 || response.status === 200) {
          return response.data;
        }
        return response;
      } catch (error) {
        console.error('Error en updateResidence', error);
        throw error;
      }
    },

    async deleteResidence(residenceId: number) {
      try {
        const response: AxiosResponse = await apiClient.delete(
          `/companies/${residenceId}`
        );

        return response.data;
      } catch (error) {
        console.error('Error en deleteResidence', error);
        throw error;
      }
    },

    async companyOwner(body: any) {
      try {
        const response: AxiosResponse = await apiClient.post(
          '/company-owners',
          body
        );

        if (response.data.statusCode === 201) {
          return response.data;
        }
        return response;
      } catch (error) {
        console.log('Error en companyOwner', error);
      }
    },

    async companyEmployee(body: any) {
      try {
        const response: AxiosResponse = await apiClient.post(
          '/company-employees',
          body
        );

        if (response.data.statusCode === 201) {
          return response.data;
        }
        return response;
      } catch (error) {
        console.log('Error en companyEmployee', error);
      }
    },

    async deleteCompanyEmployee(id: number) {
      try {
        const response: AxiosResponse = await apiClient.delete(
          `/company-employees/${id}`
        );

        if (response.data.statusCode === 410) {
          return response.data;
        }
        return response;
      } catch (error) {
        console.log('Error en deleteCompanyEmployee', error);
      }
    }
  }
});
