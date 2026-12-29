export interface User {
  userId: number;
  id?: number;
  email: string;
  firstName: string;
  firstSurname: string;
  secondName?: string | null;
  secondSurname?: string | null;
  fullName?: string;
  createdAt?: string | Date;
  dateBirth?: string | Date;
  nationality?: string;
  city?: string | null;
  commune?: string | null;
  address?: string | null;
  roles?: UserRoles;
  role?: string;
  specialty?: string | null;
  companyId?: number | null;
  companyName?: string;
  run?: string | null;
  photo?: string | null;
  gender?: Gender | string;
  phones?: string[];
  phone?: string;
  stateUser?: UserState | string;
  status?: string;
  owner?: any | null;
  proxy?: any | null;
  employee?: any | null;
}

export interface UserRoles {
  superUser: boolean;
  admin: boolean;
  owner: boolean;
  employee: boolean;
  proxy: boolean;
}

export type UserState = 'Approved' | 'Pending' | 'Rejected' | 'Blocked';
export type Gender = 'Masculino' | 'Femenino' | 'Otro';

export interface CreateUserPayload {
  id?: number;
  userId?: number;
  email: string;
  firstName: string;
  firstSurname: string;
  secondName?: string;
  secondSurname?: string;
  password?: string;
  secret?: string;
  role?: string;
  specialty?: string | null;
  organizationId?: number | null;
  companyId?: number | null;
  phone?: string;
  run?: string;
  status?: string;
}
