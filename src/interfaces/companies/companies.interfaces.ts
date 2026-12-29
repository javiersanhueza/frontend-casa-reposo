export interface Company {
  id?: number;
  companyId: number;
  organizationId?: number | null;
  organizationName?: string;
  name: string;
  companyName?: string;
  rut: string;
  companyRut?: string;
  dateStart?: string;
  imagen?: string;
  mapUrl?: string;
  address?: string;
  region?: string;
  city?: string;
  commune?: string;
  phone?: string;
  status?: string;
  description?: string;
  residents?: number;
  employees?: number;
  users?: number;
  owners?: number;
  listResidents?: Resident[];
  listOwners?: Owner[];
  listEmployees?: Employee[];
}

export interface NewCompany {
  companyId?: number;
  organizationId?: number | null;
  name: string;
  rut: string;
  region: string;
  city: string;
  commune: string;
  address: string;
  phone?: string;
  status?: string;
  description: string;
  mapUrl: string;
  dateStart: string;
  details: any;
}

interface Resident {
  firstName: string;
  firstSurname: string;
  photo: string;
  userId: number;
  run: string;
}

interface Owner {
  companyOwnerId: number;
  state: string;
  firstName: string;
  firstSurname: string;
  photo: string;
  userId: number;
  run: string;
}

interface Employee {
  companyEmployeeId: number;
  state: string;
  firstName: string;
  firstSurname: string;
  photo: string;
  userId: number;
}


