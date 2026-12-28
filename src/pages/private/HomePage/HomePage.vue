<template>
  <q-page class="q-pa-md q-pa-lg-lg home-wrapper">
    <!-- Hero Ejecutivo Crozier -->
    <div class="hero-banner q-pa-lg q-mb-lg row items-center justify-between q-col-gutter-md">
      <div class="col-12 col-md-8">
        <div class="row items-center q-mb-xs">
          <span class="role-badge">
            <q-icon :name="roleMeta.icon" size="14px" class="q-mr-xs" />
            {{ roleMeta.label }}
          </span>
          <span class="live-chip q-ml-sm row items-center">
            <span class="pulse-dot"></span>
            Red Asistencial Activa
          </span>
        </div>
        <div class="text-h5 text-weight-bolder text-white q-mt-xs">
          Bienvenido, {{ displayName }}
        </div>
        <div class="text-body2 text-blue-1 q-mt-xs">
          {{ roleMeta.subtitle }}
        </div>
      </div>

      <div class="col-12 col-md-4 row justify-md-end q-gutter-sm">
        <q-btn
          v-if="userRole !== 'APODERADO'"
          unelevated
          no-caps
          icon="elderly"
          label="Ver Residentes"
          class="hero-primary-btn"
          @click="$router.push({ name: 'ResidentPage' })"
        />
        <q-btn
          v-if="userRole === 'SUPERUSER'"
          outline
          no-caps
          color="white"
          icon="apartment"
          label="Residencias"
          class="hero-outline-btn"
          @click="$router.push({ name: 'ResidencesPage' })"
        />
      </div>
    </div>

    <!-- Banda de KPIs Principales -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div class="col-12 col-sm-6 col-md-3" v-if="userRole === 'SUPERUSER'">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center no-wrap">
            <div class="kpi-icon-box bg-blue-1 text-primary q-mr-md flex flex-center">
              <q-icon name="apartment" size="22px" />
            </div>
            <div>
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi">Sedes Activas</div>
              <div class="text-h5 text-weight-bolder text-grey-9">
                <q-skeleton v-if="isLoading" type="text" width="36px" />
                <span v-else>{{ stats.residences }}</span>
              </div>
            </div>
          </div>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center no-wrap">
            <div class="kpi-icon-box bg-teal-1 text-teal-8 q-mr-md flex flex-center">
              <q-icon name="elderly" size="22px" />
            </div>
            <div>
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi">
                {{ userRole === 'APODERADO' ? 'Residentes Vinculados' : 'Residentes Activos' }}
              </div>
              <div class="text-h5 text-weight-bolder text-teal-9">
                <q-skeleton v-if="isLoading" type="text" width="36px" />
                <span v-else>{{ stats.residents }}</span>
              </div>
            </div>
          </div>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3" v-if="userRole !== 'APODERADO'">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center no-wrap">
            <div class="kpi-icon-box bg-indigo-1 text-indigo-8 q-mr-md flex flex-center">
              <q-icon name="medical_services" size="22px" />
            </div>
            <div>
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi">Personal / TENS</div>
              <div class="text-h5 text-weight-bolder text-indigo-9">
                <q-skeleton v-if="isLoading" type="text" width="36px" />
                <span v-else>{{ stats.employees }}</span>
              </div>
            </div>
          </div>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3" v-if="userRole === 'SUPERUSER' || userRole === 'ADMIN'">
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center no-wrap">
            <div class="kpi-icon-box bg-blue-1 text-primary q-mr-md flex flex-center">
              <q-icon name="manage_accounts" size="22px" />
            </div>
            <div>
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi">Cuentas Activas</div>
              <div class="text-h5 text-weight-bolder text-grey-9">
                <q-skeleton v-if="isLoading" type="text" width="36px" />
                <span v-else>{{ stats.users }}</span>
              </div>
            </div>
          </div>
        </q-card>
      </div>
    </div>

    <!-- Accesos Rápidos por Módulo -->
    <div class="row items-center justify-between q-mb-sm">
      <div class="text-subtitle1 text-weight-bolder text-grey-9">
        Accesos Directos
      </div>
      <div class="text-caption text-grey-6">
        Crozier Clinical OS · Normativa SEREMI / Ley N° 20.584
      </div>
    </div>

    <div class="row q-col-gutter-md q-mb-lg">
      <div
        v-for="action in quickActions"
        :key="action.route"
        class="col-12 col-sm-6 col-md-4 col-lg-3"
      >
        <q-card
          flat
          class="action-card cursor-pointer"
          @click="$router.push({ name: action.route })"
        >
          <div class="row items-start no-wrap q-mb-sm">
            <div class="action-icon-box flex flex-center q-mr-md" :class="action.bgClass">
              <q-icon :name="action.icon" size="22px" :class="action.colorClass" />
            </div>
            <div class="col">
              <div class="text-subtitle2 text-weight-bold text-grey-9">
                {{ action.title }}
              </div>
              <div class="text-caption text-grey-6 q-mt-xs">
                {{ action.description }}
              </div>
            </div>
          </div>
          <div class="row items-center justify-end text-caption text-weight-bold text-primary">
            <span>Ingresar</span>
            <q-icon name="arrow_forward" size="15px" class="q-ml-xs" />
          </div>
        </q-card>
      </div>
    </div>

    <!-- Panel Inferior: Cumplimiento y Estado -->
    <div class="row q-col-gutter-md">
      <div class="col-12 col-md-7">
        <q-card flat class="info-panel shadow-1">
          <div class="row items-center q-mb-md">
            <q-icon name="verified_user" size="20px" color="primary" class="q-mr-sm" />
            <div class="text-subtitle2 text-weight-bolder text-grey-9">
              Trazabilidad & Seguridad Clínica
            </div>
          </div>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <div class="compliance-item">
                <div class="row items-center q-mb-xs">
                  <q-icon name="lock" size="16px" color="teal-8" class="q-mr-xs" />
                  <span class="text-caption text-weight-bold text-grey-8">Aislamiento Multi-Sede</span>
                </div>
                <div class="text-caption text-grey-6">
                  Cada cuenta accede únicamente a los residentes, fichas y personal de su establecimiento.
                </div>
              </div>
            </div>
            <div class="col-12 col-sm-6">
              <div class="compliance-item">
                <div class="row items-center q-mb-xs">
                  <q-icon name="policy" size="16px" color="indigo-8" class="q-mr-xs" />
                  <span class="text-caption text-weight-bold text-grey-8">Ley N° 20.584</span>
                </div>
                <div class="text-caption text-grey-6">
                  Resguardo de confidencialidad de fichas clínicas y acceso en modo solo lectura para apoderados.
                </div>
              </div>
            </div>
          </div>
        </q-card>
      </div>

      <div class="col-12 col-md-5">
        <q-card flat class="info-panel shadow-1">
          <div class="row items-center q-mb-md">
            <q-icon name="monitor_heart" size="20px" color="teal-8" class="q-mr-sm" />
            <div class="text-subtitle2 text-weight-bolder text-grey-9">
              Cobertura de la Sesión
            </div>
          </div>
          <div class="q-gutter-y-sm text-body2 text-grey-8">
            <div class="row items-center justify-between">
              <span class="text-caption text-grey-6">Rol activo</span>
              <span class="text-caption text-weight-bold text-grey-9">{{ roleMeta.label }}</span>
            </div>
            <q-separator />
            <div class="row items-center justify-between">
              <span class="text-caption text-grey-6">Correo institucional</span>
              <span class="text-caption text-weight-medium text-grey-9">{{ userEmail }}</span>
            </div>
            <q-separator />
            <div class="row items-center justify-between">
              <span class="text-caption text-grey-6">Alcance operativo</span>
              <span class="text-caption text-weight-bold text-primary">{{ scopeLabel }}</span>
            </div>
          </div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref } from 'vue';
import apiClient from 'src/plugins/axios';

export default defineComponent({
  name: 'HomePage',

  setup() {
    const isLoading = ref(false);
    const stats = ref({
      residences: 0,
      residents: 0,
      employees: 0,
      users: 0
    });

    const currentUser = computed(() => {
      try {
        const raw = localStorage.getItem('user');
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    });

    const userRole = computed(() => String(currentUser.value?.role || 'PROFESIONAL').toUpperCase());
    const displayName = computed(() => currentUser.value?.name || 'Equipo Crozier');
    const userEmail = computed(() => currentUser.value?.email || 'Sin correo');

    const scopeLabel = computed(() => {
      if (userRole.value === 'SUPERUSER') return 'Global Multisitio';
      return currentUser.value?.company?.companyName || 'Residencia Asignada';
    });

    const roleMeta = computed(() => {
      switch (userRole.value) {
        case 'SUPERUSER':
          return {
            label: 'Super Administrador',
            icon: 'verified_user',
            subtitle: 'Supervisión corporativa multisitio de residencias ELEAM, usuarios y operación clínica.'
          };
        case 'ADMIN':
          return {
            label: 'Administrador de Sede',
            icon: 'shield',
            subtitle: 'Gestión operativa de residentes, equipo clínico, áreas y cuentas de su residencia.'
          };
        case 'APODERADO':
          return {
            label: 'Familiar o Apoderado',
            icon: 'family_restroom',
            subtitle: 'Portal de seguimiento y acompañamiento en modo solo lectura.'
          };
        default:
          return {
            label: 'Equipo Clínico & TENS',
            icon: 'medical_services',
            subtitle: 'Acceso a fichas clínicas, signos vitales diarios y evolución de residentes.'
          };
      }
    });

    const quickActions = computed(() => {
      const items: Array<{
        title: string;
        description: string;
        icon: string;
        route: string;
        bgClass: string;
        colorClass: string;
      }> = [];

      items.push({
        title: 'Residentes',
        description: userRole.value === 'APODERADO'
          ? 'Consulta de fichas vinculadas en solo lectura.'
          : 'Listado, ingreso, antecedentes y fichas clínicas.',
        icon: 'elderly',
        route: 'ResidentPage',
        bgClass: 'bg-teal-1',
        colorClass: 'text-teal-8'
      });

      if (userRole.value === 'SUPERUSER') {
        items.push({
          title: 'Residencias & Sedes',
          description: 'Alta y administración multi-sede de establecimientos ELEAM.',
          icon: 'apartment',
          route: 'ResidencesPage',
          bgClass: 'bg-blue-1',
          colorClass: 'text-primary'
        });
      }

      if (userRole.value === 'SUPERUSER' || userRole.value === 'ADMIN') {
        items.push({
          title: 'Usuarios & Roles',
          description: 'Gestión de credenciales, permisos y acceso por sede.',
          icon: 'manage_accounts',
          route: 'UsersPage',
          bgClass: 'bg-indigo-1',
          colorClass: 'text-indigo-8'
        });
      }

      if (userRole.value !== 'APODERADO') {
        items.push({
          title: 'Personal / TENS',
          description: 'Dotación de trabajadores y equipo de cuidado.',
          icon: 'badge',
          route: 'Employee',
          bgClass: 'bg-blue-1',
          colorClass: 'text-primary'
        });

        items.push({
          title: 'Áreas de Residencia',
          description: 'Organización de zonas, pabellones y unidades.',
          icon: 'grid_view',
          route: 'Areas',
          bgClass: 'bg-teal-1',
          colorClass: 'text-teal-8'
        });
      }

      items.push({
        title: 'Mi Perfil',
        description: 'Revisa y actualiza tus datos de cuenta.',
        icon: 'account_circle',
        route: 'EditUser',
        bgClass: 'bg-grey-2',
        colorClass: 'text-grey-8'
      });

      return items;
    });

    const loadDashboardStats = async () => {
      isLoading.value = true;
      try {
        if (userRole.value === 'SUPERUSER' || userRole.value === 'ADMIN') {
          const [compRes, usersRes] = await Promise.all([
            apiClient.post('/companies/pagination', { limit: 1, offset: 0 }).catch(() => null),
            apiClient.post('/users/pagination', { limit: 1, offset: 0 }).catch(() => null)
          ]);

          const totals = compRes?.data?.data?.totals;
          if (totals) {
            stats.value.residences = totals.residences || 0;
            stats.value.residents = totals.residents || 0;
            stats.value.employees = totals.employees || 0;
          }
          const userCounts = usersRes?.data?.data?.counts;
          if (userCounts) {
            stats.value.users = userCounts.total || 0;
          }
        } else {
          const companyId = currentUser.value?.companyId;
          const query = companyId ? `?companyId=${companyId}&state=active` : '?state=active';
          const res = await apiClient.get(`/residents${query}`).catch(() => null);
          stats.value.residents = res?.data?.residents?.length || 0;
        }
      } finally {
        isLoading.value = false;
      }
    };

    onMounted(() => {
      loadDashboardStats();
    });

    return {
      isLoading,
      stats,
      userRole,
      displayName,
      userEmail,
      scopeLabel,
      roleMeta,
      quickActions
    };
  }
});
</script>

<style scoped lang="scss">
.home-wrapper {
  background-color: #f8fafc;
  min-height: calc(100vh - 62px);
}

.hero-banner {
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 65%, #1e40af 100%);
  border-radius: 18px;
  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.14);
}

.role-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 11.5px;
  font-weight: 700;
  color: #ffffff;
  background: rgba(52, 122, 182, 0.45);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.live-chip {
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 11.5px;
  font-weight: 600;
  color: #a7f3d0;
  background: rgba(16, 185, 129, 0.15);
  border: 1px solid rgba(16, 185, 129, 0.35);
  gap: 6px;
}

.pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: #34d399;
  box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.25);
}

.hero-primary-btn {
  background: linear-gradient(135deg, #347ab6 0%, #2563eb 100%);
  color: #ffffff;
  font-weight: 700;
  border-radius: 10px;
  height: 40px;
  padding: 0 18px;
}

.hero-outline-btn {
  border-radius: 10px;
  height: 40px;
  font-weight: 600;
}

.kpi-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 16px;
  transition: all 0.2s ease;

  &:hover {
    border-color: #cbd5e1;
    transform: translateY(-1px);
  }
}

.kpi-icon-box {
  width: 46px;
  height: 46px;
  border-radius: 12px;
}

.uppercase-kpi {
  font-size: 11px;
  letter-spacing: 0.5px;
}

.action-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    border-color: #347ab6;
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06);
    transform: translateY(-2px);
  }
}

.action-icon-box {
  width: 42px;
  height: 42px;
  min-width: 42px;
  border-radius: 11px;
}

.info-panel {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 18px;
  height: 100%;
}

.compliance-item {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 11px;
  padding: 12px;
  height: 100%;
}
</style>
