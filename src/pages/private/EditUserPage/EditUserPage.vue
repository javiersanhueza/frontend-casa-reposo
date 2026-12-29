<template>
  <q-page class="q-pa-md q-pa-lg-lg page-wrapper">
    <!-- Encabezado Limpio -->
    <div class="row items-center justify-between q-mb-lg q-col-gutter-sm">
      <div class="row items-center no-wrap">
        <div class="page-icon-box q-mr-md flex flex-center shadow-1">
          <q-icon name="account_circle" size="26px" color="white" />
        </div>
        <div>
          <div class="text-h6 text-weight-bolder text-grey-9 page-title">
            Mi Perfil
          </div>
          <div class="text-caption text-grey-7 page-subtitle">
            Administra tus datos personales, contacto y ubicación
          </div>
        </div>
      </div>
    </div>

    <div class="row q-col-gutter-lg">
      <!-- Columna Izquierda: Tarjeta Resumen de Cuenta -->
      <div class="col-12 col-md-4">
        <q-card flat class="profile-summary-card shadow-1">
          <div class="column items-center text-center q-pa-lg">
            <q-avatar size="84px" class="profile-avatar q-mb-md shadow-2" text-color="white">
              <span class="text-h5 text-weight-bolder">{{ userInitials }}</span>
            </q-avatar>

            <div class="text-subtitle1 text-weight-bolder text-grey-9">
              {{ fullDisplayName }}
            </div>
            <div class="text-caption text-grey-6 q-mb-sm">
              {{ userProfile.email }}
            </div>

            <span class="role-pill q-mb-md">
              <q-icon :name="roleMeta.icon" size="14px" class="q-mr-xs" />
              {{ roleMeta.label }}
            </span>

            <q-separator class="full-width q-my-sm" />

            <div class="full-width text-left q-gutter-y-sm q-pt-xs">
              <div class="row items-center justify-between">
                <span class="text-caption text-grey-6">RUN</span>
                <span class="text-caption text-weight-bold text-grey-9 font-mono">
                  {{ userProfile.run || 'Sin registrar' }}
                </span>
              </div>
              <div class="row items-center justify-between">
                <span class="text-caption text-grey-6">Alcance</span>
                <span class="text-caption text-weight-bold text-primary ellipsis" style="max-width: 170px;">
                  {{ scopeLabel }}
                </span>
              </div>
              <div class="row items-center justify-between">
                <span class="text-caption text-grey-6">Estado</span>
                <span class="status-indicator">
                  <span class="status-dot"></span>
                  <span>Activo</span>
                </span>
              </div>
            </div>
          </div>
        </q-card>
      </div>

      <!-- Columna Derecha: Formulario con Tabs -->
      <div class="col-12 col-md-8">
        <q-card flat class="main-content-card shadow-1">
          <q-tabs
            v-model="activeTab"
            dense
            class="text-grey-7 q-px-md q-pt-sm"
            active-color="primary"
            indicator-color="primary"
            align="left"
            narrow-indicator
          >
            <q-tab name="personal" icon="person" label="Datos Personales" no-caps />
            <q-tab name="contact" icon="contact_mail" label="Contacto y Ubicación" no-caps />
          </q-tabs>

          <q-separator class="divider" />

          <q-skeleton v-if="isLoading" type="rect" height="240px" class="q-ma-lg rounded-borders" />

          <q-tab-panels v-else v-model="activeTab" animated class="bg-white">
            <!-- Tab: Datos Personales -->
            <q-tab-panel name="personal" class="q-pa-lg">
              <q-form @submit.prevent="saveProfile">
                <div class="row q-col-gutter-md">
                  <div class="col-12 col-sm-6">
                    <label class="field-label text-caption text-weight-bold text-grey-8">
                      Primer Nombre <span class="text-negative">*</span>
                    </label>
                    <q-input
                      outlined
                      dense
                      v-model="userProfile.firstName"
                      class="field-input"
                      :rules="[(val: string) => (val && val.trim().length > 0) || 'Campo requerido']"
                    />
                  </div>
                  <div class="col-12 col-sm-6">
                    <label class="field-label text-caption text-weight-bold text-grey-8">
                      Segundo Nombre
                    </label>
                    <q-input outlined dense v-model="userProfile.secondName" class="field-input" />
                  </div>
                  <div class="col-12 col-sm-6">
                    <label class="field-label text-caption text-weight-bold text-grey-8">
                      Apellido Paterno <span class="text-negative">*</span>
                    </label>
                    <q-input
                      outlined
                      dense
                      v-model="userProfile.firstSurname"
                      class="field-input"
                      :rules="[(val: string) => (val && val.trim().length > 0) || 'Campo requerido']"
                    />
                  </div>
                  <div class="col-12 col-sm-6">
                    <label class="field-label text-caption text-weight-bold text-grey-8">
                      Apellido Materno
                    </label>
                    <q-input outlined dense v-model="userProfile.secondSurname" class="field-input" />
                  </div>

                  <div class="col-12 col-sm-6">
                    <label class="field-label text-caption text-weight-bold text-grey-8">
                      RUN
                    </label>
                    <q-input
                      outlined
                      dense
                      v-model="userProfile.run"
                      class="field-input font-mono"
                      disable
                      hint="No editable desde el perfil"
                    >
                      <template v-slot:prepend><q-icon name="fingerprint" size="18px" color="grey-6" /></template>
                    </q-input>
                  </div>

                  <div class="col-12 col-sm-6">
                    <label class="field-label text-caption text-weight-bold text-grey-8">
                      Género
                    </label>
                    <q-select
                      outlined
                      dense
                      v-model="userProfile.gender"
                      :options="['Masculino', 'Femenino', 'Otro', 'No especificado']"
                      class="field-input"
                    />
                  </div>
                </div>

                <div class="row justify-end q-mt-lg">
                  <q-btn
                    unelevated
                    no-caps
                    icon="save"
                    label="Guardar"
                    type="submit"
                    :loading="isSaving"
                    class="submit-btn q-px-lg text-weight-bold"
                  />
                </div>
              </q-form>
            </q-tab-panel>

            <!-- Tab: Contacto y Ubicación -->
            <q-tab-panel name="contact" class="q-pa-lg">
              <q-form @submit.prevent="saveProfile">
                <div class="row q-col-gutter-md">
                  <div class="col-12 col-sm-6">
                    <label class="field-label text-caption text-weight-bold text-grey-8">
                      Correo Electrónico
                    </label>
                    <q-input
                      outlined
                      dense
                      v-model="userProfile.email"
                      class="field-input"
                      disable
                      hint="No editable desde el perfil"
                    >
                      <template v-slot:prepend><q-icon name="mail" size="18px" color="grey-6" /></template>
                    </q-input>
                  </div>

                  <div class="col-12 col-sm-6">
                    <label class="field-label text-caption text-weight-bold text-grey-8">
                      Teléfono
                    </label>
                    <q-input
                      outlined
                      dense
                      v-model="userProfile.phone"
                      placeholder="+56 9 1234 5678"
                      class="field-input"
                    >
                      <template v-slot:prepend><q-icon name="phone" size="18px" color="grey-6" /></template>
                    </q-input>
                  </div>

                  <div class="col-12">
                    <label class="field-label text-caption text-weight-bold text-grey-8">
                      Dirección
                    </label>
                    <q-input outlined dense v-model="userProfile.address" class="field-input">
                      <template v-slot:prepend><q-icon name="signpost" size="18px" color="grey-6" /></template>
                    </q-input>
                  </div>

                  <div class="col-12 col-sm-6">
                    <label class="field-label text-caption text-weight-bold text-grey-8">
                      Región
                    </label>
                    <q-select
                      outlined
                      dense
                      v-model="userProfile.region"
                      :options="optionStore.regions?.regions || []"
                      option-label="name"
                      option-value="name"
                      emit-value
                      map-options
                      clearable
                      class="field-input"
                      @update:model-value="onRegionChange"
                    >
                      <template v-slot:prepend><q-icon name="map" size="18px" color="grey-6" /></template>
                    </q-select>
                  </div>

                  <div class="col-12 col-sm-6">
                    <label class="field-label text-caption text-weight-bold text-grey-8">
                      Comuna
                    </label>
                    <q-select
                      outlined
                      dense
                      v-model="userProfile.commune"
                      :options="communeOptions"
                      option-label="name"
                      option-value="name"
                      emit-value
                      map-options
                      clearable
                      class="field-input"
                      :disable="!userProfile.region"
                    >
                      <template v-slot:prepend><q-icon name="location_city" size="18px" color="grey-6" /></template>
                    </q-select>
                  </div>
                </div>

                <div class="row justify-end q-mt-lg">
                  <q-btn
                    unelevated
                    no-caps
                    icon="save"
                    label="Guardar"
                    type="submit"
                    :loading="isSaving"
                    class="submit-btn q-px-lg text-weight-bold"
                  />
                </div>
              </q-form>
            </q-tab-panel>
          </q-tab-panels>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted } from 'vue';
import { Notify } from 'quasar';
import { useOptionStore } from 'stores/option';
import { useUserStore } from 'stores/user';
import pinia from 'src/stores';

export default defineComponent({
  name: 'EditUserPage',

  setup() {
    const optionStore = useOptionStore(pinia());
    const userStore = useUserStore(pinia());

    const activeTab = ref('personal');
    const isLoading = ref(false);
    const isSaving = ref(false);

    const userProfile = ref<any>({
      firstName: '',
      secondName: '',
      firstSurname: '',
      secondSurname: '',
      fullName: '',
      role: '',
      companyName: '',
      organizationName: '',
      run: '',
      gender: 'No especificado',
      phone: '',
      region: '',
      commune: '',
      city: '',
      address: '',
      email: ''
    });

    const fullDisplayName = computed(() => {
      const combined = [
        userProfile.value.firstName,
        userProfile.value.secondName,
        userProfile.value.firstSurname,
        userProfile.value.secondSurname
      ]
        .filter((p: any) => typeof p === 'string' && p.trim() !== '')
        .join(' ')
        .trim();
      return combined || userProfile.value.fullName || 'Usuario';
    });

    const userInitials = computed(() => {
      const parts = fullDisplayName.value.split(/\s+/).filter(Boolean);
      if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
      }
      return (fullDisplayName.value.slice(0, 2) || 'US').toUpperCase();
    });

    const roleMeta = computed(() => {
      const r = String(userProfile.value.role || '').toUpperCase();
      switch (r) {
        case 'SUPERUSER':
          return { label: 'Super Administrador', icon: 'verified_user' };
        case 'ADMIN_EMPRESA':
          return { label: 'Administrador de Empresa', icon: 'corporate_fare' };
        case 'ADMIN':
          return { label: 'Administrador de Sede', icon: 'shield' };
        case 'APODERADO':
          return { label: 'Familiar o Apoderado', icon: 'family_restroom' };
        default:
          return { label: 'Equipo Clínico & TENS', icon: 'medical_services' };
      }
    });

    const scopeLabel = computed(() => {
      const r = String(userProfile.value.role || '').toUpperCase();
      if (r === 'SUPERUSER') return 'Global Multisitio';
      if (r === 'ADMIN_EMPRESA') return userProfile.value.organizationName || 'Empresa asignada';
      return userProfile.value.companyName || 'Residencia asignada';
    });

    const communeOptions = computed(() => {
      if (!userProfile.value.region) return [];
      const allRegions = optionStore.regions?.regions || [];
      const match = allRegions.find((r: any) => r.name === userProfile.value.region);
      return match ? match.communes : [];
    });

    const onRegionChange = () => {
      userProfile.value.commune = '';
    };

    const findRegionForCommune = (communeName: string) => {
      if (!communeName) return '';
      const allRegions = optionStore.regions?.regions || [];
      const found = allRegions.find((r: any) =>
        (r.communes || []).some((c: any) => c.name === communeName)
      );
      return found ? found.name : '';
    };

    onMounted(async () => {
      isLoading.value = true;
      try {
        await Promise.all([
          optionStore.getComunasRegiones(),
          userStore.getProfile()
        ]);
        const data = userStore.profile || {};
        const extractedPhone =
          Array.isArray(data.phones) && data.phones.length > 0 ? data.phones[0] : (data.phone || '');
        const commune = data.commune || '';
        const region = data.region || findRegionForCommune(commune);

        userProfile.value = {
          ...userProfile.value,
          ...data,
          phone: extractedPhone,
          commune,
          region,
          city: data.city || commune || ''
        };
      } finally {
        isLoading.value = false;
      }
    });

    const saveProfile = async () => {
      isSaving.value = true;
      try {
        const name = [
          userProfile.value.firstName,
          userProfile.value.secondName,
          userProfile.value.firstSurname,
          userProfile.value.secondSurname
        ]
          .filter((p: any) => typeof p === 'string' && p.trim() !== '')
          .join(' ')
          .trim();

        const payload = {
          name,
          firstName: userProfile.value.firstName,
          secondName: userProfile.value.secondName,
          firstSurname: userProfile.value.firstSurname,
          secondSurname: userProfile.value.secondSurname,
          gender: userProfile.value.gender,
          phone: userProfile.value.phone,
          address: userProfile.value.address,
          commune: userProfile.value.commune,
          city: userProfile.value.commune || userProfile.value.city
        };

        await userStore.updateProfile(payload);

        const currentUserData = JSON.parse(localStorage.getItem('user') || '{}');
        localStorage.setItem(
          'user',
          JSON.stringify({
            ...currentUserData,
            name
          })
        );
        window.dispatchEvent(new Event('user-profile-updated'));

        Notify.create({
          type: 'positive',
          message: 'Perfil actualizado correctamente',
          position: 'top',
          icon: 'check_circle',
          timeout: 2500
        });
      } catch (err: any) {
        Notify.create({
          type: 'negative',
          message: err?.response?.data?.message || 'No fue posible actualizar el perfil',
          position: 'top',
          icon: 'error_outline'
        });
      } finally {
        isSaving.value = false;
      }
    };

    return {
      activeTab,
      isLoading,
      isSaving,
      userProfile,
      fullDisplayName,
      userInitials,
      roleMeta,
      scopeLabel,
      optionStore,
      communeOptions,
      onRegionChange,
      saveProfile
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

.profile-summary-card,
.main-content-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  overflow: hidden;
}

.profile-avatar {
  background: linear-gradient(135deg, #0f172a 0%, #347ab6 100%);
}

.role-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  color: #1d4ed8;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
}

.status-indicator {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 12px;
  background: #f0fdf4;
  color: #15803d;

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #22c55e;
  }
}

.divider {
  background-color: #f1f5f9;
}

.field-label {
  display: block;
  margin-bottom: 4px;
}

.field-input {
  :deep(.q-field__control) {
    border-radius: 9px;
    background-color: #f8fafc;
  }
  &.q-field--focused :deep(.q-field__control) {
    background-color: #ffffff;
  }
}

.font-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.submit-btn {
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, #347ab6 0%, #1e40af 100%) !important;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(52, 122, 182, 0.3);
}
</style>
