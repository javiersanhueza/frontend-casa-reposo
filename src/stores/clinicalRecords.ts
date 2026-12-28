import { defineStore } from 'pinia';
import { AxiosResponse } from 'axios';
import apiClient from 'src/plugins/axios';

export interface DailyVital {
  id?: number;
  residentId: number;
  userId?: number;
  shift: string;
  systolicPressure: number | null;
  diastolicPressure: number | null;
  heartRate: number | null;
  respiratoryRate: number | null;
  oxygenSaturation: number | null;
  temperature: number | null;
  fastingBloodGlucose: number | null;
  postprandialBloodGlucose: number | null;
  observations: string | null;
  audioTranscript?: string | null;
  recordedAt?: string;
  createdAt?: string;
}

export interface TechnicalDirectionRecord {
  id?: number;
  residentId: number;
  userId?: number;
  systolicPressure: number | null;
  diastolicPressure: number | null;
  heartRate: number | null;
  oxygenSaturation: number | null;
  temperature: number | null;
  auscultation: string | null;
  observations: string | null;
  audioTranscript?: string | null;
  recordedAt?: string;
  createdAt?: string;
}

export interface MedicalEvaluation {
  id?: number;
  residentId: number;
  userId?: number;
  doctorName: string;
  evaluationDate: string;
  reasonVisit?: string;
  anamnesis?: string;
  physicalExam?: string;
  medicalObservations: string | null;
  indications: string | null;
  audioTranscript?: string | null;
  createdAt?: string;
}

export interface VgiEvaluation {
  id?: number;
  residentId: number;
  userId?: number;
  testType: string;
  score: number;
  classification: string;
  answersJson?: any;
  evaluationDate: string;
  evaluatorName?: string;
  createdAt?: string;
}

interface ClinicalRecordsState {
  dailyVitals: DailyVital[];
  dtRecords: TechnicalDirectionRecord[];
  medicalEvaluations: MedicalEvaluation[];
  vgiEvaluations: VgiEvaluation[];
  loading: boolean;
}

export const useClinicalRecordsStore = defineStore('clinicalRecords', {
  state: (): ClinicalRecordsState => ({
    dailyVitals: [],
    dtRecords: [],
    medicalEvaluations: [],
    vgiEvaluations: [],
    loading: false
  }),

  actions: {
    // 1. SIGNOS VITALES TENS
    async getDailyVitals(residentId: number): Promise<DailyVital[]> {
      try {
        const response: AxiosResponse = await apiClient.get(
          `/${process.env.CONTEXT_API_PRIVATE}/daily-vitals/${residentId}`
        );
        this.dailyVitals = response.data.vitals || [];
        return this.dailyVitals;
      } catch (error) {
        console.error('Error al obtener signos vitales:', error);
        return [];
      }
    },

    async createDailyVital(residentId: number, data: Partial<DailyVital>): Promise<boolean> {
      try {
        const response: AxiosResponse = await apiClient.post(
          `/${process.env.CONTEXT_API_PRIVATE}/daily-vitals/${residentId}`,
          data
        );
        if (response.status === 201) {
          await this.getDailyVitals(residentId);
          return true;
        }
        return false;
      } catch (error) {
        console.error('Error al guardar signos vitales:', error);
        return false;
      }
    },

    // 2. DIRECCIÓN TÉCNICA (DT)
    async getDtRecords(residentId: number): Promise<TechnicalDirectionRecord[]> {
      try {
        const response: AxiosResponse = await apiClient.get(
          `/${process.env.CONTEXT_API_PRIVATE}/technical-direction/${residentId}`
        );
        this.dtRecords = response.data.records || [];
        return this.dtRecords;
      } catch (error) {
        console.error('Error al obtener registros DT:', error);
        return [];
      }
    },

    async createDtRecord(residentId: number, data: Partial<TechnicalDirectionRecord>): Promise<boolean> {
      try {
        const response: AxiosResponse = await apiClient.post(
          `/${process.env.CONTEXT_API_PRIVATE}/technical-direction/${residentId}`,
          data
        );
        if (response.status === 201) {
          await this.getDtRecords(residentId);
          return true;
        }
        return false;
      } catch (error) {
        console.error('Error al guardar registro DT:', error);
        return false;
      }
    },

    // 3. SECCIÓN MÉDICO
    async getMedicalEvaluations(residentId: number): Promise<MedicalEvaluation[]> {
      try {
        const response: AxiosResponse = await apiClient.get(
          `/${process.env.CONTEXT_API_PRIVATE}/medical/${residentId}`
        );
        this.medicalEvaluations = response.data.evaluations || [];
        return this.medicalEvaluations;
      } catch (error) {
        console.error('Error al obtener evaluaciones médicas:', error);
        return [];
      }
    },

    async createMedicalEvaluation(residentId: number, data: Partial<MedicalEvaluation>): Promise<boolean> {
      try {
        const response: AxiosResponse = await apiClient.post(
          `/${process.env.CONTEXT_API_PRIVATE}/medical/${residentId}`,
          data
        );
        if (response.status === 201) {
          await this.getMedicalEvaluations(residentId);
          return true;
        }
        return false;
      } catch (error) {
        console.error('Error al guardar evaluación médica:', error);
        return false;
      }
    },

    // 4. TESTS VGI
    async getVgiEvaluations(residentId: number, testType?: string): Promise<VgiEvaluation[]> {
      try {
        const query = testType ? `?testType=${testType}` : '';
        const response: AxiosResponse = await apiClient.get(
          `/${process.env.CONTEXT_API_PRIVATE}/vgi/${residentId}${query}`
        );
        this.vgiEvaluations = response.data.evaluations || [];
        return this.vgiEvaluations;
      } catch (error) {
        console.error('Error al obtener evaluaciones VGI:', error);
        return [];
      }
    },

    async createVgiEvaluation(residentId: number, data: Partial<VgiEvaluation>): Promise<boolean> {
      try {
        const response: AxiosResponse = await apiClient.post(
          `/${process.env.CONTEXT_API_PRIVATE}/vgi/${residentId}`,
          data
        );
        if (response.status === 201) {
          await this.getVgiEvaluations(residentId);
          return true;
        }
        return false;
      } catch (error) {
        console.error('Error al guardar test VGI:', error);
        return false;
      }
    },

    // 5. ASISTENCIA DE IA Y LENGUAJE CLÍNICO
    async enhanceClinicalNote(rawText: string, role?: string): Promise<string> {
      try {
        const response: AxiosResponse = await apiClient.post(
          `/${process.env.CONTEXT_API_PRIVATE}/ai/enhance-note`,
          { rawText, role }
        );
        return response.data.enhancedText || rawText;
      } catch (error) {
        console.error('Error en enhanceClinicalNote:', error);
        return rawText;
      }
    }
  }
});
