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
        <template v-for="(section, sIdx) in visibleSections" :key="section.title">
          <div
            class="drawer-section-title q-px-md q-pb-xs"
            :class="sIdx === 0 ? 'q-pt-sm' : 'q-pt-md'"
          >
            {{ section.title }}
          </div>
          <item-component
            v-for="option in section.items"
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
import { useRoute } from 'vue-router';
import ItemComponent from 'layouts/components/Item.vue';

interface DrawerSection {
  title: string;
  items: Array<{
    id: number;
    to: string;
    icon: string;
    label: string;
  }>;
}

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

    const userRole = computed(() => {
      try {
        const userStr = localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : null;
        return String(user?.role || 'PROFESIONAL').toUpperCase();
      } catch {
        return 'PROFESIONAL';
      }
    });

    const visibleSections = computed<DrawerSection[]>(() => {
      const role = userRole.value;

      if (role === 'SUPERUSER') {
        return [
          {
            title: 'PLATAFORMA GLOBAL',
            items: [
              { id: 1, to: 'Home', icon: 'space_dashboard', label: 'Panel Principal' },
              { id: 5, to: 'ResidencesPage', icon: 'apartment', label: 'Red de Residencias' },
              { id: 6, to: 'UsersPage', icon: 'manage_accounts', label: 'Usuarios & Accesos' }
            ]
          },
          {
            title: 'SUPERVISIÓN CLÍNICA',
            items: [
              { id: 2, to: 'ResidentPage', icon: 'folder_shared', label: 'Residentes & Fichas' }
            ]
          }
        ];
      }

      if (role === 'ADMIN_EMPRESA') {
        return [
          {
            title: 'CLÍNICA & RESIDENTES',
            items: [
              { id: 1, to: 'Home', icon: 'space_dashboard', label: 'Panel Principal' },
              { id: 2, to: 'ResidentPage', icon: 'folder_shared', label: 'Residentes & Fichas' }
            ]
          },
          {
            title: 'GESTIÓN DE EMPRESA',
            items: [
              { id: 5, to: 'ResidencesPage', icon: 'corporate_fare', label: 'Mis Sedes' },
              { id: 6, to: 'UsersPage', icon: 'manage_accounts', label: 'Usuarios & Roles' }
            ]
          },
          {
            title: 'OPERACIÓN',
            items: [
              { id: 8, to: 'Employee', icon: 'badge', label: 'Personal & Turnos' },
              { id: 3, to: 'Areas', icon: 'meeting_room', label: 'Áreas & Pabellones' }
            ]
          }
        ];
      }

      if (role === 'ADMIN') {
        return [
          {
            title: 'CLÍNICA & RESIDENTES',
            items: [
              { id: 1, to: 'Home', icon: 'space_dashboard', label: 'Panel Principal' },
              { id: 2, to: 'ResidentPage', icon: 'folder_shared', label: 'Residentes & Fichas' }
            ]
          },
          {
            title: 'ADMINISTRACIÓN DE SEDE',
            items: [
              { id: 8, to: 'Employee', icon: 'badge', label: 'Personal & Turnos' },
              { id: 3, to: 'Areas', icon: 'meeting_room', label: 'Áreas & Pabellones' },
              { id: 6, to: 'UsersPage', icon: 'manage_accounts', label: 'Usuarios de Sede' }
            ]
          }
        ];
      }

      if (role === 'APODERADO') {
        return [
          {
            title: 'PORTAL FAMILIAR',
            items: [
              { id: 1, to: 'Home', icon: 'space_dashboard', label: 'Inicio' },
              { id: 2, to: 'ResidentPage', icon: 'family_restroom', label: 'Residentes Vinculados' }
            ]
          }
        ];
      }

      // PROFESIONAL / TENS / DT
      return [
        {
          title: 'CLÍNICA & RESIDENTES',
          items: [
            { id: 1, to: 'Home', icon: 'space_dashboard', label: 'Panel Principal' },
            { id: 2, to: 'ResidentPage', icon: 'folder_shared', label: 'Residentes & Fichas' }
          ]
        }
      ];
    });

    const setActive = (to: string) => {
      link.value = to;
    };

    return {
      visibleSections,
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
