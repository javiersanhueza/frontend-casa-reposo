<template>
  <q-page class="q-pa-md q-pa-lg-lg page-wrapper">
    <!-- Encabezado Clínico y Corporativo Crozier -->
    <div class="row items-center justify-between q-mb-lg header-section">
      <div class="row items-center no-wrap">
        <div class="page-icon-box q-mr-md flex flex-center shadow-1">
          <q-icon name="manage_accounts" size="26px" color="white" />
        </div>
        <div>
          <div class="text-h6 text-weight-bolder text-grey-9 page-title">
            Usuarios & Credenciales de Acceso
          </div>
          <div class="text-caption text-grey-7 page-subtitle">
            Administración centralizada de cuentas, roles y seguridad
          </div>
        </div>
      </div>

      <q-btn
        unelevated
        color="primary"
        icon="person_add"
        label="Registrar"
        no-caps
        class="gt-xs text-weight-bold create-user-btn"
        @click="openCreateDialog"
      />
    </div>

    <!-- Barra de Métricas y KPIs de Usuarios (2x2 en móvil) -->
    <div class="row q-col-gutter-sm q-col-gutter-md-md q-mb-md q-mb-md-lg">
      <div class="col-6 col-md-3">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center no-wrap">
            <div class="kpi-icon-box bg-blue-1 text-primary q-mr-md flex flex-center">
              <q-icon name="groups" size="22px" />
            </div>
            <div>
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi">Total Cuentas</div>
              <div class="text-h6 text-weight-bolder text-grey-9">{{ totalUsersCount }}</div>
            </div>
          </div>
        </q-card>
      </div>

      <div class="col-6 col-md-3">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center no-wrap">
            <div class="kpi-icon-box bg-indigo-1 text-indigo-8 q-mr-sm q-mr-md-md flex flex-center">
              <q-icon name="verified_user" size="22px" />
            </div>
            <div>
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi">Super Admins</div>
              <div class="text-h6 text-weight-bolder text-indigo-9">{{ superUsersCount }}</div>
            </div>
          </div>
        </q-card>
      </div>

      <div class="col-6 col-md-3">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center no-wrap">
            <div class="kpi-icon-box bg-primary-1 text-primary q-mr-sm q-mr-md-md flex flex-center">
              <q-icon name="shield" size="22px" />
            </div>
            <div>
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi">Administradores</div>
              <div class="text-h6 text-weight-bolder text-grey-9">{{ adminUsersCount }}</div>
            </div>
          </div>
        </q-card>
      </div>

      <div class="col-6 col-md-3">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center no-wrap">
            <div class="kpi-icon-box bg-teal-1 text-teal-8 q-mr-sm q-mr-md-md flex flex-center">
              <q-icon name="medical_services" size="22px" />
            </div>
            <div>
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi">Equipo Clínico</div>
              <div class="text-h6 text-weight-bolder text-teal-9">{{ clinicalUsersCount }}</div>
            </div>
          </div>
        </q-card>
      </div>
    </div>

    <!-- Contenedor Principal de la Lista de Usuarios -->
    <q-card class="main-content-card shadow-1" flat>
      <q-card-section class="q-pa-none">
        <users-component
          @edit-user="handleEditUser"
          @user-deleted="refreshKpis"
        />
      </q-card-section>
    </q-card>

    <!-- Botón flotante para móvil -->
    <q-page-sticky class="lt-sm" position="bottom-right" :offset="[18, 18]">
      <q-btn fab icon="add" color="primary" class="mobile-fab" @click="openCreateDialog" />
    </q-page-sticky>

    <!-- Modal de Creación / Edición de Usuario -->
    <new-user
      :title="isEdit ? 'Actualizar Usuario' : 'Registrar Usuario'"
      :is-edit="isEdit"
      :user-edit="selectedUser"
      v-model:dialogVisible="dialogVisible"
      @submitted="handleUserSubmit"
    />
  </q-page>
</template>

<script lang="ts">
import { defineComponent, ref, computed } from 'vue';
import { Notify } from 'quasar';

import UsersComponent from 'pages/private/UsersPage/components/UsersComponent.vue';
import NewUser from 'pages/private/UsersPage/components/NewUser.vue';
import { useUserStore } from 'stores/user';
import pinia from 'src/stores';

export default defineComponent({
  name: 'UsersPage',

  components: { NewUser, UsersComponent },

  setup() {
    const dialogVisible = ref(false);
    const isEdit = ref(false);
    const selectedUser = ref<any>(null);
    const userStore = useUserStore(pinia());

    const totalUsersCount = computed(() => {
      const counts = userStore.counts;
      return counts.total || userStore.users?.length || 0;
    });

    const superUsersCount = computed(() => {
      const counts = userStore.counts;
      return counts.total > 0
        ? counts.superUser
        : (userStore.users || []).filter(u => (u.role || '').toUpperCase() === 'SUPERUSER').length;
    });

    const adminUsersCount = computed(() => {
      const counts = userStore.counts;
      return counts.total > 0
        ? counts.admin
        : (userStore.users || []).filter(u => (u.role || '').toUpperCase() === 'ADMIN').length;
    });

    const clinicalUsersCount = computed(() => {
      const counts = userStore.counts;
      return counts.total > 0
        ? counts.clinical
        : (userStore.users || []).filter(u => {
            const r = (u.role || '').toUpperCase();
            return r === 'PROFESIONAL' || r === 'TENS' || r === 'DT';
          }).length;
    });

    const openCreateDialog = () => {
      isEdit.value = false;
      selectedUser.value = null;
      dialogVisible.value = true;
    };

    const handleEditUser = (user: any) => {
      isEdit.value = true;
      selectedUser.value = { ...user };
      dialogVisible.value = true;
    };

    const refreshKpis = async () => {
      await userStore.getUsersPagination();
    };

    const handleUserSubmit = async (userData: any, closeDialog: () => void) => {
      try {
        if (isEdit.value) {
          const targetId = userData.userId || userData.id || (selectedUser.value && (selectedUser.value.userId || selectedUser.value.id));
          if (!targetId) {
            throw new Error('Identificador de usuario no encontrado');
          }

          const fullName = `${userData.firstName || ''} ${userData.secondName || ''} ${userData.firstSurname || ''} ${userData.secondSurname || ''}`.trim().replace(/\s+/g, ' ');
          const roleUpper = (userData.role || '').toUpperCase();

          await userStore.updateUser(targetId, {
            name: fullName,
            email: userData.email,
            role: roleUpper,
            specialty: roleUpper === 'PROFESIONAL' ? (userData.specialty || null) : null,
            status: userData.status,
            phone: userData.phone,
            run: userData.run,
            companyId: roleUpper === 'SUPERUSER' ? null : userData.companyId
          });

          closeDialog();

          Notify.create({
            type: 'positive',
            message: 'Usuario actualizado exitosamente',
            position: 'top',
            icon: 'check_circle',
            timeout: 3000
          });

          await userStore.getUsersPagination();
        } else {
          // Creación de nuevo usuario
          let response;
          const roleUpper = (userData.role || '').toUpperCase();

          if (roleUpper === 'SUPERUSER') {
            response = await userStore.createSuperUser({
              ...userData,
              companyId: null,
              secret: 'reposo_jwtkey'
            });
          } else {
            response = await userStore.createUser(userData);
          }

          if (response) {
            closeDialog();

            Notify.create({
              type: 'positive',
              message: 'Usuario registrado exitosamente',
              position: 'top',
              icon: 'check_circle',
              timeout: 3000
            });

            await userStore.getUsersPagination();
          }
        }
      } catch (err: any) {
        console.error('Error al guardar usuario:', err);
        Notify.create({
          type: 'negative',
          message: err?.response?.data?.message || 'Error al procesar el usuario',
          position: 'top',
          icon: 'error_outline'
        });
      }
    };

    return {
      dialogVisible,
      isEdit,
      selectedUser,
      totalUsersCount,
      superUsersCount,
      adminUsersCount,
      clinicalUsersCount,
      openCreateDialog,
      handleEditUser,
      refreshKpis,
      handleUserSubmit
    };
  },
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

.create-user-btn {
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

/* KPI Cards */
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

/* Main Content Card */
.main-content-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  overflow: hidden;
}
</style>
