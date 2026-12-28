<template>
  <div class="login-form-container">
    <!-- Selector de Perfil / Rol (Sin emojis, diseño clínico premium) -->
    <div class="role-selector-section q-mb-md">
      <div class="text-caption text-weight-bolder text-grey-7 letter-spacing-title q-mb-xs">
        MODALIDAD DE ACCESO
      </div>

      <div class="row q-col-gutter-xs">
        <!-- Tarjeta Perfil Clínico -->
        <div class="col-6">
          <div
            class="role-card cursor-pointer"
            :class="{ 'role-card--active': loginProfile === 'PROFESIONAL' }"
            @click="loginProfile = 'PROFESIONAL'"
          >
            <div class="row items-center no-wrap">
              <div class="role-icon-box bg-blue-1 text-primary q-mr-xs">
                <q-icon name="medical_services" size="18px" />
              </div>
              <div class="col ellipsis">
                <div class="role-title text-weight-bold">Equipo Clínico</div>
                <div class="role-sub text-caption text-grey-6 ellipsis">Médicos & TENS</div>
              </div>
            </div>
            <div v-if="loginProfile === 'PROFESIONAL'" class="active-indicator"></div>
          </div>
        </div>

        <!-- Tarjeta Perfil Apoderados -->
        <div class="col-6">
          <div
            class="role-card cursor-pointer"
            :class="{ 'role-card--active': loginProfile === 'APODERADO' }"
            @click="loginProfile = 'APODERADO'"
          >
            <div class="row items-center no-wrap">
              <div class="role-icon-box bg-teal-1 text-teal-8 q-mr-xs">
                <q-icon name="family_restroom" size="18px" />
              </div>
              <div class="col ellipsis">
                <div class="role-title text-weight-bold">Apoderados</div>
                <div class="role-sub text-caption text-grey-6 ellipsis">Portal Familiar</div>
              </div>
            </div>
            <div v-if="loginProfile === 'APODERADO'" class="active-indicator"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Encabezado Dinámico del Formulario -->
    <div class="text-left q-mb-sm">
      <div class="form-main-title text-weight-bolder text-grey-9 flex items-center">
        <span>{{ loginProfile === 'PROFESIONAL' ? 'Acceso Profesionales' : 'Portal Familiar Residencial' }}</span>
      </div>
      <div class="form-main-subtitle text-caption text-grey-7 q-mt-xs text-height-relaxed">
        {{
          loginProfile === 'PROFESIONAL'
            ? 'Ingresa tus credenciales clínicas para acceder a fichas, signos vitales y evolución diaria.'
            : 'Espacio de transparencia para apoderados y tutores. Consulta la evolución de tu familiar residente.'
        }}
      </div>
    </div>

    <!-- Formulario de Autenticación -->
    <q-form @submit.prevent="onSubmit" class="q-gutter-y-xs">
      <!-- Input Correo Electrónico -->
      <div class="input-group">
        <label class="input-label text-weight-bold text-grey-8 q-mb-xs block">
          Correo Electrónico
        </label>
        <q-input
          outlined
          dense
          v-model="email"
          type="email"
          :placeholder="loginProfile === 'PROFESIONAL' ? 'usuario@crozier.cl' : 'apoderado@correo.com'"
          color="primary"
          bg-color="white"
          class="custom-input"
          lazy-rules
          :rules="[
            val => val && val.length > 0 || 'El correo electrónico es obligatorio',
            val => /.+@.+\..+/.test(val) || 'Ingresa un correo electrónico válido'
          ]"
        >
          <template v-slot:prepend>
            <q-icon name="mail_outline" color="primary" size="18px" />
          </template>
        </q-input>
      </div>

      <!-- Input Contraseña -->
      <div class="input-group">
        <div class="row justify-between items-center q-mb-xs">
          <label class="input-label text-weight-bold text-grey-8 block">
            Contraseña
          </label>
          <q-btn
            @click="router.push({ name: 'ForgotPassword' })"
            label="¿Olvidaste tu contraseña?"
            flat
            dense
            color="primary"
            no-caps
            class="forgot-link q-pa-none"
          />
        </div>
        <q-input
          outlined
          dense
          v-model="password"
          :type="showPassword ? 'text' : 'password'"
          placeholder="••••••••••••"
          color="primary"
          bg-color="white"
          class="custom-input"
          lazy-rules
          :rules="[ val => val && val.length > 0 || 'La contraseña es obligatoria' ]"
        >
          <template v-slot:prepend>
            <q-icon name="lock_outline" color="primary" size="18px" />
          </template>
          <template v-slot:append>
            <q-icon
              :name="showPassword ? 'visibility_off' : 'visibility'"
              class="cursor-pointer text-grey-6 password-eye-btn"
              size="18px"
              @click="showPassword = !showPassword"
            />
          </template>
        </q-input>
      </div>

      <!-- Recordar Sesión -->
      <div class="row items-center justify-between q-py-xs">
        <q-checkbox
          v-model="rememberMe"
          label="Mantener mi sesión activa en este equipo"
          dense
          size="xs"
          color="primary"
          class="text-caption text-grey-7"
        />
      </div>

      <!-- Botón de Envío -->
      <div class="q-mt-sm">
        <q-btn
          unelevated
          type="submit"
          class="full-width submit-btn text-weight-bold"
          size="md"
          :loading="loading"
        >
          <div class="row items-center justify-center no-wrap">
            <span class="q-mr-sm">
              {{ loginProfile === 'PROFESIONAL' ? 'Ingresar a la Plataforma' : 'Acceder al Portal Familiar' }}
            </span>
            <q-icon name="arrow_forward" size="17px" class="btn-arrow" />
          </div>
        </q-btn>
      </div>
    </q-form>

    <!-- Sello de Seguridad y Privacidad Clínica -->
    <div class="security-seal text-center q-mt-sm">
      <div class="row items-center justify-center text-caption text-grey-7 text-weight-medium">
        <q-icon name="shield" color="positive" size="15px" class="q-mr-xs" />
        <span class="security-text">Conexión cifrada de grado clínico SSL / TLS de 256 bits</span>
      </div>
      <div class="compliance-text text-grey-5 q-mt-xs">
        Acceso auditado conforme a Ley N° 20.584 de Derechos y Deberes del Paciente
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';

import pinia from 'src/stores';
import { useAuthStore } from 'stores/auth';
import { useResidenceStore } from 'stores/residence';

export default defineComponent({
  name: 'LoginComponent',
  setup() {
    const $q = useQuasar();
    const router = useRouter();

    const loginProfile = ref<'PROFESIONAL' | 'APODERADO'>('PROFESIONAL');
    const email = ref<string>('');
    const password = ref<string>('');
    const showPassword = ref<boolean>(false);
    const rememberMe = ref<boolean>(true);
    const loading = ref<boolean>(false);

    const authStore = useAuthStore(pinia());
    const residenceStore = useResidenceStore(pinia());

    const onSubmit = async () => {
      loading.value = true;
      try {
        await authStore.login(email.value, password.value);

        if (authStore.isAuthenticated) {
          const userStr = localStorage.getItem('user');
          const user = userStr ? JSON.parse(userStr) : null;

          $q.notify({
            type: 'positive',
            message: `¡Bienvenido(a), ${user?.firstName || user?.name || 'Usuario'}!`,
            position: 'top',
            icon: 'check_circle',
            timeout: 2000
          });

          if (user?.role === 'SUPERUSER' || user?.roles?.superUser) {
            await router.push({ name: 'Home' });
          } else {
            await residenceStore.getResidencesPagination();
            const companies = residenceStore.residences || [];

            localStorage.setItem('companies', JSON.stringify(companies));

            if (companies.length > 1) {
              localStorage.removeItem('companySelected');
              await router.push({ name: 'ChangeCompany' });
            } else if (companies.length === 1) {
              localStorage.setItem('companySelected', JSON.stringify(companies[0]));
              await router.push({ name: 'Home' });
            } else {
              await router.push({ name: 'Home' });
            }
          }
        }
      } catch (err) {
        console.error('Error durante el inicio de sesión:', err);
      } finally {
        loading.value = false;
      }
    };

    return {
      loginProfile,
      email,
      password,
      showPassword,
      rememberMe,
      loading,
      router,
      onSubmit
    };
  }
});
</script>

<style scoped lang="scss">
.login-form-container {
  width: 100%;
  max-width: 430px;
  margin: 0 auto;
}

.letter-spacing-title {
  letter-spacing: 0.6px;
  font-size: 10.5px;
}

.form-main-title {
  font-size: 1.28rem;
  line-height: 1.25;
}

.form-main-subtitle {
  font-size: 0.8rem;
  line-height: 1.4;
}

.text-height-relaxed {
  line-height: 1.4;
}

.input-label {
  font-size: 11.5px;
}

/* Selector de Perfil con Tarjetas Compactas */
.role-card {
  position: relative;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 8px 10px;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  user-select: none;

  &:hover {
    background: #f1f5f9;
    border-color: #cbd5e1;
    transform: translateY(-1px);
  }

  &--active {
    background: #ffffff;
    border-color: #347ab6;
    box-shadow: 0 3px 12px rgba(52, 122, 182, 0.16);

    .role-title {
      color: #347ab6;
    }

    .role-icon-box {
      background: #347ab6 !important;
      color: #ffffff !important;
    }
  }
}

.role-icon-box {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.role-title {
  font-size: 12px;
  color: #1e293b;
  line-height: 1.2;
}

.role-sub {
  font-size: 10px;
  line-height: 1.2;
  margin-top: 1px;
}

.active-indicator {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #347ab6;
}

/* Campos de Entrada */
.custom-input {
  :deep(.q-field__control) {
    border-radius: 10px;
    background: #f8fafc;
    height: 40px;
    transition: all 0.2s ease;
  }

  :deep(.q-field--outlined .q-field__control:before) {
    border-color: #e2e8f0;
  }

  :deep(.q-field--outlined:hover .q-field__control:before) {
    border-color: #94a3b8;
  }

  :deep(.q-field--focused .q-field__control) {
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(52, 122, 182, 0.15);
  }

  :deep(.q-field__marginal) {
    height: 40px;
  }

  :deep(.q-field__bottom) {
    font-size: 10.5px;
    padding: 3px 0 0 0;
  }
}

.password-eye-btn {
  transition: color 0.2s ease;
  &:hover {
    color: #347ab6 !important;
  }
}

.forgot-link {
  font-size: 11px;
  transition: opacity 0.2s ease;
  &:hover {
    text-decoration: underline;
  }
}

/* Botón de Envío */
.submit-btn {
  height: 44px;
  border-radius: 10px;
  font-size: 14px;
  letter-spacing: 0.3px;
  background: linear-gradient(135deg, #347ab6 0%, #1e40af 100%) !important;
  color: #ffffff;
  box-shadow: 0 4px 14px rgba(37, 99, 235, 0.32);
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);

  .btn-arrow {
    transition: transform 0.2s ease;
  }

  &:hover {
    transform: translateY(-1.5px);
    box-shadow: 0 6px 18px rgba(37, 99, 235, 0.42);

    .btn-arrow {
      transform: translateX(3px);
    }
  }

  &:active {
    transform: translateY(0);
  }
}

/* Sello de Seguridad */
.security-seal {
  border-top: 1px solid #f1f5f9;
  padding-top: 10px;
}

.security-text {
  font-size: 11px;
}

.compliance-text {
  font-size: 10px;
}
</style>
