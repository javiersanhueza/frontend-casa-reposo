<template>
  <q-dialog v-model="internalDialogVisible" persistent>
    <q-card class="new-user-dialog rounded-borders shadow-4">
      <!-- Encabezado Clínico y Corporativo Crozier -->
      <div class="dialog-header q-px-lg q-py-md row items-center justify-between no-wrap">
        <div class="row items-center no-wrap">
          <div class="header-icon-box flex flex-center q-mr-md shadow-1">
            <q-icon :name="isEdit ? 'manage_accounts' : 'person_add'" size="22px" color="white" />
          </div>
          <div>
            <div class="text-subtitle1 text-weight-bold text-white header-title">
              {{ isEdit ? 'Actualizar Credenciales de Usuario' : 'Registrar Usuario' }}
            </div>
            <div class="text-caption text-blue-2 header-subtitle">
              {{ isEdit ? 'Modificación de permisos y perfil de acceso' : 'Asignación de credenciales, nivel de permisos y residencia ELEAM' }}
            </div>
          </div>
        </div>
        <q-btn flat round dense icon="close" text-color="white" v-close-popup @click="closeDialog" class="close-btn">
          <q-tooltip>Cerrar ventana</q-tooltip>
        </q-btn>
      </div>

      <!-- Formulario de Registro / Edición -->
      <q-form @submit="onSubmit" class="dialog-form">
        <q-card-section class="scroll form-scroll-area q-px-lg q-py-md">
          <div class="row q-col-gutter-md">

            <!-- SECCIÓN 1: DATOS PERSONALES -->
            <div class="col-12">
              <div class="section-title-box row items-center q-mb-xs">
                <div class="section-badge bg-blue-1 text-primary flex flex-center q-mr-sm">
                  <q-icon name="badge" size="16px" />
                </div>
                <div>
                  <span class="text-caption text-weight-bolder text-grey-8 uppercase-tracking">
                    Datos Personales & Identificación
                  </span>
                  <div class="text-caption text-grey-6" style="font-size: 11px;">
                    Información civil de acuerdo a ficha de personal ELEAM
                  </div>
                </div>
              </div>
            </div>

            <!-- Primer Nombre -->
            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Primer Nombre <span class="text-negative">*</span>
              </label>
              <q-input
                outlined
                dense
                v-model="userForm.firstName"
                placeholder="Ej: Carolina"
                class="field-input"
                lazy-rules
                :rules="[(val: string) => (val && val.trim().length > 0) || 'El nombre es obligatorio']"
              >
                <template v-slot:prepend><q-icon name="person" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <!-- Segundo Nombre -->
            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Segundo Nombre
              </label>
              <q-input
                outlined
                dense
                v-model="userForm.secondName"
                placeholder="Ej: Andrea"
                class="field-input"
              >
                <template v-slot:prepend><q-icon name="person_outline" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <!-- Apellido Paterno -->
            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Apellido Paterno <span class="text-negative">*</span>
              </label>
              <q-input
                outlined
                dense
                v-model="userForm.firstSurname"
                placeholder="Ej: Silva"
                class="field-input"
                lazy-rules
                :rules="[(val: string) => (val && val.trim().length > 0) || 'El apellido paterno es obligatorio']"
              >
                <template v-slot:prepend><q-icon name="group" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <!-- Apellido Materno -->
            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Apellido Materno
              </label>
              <q-input
                outlined
                dense
                v-model="userForm.secondSurname"
                placeholder="Ej: Rojas"
                class="field-input"
              >
                <template v-slot:prepend><q-icon name="group_add" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <!-- RUN -->
            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                RUN / Cédula de Identidad
              </label>
              <q-input
                outlined
                dense
                v-model="userForm.run"
                placeholder="Ej: 12.345.678-9"
                class="field-input font-mono"
              >
                <template v-slot:prepend><q-icon name="fingerprint" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <!-- Teléfono -->
            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Teléfono de Contacto
              </label>
              <q-input
                outlined
                dense
                v-model="userForm.phone"
                placeholder="Ej: +56 9 8765 4321"
                class="field-input"
              >
                <template v-slot:prepend><q-icon name="phone" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <!-- SECCIÓN 2: SEGURIDAD & PERMISOS -->
            <div class="col-12 q-mt-sm">
              <div class="section-title-box row items-center q-mb-xs">
                <div class="section-badge bg-indigo-1 text-indigo-8 flex flex-center q-mr-sm">
                  <q-icon name="security" size="16px" />
                </div>
                <div>
                  <span class="text-caption text-weight-bolder text-grey-8 uppercase-tracking">
                    Seguridad, Rol de Acceso & Residencia
                  </span>
                  <div class="text-caption text-grey-6" style="font-size: 11px;">
                    Credenciales de autenticación y privilegios de sistema
                  </div>
                </div>
              </div>
            </div>

            <!-- Correo Electrónico -->
            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Correo Electrónico Institucional <span class="text-negative">*</span>
              </label>
              <q-input
                outlined
                dense
                v-model="userForm.email"
                placeholder="usuario@crozier.cl"
                class="field-input"
                lazy-rules
                :rules="[
                  (val: string) => (val && val.trim().length > 0) || 'El correo es obligatorio',
                  (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || 'Formato de correo no válido'
                ]"
              >
                <template v-slot:prepend><q-icon name="alternate_email" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <!-- Contraseña -->
            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Contraseña de Acceso <span v-if="!isEdit" class="text-negative">*</span>
              </label>
              <q-input
                outlined
                dense
                v-model="userForm.password"
                :type="showPassword ? 'text' : 'password'"
                :placeholder="isEdit ? 'Dejar en blanco para conservar actual' : 'Mínimo 8 caracteres'"
                class="field-input"
                autocomplete="new-password"
                lazy-rules
                :rules="isEdit ? [] : [
                  (val: string) => (val && val.length >= 6) || 'Mínimo 6 caracteres'
                ]"
              >
                <template v-slot:prepend><q-icon name="lock" size="18px" color="grey-6" /></template>
                <template v-slot:append>
                  <q-icon
                    :name="showPassword ? 'visibility_off' : 'visibility'"
                    size="18px"
                    class="cursor-pointer text-grey-6"
                    @click="showPassword = !showPassword"
                  />
                </template>
              </q-input>
            </div>

            <!-- Rol de Sistema -->
            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Rol de Sistema <span class="text-negative">*</span>
              </label>
              <q-select
                outlined
                dense
                v-model="userForm.role"
                :options="roleOptions"
                emit-value
                map-options
                class="field-input"
                lazy-rules
                :rules="[(val: string) => !!val || 'Seleccione un rol de sistema']"
              >
                <template v-slot:prepend>
                  <q-icon :name="getSelectedRoleIcon(userForm.role)" size="18px" color="grey-6" />
                </template>
                <template v-slot:option="scope">
                  <q-item v-bind="scope.itemProps" class="role-select-item">
                    <q-item-section avatar class="min-width-avatar">
                      <q-icon :name="scope.opt.icon" :color="scope.opt.iconColor" size="20px" />
                    </q-item-section>
                    <q-item-section>
                      <q-item-label class="text-weight-bold text-body2">{{ scope.opt.label }}</q-item-label>
                      <q-item-label caption class="text-grey-6">{{ scope.opt.description }}</q-item-label>
                    </q-item-section>
                  </q-item>
                </template>
              </q-select>
            </div>

            <!-- Empresa (requerida para ADMIN_EMPRESA) -->
            <div class="col-12 col-sm-6" v-if="userForm.role === 'ADMIN_EMPRESA'">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Empresa / Grupo Residencial <span class="text-negative">*</span>
              </label>
              <q-select
                outlined
                dense
                v-model="userForm.organizationId"
                :options="organizationOptions"
                label="Seleccione la empresa"
                emit-value
                map-options
                class="field-input"
                lazy-rules
                :rules="[(val: any) => !!val || 'Debe seleccionar una empresa']"
              >
                <template v-slot:prepend>
                  <q-icon name="corporate_fare" size="18px" color="grey-6" />
                </template>
              </q-select>
            </div>

            <!-- Residencia o Sede (solo si no hay una sede activa en la sesión, ej: SUPERUSER) -->
            <div class="col-12 col-sm-6" v-else-if="showCompanySelect">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Residencia / Sede ELEAM <span class="text-negative">*</span>
              </label>
              <q-select
                outlined
                dense
                v-model="userForm.companyId"
                :options="companyOptions"
                label="Seleccione la residencia"
                emit-value
                map-options
                class="field-input"
                lazy-rules
                :rules="[(val: any) => !!val || 'Debe seleccionar una residencia o sede']"
              >
                <template v-slot:prepend>
                  <q-icon name="apartment" size="18px" color="grey-6" />
                </template>
                <template v-slot:no-option>
                  <q-item>
                    <q-item-section class="text-grey">Sin residencias disponibles</q-item-section>
                  </q-item>
                </template>
              </q-select>
            </div>

            <!-- Banner informativo cuando es Super Usuario -->
            <div class="col-12" v-else-if="userForm.role === 'SUPERUSER'">
              <div class="global-access-banner q-pa-md rounded-borders row items-center no-wrap">
                <div class="banner-icon-box flex flex-center q-mr-md">
                  <q-icon name="domain_verification" size="24px" color="indigo-8" />
                </div>
                <div>
                  <div class="text-caption text-weight-bold text-indigo-9">
                    Acceso Corporativo Global (Multisitio)
                  </div>
                  <div class="text-caption text-grey-7" style="font-size: 11.5px;">
                    El Super Administrador posee permisos transversales en toda la plataforma y no está asignado a una residencia específica.
                  </div>
                </div>
              </div>
            </div>

            <!-- Especialidad / Cargo Clínico (solo para PROFESIONAL) -->
            <div class="col-12 col-sm-6" v-if="userForm.role === 'PROFESIONAL'">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Especialidad / Cargo <span class="text-negative">*</span>
              </label>
              <q-select
                outlined
                dense
                v-model="userForm.specialty"
                :options="specialtyOptions"
                emit-value
                map-options
                placeholder="Seleccione especialidad"
                class="field-input"
                lazy-rules
                :rules="[(val: any) => !!val || 'Seleccione una especialidad']"
              >
                <template v-slot:prepend>
                  <q-icon name="medical_information" size="18px" color="grey-6" />
                </template>
              </q-select>
            </div>

            <!-- Estado de Cuenta -->
            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Estado de la Cuenta
              </label>
              <q-select
                outlined
                dense
                v-model="userForm.status"
                :options="statusOptions"
                emit-value
                map-options
                class="field-input"
              >
                <template v-slot:prepend>
                  <q-icon name="toggle_on" size="18px" color="grey-6" />
                </template>
              </q-select>
            </div>

          </div>
        </q-card-section>

        <!-- Barra de Acciones del Modal -->
        <q-separator class="footer-divider" />
        <q-card-actions align="right" class="dialog-footer q-px-lg q-py-md">
          <q-btn
            flat
            no-caps
            label="Cancelar"
            color="grey-8"
            class="cancel-btn q-px-md"
            @click="closeDialog"
          />
          <q-btn
            unelevated
            no-caps
            :label="isEdit ? 'Actualizar' : 'Guardar'"
            icon="check_circle"
            type="submit"
            class="submit-btn q-px-lg text-weight-bold"
            :loading="isSubmitting"
          />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref, watch } from 'vue';
import { CreateUserPayload } from 'src/interfaces/users.interface';
import { useCompanyStore } from 'stores/company';
import apiClient from 'src/plugins/axios';
import pinia from 'src/stores';

export default defineComponent({
  name: 'NewUser',

  props: {
    title: { type: String, default: 'Registrar Usuario' },
    isEdit: { type: Boolean, default: false },
    userEdit: { type: Object as () => any, default: () => null },
    dialogVisible: { type: Boolean, required: true },
  },

  emits: ['update:dialogVisible', 'submitted'],

  setup(props, { emit }) {
    const showPassword = ref(false);
    const isSubmitting = ref(false);
    const companyStore = useCompanyStore(pinia());
    const organizations = ref<any[]>([]);

    const currentUser = computed(() => {
      try {
        const raw = localStorage.getItem('user');
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    });

    const currentUserRole = computed(() => String(currentUser.value?.role || '').toUpperCase());

    const sessionCompany = computed(() => {
      try {
        const raw = localStorage.getItem('companySelected');
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.id) {
          return parsed;
        }
        return null;
      } catch {
        return null;
      }
    });

    const sessionCompanyId = computed<number | undefined>(() => {
      if (currentUserRole.value === 'SUPERUSER') return undefined;
      return sessionCompany.value?.id || currentUser.value?.companyId || undefined;
    });

    const showCompanySelect = computed(() => {
      if (userForm.value.role === 'SUPERUSER' || userForm.value.role === 'ADMIN_EMPRESA') {
        return false;
      }
      if (sessionCompanyId.value) return false;
      return companyOptions.value.length > 1;
    });

    const defaultRoleForCreator = computed(() => {
      if (currentUserRole.value === 'SUPERUSER') return 'ADMIN_EMPRESA';
      if (currentUserRole.value === 'ADMIN_EMPRESA') return 'ADMIN';
      return 'PROFESIONAL';
    });

    const organizationOptions = computed(() => {
      return organizations.value.map((o: any) => ({
        label: o.name,
        value: o.id
      }));
    });

    const internalDialogVisible = computed({
      get: () => props.dialogVisible,
      set: (val: boolean) => emit('update:dialogVisible', val)
    });

    const userForm = ref<CreateUserPayload>({
      email: '',
      firstName: '',
      firstSurname: '',
      secondName: '',
      secondSurname: '',
      password: '',
      role: defaultRoleForCreator.value,
      specialty: null,
      status: 'Approved',
      run: '',
      phone: '',
      companyId: undefined,
      organizationId: undefined
    });

    const companyOptions = computed(() => {
      const list = companyStore.companies || [];
      return list.map((c: any) => ({
        label: `${c.companyName} (${c.commune || 'Sede'})`,
        value: c.id
      }));
    });

    const applyDefaultCompany = () => {
      if (props.isEdit) return;
      if (
        userForm.value.role === 'SUPERUSER' ||
        userForm.value.role === 'ADMIN_EMPRESA'
      ) {
        return;
      }
      if (sessionCompanyId.value) {
        userForm.value.companyId = sessionCompanyId.value;
        return;
      }
      if (companyOptions.value.length === 1 && !userForm.value.companyId) {
        userForm.value.companyId = companyOptions.value[0].value;
      }
    };

    const resetForm = () => {
      userForm.value = {
        email: '',
        firstName: '',
        firstSurname: '',
        secondName: '',
        secondSurname: '',
        password: '',
        role: defaultRoleForCreator.value,
        specialty: null,
        status: 'Approved',
        run: '',
        phone: '',
        companyId: undefined,
        organizationId: undefined
      };
      showPassword.value = false;
      applyDefaultCompany();
    };

    const closeDialog = () => {
      emit('update:dialogVisible', false);
      resetForm();
    };

    watch(
      () => userForm.value.role,
      (newRole) => {
        if (newRole === 'SUPERUSER') {
          userForm.value.companyId = undefined;
        }
        if (newRole !== 'PROFESIONAL') {
          userForm.value.specialty = null;
        }
        applyDefaultCompany();
      }
    );

    watch(
      () => companyOptions.value,
      () => {
        applyDefaultCompany();
      }
    );

    watch(
      () => props.userEdit,
      (val) => {
        if (props.isEdit && val) {
          const roleUpper = (val.role || 'PROFESIONAL').toUpperCase();
          userForm.value = {
            id: val.id || val.userId,
            userId: val.userId || val.id,
            email: val.email || '',
            firstName: val.firstName || '',
            firstSurname: val.firstSurname || '',
            secondName: val.secondName || '',
            secondSurname: val.secondSurname || '',
            password: '',
            role: roleUpper,
            specialty: roleUpper === 'PROFESIONAL' ? (val.specialty || null) : null,
            companyId: roleUpper === 'SUPERUSER' ? undefined : (val.companyId || undefined),
            status: val.stateUser || val.status || 'Approved',
            run: val.run || '',
            phone: (val.phones && val.phones[0]) ? val.phones[0] : (val.phone || '')
          };
        } else {
          resetForm();
        }
      },
      { immediate: true }
    );

    onMounted(async () => {
      if (!companyStore.companies || companyStore.companies.length === 0) {
        await companyStore.getCompaniesForUser();
      }
      applyDefaultCompany();
      try {
        const res = await apiClient.get('/organizations');
        organizations.value = res.data?.data || [];
      } catch (e) {
        console.error('Error al cargar empresas:', e);
      }
    });

    const allRoleOptions = [
      {
        label: 'Administrador de Empresa',
        value: 'ADMIN_EMPRESA',
        icon: 'corporate_fare',
        iconColor: 'blue-9',
        description: 'Gestiona todas las sedes y administradores de su empresa'
      },
      {
        label: 'Administrador de Sede',
        value: 'ADMIN',
        icon: 'shield',
        iconColor: 'primary',
        description: 'Gestión operativa, administrativa y dotación de una sede'
      },
      {
        label: 'Equipo Clínico & TENS',
        value: 'PROFESIONAL',
        icon: 'medical_services',
        iconColor: 'teal-8',
        description: 'Fichas clínicas, constantes vitales y evoluciones diarias'
      },
      {
        label: 'Familiar o Apoderado',
        value: 'APODERADO',
        icon: 'family_restroom',
        iconColor: 'purple-8',
        description: 'Portal familiar de acompañamiento y bienestar'
      }
    ];

    const roleOptions = computed(() => {
      if (props.isEdit) return allRoleOptions;
      if (currentUserRole.value === 'SUPERUSER') {
        return allRoleOptions.filter((r) => r.value === 'ADMIN_EMPRESA');
      }
      if (currentUserRole.value === 'ADMIN_EMPRESA') {
        return allRoleOptions.filter((r) => r.value !== 'ADMIN_EMPRESA');
      }
      return allRoleOptions.filter((r) => r.value === 'PROFESIONAL' || r.value === 'APODERADO');
    });

    const specialtyOptions = [
      { label: 'Médico/a', value: 'MEDICO' },
      { label: 'Enfermero/a', value: 'ENFERMERO' },
      { label: 'TENS', value: 'TENS' },
      { label: 'Dirección Técnica', value: 'DIRECCION_TECNICA' },
      { label: 'Kinesiólogo/a', value: 'KINESIOLOGO' },
      { label: 'Nutricionista', value: 'NUTRICIONISTA' },
      { label: 'Terapeuta Ocupacional', value: 'TERAPEUTA_OCUPACIONAL' },
      { label: 'Cuidador/a', value: 'CUIDADOR' }
    ];

    const statusOptions = [
      { label: 'Activo / Aprobado', value: 'Approved' },
      { label: 'Pendiente de Validación', value: 'Pending' },
      { label: 'Bloqueado Temporalmente', value: 'Blocked' }
    ];

    const getSelectedRoleIcon = (roleVal: string | undefined) => {
      const found = allRoleOptions.find(r => r.value === roleVal);
      return found ? found.icon : 'admin_panel_settings';
    };

    const onSubmit = async () => {
      isSubmitting.value = true;
      try {
        emit('submitted', { ...userForm.value }, closeDialog);
      } finally {
        isSubmitting.value = false;
      }
    };

    return {
      userForm,
      internalDialogVisible,
      showPassword,
      isSubmitting,
      showCompanySelect,
      roleOptions,
      specialtyOptions,
      statusOptions,
      companyOptions,
      organizationOptions,
      getSelectedRoleIcon,
      closeDialog,
      onSubmit
    };
  }
});
</script>

<style scoped lang="scss">
.new-user-dialog {
  width: 760px;
  max-width: 95vw;
  background: #ffffff;
  border-radius: 18px;
  overflow: hidden;
}

/* Encabezado Corporativo */
.dialog-header {
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.header-icon-box {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: linear-gradient(135deg, #347ab6 0%, #1e40af 100%);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.header-title {
  font-size: 1.15rem;
  letter-spacing: 0.2px;
}

.header-subtitle {
  font-size: 0.8rem;
  opacity: 0.85;
}

.close-btn {
  opacity: 0.85;
  transition: opacity 0.2s;

  &:hover {
    opacity: 1;
    background: rgba(255, 255, 255, 0.1);
  }
}

/* Scroll del Formulario */
.form-scroll-area {
  max-height: 72vh;
  background: #ffffff;
}

/* Secciones del Formulario */
.section-title-box {
  padding-bottom: 4px;
  border-bottom: 1px solid #f1f5f9;
}

.section-badge {
  width: 28px;
  height: 28px;
  border-radius: 8px;
}

.uppercase-tracking {
  text-transform: uppercase;
  letter-spacing: 0.6px;
  font-size: 11.5px;
}

/* Campos de Formulario */
.field-label {
  display: block;
  margin-bottom: 4px;
}

.field-input {
  :deep(.q-field__control) {
    border-radius: 9px;
    background-color: #f8fafc;
    transition: all 0.2s ease;

    &:hover {
      background-color: #f1f5f9;
    }
  }

  &.q-field--focused :deep(.q-field__control) {
    background-color: #ffffff;
  }
}

.font-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.min-width-avatar {
  min-width: 36px;
  padding-right: 8px;
}

.role-select-item {
  border-radius: 8px;
  margin: 2px 4px;

  &:hover {
    background: #f1f5f9;
  }
}

.global-access-banner {
  background: #eef2ff;
  border: 1px solid #c7d2fe;
}

.banner-icon-box {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #ffffff;
  border: 1px solid #c7d2fe;
}

/* Footer */
.footer-divider {
  background-color: #f1f5f9;
}

.dialog-footer {
  background: #f8fafc;
}

.cancel-btn {
  border-radius: 9px;
}

.submit-btn {
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, #347ab6 0%, #1e40af 100%) !important;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(52, 122, 182, 0.3);
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(52, 122, 182, 0.4);
  }
}
</style>