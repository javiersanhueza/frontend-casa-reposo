import { defineStore } from 'pinia';
import { AxiosResponse } from 'axios';
import apiClient from 'src/plugins/axios';
import { CreateUserPayload, User } from 'src/interfaces/users.interface';

export interface UserCounts {
  total: number;
  superUser: number;
  adminEmpresa?: number;
  admin: number;
  clinical: number;
  family: number;
}

interface UserState {
  users: User[] | null;
  profile: any;
  limit: number;
  offset: number;
  order: string;
  orderBy: string;
  totalPage: number | null;
  counts: UserCounts;
  activeRoleFilter: string;
  searchFilter: string;
  activeOrganizationId: number | null;
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    users: [],
    profile: {},
    limit: 10,
    offset: 0,
    order: 'ASC',
    orderBy: 'run',
    totalPage: null,
    activeRoleFilter: 'ALL',
    searchFilter: '',
    activeOrganizationId: null,
    counts: {
      total: 0,
      superUser: 0,
      adminEmpresa: 0,
      admin: 0,
      clinical: 0,
      family: 0
    }
  }),

  actions: {
    async getUsersPagination(params?: { search?: string; role?: string; organizationId?: number | null }) {
      try {
        if (params?.search !== undefined) {
          this.searchFilter = params.search;
        }
        if (params?.role !== undefined) {
          this.activeRoleFilter = params.role;
        }
        if (params?.organizationId !== undefined) {
          this.activeOrganizationId = params.organizationId;
        }

        this.users = [];
        const response: AxiosResponse<{
          data: {
            count: number;
            rows: User[];
            counts?: UserCounts;
          };
          statusCode: number;
          send: string;
        }> = await apiClient.post(
          '/users/pagination',
          {
            limit: this.limit,
            offset: this.offset,
            order: this.order,
            orderBy: this.orderBy,
            search: this.searchFilter,
            role: this.activeRoleFilter,
            ...(this.activeOrganizationId ? { organizationId: this.activeOrganizationId } : {})
          }
        );

        const count = response.data.data.count;
        this.users = response.data.data.rows;
        this.totalPage = count / this.limit < 1 ? 1 : Math.ceil(count / this.limit);

        if (response.data.data.counts) {
          this.counts = response.data.data.counts;
        } else if (!this.activeRoleFilter || this.activeRoleFilter === 'ALL') {
          const rows = response.data.data.rows || [];
          this.counts = {
            total: count,
            superUser: rows.filter((u: any) => (u.role || '').toUpperCase() === 'SUPERUSER').length,
            admin: rows.filter((u: any) => (u.role || '').toUpperCase() === 'ADMIN').length,
            clinical: rows.filter((u: any) => {
              const r = (u.role || '').toUpperCase();
              return r === 'PROFESIONAL' || r === 'TENS' || r === 'DT';
            }).length,
            family: rows.filter((u: any) => (u.role || '').toUpperCase() === 'APODERADO').length
          };
        }
      } catch (error) {
        console.log('Error en getUsersPagination', error);
      }
    },

    async getUsers() {
      try {
        const response: AxiosResponse<{ data: User[], statusCode: number, send: string }> = await apiClient.get(
          '/users'
        );

        console.log(response);
      } catch (error) {
        console.log('Error en getUsers', error);
      }
    },

    async createUser(newUser: CreateUserPayload) {
      try {
        const response: AxiosResponse = await apiClient.post(
          '/users',
          newUser
        );

        return response.data;
      } catch (error) {
        console.error('Error en createUser', error);
        throw error;
      }
    },

    async createSuperUser(newUser: CreateUserPayload) {
      try {
        const response: AxiosResponse = await apiClient.post(
          '/users/superuser',
          newUser
        );

        console.log(response);
        return response;
      } catch (error) {
        console.log('Error en createSuperUser', error);
      }
    },

    async createAdminUser(newUser: CreateUserPayload) {
      try {
        const response: AxiosResponse = await apiClient.post(
          '/users/admin',
          newUser
        );

        console.log(response);
        return response;
      } catch (error) {
        console.log('Error en createAdminUser', error);
      }
    },

    async updateUser(id: number, payload: any) {
      try {
        const response: AxiosResponse = await apiClient.put(
          `/users/${id}`,
          payload
        );
        return response.data;
      } catch (error) {
        console.error('Error en updateUser', error);
        throw error;
      }
    },

    async deleteUser(id: number) {
      try {
        const response: AxiosResponse = await apiClient.delete(
          `/users/${id}`
        );
        return response.data;
      } catch (error) {
        console.error('Error en deleteUser', error);
        throw error;
      }
    },

    async createOwner(newUser: any) {
      try {
        const response: AxiosResponse = await apiClient.post<{ data: { data: number; send: string; statusCode: number }}>(
          '/owners',
          newUser
        );

        if (response.data.statusCode === 201) {
          return response.data;
        }

      } catch (error) {
        console.log('Error en createOwner', error);
      }
    },

    async deleteOwner(id: number) {
      try {
        const response: AxiosResponse = await apiClient.delete<{ data: { data: number; send: string; statusCode: number } }>(
          `/owners/${id}`
        );

        return response.data;
      } catch (error) {
        console.log('Error en deleteOwner', error);
      }
    },

    async deleteOwnerCompany(id: number) {
      try {
        const response: AxiosResponse = await apiClient.delete<{ data: { data: number; send: string; statusCode: number } }>(
          `/company-owners/${id}`
        );

        return response.data;
      } catch (error) {
        console.log('Error en deleteOwnerCompany', error);
      }
    },

    async editOwner(owner: any, id: number) {
      try {
        const response: AxiosResponse = await apiClient.put<{ data: { data: number; send: string; statusCode: number }}>(
          `/owners/update/data/${id}`,
          owner
        );

        if (response.data.statusCode === 201) {
          return response.data;
        }

      } catch (error) {
        console.log('Error en createOwner', error);
      }
    },

    async getOwner(id: number) {
      try {
        const response: AxiosResponse<{ data: any, statusCode: number, send: string }> = await apiClient.get(
          `/owners/${id}`
        );

        return {
          ...response.data.data,
          phones: response.data.data.phones[0]
        };
      } catch (error) {
        console.log('Error en getUsers', error);
      }
    },

    async getProfile() {
      try {
        const response: AxiosResponse<{ data: any, statusCode: number, send: string }> = await apiClient.get(
          'users/profile'
        );

        this.profile = response.data.data;
      } catch (error) {
        console.log('Error en getUsers', error);
      }
    },

    async updateProfile(user: any) {
      try {
        const response: AxiosResponse = await apiClient.put<{ data: { data: number; send: string; statusCode: number }}>(
          '/users/update/data/header',
          user
        );

        if (response.data.statusCode === 201) {
          return response.data;
        }

      } catch (error) {
        console.log('Error en updateProfile', error);
      }
    },
  }
})
