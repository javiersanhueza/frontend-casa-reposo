<template>
  <q-page class="q-pa-md q-pa-lg-lg page-wrapper">
    <!-- Encabezado Corporativo Crozier -->
    <div class="row items-center justify-between q-mb-lg q-col-gutter-sm">
      <div class="row items-center no-wrap">
        <div class="page-icon-box q-mr-md flex flex-center shadow-1">
          <q-icon name="corporate_fare" size="26px" color="white" />
        </div>
        <div>
          <div class="text-h6 text-weight-bolder text-grey-9 page-title">
            Empresas & Grupos Residenciales
          </div>
          <div class="text-caption text-grey-7 page-subtitle">
            Administración de clientes (razón social) y agrupación multi-sede
          </div>
        </div>
      </div>

      <q-btn
        unelevated
        no-caps
        color="primary"
        icon="add_business"
        label="Registrar"
        class="gt-xs text-weight-bold create-btn"
        @click="openCreateDialog"
      />
    </div>

    <!-- Banda de KPIs -->
    <div class="row q-col-gutter-sm q-col-gutter-md-md q-mb-md q-mb-md-lg">
      <div class="col-6 col-sm-4">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center justify-between no-wrap">
            <div>
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi">Total Empresas</div>
              <div class="text-h5 text-weight-bolder text-grey-9 q-mt-xs">{{ organizations.length }}</div>
            </div>
            <div class="kpi-icon-box bg-blue-1 text-primary flex flex-center">
              <q-icon name="corporate_fare" size="22px" />
            </div>
          </div>
        </q-card>
      </div>

      <div class="col-6 col-sm-4">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center justify-between no-wrap">
            <div>
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi">Sedes Totales</div>
              <div class="text-h5 text-weight-bolder text-teal-9 q-mt-xs">{{ totalCompanies }}</div>
            </div>
            <div class="kpi-icon-box bg-teal-1 text-teal-8 flex flex-center">
              <q-icon name="apartment" size="22px" />
            </div>
          </div>
        </q-card>
      </div>

      <div class="col-12 col-sm-4">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center justify-between no-wrap">
            <div>
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi">Usuarios Vinculados</div>
              <div class="text-h5 text-weight-bolder text-indigo-9 q-mt-xs">{{ totalUsers }}</div>
            </div>
            <div class="kpi-icon-box bg-indigo-1 text-indigo-8 flex flex-center">
              <q-icon name="groups" size="22px" />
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
              placeholder="Buscar por nombre o RUT..."
              class="search-input"
              clearable
              @clear="searchQuery = ''"
            >
              <template v-slot:prepend>
                <q-icon name="search" size="18px" color="grey-6" />
              </template>
            </q-input>
            <q-btn flat round dense color="primary" icon="refresh" :loading="isLoading" @click="loadData" class="refresh-btn">
              <q-tooltip>Actualizar listado</q-tooltip>
            </q-btn>
          </div>
        </div>
      </div>

      <q-separator class="divider" />

      <div v-if="isLoading && organizations.length === 0" class="row q-col-gutter-md q-pa-md">
        <div v-for="n in 3" :key="n" class="col-12 col-md-6 col-lg-4">
          <div class="skeleton-card q-pa-md">
            <q-skeleton type="rect" height="60px" class="q-mb-md rounded-borders" />
            <q-skeleton type="text" width="60%" />
            <q-skeleton type="text" width="40%" />
          </div>
        </div>
      </div>

      <div v-else-if="filteredOrganizations.length > 0" class="row q-col-gutter-md q-pa-md">
        <div
          v-for="org in filteredOrganizations"
          :key="org.id"
          class="col-12 col-md-6 col-lg-4"
        >
          <div class="org-card">
            <div class="q-pa-md row items-start justify-between no-wrap">
              <div class="row items-center no-wrap col">
                <div class="org-avatar flex flex-center q-mr-md">
                  <q-icon name="corporate_fare" size="22px" color="white" />
                </div>
                <div class="ellipsis">
                  <div class="text-subtitle1 text-weight-bolder text-grey-9 ellipsis">
                    {{ org.name }}
                  </div>
                  <div class="text-caption text-grey-6 font-mono">
                    RUT: {{ org.rut || 'Sin registrar' }}
                  </div>
                </div>
              </div>

              <div class="row items-center q-gutter-xs">
                <q-btn flat round dense size="sm" color="primary" icon="edit" class="action-btn action-edit" @click="openEditDialog(org)">
                  <q-tooltip>Editar empresa</q-tooltip>
                </q-btn>
                <q-btn flat round dense size="sm" color="negative" icon="delete_outline" class="action-btn action-delete" @click="confirmDelete(org)">
                  <q-tooltip>Eliminar empresa</q-tooltip>
                </q-btn>
              </div>
            </div>

            <q-separator class="divider" />

            <div class="q-pa-md org-card-body q-gutter-y-xs">
              <div class="row items-center justify-between q-mb-xs">
                <span class="status-indicator" :class="org.status === 'Approved' ? 'status-active' : 'status-pending'">
                  <span class="status-dot"></span>
                  <span>{{ org.status === 'Approved' ? 'Activa' : org.status === 'Pending' ? 'Implementación' : 'Suspendida' }}</span>
                </span>
                <span class="plan-chip" v-if="org.planName">
                  <q-icon name="payments" size="13px" class="q-mr-xs" />
                  {{ org.planName }}
                </span>
              </div>
              <div class="text-caption text-grey-7 row items-center" v-if="org.email">
                <q-icon name="mail" size="14px" color="primary" class="q-mr-xs" />
                <span class="ellipsis">{{ org.email }}</span>
              </div>
              <div class="text-caption text-grey-7 row items-center" v-if="org.phone">
                <q-icon name="phone" size="14px" color="teal-7" class="q-mr-xs" />
                <span>{{ org.phone }}</span>
              </div>
            </div>

            <q-separator class="divider" />

            <div class="q-px-md q-py-sm row items-center justify-between bg-white">
              <div class="row items-center q-gutter-xs">
                <span class="metric-chip chip-teal">
                  <q-icon name="apartment" size="14px" class="q-mr-xs" />
                  {{ org.companiesCount || 0 }} Sedes
                </span>
                <span class="metric-chip chip-indigo">
                  <q-icon name="groups" size="14px" class="q-mr-xs" />
                  {{ org.usersCount || 0 }} Usuarios
                </span>
              </div>
              <q-btn
                flat
                dense
                no-caps
                size="sm"
                color="primary"
                label="Gestionar Sedes"
                icon-right="arrow_forward"
                @click="$router.push({ name: 'ResidencesPage', query: { organizationId: String(org.id), orgName: org.name } })"
              />
            </div>
          </div>
        </div>
      </div>

      <div v-else class="q-pa-xl text-center">
        <div class="empty-icon-box q-mx-auto flex flex-center q-mb-md">
          <q-icon name="business" size="34px" color="primary" />
        </div>
        <div class="text-h6 text-weight-bold text-grey-9">Sin empresas encontradas</div>
        <div class="text-body2 text-grey-6 q-mb-md">
          Registra una empresa para comenzar a asociar residencias y Administradores de Empresa.
        </div>
        <q-btn unelevated no-caps color="primary" icon="add_business" label="Registrar" @click="openCreateDialog" />
      </div>
    </q-card>

    <!-- Botón flotante para móvil -->
    <q-page-sticky class="lt-sm" position="bottom-right" :offset="[18, 18]">
      <q-btn fab icon="add" color="primary" class="mobile-fab" @click="openCreateDialog" />
    </q-page-sticky>

    <!-- Modal Crear/Editar Empresa -->
    <new-organization
      v-model:dialogVisible="dialogVisible"
      :is-edit="isEdit"
      :organization-edit="selectedOrg"
      @submitted="handleSubmit"
    />

    <!-- Confirmación de Eliminación -->
    <q-dialog v-model="deleteDialogVisible" persistent>
      <q-card class="delete-dialog-card">
        <q-card-section class="row items-center q-pb-none">
          <div class="delete-icon-box bg-red-1 text-negative flex flex-center q-mr-md">
            <q-icon name="warning_amber" size="24px" />
          </div>
          <div>
            <div class="text-subtitle1 text-weight-bold text-grey-9">Eliminar Empresa</div>
            <div class="text-caption text-grey-6">Solo permitido si no tiene sedes asociadas</div>
          </div>
        </q-card-section>
        <q-card-section class="q-pt-md">
          <p class="text-body2 text-grey-8">
            ¿Está seguro de eliminar la empresa <strong>{{ orgToDelete?.name }}</strong>?
          </p>
        </q-card-section>
        <q-card-actions align="right" class="q-px-md q-pb-md">
          <q-btn flat no-caps label="Cancelar" color="grey-7" v-close-popup />
          <q-btn unelevated no-caps label="Eliminar" color="negative" icon="delete" :loading="isDeleting" @click="executeDelete" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref } from 'vue';
import { Notify } from 'quasar';

import pinia from 'src/stores';
import { Organization, OrganizationPayload, useOrganizationStore } from 'stores/organization';
import NewOrganization from 'pages/private/OrganizationsPage/components/NewOrganization.vue';

export default defineComponent({
  name: 'OrganizationsPage',
  components: { NewOrganization },

  setup() {
    const orgStore = useOrganizationStore(pinia());
    const isLoading = ref(false);
    const isDeleting = ref(false);
    const searchQuery = ref('');
    const selectedStatus = ref('ALL');
    const dialogVisible = ref(false);
    const isEdit = ref(false);
    const selectedOrg = ref<Organization | null>(null);
    const deleteDialogVisible = ref(false);
    const orgToDelete = ref<Organization | null>(null);

    const organizations = computed(() => orgStore.organizations || []);

    const statusFilterOptions = computed(() => {
      const list = organizations.value;
      return [
        { label: 'Todas', value: 'ALL', icon: 'corporate_fare', count: list.length },
        { label: 'Activas', value: 'Approved', icon: 'check_circle', count: list.filter((o) => o.status === 'Approved').length },
        { label: 'Implementación', value: 'Pending', icon: 'pending', count: list.filter((o) => o.status === 'Pending').length },
        { label: 'Suspendidas', value: 'Blocked', icon: 'block', count: list.filter((o) => o.status === 'Blocked').length }
      ];
    });

    const filteredOrganizations = computed(() => {
      let list = organizations.value;
      if (selectedStatus.value !== 'ALL') {
        list = list.filter((o) => (o.status || 'Approved') === selectedStatus.value);
      }
      if (!searchQuery.value.trim()) return list;
      const q = searchQuery.value.toLowerCase().trim();
      return list.filter(
        (o) =>
          o.name.toLowerCase().includes(q) ||
          (o.rut || '').toLowerCase().includes(q) ||
          (o.email || '').toLowerCase().includes(q)
      );
    });

    const totalCompanies = computed(() =>
      organizations.value.reduce((acc, o) => acc + (o.companiesCount || 0), 0)
    );
    const totalUsers = computed(() =>
      organizations.value.reduce((acc, o) => acc + (o.usersCount || 0), 0)
    );

    const loadData = async () => {
      isLoading.value = true;
      try {
        await orgStore.getOrganizations();
      } finally {
        isLoading.value = false;
      }
    };

    const openCreateDialog = () => {
      isEdit.value = false;
      selectedOrg.value = null;
      dialogVisible.value = true;
    };

    const openEditDialog = (org: Organization) => {
      isEdit.value = true;
      selectedOrg.value = { ...org };
      dialogVisible.value = true;
    };

    const handleSubmit = async (payload: OrganizationPayload, closeDialog: () => void) => {
      try {
        if (isEdit.value && payload.id) {
          await orgStore.updateOrganization(payload.id, payload);
          Notify.create({
            type: 'positive',
            message: 'Empresa actualizada exitosamente',
            position: 'top',
            icon: 'check_circle'
          });
        } else {
          await orgStore.createOrganization(payload);
          Notify.create({
            type: 'positive',
            message: 'Empresa registrada exitosamente',
            position: 'top',
            icon: 'check_circle'
          });
        }
        closeDialog();
        await loadData();
      } catch (err: any) {
        Notify.create({
          type: 'negative',
          message: err?.response?.data?.message || 'No fue posible guardar la empresa',
          position: 'top',
          icon: 'error_outline'
        });
      }
    };

    const confirmDelete = (org: Organization) => {
      orgToDelete.value = org;
      deleteDialogVisible.value = true;
    };

    const executeDelete = async () => {
      if (!orgToDelete.value) return;
      isDeleting.value = true;
      try {
        await orgStore.deleteOrganization(orgToDelete.value.id);
        Notify.create({
          type: 'positive',
          message: 'Empresa eliminada correctamente',
          position: 'top',
          icon: 'check_circle'
        });
        deleteDialogVisible.value = false;
        orgToDelete.value = null;
        await loadData();
      } catch (err: any) {
        Notify.create({
          type: 'negative',
          message: err?.response?.data?.message || 'No fue posible eliminar la empresa',
          position: 'top',
          icon: 'error_outline'
        });
      } finally {
        isDeleting.value = false;
      }
    };

    onMounted(() => {
      loadData();
    });

    return {
      organizations,
      filteredOrganizations,
      totalCompanies,
      totalUsers,
      isLoading,
      isDeleting,
      searchQuery,
      selectedStatus,
      statusFilterOptions,
      dialogVisible,
      isEdit,
      selectedOrg,
      deleteDialogVisible,
      orgToDelete,
      loadData,
      openCreateDialog,
      openEditDialog,
      handleSubmit,
      confirmDelete,
      executeDelete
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
  width: 260px;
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

.org-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-left: 4px solid #1e40af;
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

.org-avatar {
  width: 42px;
  height: 42px;
  min-width: 42px;
  border-radius: 11px;
  background: linear-gradient(135deg, #0f172a 0%, #347ab6 100%);
}

.org-card-body {
  background: #fafcff;
  flex: 1;
}

.font-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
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

.status-pending {
  background: #fffbeb;
  color: #b45309;
  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #f59e0b;
  }
}

.plan-chip {
  display: inline-flex;
  align-items: center;
  font-size: 11px;
  font-weight: 700;
  color: #1d4ed8;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 6px;
  padding: 2px 7px;
}

.metric-chip {
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 600;
}

.chip-teal {
  background: #ecfdf5;
  color: #047857;
  border: 1px solid #a7f3d0;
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

.action-edit:hover { background: #eff6ff; }
.action-delete:hover { background: #fef2f2; }

.empty-icon-box {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background: #eff6ff;
}

.delete-dialog-card {
  width: 440px;
  max-width: 90vw;
  border-radius: 16px;
}

.delete-icon-box {
  width: 44px;
  height: 44px;
  border-radius: 12px;
}

.skeleton-card {
  border: 1px solid #e2e8f0;
  border-radius: 14px;
}
</style>
