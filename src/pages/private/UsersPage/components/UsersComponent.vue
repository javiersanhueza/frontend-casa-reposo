<template>
  <div class="users-component-container">
    <!-- Barra Superior: Filtro por Roles y Buscador Ejecutivo -->
    <div class="toolbar-wrapper q-pa-md">
      <div class="row items-center justify-between q-col-gutter-sm">
        <!-- Filtros Rápidos por Rol -->
        <div class="col-12 col-md-auto">
          <div class="role-filter-group row items-center q-gutter-xs">
            <q-btn
              v-for="filterOpt in roleFilterOptions"
              :key="filterOpt.value"
              unelevated
              no-caps
              dense
              :color="selectedRoleFilter === filterOpt.value ? 'primary' : 'white'"
              :text-color="selectedRoleFilter === filterOpt.value ? 'white' : 'grey-8'"
              :class="[
                'filter-pill',
                selectedRoleFilter === filterOpt.value ? 'filter-pill-active' : 'filter-pill-inactive'
              ]"
              @click="setRoleFilter(filterOpt.value)"
            >
              <q-icon :name="filterOpt.icon" size="16px" class="q-mr-xs" />
              <span class="text-weight-medium">{{ filterOpt.label }}</span>
              <q-badge
                v-if="filterOpt.count !== undefined"
                :color="selectedRoleFilter === filterOpt.value ? 'white' : 'grey-3'"
                :text-color="selectedRoleFilter === filterOpt.value ? 'primary' : 'grey-8'"
                rounded
                class="q-ml-xs text-weight-bolder count-badge"
              >
                {{ filterOpt.count }}
              </q-badge>
            </q-btn>
          </div>
        </div>

        <!-- Buscador y Acciones -->
        <div class="col-12 col-md-auto">
          <div class="row items-center q-col-gutter-sm">
            <div class="col-12 col-sm-auto" v-if="isSuperUser">
              <q-select
                outlined
                dense
                clearable
                emit-value
                map-options
                v-model="selectedOrgId"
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
                placeholder="Buscar por nombre, RUN, correo..."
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

    <!-- Separador Sutil -->
    <q-separator class="header-divider" />

    <!-- Skeletons durante carga inicial -->
    <div v-if="isLoading && (!filteredUsers || filteredUsers.length === 0)" class="q-pa-md q-gutter-y-md">
      <div v-for="n in 3" :key="n" class="skeleton-card q-pa-md">
        <div class="row items-center q-mb-md">
          <q-skeleton type="QAvatar" size="48px" class="q-mr-md" />
          <div class="col">
            <q-skeleton type="text" width="35%" height="22px" />
            <q-skeleton type="text" width="20%" height="16px" />
          </div>
        </div>
        <q-skeleton type="rect" height="40px" class="rounded-borders" />
      </div>
    </div>

    <!-- Lista de Tarjetas Clínicas de Usuarios -->
    <div v-else-if="filteredUsers && filteredUsers.length > 0" class="user-cards-list q-pa-md q-gutter-y-md">
      <div
        v-for="user in filteredUsers"
        :key="user.userId || user.id"
        class="user-card"
        :class="getRoleBorderClass(user.role)"
      >
        <!-- Encabezado de la Tarjeta -->
        <div class="card-header row items-center justify-between no-wrap q-pa-md">
          <div class="row items-center no-wrap col">
            <!-- Avatar Inicial o Foto -->
            <div class="avatar-wrapper q-mr-md">
              <q-avatar size="48px" :class="getAvatarBgClass(user.role)" text-color="white" class="user-avatar shadow-1">
                <img v-if="user.photo" :src="user.photo" alt="avatar" />
                <span v-else class="text-weight-bold">{{ getInitials(user) }}</span>
              </q-avatar>
              <!-- Indicador de Rol en mini-badge -->
              <div class="role-icon-badge" :class="getRoleBadgeClass(user.role)">
                <q-icon :name="getRoleIcon(user.role)" size="11px" />
              </div>
            </div>

            <!-- Datos Principales -->
            <div class="user-main-info ellipsis">
              <div class="row items-center q-gutter-x-sm no-wrap">
                <span class="user-name text-weight-bolder text-grey-9 ellipsis">
                  {{ getFullName(user) }}
                </span>
                <!-- Chip de Rol -->
                <span :class="['role-chip', getRoleChipClass(user.role)]">
                  <q-icon :name="getRoleIcon(user.role)" size="13px" class="q-mr-xs" />
                  {{ getRoleLabel(user.role, user.specialty) }}
                </span>
                <!-- Estado Activo / Aprobado -->
                <span class="status-indicator row items-center" :class="getStatusClass(user.stateUser || user.status)">
                  <span class="status-dot"></span>
                  <span class="status-text">{{ getStatusLabel(user.stateUser || user.status) }}</span>
                </span>
              </div>

              <!-- Correo y RUN -->
              <div class="user-subline row items-center text-caption text-grey-7 q-gutter-x-md q-mt-xs">
                <span class="row items-center">
                  <q-icon name="mail" size="14px" class="q-mr-xs text-grey-5" />
                  {{ user.email }}
                </span>
                <span class="row items-center font-mono">
                  <q-icon name="badge" size="14px" class="q-mr-xs text-grey-5" />
                  RUN: {{ user.run || 'Sin registrar' }}
                </span>
              </div>
            </div>
          </div>

          <!-- Acciones de Fila -->
          <div class="card-actions row items-center q-gutter-xs">
            <q-btn
              flat
              round
              dense
              color="primary"
              icon="edit"
              class="action-btn action-btn-edit"
              @click="$emit('edit-user', user)"
            >
              <q-tooltip>Editar usuario y rol</q-tooltip>
            </q-btn>
            <q-btn
              flat
              round
              dense
              color="negative"
              icon="delete_outline"
              class="action-btn action-btn-delete"
              @click="confirmDeleteUser(user)"
            >
              <q-tooltip>Eliminar usuario</q-tooltip>
            </q-btn>
          </div>
        </div>

        <q-separator class="card-divider" />

        <!-- Cuerpo de Información Estructurada (3 Columnas) -->
        <div class="card-body q-px-md q-py-sm">
          <div class="row q-col-gutter-md">
            <!-- Columna 1: Residencia y Sede -->
            <div class="col-12 col-sm-4">
              <div class="info-group">
                <div class="info-label row items-center text-caption text-weight-medium text-grey-6">
                  <q-icon :name="user.role === 'SUPERUSER' ? 'domain_verification' : 'apartment'" size="15px" class="q-mr-xs text-primary" />
                  {{ user.role === 'SUPERUSER' ? 'Alcance / Cobertura' : 'Sede / Residencia' }}
                </div>
                <div class="info-value text-body2 text-weight-bold text-grey-8 ellipsis">
                  {{ user.role === 'SUPERUSER' ? 'Acceso Corporativo Global' : (user.companyName || 'Residencia Asignada') }}
                </div>
                <div class="info-sub text-caption text-grey-6 ellipsis">
                  {{ user.role === 'SUPERUSER' ? 'Multisitio (Todas las residencias)' : (user.commune ? `${user.commune}, ${user.city || 'Santiago'}` : 'Sede Asignada') }}
                </div>
              </div>
            </div>

            <!-- Columna 2: Contacto Directo -->
            <div class="col-12 col-sm-4">
              <div class="info-group">
                <div class="info-label row items-center text-caption text-weight-medium text-grey-6">
                  <q-icon name="phone" size="15px" class="q-mr-xs text-teal-7" />
                  Teléfono de Contacto
                </div>
                <div class="info-value text-body2 text-weight-bold text-grey-8">
                  {{ getPrimaryPhone(user) }}
                </div>
                <div class="info-sub text-caption text-grey-6 ellipsis">
                  Nacionalidad: {{ user.nationality || 'Chilena' }}
                </div>
              </div>
            </div>

            <!-- Columna 3: Registro y Perfil -->
            <div class="col-12 col-sm-4">
              <div class="info-group">
                <div class="info-label row items-center text-caption text-weight-medium text-grey-6">
                  <q-icon name="event" size="15px" class="q-mr-xs text-indigo-7" />
                  Fecha de Alta
                </div>
                <div class="info-value text-body2 text-weight-bold text-grey-8">
                  {{ formatDate(user.dateBirth) }}
                </div>
                <div class="info-sub text-caption text-grey-6 ellipsis">
                  Género: {{ user.gender || 'No especificado' }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Estado Vacío Cuando No Hay Resultados -->
    <div v-else class="empty-state-wrapper q-pa-xl text-center">
      <div class="empty-icon-box q-mx-auto flex flex-center q-mb-md">
        <q-icon name="person_search" size="36px" color="primary" />
      </div>
      <div class="text-h6 text-weight-bold text-grey-9 q-mb-xs">
        No se encontraron usuarios
      </div>
      <div class="text-body2 text-grey-6 q-mb-md max-width-text q-mx-auto">
        No existen registros que coincidan con "{{ searchQuery }}" en el filtro seleccionado.
      </div>
      <q-btn
        outline
        color="primary"
        no-caps
        icon="filter_alt_off"
        label="Restablecer Filtros"
        @click="resetFilters"
      />
    </div>

    <!-- Pie de Paginación -->
    <div class="pagination-footer q-px-md q-py-sm row items-center justify-between">
      <div class="text-caption text-grey-7">
        Mostrando <span class="text-weight-bold text-grey-9">{{ filteredUsers.length }}</span> de <span class="text-weight-bold text-grey-9">{{ totalRecordsCount }}</span> usuarios registrados
      </div>
      <pagination-controls
        v-if="userStore.users && userStore.users.length > 0"
        :model-value="currentPage"
        @update:model-value="changePage"
        :total-page="totalPages"
        :initial-rows-per-page="currentRowsPerPage"
        @rows-per-page-change="changeRowsPerPage"
      />
    </div>

    <!-- Diálogo de Confirmación de Eliminación -->
    <q-dialog v-model="deleteDialogVisible" persistent>
      <q-card class="delete-dialog-card">
        <q-card-section class="row items-center q-pb-none">
          <div class="delete-icon-box bg-red-1 text-negative flex flex-center q-mr-md">
            <q-icon name="warning_amber" size="24px" />
          </div>
          <div>
            <div class="text-subtitle1 text-weight-bold text-grey-9">
              Revocar Acceso y Eliminar Cuenta
            </div>
            <div class="text-caption text-grey-6">
              Confirmación de acción administrativa permanente
            </div>
          </div>
        </q-card-section>

        <q-card-section class="q-pt-md">
          <p class="text-body2 text-grey-8 q-mb-xs">
            ¿Está seguro de que desea eliminar la cuenta de <strong>{{ userToDelete ? getFullName(userToDelete) : '' }}</strong>?
          </p>
          <p class="text-caption text-grey-6">
            Esta acción revocará de inmediato sus credenciales y desvinculará sus accesos a la residencia.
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
            @click="executeDeleteUser"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref } from 'vue';
import { date, Notify } from 'quasar';

import { useUserStore } from 'stores/user';
import { useOrganizationStore } from 'stores/organization';
import pinia from 'src/stores';
import PaginationControls from 'pages/private/components/PaginationControls.vue';
import { User } from 'src/interfaces/users.interface';

export default defineComponent({
  name: 'UsersComponent',
  components: { PaginationControls },
  emits: ['edit-user', 'user-deleted', 'user-updated'],

  setup(props, { emit }) {
    const userStore = useUserStore(pinia());
    const orgStore = useOrganizationStore(pinia());
    const searchQuery = ref('');
    const selectedRoleFilter = ref('ALL');
    const selectedOrgId = ref<number | null>(null);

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
    const isLoading = ref(false);
    const isDeleting = ref(false);
    const deleteDialogVisible = ref(false);
    const userToDelete = ref<User | null>(null);

    const currentPage = computed({
      get: () => {
        const offset = userStore.offset || 0;
        const limit = userStore.limit || 10;
        return Math.floor(offset / limit) + 1;
      },
      set: (val) => {
        changePage(val);
      }
    });

    const currentRowsPerPage = computed(() => userStore.limit);
    const totalPages = computed(() => userStore.totalPage || 1);
    const totalRecordsCount = computed(() => userStore.users?.length || 0);

    const refreshData = async () => {
      try {
        isLoading.value = true;
        await userStore.getUsersPagination({
          role: selectedRoleFilter.value,
          search: searchQuery.value,
          organizationId: selectedOrgId.value
        });
      } catch (e) {
        console.error('Error al cargar usuarios:', e);
      } finally {
        isLoading.value = false;
      }
    };

    const onOrgFilterChange = async (orgId: number | null) => {
      selectedOrgId.value = orgId || null;
      userStore.$patch({ offset: 0 });
      await refreshData();
    };

    const setRoleFilter = async (roleVal: string) => {
      selectedRoleFilter.value = roleVal;
      userStore.$patch({ offset: 0 });
      await refreshData();
    };

    const onSearchChange = async () => {
      userStore.$patch({ offset: 0 });
      await refreshData();
    };

    const onSearchClear = async () => {
      searchQuery.value = '';
      userStore.$patch({ offset: 0 });
      await refreshData();
    };

    const changePage = async (newPage: number) => {
      const newOffset = (newPage - 1) * userStore.limit;
      userStore.$patch({ offset: newOffset });
      await refreshData();
    };

    const changeRowsPerPage = async (newLimit: number) => {
      userStore.$patch({
        limit: newLimit,
        offset: 0
      });
      await refreshData();
    };

    const roleFilterOptions = computed(() => {
      const counts = userStore.counts;
      const list = userStore.users || [];

      const totalCount = counts.total || totalRecordsCount.value || list.length;
      const superCount = counts.total > 0
        ? counts.superUser
        : list.filter(u => (u.role || '').toUpperCase() === 'SUPERUSER').length;
      const orgAdminCount = counts.total > 0
        ? (counts.adminEmpresa ?? 0)
        : list.filter(u => (u.role || '').toUpperCase() === 'ADMIN_EMPRESA').length;
      const adminCount = counts.total > 0
        ? counts.admin
        : list.filter(u => (u.role || '').toUpperCase() === 'ADMIN').length;
      const clinicalCount = counts.total > 0
        ? counts.clinical
        : list.filter(u => {
            const r = (u.role || '').toUpperCase();
            return r === 'PROFESIONAL' || r === 'TENS' || r === 'DT';
          }).length;
      const familyCount = counts.total > 0
        ? counts.family
        : list.filter(u => (u.role || '').toUpperCase() === 'APODERADO').length;

      return [
        { label: 'Todos', value: 'ALL', icon: 'groups', count: totalCount },
        { label: 'Super Admins', value: 'SUPERUSER', icon: 'verified_user', count: superCount },
        { label: 'Admin Empresa', value: 'ADMIN_EMPRESA', icon: 'corporate_fare', count: orgAdminCount },
        { label: 'Admin Sede', value: 'ADMIN', icon: 'shield', count: adminCount },
        { label: 'Equipo Clínico', value: 'PROFESIONAL', icon: 'medical_services', count: clinicalCount },
        { label: 'Portal Familiar', value: 'APODERADO', icon: 'family_restroom', count: familyCount },
      ];
    });

    const filteredUsers = computed(() => userStore.users || []);

    const getFullName = (row: any): string => {
      if (!row) return 'Usuario';
      const parts = [row.firstName, row.secondName, row.firstSurname, row.secondSurname]
        .filter((p: any) => typeof p === 'string' && p.trim() !== '')
        .join(' ');
      return (parts.trim() || row.fullName || row.name || 'Usuario') as string;
    };

    const getInitials = (row: any): string => {
      const name: string = getFullName(row);
      const words: string[] = name.split(' ').filter((w: string) => w.length > 0);
      if (words.length >= 2 && words[0] && words[1]) {
        return (words[0][0] + words[1][0]).toUpperCase();
      }
      return (name.slice(0, 2) || 'US').toUpperCase();
    };

    const getPrimaryPhone = (row: any) => {
      if (row.phones && row.phones.length > 0 && row.phones[0]) {
        return row.phones[0];
      }
      return row.phone || '+56 9 8888 7777';
    };

    const formatDate = (dateString: any) => (dateString ? date.formatDate(dateString, 'DD/MM/YYYY') : 'Fecha no reg.');

    const getSpecialtyLabel = (specialty: string | null | undefined) => {
      switch ((specialty || '').toUpperCase()) {
        case 'MEDICO': return 'Médico/a';
        case 'ENFERMERO': return 'Enfermero/a';
        case 'TENS': return 'TENS';
        case 'DIRECCION_TECNICA': return 'Dirección Técnica';
        case 'KINESIOLOGO': return 'Kinesiólogo/a';
        case 'NUTRICIONISTA': return 'Nutricionista';
        case 'TERAPEUTA_OCUPACIONAL': return 'Terapeuta Ocupacional';
        case 'CUIDADOR': return 'Cuidador/a';
        default: return '';
      }
    };

    const getRoleLabel = (role: string | undefined, specialty?: string | null) => {
      const normalized = (role || '').toUpperCase();
      switch (normalized) {
        case 'SUPERUSER':
          return 'Super Admin';
        case 'ADMIN_EMPRESA':
          return 'Admin Empresa';
        case 'ADMIN':
          return 'Admin Sede';
        case 'PROFESIONAL': {
          const spec = getSpecialtyLabel(specialty);
          return spec || 'Equipo Clínico';
        }
        case 'TENS':
          return 'TENS & Cuidados';
        case 'DT':
          return 'Dirección Técnica';
        case 'APODERADO':
          return 'Portal Familiar';
        default:
          return role || 'Sin Rol';
      }
    };

    const getRoleIcon = (role: string | undefined) => {
      const normalized = (role || '').toUpperCase();
      switch (normalized) {
        case 'SUPERUSER':
          return 'verified_user';
        case 'ADMIN_EMPRESA':
          return 'corporate_fare';
        case 'ADMIN':
          return 'shield';
        case 'PROFESIONAL':
        case 'TENS':
        case 'DT':
          return 'medical_services';
        case 'APODERADO':
          return 'family_restroom';
        default:
          return 'person';
      }
    };

    const getRoleBorderClass = (role: string | undefined) => {
      const normalized = (role || '').toUpperCase();
      switch (normalized) {
        case 'SUPERUSER':
          return 'border-role-superuser';
        case 'ADMIN_EMPRESA':
        case 'ADMIN':
          return 'border-role-admin';
        case 'PROFESIONAL':
        case 'TENS':
        case 'DT':
          return 'border-role-clinical';
        case 'APODERADO':
          return 'border-role-family';
        default:
          return 'border-role-default';
      }
    };

    const getAvatarBgClass = (role: string | undefined) => {
      const normalized = (role || '').toUpperCase();
      switch (normalized) {
        case 'SUPERUSER':
          return 'avatar-superuser';
        case 'ADMIN_EMPRESA':
        case 'ADMIN':
          return 'avatar-admin';
        case 'PROFESIONAL':
        case 'TENS':
        case 'DT':
          return 'avatar-clinical';
        case 'APODERADO':
          return 'avatar-family';
        default:
          return 'avatar-default';
      }
    };

    const getRoleBadgeClass = (role: string | undefined) => {
      const normalized = (role || '').toUpperCase();
      switch (normalized) {
        case 'SUPERUSER':
          return 'bg-indigo-9 text-white';
        case 'ADMIN':
          return 'bg-blue-9 text-white';
        case 'PROFESIONAL':
        case 'TENS':
        case 'DT':
          return 'bg-teal-9 text-white';
        case 'APODERADO':
          return 'bg-purple-9 text-white';
        default:
          return 'bg-grey-8 text-white';
      }
    };

    const getRoleChipClass = (role: string | undefined) => {
      const normalized = (role || '').toUpperCase();
      switch (normalized) {
        case 'SUPERUSER':
          return 'chip-superuser';
        case 'ADMIN':
          return 'chip-admin';
        case 'PROFESIONAL':
        case 'TENS':
        case 'DT':
          return 'chip-clinical';
        case 'APODERADO':
          return 'chip-family';
        default:
          return 'chip-default';
      }
    };

    const getStatusClass = (status: string | undefined) => {
      const normalized = (status || '').toUpperCase();
      if (normalized === 'APPROVED' || normalized === 'ACTIVO') {
        return 'status-active';
      }
      return 'status-pending';
    };

    const getStatusLabel = (status: string | undefined) => {
      const normalized = (status || '').toUpperCase();
      if (normalized === 'APPROVED' || normalized === 'ACTIVO') {
        return 'Activo';
      }
      return 'Pendiente';
    };

    const resetFilters = async () => {
      selectedRoleFilter.value = 'ALL';
      selectedOrgId.value = null;
      searchQuery.value = '';
      userStore.$patch({ offset: 0, activeOrganizationId: null });
      await refreshData();
    };

    const confirmDeleteUser = (user: User) => {
      userToDelete.value = user;
      deleteDialogVisible.value = true;
    };

    const executeDeleteUser = async () => {
      if (!userToDelete.value) return;

      const id = userToDelete.value.userId || userToDelete.value.id;
      if (!id) return;

      try {
        isDeleting.value = true;
        await userStore.deleteUser(id);

        Notify.create({
          type: 'positive',
          message: 'Usuario eliminado exitosamente',
          position: 'top',
          icon: 'check_circle',
          timeout: 2500
        });

        deleteDialogVisible.value = false;
        userToDelete.value = null;
        await refreshData();
        emit('user-deleted');
      } catch (err) {
        console.error('Error al eliminar usuario:', err);
        Notify.create({
          type: 'negative',
          message: 'No fue posible eliminar el usuario',
          position: 'top',
          icon: 'error_outline'
        });
      } finally {
        isDeleting.value = false;
      }
    };

    onMounted(async () => {
      if (isSuperUser.value && orgStore.organizations.length === 0) {
        await orgStore.getOrganizations();
      }
      await refreshData();
    });

    return {
      userStore,
      isSuperUser,
      organizationOptions,
      selectedOrgId,
      onOrgFilterChange,
      searchQuery,
      selectedRoleFilter,
      roleFilterOptions,
      filteredUsers,
      isLoading,
      isDeleting,
      currentPage,
      currentRowsPerPage,
      totalPages,
      totalRecordsCount,
      deleteDialogVisible,
      userToDelete,

      changePage,
      changeRowsPerPage,
      refreshData,
      setRoleFilter,
      onSearchChange,
      onSearchClear,
      resetFilters,
      getFullName,
      getInitials,
      getPrimaryPhone,
      formatDate,
      getRoleLabel,
      getRoleIcon,
      getRoleBorderClass,
      getAvatarBgClass,
      getRoleBadgeClass,
      getRoleChipClass,
      getStatusClass,
      getStatusLabel,
      confirmDeleteUser,
      executeDeleteUser
    };
  }
});
</script>

<style scoped lang="scss">
.users-component-container {
  background: #ffffff;
}

/* Barra de Herramientas */
.toolbar-wrapper {
  background: #ffffff;
}

.role-filter-group {
  display: flex;
  flex-wrap: wrap;
}

.filter-pill {
  border-radius: 20px;
  padding: 4px 12px;
  font-size: 12.5px;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.filter-pill-inactive {
  background: #f1f5f9 !important;
  color: #475569 !important;
  border: 1px solid #e2e8f0;

  &:hover {
    background: #e2e8f0 !important;
    color: #1e293b !important;
  }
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

/* Buscador */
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

.header-divider {
  background-color: #f1f5f9;
}

/* Tarjetas Clínicas */
.user-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  overflow: hidden;

  &:hover {
    border-color: #cbd5e1;
    box-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
    transform: translateY(-1px);
  }
}

/* Borde izquierdo distintivo por rol */
.border-role-superuser {
  border-left: 4px solid #6366f1 !important;
}

.border-role-admin {
  border-left: 4px solid #347ab6 !important;
}

.border-role-clinical {
  border-left: 4px solid #5ebc9a !important;
}

.border-role-family {
  border-left: 4px solid #a855f7 !important;
}

.border-role-default {
  border-left: 4px solid #94a3b8 !important;
}

/* Avatar */
.avatar-wrapper {
  position: relative;
  display: inline-block;
}

.user-avatar {
  font-size: 15px;
  letter-spacing: 0.5px;
}

.avatar-superuser {
  background: linear-gradient(135deg, #4f46e5 0%, #312e81 100%) !important;
}

.avatar-admin {
  background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%) !important;
}

.avatar-clinical {
  background: linear-gradient(135deg, #059669 0%, #064e3b 100%) !important;
}

.avatar-family {
  background: linear-gradient(135deg, #9333ea 0%, #581c87 100%) !important;
}

.avatar-default {
  background: linear-gradient(135deg, #64748b 0%, #334155 100%) !important;
}

.role-icon-badge {
  position: absolute;
  bottom: -2px;
  right: -2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Textos de Usuario */
.user-name {
  font-size: 15px;
  color: #0f172a;
}

.font-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

/* Chips de Rol */
.role-chip {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 600;
}

.chip-superuser {
  background: #eef2ff;
  color: #4338ca;
  border: 1px solid #c7d2fe;
}

.chip-admin {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}

.chip-clinical {
  background: #ecfdf5;
  color: #047857;
  border: 1px solid #a7f3d0;
}

.chip-family {
  background: #faf5ff;
  color: #7e22ce;
  border: 1px solid #e9d5ff;
}

.chip-default {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #e2e8f0;
}

/* Indicador de Estado Activo */
.status-indicator {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 12px;
}

.status-active {
  background: #f0fdf4;
  color: #15803d;

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: #22c55e;
    box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.25);
  }
}

.status-pending {
  background: #fffbeb;
  color: #b45309;

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: #f59e0b;
    box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.25);
  }
}

/* Botones de Acción */
.action-btn {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  transition: all 0.15s ease;
}

.action-btn-edit {
  &:hover {
    background: #eff6ff;
  }
}

.action-btn-delete {
  &:hover {
    background: #fef2f2;
  }
}

.card-divider {
  background-color: #f8fafc;
}

/* Cuerpo de Tarjeta */
.card-body {
  background: #fafcff;
}

.info-group {
  padding: 4px 0;
}

.info-label {
  letter-spacing: 0.3px;
  margin-bottom: 2px;
}

.info-value {
  color: #1e293b;
}

.info-sub {
  color: #64748b;
  margin-top: 1px;
}

/* Estado Vacío */
.empty-state-wrapper {
  background: #ffffff;
  border-radius: 12px;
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

/* Pie de Paginación */
.pagination-footer {
  border-top: 1px solid #f1f5f9;
  background: #ffffff;
}

/* Modal de Eliminación */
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
