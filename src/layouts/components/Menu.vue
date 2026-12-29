<template>
  <div class="user-menu-wrapper">
    <q-btn flat no-caps class="user-trigger-btn q-pa-xs">
      <div class="row items-center no-wrap">
        <q-avatar size="36px" class="user-avatar-badge text-white q-mr-xs">
          {{ userInitials }}
        </q-avatar>
        <div class="gt-sm column text-left q-mx-xs">
          <div class="user-trigger-name ellipsis">{{ userDisplayName }}</div>
          <div class="user-trigger-role ellipsis">{{ userRoleInfo.label }}</div>
        </div>
        <q-icon name="arrow_drop_down" size="20px" class="text-white opacity-80" />
      </div>

      <q-menu
        v-model="menu"
        anchor="bottom right"
        self="top right"
        transition-show="jump-down"
        transition-hide="jump-up"
        class="executive-user-menu shadow-10"
      >
        <q-list class="q-py-xs">
          <!-- Tarjeta de Identidad de Usuario -->
          <div class="user-menu-header q-pa-md">
            <div class="row items-center no-wrap q-mb-xs">
              <q-avatar size="44px" class="user-avatar-badge text-white q-mr-sm shadow-1">
                {{ userInitials }}
              </q-avatar>
              <div class="col ellipsis">
                <div class="text-weight-bolder text-subtitle2 text-grey-9 ellipsis">
                  {{ userDisplayName }}
                </div>
                <div class="text-caption text-grey-6 ellipsis" v-if="user?.email">
                  {{ user.email }}
                </div>
              </div>
            </div>

            <div class="q-mt-sm">
              <q-badge
                :color="userRoleInfo.color"
                :label="userRoleInfo.label"
                class="role-pill text-weight-bold"
              />
            </div>
          </div>

          <q-separator class="q-my-xs" />

          <!-- Opciones de Navegación del Perfil -->
          <q-item
            v-for="option in menuConfigUser"
            :key="option.id"
            clickable
            v-close-popup
            :to="{ name: option.to }"
            class="user-menu-item"
          >
            <q-item-section avatar class="min-avatar">
              <q-icon :name="option.icon" color="primary" size="20px" />
            </q-item-section>
            <q-item-section class="text-body2 text-weight-medium text-grey-8">
              {{ option.label }}
            </q-item-section>
          </q-item>

          <q-separator class="q-my-xs" />

          <!-- Cerrar Sesión -->
          <q-item
            clickable
            v-close-popup
            @click="logOut"
            class="user-menu-item logout-item"
          >
            <q-item-section avatar class="min-avatar">
              <q-icon name="logout" color="negative" size="20px" />
            </q-item-section>
            <q-item-section class="text-body2 text-weight-medium text-negative">
              Cerrar sesión
            </q-item-section>
          </q-item>
        </q-list>
      </q-menu>
    </q-btn>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { Menu } from 'layouts/interfaces';
import apiClient from 'src/plugins/axios';

export default defineComponent({
  name: 'MenuComponent',

  setup() {
    const router = useRouter();
    const menu = ref(false);

    const userStr = localStorage.getItem('user');
    const user = ref(userStr ? JSON.parse(userStr) : null);

    const syncUser = () => {
      const freshUserStr = localStorage.getItem('user');
      user.value = freshUserStr ? JSON.parse(freshUserStr) : null;
    };

    onMounted(async () => {
      window.addEventListener('user-profile-updated', syncUser);
      if (user.value && !user.value.email) {
        try {
          const res = await apiClient.get('/users/profile');
          const profile = res.data?.data;
          if (profile) {
            const merged = {
              ...user.value,
              name: profile.fullName || user.value.name,
              email: profile.email,
              role: profile.role || user.value.role
            };
            user.value = merged;
            localStorage.setItem('user', JSON.stringify(merged));
          }
        } catch {
          // silencioso si no hay sesión válida
        }
      }
    });

    onBeforeUnmount(() => {
      window.removeEventListener('user-profile-updated', syncUser);
    });

    const userDisplayName = computed(() => {
      if (!user.value) return 'Usuario';
      const first = user.value.firstName || '';
      const surname = user.value.firstSurname || '';
      const fullName = `${first} ${surname}`.trim();
      return fullName || user.value.name || 'Usuario';
    });

    const userInitials = computed(() => {
      if (!user.value) return 'U';
      const name = userDisplayName.value;
      const parts = name.split(' ');
      if (parts.length >= 2) {
        return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
      }
      return name.charAt(0).toUpperCase();
    });

    const userRoleInfo = computed(() => {
      const roleStr = String(user.value?.role || '').toUpperCase();

      if (roleStr === 'SUPERUSER') {
        return { label: 'Super Administrador', color: 'indigo-8' };
      }
      if (roleStr === 'ADMIN_EMPRESA') {
        return { label: 'Administrador de Empresa', color: 'blue-9' };
      }
      if (roleStr === 'ADMIN') {
        return { label: 'Administrador de Sede', color: 'primary' };
      }
      if (roleStr === 'PROFESIONAL' || roleStr === 'TENS' || roleStr === 'DT') {
        return { label: 'Equipo Clínico', color: 'teal-8' };
      }
      if (roleStr === 'APODERADO') {
        return { label: 'Familiar o Apoderado', color: 'purple-7' };
      }
      return { label: 'Usuario', color: 'grey-7' };
    });

    const logOut = () => {
      localStorage.clear();
      router.push({ name: 'Login' });
    };

    const menuConfigUser = computed<Menu[]>(() => {
      const roleStr = String(user.value?.role || '').toUpperCase();
      const list: Menu[] = [];

      if (roleStr === 'ADMIN_EMPRESA') {
        list.push({
          id: 1,
          to: 'ChangeCompany',
          icon: 'apartment',
          label: 'Cambiar de Residencia'
        });
      }

      list.push({
        id: 2,
        to: 'EditUser',
        icon: 'manage_accounts',
        label: 'Mi Perfil'
      });

      return list;
    });

    return {
      user,
      userDisplayName,
      userInitials,
      menu,
      menuConfigUser,
      userRoleInfo,
      logOut
    };
  }
});
</script>

<style scoped lang="scss">
.user-trigger-btn {
  border-radius: 10px;
  padding: 4px 8px;
  transition: background-color 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
}

.user-avatar-badge {
  background: linear-gradient(135deg, #347ab6 0%, #1e40af 100%);
  font-weight: 700;
  font-size: 13px;
  border: 1.5px solid rgba(255, 255, 255, 0.35);
}

.user-trigger-name {
  font-size: 13px;
  font-weight: 700;
  color: #ffffff;
  max-width: 130px;
  line-height: 1.2;
}

.user-trigger-role {
  font-size: 10.5px;
  color: #93c5fd;
  max-width: 130px;
  line-height: 1.2;
}

.opacity-80 {
  opacity: 0.8;
}

.executive-user-menu {
  min-width: 270px;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
}

.user-menu-header {
  background: #f8fafc;
  border-radius: 12px 12px 0 0;
}

.role-pill {
  font-size: 10.5px;
  padding: 3px 8px;
  border-radius: 6px;
  letter-spacing: 0.3px;
}

.user-menu-item {
  margin: 2px 6px;
  border-radius: 8px;
  min-height: 38px;
  transition: background-color 0.15s ease;

  &:hover {
    background: #f1f5f9;
  }
}

.logout-item:hover {
  background: #fef2f2;
}

.min-avatar {
  min-width: 34px;
}
</style>
