<template>
  <q-page class="q-pa-md q-pa-lg-lg home-wrapper">
    <!-- Encabezado Limpio y Sobrio Crozier (sin doble bloque oscuro) -->
    <div class="row items-center justify-between q-mb-lg q-col-gutter-sm">
      <div class="col-12 col-md-auto">
        <div class="row items-center no-wrap">
          <div class="page-icon-box q-mr-md flex flex-center shadow-1">
            <q-icon :name="roleMeta.icon" size="24px" color="white" />
          </div>
          <div>
            <div class="text-h6 text-weight-bolder text-grey-9 page-title">
              {{ displayName }}
            </div>
            <div class="text-caption text-grey-7 page-subtitle">
              {{ roleMeta.subtitle }}
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-md-auto row items-center q-gutter-sm">
        <q-btn
          v-if="userRole === 'SUPERUSER'"
          outline
          no-caps
          color="primary"
          icon="corporate_fare"
          label="Empresas"
          class="header-outline-btn"
          @click="$router.push({ name: 'OrganizationsPage' })"
        />
        <q-btn
          v-if="userRole === 'SUPERUSER' || userRole === 'ADMIN_EMPRESA'"
          :outline="userRole !== 'SUPERUSER' && userRole !== 'ADMIN_EMPRESA'"
          :unelevated="userRole === 'SUPERUSER' || userRole === 'ADMIN_EMPRESA'"
          no-caps
          color="primary"
          icon="apartment"
          :label="userRole === 'SUPERUSER' ? 'Residencias' : 'Mis Sedes'"
          class="header-primary-btn"
          @click="$router.push({ name: 'ResidencesPage' })"
        />
        <q-btn
          v-if="userRole !== 'SUPERUSER' && userRole !== 'ADMIN_EMPRESA'"
          unelevated
          no-caps
          color="primary"
          icon="folder_shared"
          :label="userRole === 'APODERADO' ? 'Ver Residentes' : 'Residentes & Fichas'"
          class="header-primary-btn"
          @click="$router.push({ name: 'ResidentPage' })"
        />
      </div>
    </div>

    <!-- Banda de KPIs con Ancho Dinámico Sin Huecos -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div
        v-for="kpi in kpiCards"
        :key="kpi.label"
        :class="kpiColClass"
      >
        <q-card class="kpi-card shadow-1" flat>
          <div class="row items-center justify-between no-wrap">
            <div>
              <div class="text-caption text-weight-bold text-grey-6 uppercase-kpi">
                {{ kpi.label }}
              </div>
              <div class="text-h5 text-weight-bolder q-mt-xs" :class="kpi.valueClass">
                <q-skeleton v-if="isLoading" type="text" width="36px" />
                <span v-else>{{ kpi.value }}</span>
              </div>
            </div>
            <div class="kpi-icon-box flex flex-center" :class="kpi.bgClass">
              <q-icon :name="kpi.icon" size="22px" :class="kpi.iconClass" />
            </div>
          </div>
        </q-card>
      </div>
    </div>

    <!-- Accesos Directos por Rol -->
    <div class="row items-center justify-between q-mb-sm">
      <div class="text-subtitle2 text-weight-bolder text-grey-9 uppercase-section">
        Accesos Rápidos
      </div>
      <div class="text-caption text-grey-6">
        Normativa SEREMI · Ley N° 20.584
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

    <!-- Resumen de Sesión y Cumplimiento -->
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
                  Cada cuenta accede únicamente a los datos autorizados según su rol, empresa y residencia.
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
                  Resguardo de confidencialidad de fichas clínicas y acceso en solo lectura para apoderados.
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
              Resumen de Sesión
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
            <template v-if="userRole === 'ADMIN_EMPRESA' && currentPlan">
              <q-separator />
              <div class="row items-center justify-between">
                <span class="text-caption text-grey-6">Plan activo</span>
                <span class="text-caption text-weight-bold text-indigo-8">{{ currentPlan.name }}</span>
              </div>
              <div class="row items-center justify-between">
                <span class="text-caption text-grey-6">Sedes permitidas</span>
                <span class="text-caption text-weight-bold" :class="currentPlan.maxSites && currentPlan.sitesUsed >= currentPlan.maxSites ? 'text-negative' : 'text-teal-8'">
                  {{ currentPlan.maxSites ? `${currentPlan.sitesUsed} / ${currentPlan.maxSites} usadas` : `${currentPlan.sitesUsed} · Ilimitadas` }}
                </span>
              </div>
            </template>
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
    const currentPlan = ref<{
      id: number;
      name: string;
      maxSites: number | null;
      sitesUsed: number;
    } | null>(null);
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
      if (userRole.value === 'ADMIN_EMPRESA') return 'Todas las Sedes de la Empresa';
      return currentUser.value?.company?.companyName || 'Residencia Asignada';
    });

    const roleMeta = computed(() => {
      switch (userRole.value) {
        case 'SUPERUSER':
          return {
            label: 'Super Administrador',
            icon: 'verified_user',
            subtitle: 'Supervisión global de empresas, residencias ELEAM y seguridad.'
          };
        case 'ADMIN_EMPRESA':
          return {
            label: 'Administrador de Empresa',
            icon: 'corporate_fare',
            subtitle: 'Gestión consolidada de sedes, planes y usuarios de tu organización.'
          };
        case 'ADMIN':
          return {
            label: 'Administrador de Sede',
            icon: 'shield',
            subtitle: 'Gestión operativa de residentes, personal, áreas y cuentas de tu residencia.'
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

    const kpiCards = computed(() => {
      const cards: Array<{
        label: string;
        value: number;
        icon: string;
        bgClass: string;
        iconClass: string;
        valueClass: string;
      }> = [];

      if (userRole.value === 'SUPERUSER' || userRole.value === 'ADMIN_EMPRESA') {
        cards.push({
          label: userRole.value === 'SUPERUSER' ? 'Sedes Activas' : 'Mis Sedes',
          value: stats.value.residences,
          icon: 'apartment',
          bgClass: 'bg-blue-1',
          iconClass: 'text-primary',
          valueClass: 'text-grey-9'
        });
      }

      cards.push({
        label: userRole.value === 'APODERADO' ? 'Residentes Vinculados' : 'Residentes Activos',
        value: stats.value.residents,
        icon: 'elderly',
        bgClass: 'bg-teal-1',
        iconClass: 'text-teal-8',
        valueClass: 'text-teal-9'
      });

      if (userRole.value !== 'APODERADO') {
        cards.push({
          label: 'Personal / TENS',
          value: stats.value.employees,
          icon: 'medical_services',
          bgClass: 'bg-indigo-1',
          iconClass: 'text-indigo-8',
          valueClass: 'text-indigo-9'
        });
      }

      if (userRole.value === 'SUPERUSER' || userRole.value === 'ADMIN_EMPRESA' || userRole.value === 'ADMIN') {
        cards.push({
          label: 'Cuentas Activas',
          value: stats.value.users,
          icon: 'manage_accounts',
          bgClass: 'bg-blue-1',
          iconClass: 'text-primary',
          valueClass: 'text-grey-9'
        });
      }

      return cards;
    });

    const kpiColClass = computed(() => {
      const count = kpiCards.value.length;
      if (count === 4) return 'col-12 col-sm-6 col-md-3';
      if (count === 3) return 'col-12 col-sm-6 col-md-4';
      if (count === 2) return 'col-12 col-sm-6';
      return 'col-12';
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

      if (userRole.value !== 'SUPERUSER' && userRole.value !== 'ADMIN_EMPRESA') {
        items.push({
          title: userRole.value === 'APODERADO' ? 'Residentes Vinculados' : 'Residentes & Fichas',
          description: userRole.value === 'APODERADO'
            ? 'Consulta de fichas vinculadas en solo lectura.'
            : 'Listado, ingreso, antecedentes y fichas clínicas.',
          icon: 'elderly',
          route: 'ResidentPage',
          bgClass: 'bg-teal-1',
          colorClass: 'text-teal-8'
        });
      }

      if (userRole.value === 'SUPERUSER') {
        items.push({
          title: 'Empresas & Grupos',
          description: 'Alta y administración de razones sociales.',
          icon: 'corporate_fare',
          route: 'OrganizationsPage',
          bgClass: 'bg-indigo-1',
          colorClass: 'text-indigo-8'
        });
      }

      if (userRole.value === 'SUPERUSER' || userRole.value === 'ADMIN_EMPRESA') {
        items.push({
          title: userRole.value === 'SUPERUSER' ? 'Residencias' : 'Mis Sedes',
          description: 'Alta y administración de establecimientos ELEAM.',
          icon: 'apartment',
          route: 'ResidencesPage',
          bgClass: 'bg-blue-1',
          colorClass: 'text-primary'
        });
      }

      if (userRole.value === 'SUPERUSER' || userRole.value === 'ADMIN_EMPRESA' || userRole.value === 'ADMIN') {
        items.push({
          title: userRole.value === 'ADMIN' ? 'Usuarios de Sede' : 'Usuarios & Roles',
          description: 'Gestión de credenciales, permisos y acceso.',
          icon: 'manage_accounts',
          route: 'UsersPage',
          bgClass: 'bg-indigo-1',
          colorClass: 'text-indigo-8'
        });
      }

      if (userRole.value === 'ADMIN') {
        items.push({
          title: 'Personal & Turnos',
          description: 'Dotación de trabajadores y equipo de cuidado.',
          icon: 'badge',
          route: 'Employee',
          bgClass: 'bg-blue-1',
          colorClass: 'text-primary'
        });

        items.push({
          title: 'Áreas & Pabellones',
          description: 'Organización de zonas y unidades residenciales.',
          icon: 'meeting_room',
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
        if (userRole.value === 'SUPERUSER' || userRole.value === 'ADMIN_EMPRESA' || userRole.value === 'ADMIN') {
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
          if (compRes?.data?.data?.plan) {
            currentPlan.value = compRes.data.data.plan;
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
      currentPlan,
      userRole,
      displayName,
      userEmail,
      scopeLabel,
      roleMeta,
      kpiCards,
      kpiColClass,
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

.page-icon-box {
  width: 46px;
  height: 46px;
  min-width: 46px;
  border-radius: 12px;
  background: linear-gradient(135deg, #347ab6 0%, #1e40af 100%);
  box-shadow: 0 4px 12px rgba(52, 122, 182, 0.28);
}

.page-title {
  font-size: 1.28rem;
  line-height: 1.2;
}

.page-subtitle {
  font-size: 0.84rem;
  line-height: 1.35;
}

.header-primary-btn {
  height: 40px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 13px;
  background: linear-gradient(135deg, #347ab6 0%, #1e40af 100%) !important;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
}

.header-outline-btn {
  height: 40px;
  border-radius: 10px;
  font-weight: 600;
  font-size: 13px;
  background: #ffffff;
}

.kpi-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 16px 18px;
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

.uppercase-section {
  font-size: 12px;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  color: #475569;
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
