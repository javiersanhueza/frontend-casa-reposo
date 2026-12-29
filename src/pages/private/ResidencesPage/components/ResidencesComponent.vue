<template>
  <div class="residences-component-container">
    <!-- Barra de Herramientas -->
    <div class="toolbar-wrapper q-pa-md">
      <div class="row items-center justify-between q-col-gutter-sm">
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
          <div class="row items-center q-col-gutter-sm">
            <div class="col-12 col-sm-auto" v-if="isSuperUser">
              <q-select
                outlined
                dense
                clearable
                emit-value
                map-options
                :model-value="activeOrgId"
                :options="organizationOptions"
                placeholder="Todas las empresas"
                class="org-select full-width"
                @update:model-value="onOrgFilterChange"
              >
                <template v-slot:prepend>
                  <q-icon name="corporate_fare" size="18px" color="grey-6" />
                </template>
              </q-select>
            </div>

            <div class="col row items-center no-wrap q-gutter-xs">
              <q-input
                outlined
                dense
                debounce="400"
                v-model="searchQuery"
                placeholder="Buscar por nombre, RUT, comuna..."
                class="search-input col"
                clearable
                @update:model-value="onSearchChange"
                @clear="onSearchClear"
              >
                <template v-slot:prepend>
                  <q-icon name="search" size="18px" color="grey-6" />
                </template>
              </q-input>

              <q-btn
                flat
                round
                dense
                color="primary"
                icon="refresh"
                :loading="isLoading"
                @click="refreshData"
                class="refresh-btn"
              >
                <q-tooltip>Actualizar</q-tooltip>
              </q-btn>
            </div>
          </div>
        </div>
      </div>
    </div>

    <q-separator class="header-divider" />

    <!-- Skeletons de Carga -->
    <div v-if="isLoading && residencesList.length === 0" class="row q-col-gutter-md q-pa-md">
      <div v-for="n in 3" :key="n" class="col-12 col-md-6 col-lg-4">
        <div class="skeleton-card q-pa-md">
          <q-skeleton type="rect" height="80px" class="q-mb-md rounded-borders" />
          <q-skeleton type="text" width="60%" height="22px" />
          <q-skeleton type="text" width="40%" height="16px" class="q-mb-md" />
          <q-skeleton type="rect" height="32px" class="rounded-borders" />
        </div>
      </div>
    </div>

    <!-- Grid de Tarjetas Ejecutivas -->
    <div v-else-if="filteredResidences.length > 0" class="row q-col-gutter-md q-pa-md">
      <div
        v-for="residence in filteredResidences"
        :key="residence.companyId"
        class="col-12 col-md-6 col-lg-4"
      >
        <div class="residence-card cursor-pointer" @click="openResidenceDetails(residence)">
          <!-- Cabecera de Sede -->
          <div class="residence-card-banner q-pa-md row items-start justify-between no-wrap">
            <div class="row items-center no-wrap col">
              <div class="residence-avatar flex flex-center q-mr-md">
                <q-icon name="apartment" size="24px" color="white" />
              </div>
              <div class="ellipsis">
                <div class="text-subtitle1 text-weight-bolder text-grey-9 ellipsis">
                  {{ residence.name }}
                </div>
                <div class="text-caption text-grey-7 font-mono">
                  RUT: {{ residence.rut || 'Sin registrar' }}
                </div>
              </div>
            </div>

            <div class="row items-center q-gutter-xs" @click.stop>
              <q-btn
                flat
                round
                dense
                size="sm"
                color="primary"
                icon="edit"
                class="action-btn action-btn-edit"
                @click="openDialogEdit(residence)"
              >
                <q-tooltip>Editar residencia</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                size="sm"
                color="negative"
                icon="delete_outline"
                class="action-btn action-btn-delete"
                @click="confirmDelete(residence)"
              >
                <q-tooltip>Eliminar residencia</q-tooltip>
              </q-btn>
            </div>
          </div>

          <q-separator class="card-divider" />

          <!-- Información Operativa -->
          <div class="q-pa-md residence-card-body">
            <div class="row items-center justify-between q-mb-sm">
              <span
                class="status-indicator row items-center"
                :class="getStatusClass(residence.status)"
              >
                <span class="status-dot"></span>
                <span>{{ getStatusLabel(residence.status) }}</span>
              </span>
            </div>

            <div class="info-line row items-center text-caption text-weight-bold text-indigo-8 q-mb-xs" v-if="residence.organizationName">
              <q-icon name="corporate_fare" size="15px" color="indigo-8" class="q-mr-xs" />
              <span class="ellipsis">{{ residence.organizationName }}</span>
            </div>

            <div class="info-line row items-center text-body2 text-grey-8 q-mb-xs">
              <q-icon name="location_on" size="16px" color="primary" class="q-mr-xs" />
              <span class="ellipsis">
                {{ residence.commune || 'Santiago' }}, {{ residence.region || 'Región Metropolitana' }}
              </span>
            </div>

            <div class="info-line row items-center text-caption text-grey-7 q-mb-xs" v-if="residence.address">
              <q-icon name="signpost" size="15px" color="grey-6" class="q-mr-xs" />
              <span class="ellipsis">{{ residence.address }}</span>
            </div>

            <div class="info-line row items-center text-caption text-grey-7" v-if="residence.phone">
              <q-icon name="phone" size="15px" color="teal-7" class="q-mr-xs" />
              <span>{{ residence.phone }}</span>
            </div>
          </div>

          <q-separator class="card-divider" />

          <!-- Métricas por Sede -->
          <div class="residence-card-footer q-px-md q-py-sm row items-center justify-between q-gutter-xs">
            <span class="metric-chip chip-clinical">
              <q-icon name="elderly" size="14px" class="q-mr-xs" />
              {{ residence.residents || 0 }} Residentes
            </span>
            <span class="metric-chip chip-indigo">
              <q-icon name="medical_services" size="14px" class="q-mr-xs" />
              {{ residence.employees || 0 }} Personal
            </span>
            <span class="metric-chip chip-blue">
              <q-icon name="shield" size="14px" class="q-mr-xs" />
              {{ residence.owners || 0 }} Admins
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Estado Vacío -->
    <div v-else class="empty-state-wrapper q-pa-xl text-center">
      <div class="empty-icon-box q-mx-auto flex flex-center q-mb-md">
        <q-icon name="domain_disabled" size="36px" color="primary" />
      </div>
      <div class="text-h6 text-weight-bold text-grey-9 q-mb-xs">
        No se encontraron residencias
      </div>
      <div class="text-body2 text-grey-6 q-mb-md max-width-text q-mx-auto">
        {{ searchQuery
          ? `No existen sedes que coincidan con "${searchQuery}".`
          : selectedStatus !== 'ALL'
            ? 'No existen residencias con el estado seleccionado.'
            : 'Aún no hay residencias registradas.' }}
      </div>
      <q-btn
        v-if="searchQuery || selectedStatus !== 'ALL'"
        outline
        color="primary"
        no-caps
        icon="filter_alt_off"
        label="Limpiar Filtros"
        @click="clearFilters"
      />
    </div>

    <!-- Pie de Paginación -->
    <div class="pagination-footer q-px-md q-py-sm row items-center justify-between">
      <div class="text-caption text-grey-7">
        Mostrando <span class="text-weight-bold text-grey-9">{{ filteredResidences.length }}</span> residencias
      </div>
      <pagination-controls
        v-if="residencesList.length > 0"
        :model-value="currentPage"
        @update:model-value="changePage"
        :total-page="totalPages"
        :initial-rows-per-page="currentRowsPerPage"
        @rows-per-page-change="changeRowsPerPage"
      />
    </div>

    <!-- Detalle de Residencia -->
    <residence-details-dialog
      v-model="detailsDialog"
      :residence="selectedResidence"
      @owner-created="refreshResidence"
    />

    <!-- Edición de Residencia -->
    <new-residence
      title="Editar Residencia"
      v-model:dialogVisible="dialogVisible"
      is-edit
      :residence-edit="selectedResidence"
      @submitted="handleResidenceUpdate"
    />

    <!-- Confirmación de Eliminación -->
    <q-dialog v-model="deleteDialogVisible" persistent>
      <q-card class="delete-dialog-card">
        <q-card-section class="row items-center q-pb-none">
          <div class="delete-icon-box bg-red-1 text-negative flex flex-center q-mr-md">
            <q-icon name="warning_amber" size="24px" />
          </div>
          <div>
            <div class="text-subtitle1 text-weight-bold text-grey-9">
              Eliminar Residencia
            </div>
            <div class="text-caption text-grey-6">
              Acción administrativa permanente
            </div>
          </div>
        </q-card-section>

        <q-card-section class="q-pt-md">
          <p class="text-body2 text-grey-8 q-mb-xs">
            ¿Está seguro de eliminar la sede <strong>{{ residenceToDelete?.name }}</strong>?
          </p>
          <p class="text-caption text-grey-6">
            Esta acción puede afectar a los usuarios, residentes y registros clínicos asociados a esta residencia.
          </p>
        </q-card-section>

        <q-card-actions align="right" class="q-px-md q-pb-md">
          <q-btn flat no-caps label="Cancelar" color="grey-7" v-close-popup />
          <q-btn
            unelevated
            no-caps
            label="Eliminar"
            color="negative"
            icon="delete"
            :loading="isDeleting"
            @click="executeDelete"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Notify } from 'quasar';

import pinia from 'src/stores';
import PaginationControls from 'pages/private/components/PaginationControls.vue';
import { useResidenceStore } from 'stores/residence';
import { useOrganizationStore } from 'stores/organization';
import NewResidence from 'pages/private/ResidencesPage/components/NewResidence.vue';
import { NewCompany } from 'src/interfaces/companies/companies.interfaces';
import ResidenceDetailsDialog from 'pages/private/ResidencesPage/components/ResidenceDetailsDialog.vue';

export default defineComponent({
  name: 'ResidencesComponent',

  components: { ResidenceDetailsDialog, NewResidence, PaginationControls },

  setup() {
    const residenceStore = useResidenceStore(pinia());
    const orgStore = useOrganizationStore(pinia());
    const route = useRoute();
    const router = useRouter();
    const searchQuery = ref('');
    const selectedStatus = ref<'ALL' | 'Approved' | 'Pending' | 'Blocked'>('ALL');

    const isSuperUser = computed(() => {
      try {
        const raw = localStorage.getItem('user');
        const user = raw ? JSON.parse(raw) : null;
        return String(user?.role || '').toUpperCase() === 'SUPERUSER';
      } catch {
        return false;
      }
    });

    const organizationOptions = computed(() =>
      (orgStore.organizations || []).map((o) => ({
        label: o.name,
        value: o.id
      }))
    );

    const activeOrgId = computed<number | null>(() => {
      const q = route.query.organizationId;
      const parsed = q ? Number(q) : NaN;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    });
    const isLoading = ref(false);
    const isDeleting = ref(false);
    const dialogVisible = ref(false);
    const detailsDialog = ref(false);
    const deleteDialogVisible = ref(false);
    const selectedResidence = ref<any>(null);
    const residenceToDelete = ref<any>(null);

    const residencesList = computed(() => residenceStore.residences || []);

    const normalizeStatus = (status?: string | null) => status || 'Approved';

    const statusFilterOptions = computed(() => {
      const list = residencesList.value;
      return [
        { label: 'Todas', value: 'ALL' as const, icon: 'apartment', count: list.length },
        {
          label: 'Operativas',
          value: 'Approved' as const,
          icon: 'check_circle',
          count: list.filter((r: any) => normalizeStatus(r.status) === 'Approved').length
        },
        {
          label: 'Implementación',
          value: 'Pending' as const,
          icon: 'pending',
          count: list.filter((r: any) => normalizeStatus(r.status) === 'Pending').length
        },
        {
          label: 'Inactivas',
          value: 'Blocked' as const,
          icon: 'block',
          count: list.filter((r: any) => normalizeStatus(r.status) === 'Blocked').length
        }
      ];
    });

    const filteredResidences = computed(() => {
      if (selectedStatus.value === 'ALL') return residencesList.value;
      return residencesList.value.filter(
        (r: any) => normalizeStatus(r.status) === selectedStatus.value
      );
    });

    const getStatusLabel = (status?: string | null) => {
      const s = normalizeStatus(status);
      if (s === 'Pending') return 'Implementación';
      if (s === 'Blocked') return 'Inactiva';
      return 'Operativa';
    };

    const getStatusClass = (status?: string | null) => {
      const s = normalizeStatus(status);
      if (s === 'Pending') return 'status-pending';
      if (s === 'Blocked') return 'status-blocked';
      return 'status-active';
    };
    const currentRowsPerPage = computed(() => residenceStore.limit);
    const totalPages = computed(() => residenceStore.totalPage || 1);

    const currentPage = computed({
      get: () => {
        const offset = residenceStore.offset || 0;
        const limit = residenceStore.limit || 10;
        return Math.floor(offset / limit) + 1;
      },
      set: (val: number) => {
        changePage(val);
      }
    });

    const refreshData = async () => {
      try {
        isLoading.value = true;
        await residenceStore.getResidencesPagination({
          search: searchQuery.value,
          organizationId: activeOrgId.value
        });
      } catch (e) {
        console.error('Error al cargar residencias:', e);
      } finally {
        isLoading.value = false;
      }
    };

    const clearOrgFilter = async () => {
      residenceStore.$patch({ offset: 0, activeOrganizationId: null });
      await router.replace({ name: 'ResidencesPage', query: {} });
    };

    const onOrgFilterChange = async (orgId: number | null) => {
      residenceStore.$patch({ offset: 0 });
      if (orgId) {
        const match = orgStore.organizations.find((o) => o.id === orgId);
        await router.replace({
          name: 'ResidencesPage',
          query: { organizationId: String(orgId), orgName: match?.name || '' }
        });
      } else {
        await clearOrgFilter();
      }
    };

    watch(activeOrgId, async () => {
      residenceStore.$patch({ offset: 0 });
      await refreshData();
    });

    const onSearchChange = async () => {
      residenceStore.$patch({ offset: 0 });
      await refreshData();
    };

    const onSearchClear = async () => {
      searchQuery.value = '';
      residenceStore.$patch({ offset: 0 });
      await refreshData();
    };

    const clearFilters = async () => {
      selectedStatus.value = 'ALL';
      if (searchQuery.value) {
        await onSearchClear();
      }
    };

    const changePage = async (newPage: number) => {
      const newOffset = (newPage - 1) * residenceStore.limit;
      residenceStore.$patch({ offset: newOffset });
      await refreshData();
    };

    const changeRowsPerPage = async (newLimit: number) => {
      residenceStore.$patch({ limit: newLimit, offset: 0 });
      await refreshData();
    };

    const openResidenceDetails = async (residence: any) => {
      await residenceStore.getResidence(residence.companyId);
      selectedResidence.value = residenceStore.residence || residence;
      detailsDialog.value = true;
    };

    const refreshResidence = async () => {
      if (!selectedResidence.value?.companyId) return;
      await residenceStore.getResidence(selectedResidence.value.companyId);
      selectedResidence.value = residenceStore.residence;
    };

    const openDialogEdit = async (residence: any) => {
      await residenceStore.getResidence(residence.companyId);
      selectedResidence.value = residenceStore.residence || { ...residence };
      dialogVisible.value = true;
    };

    const confirmDelete = (residence: any) => {
      residenceToDelete.value = residence;
      deleteDialogVisible.value = true;
    };

    const executeDelete = async () => {
      if (!residenceToDelete.value?.companyId) return;
      try {
        isDeleting.value = true;
        await residenceStore.deleteResidence(residenceToDelete.value.companyId);

        Notify.create({
          type: 'positive',
          message: `La residencia ${residenceToDelete.value.name} fue eliminada correctamente`,
          position: 'top',
          icon: 'check_circle'
        });

        deleteDialogVisible.value = false;
        residenceToDelete.value = null;
        await refreshData();
      } catch (err: any) {
        Notify.create({
          type: 'negative',
          message: err?.response?.data?.message || 'No fue posible eliminar la residencia',
          position: 'top',
          icon: 'error_outline'
        });
      } finally {
        isDeleting.value = false;
      }
    };

    const handleResidenceUpdate = async (editCompany: NewCompany, closeDialog: () => void) => {
      try {
        const response = await residenceStore.updateResidence({
          ...editCompany,
          city: editCompany.commune
        });

        if (response) {
          closeDialog();
          Notify.create({
            type: 'positive',
            message: 'Residencia actualizada exitosamente',
            position: 'top',
            icon: 'check_circle',
            timeout: 3000
          });
          await refreshData();
        }
      } catch (err: any) {
        Notify.create({
          type: 'negative',
          message: err?.response?.data?.message || 'No fue posible actualizar la residencia',
          position: 'top',
          icon: 'error_outline'
        });
      }
    };

    onMounted(async () => {
      if (isSuperUser.value && orgStore.organizations.length === 0) {
        await orgStore.getOrganizations();
      }
      await refreshData();
    });

    return {
      searchQuery,
      selectedStatus,
      statusFilterOptions,
      filteredResidences,
      getStatusLabel,
      getStatusClass,
      isSuperUser,
      organizationOptions,
      activeOrgId,
      onOrgFilterChange,
      residencesList,
      isLoading,
      isDeleting,
      currentPage,
      currentRowsPerPage,
      totalPages,
      dialogVisible,
      detailsDialog,
      deleteDialogVisible,
      selectedResidence,
      residenceToDelete,

      refreshData,
      onSearchChange,
      onSearchClear,
      clearFilters,
      changePage,
      changeRowsPerPage,
      openResidenceDetails,
      refreshResidence,
      openDialogEdit,
      confirmDelete,
      executeDelete,
      handleResidenceUpdate
    };
  }
});
</script>

<style scoped lang="scss">
.residences-component-container {
  background: #ffffff;
}

.toolbar-wrapper {
  background: #ffffff;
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

.org-select {
  min-width: 210px;
  max-width: 260px;

  :deep(.q-field__control) {
    border-radius: 10px;
    background: #f8fafc;
    height: 38px;
    font-size: 13px;
  }
}

.search-input {
  width: 290px;
  max-width: 100%;

  :deep(.q-field__control) {
    border-radius: 10px;
    background: #f8fafc;
    height: 38px;
    font-size: 13px;
  }
}

.refresh-btn {
  background: #f1f5f9;
  width: 38px;
  height: 38px;
  border-radius: 10px;

  &:hover {
    background: #e2e8f0;
  }
}

.header-divider,
.card-divider {
  background-color: #f1f5f9;
}

.residence-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-left: 4px solid #347ab6;
  border-radius: 14px;
  overflow: hidden;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  height: 100%;
  display: flex;
  flex-direction: column;

  &:hover {
    border-color: #cbd5e1;
    border-left-color: #1e40af;
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06);
    transform: translateY(-2px);
  }
}

.residence-card-banner {
  background: #ffffff;
}

.residence-avatar {
  width: 44px;
  height: 44px;
  min-width: 44px;
  border-radius: 11px;
  background: linear-gradient(135deg, #347ab6 0%, #1e40af 100%);
  box-shadow: 0 3px 10px rgba(52, 122, 182, 0.25);
}

.residence-card-body {
  background: #fafcff;
  flex: 1;
}

.residence-card-footer {
  background: #ffffff;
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

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }
}

.status-active {
  background: #f0fdf4;
  color: #15803d;

  .status-dot {
    background-color: #22c55e;
    box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.25);
  }
}

.status-pending {
  background: #fffbeb;
  color: #b45309;

  .status-dot {
    background-color: #f59e0b;
    box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.25);
  }
}

.status-blocked {
  background: #fef2f2;
  color: #b91c1c;

  .status-dot {
    background-color: #ef4444;
    box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.25);
  }
}

.metric-chip {
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 600;
}

.chip-clinical {
  background: #ecfdf5;
  color: #047857;
  border: 1px solid #a7f3d0;
}

.chip-indigo {
  background: #eef2ff;
  color: #4338ca;
  border: 1px solid #c7d2fe;
}

.chip-blue {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}

.action-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
}

.action-btn-edit:hover {
  background: #eff6ff;
}

.action-btn-delete:hover {
  background: #fef2f2;
}

.empty-state-wrapper {
  background: #ffffff;
}

.empty-icon-box {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background: #eff6ff;
}

.max-width-text {
  max-width: 400px;
}

.pagination-footer {
  border-top: 1px solid #f1f5f9;
  background: #ffffff;
}

.delete-dialog-card {
  width: 450px;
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
  background: #ffffff;
}
</style>
