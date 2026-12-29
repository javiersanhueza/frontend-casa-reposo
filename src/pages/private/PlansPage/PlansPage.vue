<template>
  <q-page class="q-pa-md q-pa-lg-lg page-wrapper">
    <!-- Encabezado -->
    <div class="row items-center justify-between q-mb-lg q-col-gutter-sm">
      <div class="row items-center no-wrap">
        <div class="page-icon-box q-mr-md flex flex-center shadow-1">
          <q-icon name="payments" size="26px" color="white" />
        </div>
        <div>
          <div class="text-h6 text-weight-bolder text-grey-9 page-title">
            Planes & Suscripciones
          </div>
          <div class="text-caption text-grey-7 page-subtitle">
            Gestión de planes comerciales, estado y empresas asociadas
          </div>
        </div>
      </div>

      <q-btn
        unelevated
        no-caps
        color="primary"
        icon="add"
        label="Registrar"
        class="gt-xs text-weight-bold create-btn"
        @click="openCreateDialog"
      />
    </div>

    <!-- KPIs (2x2 en móvil) -->
    <div class="row q-col-gutter-sm q-col-gutter-md-md q-mb-md q-mb-md-lg">
      <div class="col-6 col-md-3">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center justify-between no-wrap">
            <div>
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi">Total Planes</div>
              <div class="text-h5 text-weight-bolder text-grey-9 q-mt-xs">{{ plans.length }}</div>
            </div>
            <div class="kpi-icon-box bg-blue-1 text-primary flex flex-center">
              <q-icon name="payments" size="22px" />
            </div>
          </div>
        </q-card>
      </div>

      <div class="col-6 col-md-3">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center justify-between no-wrap">
            <div>
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi">Activos</div>
              <div class="text-h5 text-weight-bolder text-teal-9 q-mt-xs">{{ activeCount }}</div>
            </div>
            <div class="kpi-icon-box bg-teal-1 text-teal-8 flex flex-center">
              <q-icon name="check_circle" size="22px" />
            </div>
          </div>
        </q-card>
      </div>

      <div class="col-6 col-md-3">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center justify-between no-wrap">
            <div>
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi">Inactivos</div>
              <div class="text-h5 text-weight-bolder text-grey-8 q-mt-xs">{{ inactiveCount }}</div>
            </div>
            <div class="kpi-icon-box bg-grey-2 text-grey-7 flex flex-center">
              <q-icon name="pause_circle" size="22px" />
            </div>
          </div>
        </q-card>
      </div>

      <div class="col-6 col-md-3">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center justify-between no-wrap">
            <div>
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi">Empresas Asociadas</div>
              <div class="text-h5 text-weight-bolder text-indigo-9 q-mt-xs">{{ totalSubscribedOrgs }}</div>
            </div>
            <div class="kpi-icon-box bg-indigo-1 text-indigo-8 flex flex-center">
              <q-icon name="corporate_fare" size="22px" />
            </div>
          </div>
        </q-card>
      </div>
    </div>

    <!-- Contenedor Principal -->
    <q-card class="main-content-card shadow-1" flat>
      <div class="toolbar-wrapper q-pa-md row items-center justify-between q-col-gutter-sm">
        <div class="col-12 col-md-auto">
          <div class="row items-center q-gutter-xs">
            <q-btn
              v-for="opt in statusFilterOptions"
              :key="opt.value"
              unelevated
              no-caps
              dense
              :color="selectedStatus === opt.value ? 'primary' : 'white'"
              :text-color="selectedStatus === opt.value ? 'white' : 'grey-8'"
              :class="[
                'filter-pill',
                selectedStatus === opt.value ? 'filter-pill-active' : 'filter-pill-inactive'
              ]"
              @click="selectedStatus = opt.value"
            >
              <q-icon :name="opt.icon" size="15px" class="q-mr-xs" />
              <span class="text-weight-medium">{{ opt.label }}</span>
              <q-badge
                :color="selectedStatus === opt.value ? 'white' : 'grey-3'"
                :text-color="selectedStatus === opt.value ? 'primary' : 'grey-8'"
                rounded
                class="q-ml-xs text-weight-bolder count-badge"
              >
                {{ opt.count }}
              </q-badge>
            </q-btn>
          </div>
        </div>

        <div class="col-12 col-md-auto">
          <div class="row items-center q-gutter-sm no-wrap">
            <q-input
              outlined
              dense
              v-model="searchQuery"
              placeholder="Buscar plan..."
              class="search-input"
              clearable
              @clear="searchQuery = ''"
            >
              <template v-slot:prepend>
                <q-icon name="search" size="18px" color="grey-6" />
              </template>
            </q-input>
            <q-btn flat round dense color="primary" icon="refresh" :loading="isLoading" @click="loadData" class="refresh-btn">
              <q-tooltip>Actualizar</q-tooltip>
            </q-btn>
          </div>
        </div>
      </div>

      <q-separator class="divider" />

      <div v-if="isLoading && plans.length === 0" class="row q-col-gutter-md q-pa-md">
        <div v-for="n in 3" :key="n" class="col-12 col-md-4">
          <div class="skeleton-card q-pa-md">
            <q-skeleton type="rect" height="120px" class="rounded-borders" />
          </div>
        </div>
      </div>

      <div v-else-if="filteredPlans.length > 0" class="row q-col-gutter-md q-pa-md">
        <div v-for="plan in filteredPlans" :key="plan.id" class="col-12 col-md-6 col-lg-4">
          <div class="plan-card" :class="{ 'plan-inactive': !plan.isActive }">
            <div class="q-pa-md row items-start justify-between no-wrap">
              <div>
                <div class="row items-center q-gutter-x-sm q-mb-xs">
                  <span class="status-indicator" :class="plan.isActive ? 'status-active' : 'status-off'">
                    <span class="status-dot"></span>
                    <span>{{ plan.isActive ? 'Activo' : 'Inactivo' }}</span>
                  </span>
                </div>
                <div class="text-h6 text-weight-bolder text-grey-9">
                  {{ plan.name }}
                </div>
                <div class="plan-price q-mt-xs">
                  <span v-if="plan.priceMonthly > 0" class="text-subtitle1 text-weight-bolder text-primary">
                    {{ formatCLP(plan.priceMonthly) }}
                    <span class="text-caption text-grey-6 text-weight-regular">/ mes</span>
                  </span>
                  <span v-else class="text-subtitle1 text-weight-bolder text-indigo-8">
                    Personalizado
                  </span>
                </div>
              </div>

              <div class="row items-center q-gutter-xs">
                <q-btn flat round dense size="sm" color="primary" icon="edit" class="action-btn action-edit" @click="openEditDialog(plan)">
                  <q-tooltip>Editar</q-tooltip>
                </q-btn>
                <q-btn
                  flat
                  round
                  dense
                  size="sm"
                  :color="plan.isActive ? 'warning' : 'positive'"
                  :icon="plan.isActive ? 'pause_circle_outline' : 'play_circle_outline'"
                  class="action-btn"
                  @click="toggleStatus(plan)"
                >
                  <q-tooltip>{{ plan.isActive ? 'Desactivar' : 'Activar' }}</q-tooltip>
                </q-btn>
              </div>
            </div>

            <q-separator class="divider" />

            <div class="q-pa-md plan-card-body">
              <div class="text-caption text-grey-7 q-mb-sm">
                {{ plan.description || 'Sin descripción registrada.' }}
              </div>
              <div class="row q-gutter-sm">
                <span class="limit-chip">
                  <q-icon name="apartment" size="14px" class="q-mr-xs text-primary" />
                  {{ plan.maxSites ? `Hasta ${plan.maxSites} sedes` : 'Sedes ilimitadas' }}
                </span>
                <span class="limit-chip">
                  <q-icon name="elderly" size="14px" class="q-mr-xs text-teal-8" />
                  {{ plan.maxResidents ? `Hasta ${plan.maxResidents} residentes` : 'Residentes ilimitados' }}
                </span>
              </div>
            </div>

            <q-separator class="divider" />

            <div class="q-px-md q-py-sm row items-center justify-between bg-white">
              <span class="metric-chip chip-indigo">
                <q-icon name="corporate_fare" size="14px" class="q-mr-xs" />
                {{ plan.organizationsCount || 0 }} Empresas
              </span>
              <q-btn
                flat
                dense
                no-caps
                size="sm"
                color="primary"
                label="Ver empresas"
                icon-right="arrow_forward"
                @click="openOrganizationsDialog(plan)"
              />
            </div>
          </div>
        </div>
      </div>

      <div v-else class="q-pa-xl text-center">
        <div class="empty-icon-box q-mx-auto flex flex-center q-mb-md">
          <q-icon name="payments" size="34px" color="primary" />
        </div>
        <div class="text-h6 text-weight-bold text-grey-9">Sin planes encontrados</div>
        <div class="text-body2 text-grey-6 q-mb-md">
          No hay planes que coincidan con el filtro actual.
        </div>
        <q-btn unelevated no-caps color="primary" icon="add" label="Registrar" @click="openCreateDialog" />
      </div>
    </q-card>

    <!-- Botón flotante para móvil -->
    <q-page-sticky class="lt-sm" position="bottom-right" :offset="[18, 18]">
      <q-btn fab icon="add" color="primary" class="mobile-fab" @click="openCreateDialog" />
    </q-page-sticky>

    <!-- Modal Crear / Editar Plan -->
    <new-plan-dialog
      v-model:dialogVisible="dialogVisible"
      :is-edit="isEdit"
      :plan-edit="selectedPlan"
      @submitted="handleSubmit"
    />

    <!-- Modal Empresas Asociadas al Plan -->
    <plan-organizations-dialog
      v-model="orgsDialogVisible"
      :plan="selectedPlan"
    />
  </q-page>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref } from 'vue';
import { Notify } from 'quasar';

import pinia from 'src/stores';
import { Plan, PlanPayload, usePlanStore } from 'stores/plan';
import NewPlanDialog from 'pages/private/PlansPage/components/NewPlanDialog.vue';
import PlanOrganizationsDialog from 'pages/private/PlansPage/components/PlanOrganizationsDialog.vue';

export default defineComponent({
  name: 'PlansPage',
  components: { NewPlanDialog, PlanOrganizationsDialog },

  setup() {
    const planStore = usePlanStore(pinia());
    const isLoading = ref(false);
    const searchQuery = ref('');
    const selectedStatus = ref('ALL');
    const dialogVisible = ref(false);
    const orgsDialogVisible = ref(false);
    const isEdit = ref(false);
    const selectedPlan = ref<Plan | null>(null);

    const plans = computed(() => planStore.plans || []);
    const activeCount = computed(() => plans.value.filter((p) => p.isActive).length);
    const inactiveCount = computed(() => plans.value.filter((p) => !p.isActive).length);
    const totalSubscribedOrgs = computed(() =>
      plans.value.reduce((acc, p) => acc + (p.organizationsCount || 0), 0)
    );

    const statusFilterOptions = computed(() => [
      { label: 'Todos', value: 'ALL', icon: 'payments', count: plans.value.length },
      { label: 'Activos', value: 'ACTIVE', icon: 'check_circle', count: activeCount.value },
      { label: 'Inactivos', value: 'INACTIVE', icon: 'pause_circle', count: inactiveCount.value }
    ]);

    const filteredPlans = computed(() => {
      let list = plans.value;
      if (selectedStatus.value === 'ACTIVE') list = list.filter((p) => p.isActive);
      if (selectedStatus.value === 'INACTIVE') list = list.filter((p) => !p.isActive);
      if (searchQuery.value.trim()) {
        const q = searchQuery.value.toLowerCase().trim();
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.description || '').toLowerCase().includes(q)
        );
      }
      return list;
    });

    const formatCLP = (amount: number) =>
      new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(amount);

    const loadData = async () => {
      isLoading.value = true;
      try {
        await planStore.getPlans();
      } finally {
        isLoading.value = false;
      }
    };

    const openCreateDialog = () => {
      isEdit.value = false;
      selectedPlan.value = null;
      dialogVisible.value = true;
    };

    const openEditDialog = (plan: Plan) => {
      isEdit.value = true;
      selectedPlan.value = { ...plan };
      dialogVisible.value = true;
    };

    const openOrganizationsDialog = (plan: Plan) => {
      selectedPlan.value = plan;
      orgsDialogVisible.value = true;
    };

    const handleSubmit = async (payload: PlanPayload, closeDialog: () => void) => {
      try {
        if (isEdit.value && payload.id) {
          await planStore.updatePlan(payload.id, payload);
          Notify.create({
            type: 'positive',
            message: 'Plan actualizado exitosamente',
            position: 'top',
            icon: 'check_circle'
          });
        } else {
          await planStore.createPlan(payload);
          Notify.create({
            type: 'positive',
            message: 'Plan registrado exitosamente',
            position: 'top',
            icon: 'check_circle'
          });
        }
        closeDialog();
        await loadData();
      } catch (err: any) {
        Notify.create({
          type: 'negative',
          message: err?.response?.data?.message || 'No fue posible guardar el plan',
          position: 'top',
          icon: 'error_outline'
        });
      }
    };

    const toggleStatus = async (plan: Plan) => {
      try {
        await planStore.togglePlanStatus(plan.id);
        Notify.create({
          type: 'positive',
          message: plan.isActive ? 'Plan desactivado' : 'Plan activado',
          position: 'top',
          icon: 'check_circle'
        });
        await loadData();
      } catch (err: any) {
        Notify.create({
          type: 'negative',
          message: err?.response?.data?.message || 'No fue posible cambiar el estado del plan',
          position: 'top',
          icon: 'error_outline'
        });
      }
    };

    onMounted(() => {
      loadData();
    });

    return {
      plans,
      activeCount,
      inactiveCount,
      totalSubscribedOrgs,
      statusFilterOptions,
      filteredPlans,
      isLoading,
      searchQuery,
      selectedStatus,
      dialogVisible,
      orgsDialogVisible,
      isEdit,
      selectedPlan,
      formatCLP,
      loadData,
      openCreateDialog,
      openEditDialog,
      openOrganizationsDialog,
      handleSubmit,
      toggleStatus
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
}

.create-btn {
  height: 42px;
  border-radius: 10px;
  background: linear-gradient(135deg, #347ab6 0%, #1e40af 100%) !important;
  box-shadow: 0 4px 14px rgba(37, 99, 235, 0.3);
}

.kpi-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 16px 18px;
}

.kpi-icon-box {
  width: 44px;
  height: 44px;
  border-radius: 11px;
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

.filter-pill {
  border-radius: 20px;
  padding: 4px 12px;
  font-size: 12.5px;
}

.filter-pill-inactive {
  background: #f1f5f9 !important;
  color: #475569 !important;
  border: 1px solid #e2e8f0;
}

.filter-pill-active {
  background: #347ab6 !important;
  color: #ffffff !important;
  box-shadow: 0 2px 8px rgba(52, 122, 182, 0.3);
}

.count-badge {
  font-size: 11px;
  padding: 2px 6px;
}

.search-input {
  width: 240px;
  max-width: 100%;
  :deep(.q-field__control) {
    border-radius: 10px;
    background: #f8fafc;
    height: 38px;
  }
}

.refresh-btn {
  background: #f1f5f9;
  width: 38px;
  height: 38px;
  border-radius: 10px;
}

.divider {
  background-color: #f1f5f9;
}

.plan-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-left: 4px solid #347ab6;
  border-radius: 14px;
  overflow: hidden;
  transition: all 0.2s ease;
  height: 100%;
  display: flex;
  flex-direction: column;

  &:hover {
    border-color: #cbd5e1;
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06);
    transform: translateY(-2px);
  }
}

.plan-inactive {
  border-left-color: #94a3b8;
  opacity: 0.78;
}

.plan-card-body {
  background: #fafcff;
  flex: 1;
}

.status-indicator {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 12px;
}

.status-active {
  background: #f0fdf4;
  color: #15803d;
  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #22c55e;
  }
}

.status-off {
  background: #f1f5f9;
  color: #64748b;
  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #94a3b8;
  }
}

.limit-chip {
  display: inline-flex;
  align-items: center;
  font-size: 11.5px;
  font-weight: 600;
  color: #334155;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 3px 8px;
}

.metric-chip {
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 600;
}

.chip-indigo {
  background: #eef2ff;
  color: #4338ca;
  border: 1px solid #c7d2fe;
}

.action-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
}

.action-edit:hover {
  background: #eff6ff;
}

.empty-icon-box {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background: #eff6ff;
}

.skeleton-card {
  border: 1px solid #e2e8f0;
  border-radius: 14px;
}
</style>
