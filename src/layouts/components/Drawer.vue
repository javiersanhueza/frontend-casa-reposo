<template>
  <div class="drawer-wrapper column justify-between fit">
    <!-- Header del Menú Lateral -->
    <div class="drawer-header q-pa-md border-bottom-subtle">
      <div class="row items-center no-wrap">
        <div class="drawer-brand-icon flex flex-center q-mr-sm">
          <q-icon name="health_and_safety" color="white" size="22px" />
        </div>
        <div>
          <div class="text-weight-bolder text-grey-9 text-subtitle2 letter-spacing-title">
            Crozier
          </div>
          <div class="text-caption text-grey-6 font-11">
            Ecosistema Clínico ELEAM
          </div>
        </div>
      </div>
    </div>

    <!-- Navegación con Scroll -->
    <q-scroll-area class="col fit-scroll">
      <q-list class="q-py-sm">
        <!-- Grupo 1: Módulos Clínicos -->
        <div class="drawer-section-title q-px-md q-pt-sm q-pb-xs">
          CLÍNICA & RESIDENTES
        </div>
        <item-component
          v-for="option in menuClinical"
          :id="option.id"
          :key="option.id"
          :to="option.to"
          :show="link === option.to"
          :label="option.label"
          :icon="option.icon"
          :set-active="() => setActive(option.to)"
        />

        <!-- Grupo 2: Administración Local -->
        <template v-if="menuLocalAdmin.length > 0">
          <div class="drawer-section-title q-px-md q-pt-md q-pb-xs">
            ADMINISTRACIÓN DE SEDE
          </div>
          <item-component
            v-for="option in menuLocalAdmin"
            :id="option.id"
            :key="option.id"
            :to="option.to"
            :show="link === option.to"
            :label="option.label"
            :icon="option.icon"
            :set-active="() => setActive(option.to)"
          />
        </template>

        <!-- Grupo 3: Configuraciones Globales (SuperUser / Admin) -->
        <template v-if="menuGlobalConfig.length > 0">
          <div class="drawer-section-title q-px-md q-pt-md q-pb-xs">
            CONFIGURACIÓN GLOBAL
          </div>
          <item-component
            v-for="option in menuGlobalConfig"
            :id="option.id"
            :key="option.id"
            :to="option.to"
            :show="link === option.to"
            :label="option.label"
            :icon="option.icon"
            :set-active="() => setActive(option.to)"
          />
        </template>
      </q-list>
    </q-scroll-area>

    <!-- Footer del Drawer -->
    <div class="drawer-footer q-pa-sm border-top-subtle bg-slate-50">
      <div class="row items-center justify-between text-caption text-grey-6 q-px-xs">
        <span class="text-weight-bold font-11">Crozier OS v2.6</span>
        <span class="row items-center font-11">
          <q-icon name="verified" size="14px" class="q-mr-xs text-positive" />
          Norma MINSAL
        </span>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { ref, computed, defineComponent, watch } from 'vue';
import ItemComponent from 'layouts/components/Item.vue';
import { Menu } from 'layouts/interfaces';
import { useRoute } from 'vue-router';

export default defineComponent({
  name: 'DrawerComponent',
  components: { ItemComponent },

  setup() {
    const route = useRoute();
    const link = ref(route.name);

    watch(
      () => route.name,
      (newRouteName) => {
        link.value = newRouteName;
      }
    );

    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    const userRole = (user?.role || '').toUpperCase();
    const userRoles = user?.roles || {};

    const hasRole = (allowedRoles?: string[]) => {
      if (!allowedRoles || allowedRoles.length === 0) return true;
      if (userRole === 'SUPERUSER') return true;

      return allowedRoles.some(roleStr => {
        if (roleStr.toUpperCase() === userRole) return true;
        if (roleStr.toLowerCase() === 'superuser' && userRole === 'SUPERUSER') return true;
        if (roleStr.includes(':')) {
          const [roleKey, roleValue] = roleStr.split(':');
          return userRoles[roleKey] === roleValue;
        }
        return userRoles[roleStr] === true;
      });
    };

    // 1. Módulos Clínicos y Asistenciales
    const rawMenuClinical: Menu[] = [
      { id: 1, to: 'Home', icon: 'space_dashboard', label: 'Panel Principal' },
      {
        id: 2,
        to: 'ResidentPage',
        icon: 'folder_shared',
        label: 'Residentes & Fichas',
        roles: ['admin', 'profesional', 'apoderado', 'superUser', 'owner:Administrador Residencia', 'owner:Dueño Residencia']
      }
    ];

    // 2. Administración Local de la Sede
    const rawMenuLocalAdmin: Menu[] = [
      {
        id: 8,
        to: 'Employee',
        icon: 'badge',
        label: 'Personal & Turnos',
        roles: ['superUser', 'admin', 'owner:Administrador Residencia', 'owner:Dueño Residencia']
      },
      {
        id: 3,
        to: 'Areas',
        icon: 'meeting_room',
        label: 'Áreas & Pabellones',
        roles: ['superUser', 'admin', 'owner:Administrador Residencia', 'owner:Dueño Residencia']
      }
    ];

    // 3. Configuración Global (Multi-Tenant y Usuarios)
    const rawMenuGlobalConfig: Menu[] = [
      {
        id: 5,
        to: 'ResidencesPage',
        icon: 'domain',
        label: 'Red de Residencias',
        roles: ['superUser', 'admin']
      },
      {
        id: 6,
        to: 'UsersPage',
        icon: 'manage_accounts',
        label: 'Usuarios & Accesos',
        roles: ['superUser', 'admin']
      }
    ];

    const menuClinical = computed(() => rawMenuClinical.filter(item => hasRole(item.roles)));
    const menuLocalAdmin = computed(() => rawMenuLocalAdmin.filter(item => hasRole(item.roles)));
    const menuGlobalConfig = computed(() => rawMenuGlobalConfig.filter(item => hasRole(item.roles)));

    const setActive = (to: string) => {
      link.value = to;
    };

    return {
      menuClinical,
      menuLocalAdmin,
      menuGlobalConfig,
      link,
      setActive
    };
  }
});
</script>

<style scoped lang="scss">
.drawer-wrapper {
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
}

.border-bottom-subtle {
  border-bottom: 1px solid #e2e8f0;
}

.border-top-subtle {
  border-top: 1px solid #e2e8f0;
}

.bg-slate-50 {
  background-color: #f8fafc;
}

.drawer-brand-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: linear-gradient(135deg, #347ab6 0%, #1e40af 100%);
  box-shadow: 0 3px 10px rgba(52, 122, 182, 0.3);
}

.letter-spacing-title {
  letter-spacing: 0.3px;
}

.font-11 {
  font-size: 11px;
}

.drawer-section-title {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.6px;
  color: #94a3b8;
  text-transform: uppercase;
}

.fit-scroll {
  height: calc(100% - 110px);
}
</style>
