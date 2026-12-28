<template>
  <div class="personal-data-tab">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h6 text-primary flex items-center">
          <q-icon name="person" class="q-mr-sm" size="28px" />
          Ficha de Identificación y Datos Personales
        </div>
        <div class="text-caption text-grey-7">
          Datos de filiación, red familiar, apoderados y antecedentes socio-demográficos.
        </div>
      </div>

      <q-btn
        v-if="!isApoderado"
        color="secondary"
        icon="edit"
        label="Editar Datos Personales"
        dense
        class="q-px-sm"
        @click="$emit('edit-resident')"
      />
    </div>

    <div class="row q-col-gutter-md">
      <!-- 1. Tarjeta de Datos Personales / Filiación -->
      <div class="col-12 col-md-6">
        <q-card flat bordered style="height: 100%; border-radius: 10px">
          <q-card-section class="bg-blue-grey-1 q-py-sm">
            <span class="text-subtitle2 text-weight-bold text-blue-grey-9 flex items-center">
              <q-icon name="badge" class="q-mr-xs" />
              Datos de Identificación del Residente
            </span>
          </q-card-section>
          <q-separator />
          <q-card-section class="q-gutter-y-sm text-grey-9">
            <div class="row justify-between">
              <span class="text-grey-7">Nombre Completo:</span>
              <span class="text-weight-bold">{{ resident?.name }} {{ resident?.paternalSurname }} {{ resident?.maternalSurname }}</span>
            </div>
            <div class="row justify-between">
              <span class="text-grey-7">RUT:</span>
              <span class="text-weight-bold">{{ resident?.rut || 'No registrado' }}</span>
            </div>
            <div class="row justify-between">
              <span class="text-grey-7">Fecha de Nacimiento:</span>
              <span class="text-weight-bold">{{ resident?.birthDate ? formatDate(resident.birthDate) : 'No registrada' }}</span>
            </div>
            <div class="row justify-between">
              <span class="text-grey-7">Edad Actual:</span>
              <span class="text-weight-bold text-primary">{{ resident?.birthDate ? calculateAge(resident.birthDate) + ' años' : '--' }}</span>
            </div>
            <div class="row justify-between">
              <span class="text-grey-7">Dirección de Origen:</span>
              <span class="text-weight-bold">{{ resident?.address || 'No registrada' }}</span>
            </div>
            <div class="row justify-between">
              <span class="text-grey-7">Escolaridad / Nivel Educacional:</span>
              <span class="text-weight-bold">{{ resident?.educationalLevel || 'No especificada' }}</span>
            </div>
            <div class="row justify-between">
              <span class="text-grey-7">Profesión u Oficio:</span>
              <span class="text-weight-bold">{{ (resident as any)?.profession?.description || 'No especificada' }}</span>
            </div>
            <div class="row justify-between">
              <span class="text-grey-7">Religión / Credo:</span>
              <span class="text-weight-bold">{{ (resident as any)?.religion?.description || 'No especificada' }}</span>
            </div>
            <div class="row justify-between">
              <span class="text-grey-7">Previsión de Salud:</span>
              <span class="text-weight-bold">{{ resident?.healthInsurance || 'FONASA' }}</span>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- 2. Tarjeta de Apoderados y Red Familiar -->
      <div class="col-12 col-md-6">
        <q-card flat bordered style="height: 100%; border-radius: 10px">
          <q-card-section class="bg-blue-grey-1 q-py-sm">
            <span class="text-subtitle2 text-weight-bold text-blue-grey-9 flex items-center">
              <q-icon name="family_restroom" class="q-mr-xs" />
              Apoderado Legal y Red de Apoyo Familiar
            </span>
          </q-card-section>
          <q-separator />
          <q-card-section class="q-gutter-y-md">
            <!-- Apoderado Principal -->
            <div class="bg-grey-1 q-pa-sm" style="border-radius: 8px">
              <div class="text-caption text-weight-bolder text-primary q-mb-xs flex items-center">
                <q-icon name="star" size="16px" class="q-mr-xs" />
                APODERADO O TUTOR LEGAL PRINCIPAL
              </div>
              <div v-if="(resident as any)?.principalGuardian">
                <div class="text-weight-bold">
                  {{ (resident as any).principalGuardian.name }} {{ (resident as any).principalGuardian.paternalSurname }}
                </div>
                <div class="text-caption text-grey-8">
                  <strong>RUT:</strong> {{ (resident as any).principalGuardian.rut }} |
                  <strong>Teléfono:</strong> <a :href="'tel:' + (resident as any).principalGuardian.phone">{{ (resident as any).principalGuardian.phone }}</a>
                </div>
                <div class="text-caption text-grey-7">
                  <strong>Dirección:</strong> {{ (resident as any).principalGuardian.address }}
                </div>
              </div>
              <div v-else class="text-caption text-grey-6">Sin apoderado principal registrado.</div>
            </div>

            <!-- Apoderado Secundario -->
            <div class="bg-grey-1 q-pa-sm" style="border-radius: 8px">
              <div class="text-caption text-weight-bolder text-grey-8 q-mb-xs">
                APODERADO SUPLENTE O DE CONTACTO
              </div>
              <div v-if="(resident as any)?.secondaryGuardian">
                <div class="text-weight-bold">
                  {{ (resident as any).secondaryGuardian.name }} {{ (resident as any).secondaryGuardian.paternalSurname }}
                </div>
                <div class="text-caption text-grey-8">
                  <strong>RUT:</strong> {{ (resident as any).secondaryGuardian.rut }} |
                  <strong>Teléfono:</strong> <a :href="'tel:' + (resident as any).secondaryGuardian.phone">{{ (resident as any).secondaryGuardian.phone }}</a>
                </div>
              </div>
              <div v-else class="text-caption text-grey-6">Sin apoderado suplente registrado.</div>
            </div>

            <!-- Grupo Familiar -->
            <div>
              <span class="text-caption text-weight-bold text-grey-8">Grupo Familiar y Observaciones de Red:</span>
              <div class="text-body2 text-grey-9 bg-grey-1 q-pa-sm q-mt-xs" style="border-radius: 6px">
                {{ resident?.familyGroup || 'No hay notas registradas sobre el grupo familiar o visitas.' }}
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import moment from 'moment';

export default defineComponent({
  name: 'PersonalDataTab',
  props: {
    resident: {
      type: Object as () => any,
      default: () => ({})
    },
    isApoderado: {
      type: Boolean,
      default: false
    }
  },
  emits: ['edit-resident'],
  setup() {
    const formatDate = (date: string | Date) => {
      if (!date) return '--';
      return moment(date).format('DD/MM/YYYY');
    };

    const calculateAge = (birthDate: string | Date) => {
      if (!birthDate) return '--';
      return moment().diff(moment(birthDate), 'years');
    };

    return {
      formatDate,
      calculateAge
    };
  }
});
</script>
