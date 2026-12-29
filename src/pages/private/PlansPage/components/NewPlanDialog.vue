<template>
  <q-dialog v-model="internalDialogVisible" persistent>
    <q-card class="plan-dialog rounded-borders shadow-4">
      <div class="dialog-header q-px-lg q-py-md row items-center justify-between no-wrap">
        <div class="row items-center no-wrap">
          <div class="header-icon-box flex flex-center q-mr-md shadow-1">
            <q-icon :name="isEdit ? 'edit' : 'payments'" size="22px" color="white" />
          </div>
          <div>
            <div class="text-subtitle1 text-weight-bold text-white header-title">
              {{ isEdit ? 'Editar Plan' : 'Nuevo Plan' }}
            </div>
            <div class="text-caption text-blue-2 header-subtitle">
              {{ isEdit ? 'Actualiza tarifas, límites y estado' : 'Configura un plan comercial para empresas' }}
            </div>
          </div>
        </div>
        <q-btn flat round dense icon="close" text-color="white" v-close-popup @click="closeDialog" class="close-btn">
          <q-tooltip>Cerrar</q-tooltip>
        </q-btn>
      </div>

      <q-form @submit="onSubmit">
        <q-card-section class="scroll form-scroll-area q-px-lg q-py-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Nombre <span class="text-negative">*</span>
              </label>
              <q-input
                outlined
                dense
                v-model="form.name"
                placeholder="Ej: Red Multi-Sede"
                class="field-input"
                lazy-rules
                :rules="[(val: string) => (val && val.trim().length > 0) || 'Campo requerido']"
              >
                <template v-slot:prepend><q-icon name="sell" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Precio Mensual (CLP)
              </label>
              <q-input
                outlined
                dense
                type="number"
                min="0"
                v-model.number="form.priceMonthly"
                placeholder="0 = Personalizado"
                class="field-input"
              >
                <template v-slot:prepend><q-icon name="attach_money" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Límite de Sedes
              </label>
              <q-input
                outlined
                dense
                type="number"
                min="1"
                v-model="form.maxSites"
                placeholder="Vacío = ilimitadas"
                class="field-input"
              >
                <template v-slot:prepend><q-icon name="apartment" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Límite de Residentes
              </label>
              <q-input
                outlined
                dense
                type="number"
                min="1"
                v-model="form.maxResidents"
                placeholder="Vacío = ilimitados"
                class="field-input"
              >
                <template v-slot:prepend><q-icon name="elderly" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <div class="col-12">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Descripción
              </label>
              <q-input
                outlined
                dense
                type="textarea"
                rows="2"
                v-model="form.description"
                placeholder="Alcance y características principales del plan..."
                class="field-input"
              />
            </div>

            <div class="col-12">
              <q-toggle
                v-model="form.isActive"
                color="positive"
                label="Plan activo y disponible para asignar"
              />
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
import { computed, defineComponent, ref, watch } from 'vue';
import { Plan, PlanPayload } from 'stores/plan';

export default defineComponent({
  name: 'NewPlanDialog',

  props: {
    dialogVisible: { type: Boolean, required: true },
    isEdit: { type: Boolean, default: false },
    planEdit: { type: Object as () => Plan | null, default: () => null }
  },

  emits: ['update:dialogVisible', 'submitted'],

  setup(props, { emit }) {
    const form = ref<PlanPayload>({
      name: '',
      description: '',
      priceMonthly: 0,
      maxSites: null,
      maxResidents: null,
      isActive: true
    });

    const resetForm = () => {
      form.value = {
        name: '',
        description: '',
        priceMonthly: 0,
        maxSites: null,
        maxResidents: null,
        isActive: true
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
          if (props.isEdit && props.planEdit) {
            form.value = {
              id: props.planEdit.id,
              name: props.planEdit.name || '',
              code: props.planEdit.code || '',
              description: props.planEdit.description || '',
              priceMonthly: props.planEdit.priceMonthly || 0,
              maxSites: props.planEdit.maxSites ?? null,
              maxResidents: props.planEdit.maxResidents ?? null,
              isActive: Boolean(props.planEdit.isActive)
            };
          } else {
            resetForm();
          }
        }
      }
    );

    const onSubmit = () => {
      emit('submitted', { ...form.value }, closeDialog);
    };

    return {
      form,
      internalDialogVisible,
      closeDialog,
      onSubmit
    };
  }
});
</script>

<style scoped lang="scss">
.plan-dialog {
  width: 640px;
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
