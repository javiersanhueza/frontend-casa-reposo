<template>
  <q-layout view="lHh Lpr lFf" class="bg-slate-50 layout-root">
    <!-- Header Clínico Corporativo (MedTech Enterprise) -->
    <q-header class="executive-header text-white shadow-1">
      <q-toolbar class="q-px-md header-toolbar">
        <!-- Botón Toggle Drawer -->
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Abrir Menú"
          class="header-toggle-btn q-mr-sm"
          @click="toggleLeftDrawer"
        />

        <!-- Marca Institucional -->
        <div
          class="row items-center no-wrap cursor-pointer brand-header-link"
          @click="$router.push({ name: 'Home' })"
        >
          <div class="header-logo-box q-mr-sm flex flex-center">
            <q-icon name="health_and_safety" color="white" size="22px" />
          </div>
          <div>
            <div class="text-subtitle1 text-weight-bolder text-white tracking-wide line-height-tight">
              Crozier
            </div>
            <div class="header-badge-tag text-teal-3 text-weight-bold">
              CLINICAL OS
            </div>
          </div>
        </div>

        <q-space />

        <!-- Chip de Telemetría de Red Asistencial -->
        <div class="header-status-chip gt-sm row items-center q-mr-md">
          <span class="status-pulse-wrapper q-mr-xs">
            <span class="status-pulse-ring"></span>
            <span class="status-pulse-dot"></span>
          </span>
          <span class="text-caption text-weight-medium text-blue-1">Red Asistencial Activa</span>
        </div>

        <!-- Indicador de Sede / Alcance Multi-Residencia -->
        <div class="row items-center no-wrap q-mr-sm">
          <q-chip
            v-if="isSuperUser"
            color="indigo-9"
            text-color="white"
            icon="verified_user"
            class="text-weight-bold shadow-1 facility-chip"
          >
            Super Administrador Global
          </q-chip>

          <q-chip
            v-else
            color="blue-10"
            text-color="white"
            icon="apartment"
            class="text-weight-bold shadow-1 facility-chip"
          >
            {{ currentCompanyName }}
          </q-chip>
        </div>

        <!-- Menú de Perfil de Usuario -->
        <menu-component />
      </q-toolbar>
    </q-header>

    <!-- Menú Lateral (Drawer) -->
    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      :width="270"
      class="bg-white drawer-container"
      :elevation="0"
    >
      <drawer-component />
    </q-drawer>

    <!-- Contenedor Principal de Vistas -->
    <q-page-container class="page-container-root">
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script lang="ts">
import { defineComponent, ref, computed } from 'vue';

import MenuComponent from 'layouts/components/Menu.vue';
import DrawerComponent from 'layouts/components/Drawer.vue';
import { globalMixin } from 'src/mixins/globalMixin';

export default defineComponent({
  name: 'HomeLayout',

  mixins: [globalMixin],

  components: { DrawerComponent, MenuComponent },

  setup() {
    const leftDrawerOpen = ref(false);

    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    const isSuperUser = user?.role === 'SUPERUSER' || user?.roles?.superUser === true;

    const currentCompanyName = computed(() => {
      const companySelected = localStorage.getItem('companySelected');
      if (companySelected) {
        try {
          const parsed = JSON.parse(companySelected);
          return parsed.name || parsed.companyName || 'Residencia Activa';
        } catch {
          return 'Residencia Activa';
        }
      }
      return 'Residencia Activa';
    });

    const toggleLeftDrawer = () => {
      leftDrawerOpen.value = !leftDrawerOpen.value;
    };

    return {
      leftDrawerOpen,
      isSuperUser,
      currentCompanyName,
      toggleLeftDrawer,
    };
  },
});
</script>

<style scoped lang="scss">
.layout-root {
  min-height: 100vh;
}

.bg-slate-50 {
  background-color: #f8fafc;
}

/* Header Ejecutivo MedTech */
.executive-header {
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.header-toolbar {
  min-height: 62px;
}

.header-toggle-btn {
  transition: background-color 0.2s ease;
  &:hover {
    background: rgba(255, 255, 255, 0.12);
  }
}

.header-logo-box {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  background: linear-gradient(135deg, #347ab6 0%, #1e40af 100%);
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.brand-header-link {
  user-select: none;
}

.line-height-tight {
  line-height: 1.2;
}

.header-badge-tag {
  font-size: 9.5px;
  letter-spacing: 0.8px;
}

/* Status Chip Pulsante en Header */
.header-status-chip {
  padding: 4px 10px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.status-pulse-wrapper {
  position: relative;
  display: inline-flex;
  width: 7px;
  height: 7px;
}

.status-pulse-ring {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background-color: #34d399;
  animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
  opacity: 0.75;
}

.status-pulse-dot {
  position: relative;
  display: inline-flex;
  border-radius: 50%;
  width: 7px;
  height: 7px;
  background-color: #10b981;
}

@keyframes ping {
  75%, 100% {
    transform: scale(2.2);
    opacity: 0;
  }
}

.facility-chip {
  font-size: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.page-container-root {
  background-color: #f8fafc;
}

.drawer-container {
  border-right: 1px solid #e2e8f0;
}
</style>
