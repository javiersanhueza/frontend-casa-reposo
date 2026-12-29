<template>
  <q-dialog v-model="internalDialogVisible" persistent>
    <q-card class="org-dialog rounded-borders shadow-4">
      <!-- Encabezado Corporativo Crozier -->
      <div class="dialog-header q-px-lg q-py-md row items-center justify-between no-wrap">
        <div class="row items-center no-wrap">
          <div class="header-icon-box flex flex-center q-mr-md shadow-1">
            <q-icon :name="isEdit ? 'edit' : 'corporate_fare'" size="22px" color="white" />
          </div>
          <div>
            <div class="text-subtitle1 text-weight-bold text-white header-title">
              {{ isEdit ? 'Editar Empresa' : 'Registrar Nueva Empresa' }}
            </div>
            <div class="text-caption text-blue-2 header-subtitle">
              {{ isEdit ? 'Actualización de datos corporativos de la empresa' : 'Alta de grupo residencial / razón social para agrupar múltiples sedes' }}
            </div>
          </div>
        </div>
        <q-btn flat round dense icon="close" text-color="white" v-close-popup @click="closeDialog" class="close-btn">
          <q-tooltip>Cerrar ventana</q-tooltip>
        </q-btn>
      </div>

      <q-form @submit="onSubmit">
        <q-card-section class="scroll form-scroll-area q-px-lg q-py-md">
          <div class="row q-col-gutter-md">
            <div class="col-12">
              <div class="section-title-box row items-center q-mb-xs">
                <div class="section-badge bg-blue-1 text-primary flex flex-center q-mr-sm">
                  <q-icon name="business" size="16px" />
                </div>
                <div>
                  <span class="text-caption text-weight-bolder text-grey-8 uppercase-tracking">
                    Identificación Corporativa
                  </span>
                  <div class="text-caption text-grey-6" style="font-size: 11px;">
                    Entidad principal a la que se vincularán las residencias (sedes) y sus administradores
                  </div>
                </div>
              </div>
            </div>

            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Nombre / Razón Social <span class="text-negative">*</span>
              </label>
              <q-input
                outlined
                dense
                v-model="form.name"
                placeholder="Ej: Grupo Residencial Los Aromos"
                class="field-input"
                lazy-rules
                :rules="[(val: string) => (val && val.trim().length > 0) || 'Campo requerido']"
              >
                <template v-slot:prepend><q-icon name="corporate_fare" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                RUT Empresa
              </label>
              <q-input
                outlined
                dense
                v-model="form.rut"
                placeholder="Ej: 76.543.210-K"
                class="field-input font-mono"
                maxlength="12"
                @update:model-value="onRutInput"
              >
                <template v-slot:prepend><q-icon name="badge" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Correo Corporativo
              </label>
              <q-input
                outlined
                dense
                v-model="form.email"
                type="email"
                placeholder="contacto@empresa.cl"
                class="field-input"
              >
                <template v-slot:prepend><q-icon name="mail" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Teléfono de Contacto
              </label>
              <q-input
                outlined
                dense
                v-model="form.phone"
                placeholder="+56 2 2222 3333"
                class="field-input"
              >
                <template v-slot:prepend><q-icon name="phone" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Plan Asociado
              </label>
              <q-select
                outlined
                dense
                clearable
                v-model="form.planId"
                :options="planOptions"
                emit-value
                map-options
                placeholder="Sin plan asignado"
                class="field-input"
              >
                <template v-slot:prepend><q-icon name="payments" size="18px" color="grey-6" /></template>
              </q-select>
            </div>

            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Estado de la Empresa
              </label>
              <q-select
                outlined
                dense
                v-model="form.status"
                :options="statusOptions"
                emit-value
                map-options
                class="field-input"
              >
                <template v-slot:prepend><q-icon name="toggle_on" size="18px" color="grey-6" /></template>
              </q-select>
            </div>
          </div>
        </q-card-section>

        <q-separator class="footer-divider" />
        <q-card-actions align="right" class="dialog-footer q-px-lg q-py-md">
          <q-btn flat no-caps label="Cancelar" color="grey-8" class="cancel-btn q-px-md" @click="closeDialog" />
          <q-btn
            unelevated
            no-caps
            :label="isEdit ? 'Actualizar' : 'Guardar'"
            icon="check_circle"
            type="submit"
            class="submit-btn q-px-lg text-weight-bold"
          />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref, watch } from 'vue';
import { Organization, OrganizationPayload } from 'stores/organization';
import { usePlanStore } from 'stores/plan';
import pinia from 'src/stores';
import { useRut } from 'src/composables/useRut';

export default defineComponent({
  name: 'NewOrganization',

  props: {
    dialogVisible: { type: Boolean, required: true },
    isEdit: { type: Boolean, default: false },
    organizationEdit: { type: Object as () => Organization | null, default: () => null }
  },

  emits: ['update:dialogVisible', 'submitted'],

  setup(props, { emit }) {
    const { formatRut } = useRut();
    const planStore = usePlanStore(pinia());

    const planOptions = computed(() =>
      (planStore.plans || [])
        .filter((p) => p.isActive || p.id === form.value.planId)
        .map((p) => ({
          label: p.isActive ? p.name : `${p.name} (Inactivo)`,
          value: p.id
        }))
    );

    const form = ref<OrganizationPayload>({
      planId: null,
      name: '',
      rut: '',
      email: '',
      phone: '',
      status: 'Approved'
    });

    const statusOptions = [
      { label: 'Activa', value: 'Approved' },
      { label: 'En Implementación', value: 'Pending' },
      { label: 'Suspendida', value: 'Blocked' }
    ];

    const resetForm = () => {
      form.value = {
        planId: null,
        name: '',
        rut: '',
        email: '',
        phone: '',
        status: 'Approved'
      };
    };

    const closeDialog = () => {
      emit('update:dialogVisible', false);
      setTimeout(() => resetForm(), 200);
    };

    const internalDialogVisible = computed({
      get: () => props.dialogVisible,
      set: (val: boolean) => emit('update:dialogVisible', val)
    });

    watch(
      () => props.dialogVisible,
      (isVisible) => {
        if (isVisible) {
          if (props.isEdit && props.organizationEdit) {
            form.value = {
              id: props.organizationEdit.id,
              planId: props.organizationEdit.planId ?? null,
              name: props.organizationEdit.name || '',
              rut: props.organizationEdit.rut || '',
              email: props.organizationEdit.email || '',
              phone: props.organizationEdit.phone || '',
              status: props.organizationEdit.status || 'Approved'
            };
          } else {
            resetForm();
          }
        }
      }
    );

    const onRutInput = (value: string | number | null) => {
      form.value.rut = value ? formatRut(String(value)) : '';
    };

    const onSubmit = () => {
      emit('submitted', { ...form.value }, closeDialog);
    };

    onMounted(async () => {
      if (planStore.plans.length === 0) {
        await planStore.getPlans();
      }
    });

    return {
      form,
      planOptions,
      statusOptions,
      internalDialogVisible,
      onRutInput,
      closeDialog,
      onSubmit
    };
  }
});
</script>

<style scoped lang="scss">
.org-dialog {
  width: 680px;
  max-width: 95vw;
  background: #ffffff;
  border-radius: 18px;
  overflow: hidden;
}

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
}

.header-subtitle {
  font-size: 0.8rem;
  opacity: 0.85;
}

.close-btn {
  opacity: 0.85;
  &:hover {
    opacity: 1;
    background: rgba(255, 255, 255, 0.1);
  }
}

.form-scroll-area {
  max-height: 70vh;
}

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
}
</style>
