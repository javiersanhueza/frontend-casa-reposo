<template>
  <q-page class="q-pa-md q-pa-lg-lg page-wrapper">
    <!-- Encabezado Corporativo Crozier -->
    <div class="row items-center justify-between q-mb-lg header-section">
      <div class="row items-center no-wrap">
        <div class="page-icon-box q-mr-md flex flex-center shadow-1">
          <q-icon name="apartment" size="26px" color="white" />
        </div>
        <div>
          <div class="text-h6 text-weight-bolder text-grey-9 page-title">
            Residencias & Sedes ELEAM
          </div>
          <div class="text-caption text-grey-7 page-subtitle">
            Administración multi-sede de establecimientos, capacidad y responsables
          </div>
        </div>
      </div>

      <q-btn
        unelevated
        color="primary"
        icon="domain_add"
        label="Registrar"
        no-caps
        class="gt-xs text-weight-bold create-btn"
        @click="dialogVisible = true"
      />
    </div>

    <!-- Barra de KPIs Consolidados (2x2 en móvil) -->
    <div class="row q-col-gutter-sm q-col-gutter-md-md q-mb-md q-mb-md-lg">
      <div class="col-6 col-md-3">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center no-wrap">
            <div class="kpi-icon-box bg-blue-1 text-primary q-mr-sm q-mr-md-md flex flex-center">
              <q-icon name="apartment" size="20px" />
            </div>
            <div class="ellipsis">
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi ellipsis">Total Sedes</div>
              <div class="text-h6 text-weight-bolder text-grey-9">{{ totalResidences }}</div>
            </div>
          </div>
        </q-card>
      </div>

      <div class="col-6 col-md-3">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center no-wrap">
            <div class="kpi-icon-box bg-teal-1 text-teal-8 q-mr-sm q-mr-md-md flex flex-center">
              <q-icon name="elderly" size="20px" />
            </div>
            <div class="ellipsis">
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi ellipsis">Residentes</div>
              <div class="text-h6 text-weight-bolder text-teal-9">{{ totalResidents }}</div>
            </div>
          </div>
        </q-card>
      </div>

      <div class="col-6 col-md-3">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center no-wrap">
            <div class="kpi-icon-box bg-indigo-1 text-indigo-8 q-mr-sm q-mr-md-md flex flex-center">
              <q-icon name="medical_services" size="20px" />
            </div>
            <div class="ellipsis">
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi ellipsis">Personal</div>
              <div class="text-h6 text-weight-bolder text-indigo-9">{{ totalEmployees }}</div>
            </div>
          </div>
        </q-card>
      </div>

      <div class="col-6 col-md-3">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center no-wrap">
            <div class="kpi-icon-box bg-primary-1 text-primary q-mr-sm q-mr-md-md flex flex-center">
              <q-icon name="shield" size="20px" />
            </div>
            <div class="ellipsis">
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi ellipsis">Admins</div>
              <div class="text-h6 text-weight-bolder text-grey-9">{{ totalAdmins }}</div>
            </div>
          </div>
        </q-card>
      </div>
    </div>

    <!-- Contenedor Principal de Sedes -->
    <q-card class="main-content-card shadow-1" flat>
      <q-card-section class="q-pa-none">
        <residences-component />
      </q-card-section>
    </q-card>

    <!-- Botón flotante para móvil -->
    <q-page-sticky class="lt-sm" position="bottom-right" :offset="[18, 18]">
      <q-btn fab icon="add" color="primary" class="mobile-fab" @click="dialogVisible = true" />
    </q-page-sticky>

    <!-- Modal de Creación de Residencia -->
    <new-residence
      title="Registrar Residencia"
      v-model:dialogVisible="dialogVisible"
      @submitted="handleResidenceCreate"
    />
  </q-page>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref } from 'vue';
import { Notify } from 'quasar';

import pinia from 'src/stores';
import { useOptionStore } from 'stores/option';
import { NewCompany } from 'src/interfaces/companies/companies.interfaces';
import { useResidenceStore } from 'stores/residence';

import ResidencesComponent from 'pages/private/ResidencesPage/components/ResidencesComponent.vue';
import NewResidence from 'pages/private/ResidencesPage/components/NewResidence.vue';

export default defineComponent({
  name: 'ResidencesPage',

  components: { NewResidence, ResidencesComponent },

  setup() {
    const dialogVisible = ref(false);
    const residenceStore = useResidenceStore(pinia());
    const optionStore = useOptionStore(pinia());

    const totalResidences = computed(
      () => residenceStore.totals.residences || residenceStore.residences?.length || 0
    );
    const totalResidents = computed(() => residenceStore.totals.residents || 0);
    const totalEmployees = computed(() => residenceStore.totals.employees || 0);
    const totalAdmins = computed(() => residenceStore.totals.admins || 0);

    const handleResidenceCreate = async (newCompany: NewCompany, closeDialog: () => void) => {
      try {
        const response = await residenceStore.createResidence({
          ...newCompany,
          city: newCompany.commune,
          dateStart: new Date().toISOString()
        });

        if (response) {
          closeDialog();

          Notify.create({
            type: 'positive',
            message: 'Residencia registrada exitosamente',
            position: 'top',
            icon: 'check_circle',
            timeout: 3000
          });

          await residenceStore.getResidencesPagination();
        }
      } catch (err: any) {
        Notify.create({
          type: 'negative',
          message: err?.response?.data?.message || 'No fue posible registrar la residencia',
          position: 'top',
          icon: 'error_outline'
        });
      }
    };

    onMounted(async () => {
      await optionStore.getComunasRegiones();
    });

    return {
      dialogVisible,
      totalResidences,
      totalResidents,
      totalEmployees,
      totalAdmins,
      handleResidenceCreate
    };
  }
});
</script>

<style scoped lang="scss">
.page-wrapper {
  background-color: #f8fafc;
  min-height: calc(100vh - 62px);
}

.page-icon-box {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: linear-gradient(135deg, #347ab6 0%, #1e40af 100%);
  box-shadow: 0 4px 12px rgba(52, 122, 182, 0.3);
}

.page-title {
  font-size: 1.25rem;
  line-height: 1.2;
}

.page-subtitle {
  font-size: 0.82rem;
  line-height: 1.35;
}

.create-btn {
  height: 42px;
  border-radius: 10px;
  font-size: 13.5px;
  letter-spacing: 0.2px;
  background: linear-gradient(135deg, #347ab6 0%, #1e40af 100%) !important;
  box-shadow: 0 4px 14px rgba(37, 99, 235, 0.3);
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 18px rgba(37, 99, 235, 0.4);
  }
}

.kpi-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 14px 16px;
  transition: all 0.2s ease;

  &:hover {
    border-color: #cbd5e1;
    transform: translateY(-1px);
  }
}

.kpi-icon-box {
  width: 44px;
  height: 44px;
  border-radius: 11px;
}

.bg-primary-1 {
  background-color: #eff6ff;
}

.uppercase-kpi {
  font-size: 11px;
  letter-spacing: 0.5px;
}

.main-content-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  overflow: hidden;
}
</style>
