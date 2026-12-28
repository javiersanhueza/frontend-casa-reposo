<template>
  <div class="clinical-history-hub">
    <!-- Barra Superior de Navegación y Resumen -->
    <div class="row items-center justify-between q-mb-md">
      <div class="row items-center">
        <q-btn
          flat
          round
          color="primary"
          icon="arrow_back"
          class="q-mr-sm"
          @click="$router.push({ name: 'ResidentPage' })"
        >
          <q-tooltip>Volver a la lista de residentes</q-tooltip>
        </q-btn>
        <div>
          <div class="text-h5 text-primary text-weight-bold flex items-center">
            <q-icon name="folder_shared" class="q-mr-xs" size="30px" />
            Ficha Clínica: {{ resident?.name }} {{ resident?.paternalSurname }} {{ resident?.maternalSurname }}
          </div>
          <div class="text-caption text-grey-7">
            RUT: {{ resident?.rut || 'Sin RUT' }} | Edad: {{ resident?.birthDate ? calculateAge(resident.birthDate) + ' años' : '--' }}
          </div>
        </div>
      </div>

      <div class="row items-center q-gutter-xs">
        <q-chip
          :color="isApoderado ? 'indigo-6' : 'teal-7'"
          text-color="white"
          icon="verified_user"
          class="text-weight-bold"
        >
          {{ isApoderado ? 'Perfil: Apoderado (Solo Lectura)' : 'Perfil: Profesional Clínico' }}
        </q-chip>
        <q-chip
          :color="!resident?.retirementDate ? 'positive' : 'negative'"
          text-color="white"
          size="sm"
        >
          {{ !resident?.retirementDate ? 'Residente Activo' : 'Retirado' }}
        </q-chip>
      </div>
    </div>

    <!-- Tarjeta Resumen Compacta del Residente -->
    <q-card flat bordered class="q-pa-sm q-mb-md bg-white" style="border-radius: 12px">
      <div class="row items-center q-col-gutter-md">
        <div class="col-auto">
          <q-avatar size="68px" v-if="resident?.photo" class="shadow-1">
            <img :src="resident.photo" alt="Foto" />
          </q-avatar>
          <q-avatar v-else size="68px" color="primary" text-color="white" icon="elderly" font-size="40px" class="shadow-1" />
        </div>
        <div class="col">
          <div class="row q-col-gutter-sm text-caption text-grey-8">
            <div class="col-12 col-sm-3">
              <strong>F. Nacimiento:</strong> {{ resident?.birthDate ? formatDate(resident.birthDate) : '--' }}
            </div>
            <div class="col-12 col-sm-3">
              <strong>Previsión:</strong> {{ resident?.healthInsurance || 'FONASA' }}
            </div>
            <div class="col-12 col-sm-3">
              <strong>Apoderado:</strong> {{ (resident as any)?.principalGuardian?.name || 'No registrado' }}
            </div>
            <div class="col-12 col-sm-3">
              <strong>Teléfono Apoderado:</strong> {{ (resident as any)?.principalGuardian?.phone || '--' }}
            </div>
          </div>
        </div>
      </div>
    </q-card>

    <!-- Pestañas Principales de la Ficha Clínica -->
    <q-card flat bordered style="border-radius: 12px; min-height: 550px">
      <q-tabs
        v-model="activeTab"
        dense
        class="text-grey-7 bg-grey-2"
        active-color="primary"
        indicator-color="primary"
        align="left"
        narrow-indicator
      >
        <q-tab name="personal" icon="badge" label="Datos Personales" />
        <q-tab name="antecedentes" icon="medical_information" label="Antecedentes y Archivos" />
        <q-tab name="tens" icon="monitor_heart" label="Registros Diarios TENS" />
        <q-tab name="dt" icon="assignment_ind" label="Dirección Técnica (DT)" />
        <q-tab name="medico" icon="local_hospital" label="Sección Médico" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="activeTab" animated class="q-pa-md bg-white">
        <!-- 1. Pestaña Datos Personales -->
        <q-tab-panel name="personal" class="q-pa-none">
          <personal-data-tab
            :resident="resident || {}"
            :isApoderado="isApoderado"
            @edit-resident="goToEditResident"
          />
        </q-tab-panel>

        <!-- 2. Pestaña Antecedentes Clínicos y Archivos -->
        <q-tab-panel name="antecedentes" class="q-pa-none">
          <div class="row items-center justify-between q-mb-md">
            <div>
              <div class="text-h6 text-primary flex items-center">
                <q-icon name="history" class="q-mr-sm" size="26px" />
                Antecedentes Clínicos Base del Residente
              </div>
              <div class="text-caption text-grey-7">
                Diagnósticos crónicos, medicamentos habituales, fracturas, hábitos y antropometría.
              </div>
            </div>

            <q-btn
              v-if="!isApoderado"
              flat
              icon="edit_square"
              color="secondary"
              label="Modificar Antecedentes"
              @click="openDialog"
            />
          </div>

          <div class="row q-col-gutter-md">
            <!-- Columna Izquierda: Patologías y Medicamentos -->
            <div class="col-12 col-md-7">
              <q-card flat bordered style="height: 100%; border-radius: 10px">
                <q-card-section class="q-gutter-y-sm">
                  <div>
                    <span class="text-subtitle2 text-weight-bolder text-primary">Enfermedades Crónicas / Diagnósticos:</span>
                    <div class="text-body2 text-grey-9 q-pl-sm">
                      {{ clinicalHistory?.chronicDiseases || 'Sin enfermedades crónicas reportadas' }}
                    </div>
                  </div>
                  <q-separator />
                  <div>
                    <span class="text-subtitle2 text-weight-bolder text-primary">Medicamentos Habituales:</span>
                    <div class="text-body2 text-grey-9 q-pl-sm">
                      {{ clinicalHistory?.medications || 'Sin medicamentos habituales registrados' }}
                    </div>
                  </div>
                  <q-separator />
                  <div class="row q-col-gutter-sm">
                    <div class="col-6">
                      <span class="text-caption text-weight-bold text-grey-8">Antecedentes de Fracturas:</span>
                      <div class="text-body2 text-grey-9">{{ clinicalHistory?.fractures || 'Ninguna' }}</div>
                    </div>
                    <div class="col-6">
                      <span class="text-caption text-weight-bold text-grey-8">Cirugías Previas:</span>
                      <div class="text-body2 text-grey-9">{{ clinicalHistory?.surgeries || 'Ninguna' }}</div>
                    </div>
                  </div>
                </q-card-section>
              </q-card>
            </div>

            <!-- Columna Derecha: Hábitos y Antropometría / IMC -->
            <div class="col-12 col-md-5">
              <q-card flat bordered style="height: 100%; border-radius: 10px">
                <q-card-section class="q-gutter-y-sm">
                  <div class="text-subtitle2 text-weight-bold text-grey-8">Antropometría y Estado Nutricional</div>
                  <div class="row text-center q-col-gutter-xs bg-grey-1 q-pa-sm" style="border-radius: 8px">
                    <div class="col-4">
                      <div class="text-caption text-grey-7">Peso</div>
                      <div class="text-subtitle1 text-weight-bold">{{ clinicalHistory?.weight ? clinicalHistory.weight + ' kg' : '--' }}</div>
                    </div>
                    <div class="col-4">
                      <div class="text-caption text-grey-7">Estatura</div>
                      <div class="text-subtitle1 text-weight-bold">{{ clinicalHistory?.stature ? clinicalHistory.stature + ' cm' : '--' }}</div>
                    </div>
                    <div class="col-4">
                      <div class="text-caption text-grey-7">IMC</div>
                      <div class="text-subtitle1 text-weight-bold text-primary">{{ calculateBMI() || '--' }}</div>
                    </div>
                  </div>

                  <div v-if="calculateBMI()" class="q-mt-xs">
                    <q-badge :color="getBmiBadgeColor(calculateBMI())" class="full-width justify-center q-py-xs">
                      Clasificación Geriátrica: {{ getBmiClassification(calculateBMI()) }}
                    </q-badge>
                  </div>

                  <q-separator />

                  <div class="text-subtitle2 text-weight-bold text-grey-8">Hábitos</div>
                  <div class="row q-col-gutter-sm text-caption text-grey-8">
                    <div class="col-6">
                      <strong>Tabaco:</strong> {{ clinicalHistory?.tobacco ? 'Sí' : 'No' }}
                    </div>
                    <div class="col-6">
                      <strong>Alcohol:</strong> {{ clinicalHistory?.alcohol ? 'Sí' : 'No' }}
                    </div>
                    <div class="col-12" v-if="clinicalHistory?.otherHabits">
                      <strong>Otros Hábitos:</strong> {{ clinicalHistory.otherHabits }}
                    </div>
                  </div>
                </q-card-section>
              </q-card>
            </div>

            <!-- Repositorio de Documentos Adjuntos Clínicos -->
            <div class="col-12 q-mt-md">
              <q-card flat bordered style="border-radius: 10px">
                <q-card-section>
                  <file-attachment-clinical-history />
                </q-card-section>
              </q-card>
            </div>
          </div>
        </q-tab-panel>

        <!-- 3. Pestaña Registros Diarios TENS -->
        <q-tab-panel name="tens" class="q-pa-none">
          <tens-daily-vitals-tab
            :residentId="Number(idResident)"
            :isApoderado="isApoderado"
          />
        </q-tab-panel>

        <!-- 4. Pestaña Dirección Técnica (DT) -->
        <q-tab-panel name="dt" class="q-pa-none">
          <technical-direction-tab
            :residentId="Number(idResident)"
            :isApoderado="isApoderado"
          />
        </q-tab-panel>

        <!-- 5. Pestaña Sección Médico -->
        <q-tab-panel name="medico" class="q-pa-none">
          <medical-section-tab
            :residentId="Number(idResident)"
            :isApoderado="isApoderado"
          />
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <!-- Diálogo de Edición de Antecedentes Clínicos -->
    <clinical-history-dialog
      v-model:show-dialog="showDialogClinicalHistory"
      :clinical-history-edit="clinicalHistory"
    />
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useResidentStore } from 'stores/resident';
import pinia from 'src/stores';
import { NewResident } from 'src/interfaces/residents.interface';
import { globalMixin } from 'src/mixins/globalMixin';
import { useQuasar } from 'quasar';
import ClinicalHistoryDialog from 'pages/private/ClinicalHistoryPage/components/ClinicalHistoryDIalog.vue';
import { useClinicalHistoryStore } from 'stores/clinicalHistory';
import FileAttachmentClinicalHistory from 'pages/private/ClinicalHistoryPage/components/FilesAttachmentClinicalHistory.vue';
import PersonalDataTab from 'pages/private/ClinicalHistoryPage/components/PersonalDataTab.vue';
import TensDailyVitalsTab from 'pages/private/ClinicalHistoryPage/components/TensDailyVitalsTab.vue';
import TechnicalDirectionTab from 'pages/private/ClinicalHistoryPage/components/TechnicalDirectionTab.vue';
import MedicalSectionTab from 'pages/private/ClinicalHistoryPage/components/MedicalSectionTab.vue';
import moment from 'moment';

export default defineComponent({
  name: 'ClinicalHistory',
  components: {
    FileAttachmentClinicalHistory,
    ClinicalHistoryDialog,
    PersonalDataTab,
    TensDailyVitalsTab,
    TechnicalDirectionTab,
    MedicalSectionTab
  },
  mixins: [globalMixin],

  setup() {
    const route = useRoute();
    const router = useRouter();
    const { screen } = useQuasar();
    const idResident = route.params.idResident;
    const residentStore = useResidentStore(pinia());
    const clinicalHistoryStore = useClinicalHistoryStore(pinia());

    const activeTab = ref('tens');
    const showDialogClinicalHistory = ref(false);
    const resident = ref<NewResident | null>(null);

    // Detección de Rol Apoderado vs Profesional
    const userStr = localStorage.getItem('user');
    const currentUser = userStr ? JSON.parse(userStr) : null;
    const isApoderado = computed(() => {
      return currentUser?.role === 'APODERADO' || currentUser?.roles?.apoderado === true;
    });

    const calculateBMI = () => {
      const weight = clinicalHistory?.value?.weight;
      const heightCm = clinicalHistory?.value?.stature;
      if (weight && heightCm && weight > 0 && heightCm > 0) {
        const heightM = heightCm / 100;
        return +(weight / (heightM * heightM)).toFixed(1);
      }
      return null;
    };

    const getBmiClassification = (bmi: number | null) => {
      if (!bmi) return 'N/A';
      // Clasificación de IMC Adulto Mayor (SENAMA/OPS):
      if (bmi < 23) return 'Bajo peso / Riesgo desnutrición (< 23)';
      if (bmi < 28) return 'Estado nutricional normal (23 - 27.9)';
      if (bmi < 32) return 'Sobrepeso (28 - 31.9)';
      return 'Obesidad (>= 32)';
    };

    const getBmiBadgeColor = (bmi: number | null) => {
      if (!bmi) return 'grey';
      if (bmi < 23) return 'orange-8';
      if (bmi < 28) return 'positive';
      if (bmi < 32) return 'amber-9';
      return 'negative';
    };

    const getResidentByIdAndClinicalHistory = async () => {
      resident.value = await residentStore.getResidentById(Number(idResident));
      await clinicalHistoryStore.getClinicalHistoryForResident(Number(idResident));
    };

    const clinicalHistory = computed(
      () => clinicalHistoryStore.clinicalHistory ?? {}
    );

    const openDialog = () => {
      showDialogClinicalHistory.value = true;
    };

    const goToEditResident = () => {
      router.push({ name: 'EditResidentPage', params: { idResident } });
    };

    const formatDate = (date: string | Date) => {
      if (!date) return '--';
      return moment(date).format('DD/MM/YYYY');
    };

    const calculateAge = (birthDate: string | Date) => {
      if (!birthDate) return '--';
      return moment().diff(moment(birthDate), 'years');
    };

    onMounted(async () => {
      await getResidentByIdAndClinicalHistory();
    });

    return {
      activeTab,
      idResident,
      resident,
      clinicalHistory,
      screen,
      showDialogClinicalHistory,
      isApoderado,
      calculateBMI,
      getBmiClassification,
      getBmiBadgeColor,
      openDialog,
      goToEditResident,
      formatDate,
      calculateAge
    };
  }
});
</script>

<style scoped>
.clinical-history-hub {
  width: 100%;
}
</style>
