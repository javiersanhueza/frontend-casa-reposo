<template>
  <q-dialog v-model="internalDialogVisible" persistent>
    <q-card class="new-residence-dialog rounded-borders shadow-4">
      <!-- Encabezado Corporativo Crozier -->
      <div class="dialog-header q-px-lg q-py-md row items-center justify-between no-wrap">
        <div class="row items-center no-wrap">
          <div class="header-icon-box flex flex-center q-mr-md shadow-1">
            <q-icon :name="isEdit ? 'edit_location_alt' : 'domain_add'" size="22px" color="white" />
          </div>
          <div>
            <div class="text-subtitle1 text-weight-bold text-white header-title">
              {{ title || (isEdit ? 'Editar Residencia' : 'Registrar Residencia en Crozier') }}
            </div>
            <div class="text-caption text-blue-2 header-subtitle">
              {{ isEdit ? 'Actualización de datos generales y ubicación de la sede' : 'Alta de establecimiento residencial ELEAM en la red Crozier' }}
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
            <!-- SECCIÓN 1: DATOS GENERALES -->
            <div class="col-12">
              <div class="section-title-box row items-center q-mb-xs">
                <div class="section-badge bg-blue-1 text-primary flex flex-center q-mr-sm">
                  <q-icon name="info" size="16px" />
                </div>
                <div>
                  <span class="text-caption text-weight-bolder text-grey-8 uppercase-tracking">
                    Datos Generales del Establecimiento
                  </span>
                  <div class="text-caption text-grey-6" style="font-size: 11px;">
                    Identificación legal y contacto principal de la sede ELEAM
                  </div>
                </div>
              </div>
            </div>

            <div class="col-12 col-sm-6" v-if="isSuperUser">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Empresa / Grupo Residencial <span class="text-negative">*</span>
              </label>
              <q-select
                outlined
                dense
                v-model="residence.organizationId"
                :options="organizationOptions"
                emit-value
                map-options
                class="field-input"
                lazy-rules
                :rules="[(val: any) => !!val || 'Debe seleccionar una empresa']"
              >
                <template v-slot:prepend><q-icon name="corporate_fare" size="18px" color="grey-6" /></template>
              </q-select>
            </div>

            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Nombre de la Residencia <span class="text-negative">*</span>
              </label>
              <q-input
                outlined
                dense
                v-model="residence.name"
                placeholder="Ej: Residencia Crozier Providencia"
                class="field-input"
                lazy-rules
                :rules="[(val: string) => (val && val.trim().length > 0) || 'Campo requerido']"
              >
                <template v-slot:prepend><q-icon name="apartment" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                RUT Empresa / Sede <span class="text-negative">*</span>
              </label>
              <q-input
                outlined
                dense
                v-model="residence.rut"
                placeholder="Ej: 76.543.210-K"
                class="field-input font-mono"
                maxlength="12"
                lazy-rules
                @update:model-value="onRutInput"
                :rules="[
                  (val: string) => !!val || 'Campo requerido',
                  (val: string) => isValidRut(val) || 'El RUT ingresado no es válido'
                ]"
              >
                <template v-slot:prepend><q-icon name="badge" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Teléfono de Contacto
              </label>
              <q-input
                outlined
                dense
                v-model="residence.phone"
                placeholder="Ej: +56 2 2222 3333"
                class="field-input"
              >
                <template v-slot:prepend><q-icon name="phone" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Estado Operativo
              </label>
              <q-select
                outlined
                dense
                v-model="residence.status"
                :options="statusOptions"
                emit-value
                map-options
                class="field-input"
              >
                <template v-slot:prepend><q-icon name="toggle_on" size="18px" color="grey-6" /></template>
              </q-select>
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
                v-model="residence.description"
                placeholder="Breve reseña de la residencia, especialidad o capacidad instalada..."
                class="field-input"
              >
                <template v-slot:prepend><q-icon name="notes" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <!-- SECCIÓN 2: UBICACIÓN GEOGRÁFICA -->
            <div class="col-12 q-mt-sm">
              <div class="section-title-box row items-center q-mb-xs">
                <div class="section-badge bg-indigo-1 text-indigo-8 flex flex-center q-mr-sm">
                  <q-icon name="place" size="16px" />
                </div>
                <div>
                  <span class="text-caption text-weight-bolder text-grey-8 uppercase-tracking">
                    Ubicación Geográfica
                  </span>
                  <div class="text-caption text-grey-6" style="font-size: 11px;">
                    Región, comuna y dirección física registrada ante SEREMI
                  </div>
                </div>
              </div>
            </div>

            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Región <span class="text-negative">*</span>
              </label>
              <q-select
                outlined
                dense
                v-model="residence.region"
                :options="optionStore.regions?.regions || []"
                option-label="name"
                option-value="name"
                emit-value
                map-options
                clearable
                class="field-input"
                lazy-rules
                @clear="residence.region = ''"
                @update:model-value="onRegionChange"
                :rules="[(val: string) => !!val || 'Campo requerido']"
              >
                <template v-slot:prepend><q-icon name="map" size="18px" color="grey-6" /></template>
                <template v-slot:selected-item="scope">
                  <div class="ellipsis" style="max-width: 100%;" :title="scope.opt?.name || scope.opt">
                    {{ scope.opt?.name || scope.opt }}
                  </div>
                </template>
              </q-select>
            </div>

            <div class="col-12 col-sm-6">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Comuna <span class="text-negative">*</span>
              </label>
              <q-select
                outlined
                dense
                v-model="residence.commune"
                :options="communeOptions"
                option-label="name"
                option-value="name"
                emit-value
                map-options
                clearable
                class="field-input"
                lazy-rules
                :disable="!residence.region"
                @clear="residence.commune = ''"
                :rules="[(val: string) => !!val || 'Campo requerido']"
              >
                <template v-slot:prepend><q-icon name="location_city" size="18px" color="grey-6" /></template>
                <template v-slot:selected-item="scope">
                  <div class="ellipsis" style="max-width: 100%;" :title="scope.opt?.name || scope.opt">
                    {{ scope.opt?.name || scope.opt }}
                  </div>
                </template>
              </q-select>
            </div>

            <div class="col-12">
              <label class="field-label text-caption text-weight-bold text-grey-8">
                Dirección Exacta <span class="text-negative">*</span>
              </label>
              <q-input
                outlined
                dense
                v-model="residence.address"
                placeholder="Ej: Av. Providencia 1234"
                class="field-input"
                lazy-rules
                :rules="[(val: string) => (val && val.trim().length > 0) || 'Campo requerido']"
              >
                <template v-slot:prepend><q-icon name="signpost" size="18px" color="grey-6" /></template>
              </q-input>
            </div>

            <div class="col-12" v-if="residence.mapUrl">
              <q-card flat bordered class="map-preview-card">
                <q-card-section class="q-py-xs q-px-md row items-center">
                  <q-icon name="travel_explore" color="primary" size="18px" class="q-mr-xs" />
                  <div class="text-caption text-grey-8 text-weight-bold">Vista Previa del Mapa</div>
                </q-card-section>
                <q-card-section class="q-pt-none q-px-sm q-pb-sm">
                  <iframe
                    width="100%"
                    height="200"
                    style="border: 0; border-radius: 8px;"
                    loading="lazy"
                    allowfullscreen
                    referrerpolicy="no-referrer-when-downgrade"
                    :src="residence.mapUrl"
                  ></iframe>
                </q-card-section>
              </q-card>
            </div>
          </div>
        </q-card-section>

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
            :label="isEdit ? 'Actualizar Residencia' : 'Registrar en Crozier'"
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

import { useOptionStore } from 'stores/option';
import { useOrganizationStore } from 'stores/organization';
import pinia from 'src/stores';
import { useRut } from 'src/composables/useRut';

export default defineComponent({
  name: 'NewResidence',

  props: {
    title: { type: String, default: 'Registrar Residencia' },
    isEdit: { type: Boolean, default: false },
    residenceEdit: { type: Object as () => any, default: () => null },
    dialogVisible: { type: Boolean, required: true }
  },

  emits: ['update:dialogVisible', 'submitted'],

  setup(props, { emit }) {
    const optionStore = useOptionStore(pinia());
    const orgStore = useOrganizationStore(pinia());
    const { formatRut, validateRut } = useRut();

    const isSuperUser = computed(() => {
      try {
        const raw = localStorage.getItem('user');
        const user = raw ? JSON.parse(raw) : null;
        return String(user?.role || '').toUpperCase() === 'SUPERUSER';
      } catch {
        return false;
      }
    });

    const organizationOptions = computed(() =>
      (orgStore.organizations || []).map((o) => ({
        label: o.name,
        value: o.id
      }))
    );

    const residence = ref<any>({
      organizationId: null,
      name: '',
      rut: '',
      phone: '',
      status: 'Approved',
      region: '',
      city: '',
      commune: '',
      address: '',
      description: '',
      mapUrl: '',
      dateStart: '',
      details: '{"state": "Approved"}'
    });

    const resetForm = () => {
      residence.value = {
        organizationId: null,
        name: '',
        rut: '',
        phone: '',
        status: 'Approved',
        region: '',
        city: '',
        commune: '',
        address: '',
        description: '',
        mapUrl: '',
        dateStart: '',
        details: '{"state": "Approved"}'
      };
    };

    const closeDialog = () => {
      emit('update:dialogVisible', false);
      setTimeout(() => resetForm(), 200);
    };

    const statusOptions = [
      { label: 'Operativa', value: 'Approved' },
      { label: 'En Implementación', value: 'Pending' },
      { label: 'Inactiva', value: 'Blocked' }
    ];

    const communeOptions = computed(() => {
      const currentRegionName = residence.value.region;
      const allRegions = optionStore.regions?.regions || [];
      if (!currentRegionName || allRegions.length === 0) return [];
      const selectedRegionObj = allRegions.find((r: any) => r.name === currentRegionName);
      return selectedRegionObj ? selectedRegionObj.communes : [];
    });

    const onRegionChange = () => {
      residence.value.commune = '';
      residence.value.city = '';
    };

    const internalDialogVisible = computed({
      get: () => props.dialogVisible,
      set: (val: boolean) => emit('update:dialogVisible', val)
    });

    watch(
      [() => residence.value.address, () => residence.value.commune, () => residence.value.region],
      ([newAddress, newCommune, newRegion]) => {
        if (newAddress && newCommune) {
          const fullAddress = `${newAddress}, ${newCommune}, ${newRegion ? newRegion + ',' : ''} Chile`;
          const encodedAddress = encodeURIComponent(fullAddress);
          residence.value.mapUrl = `https://maps.google.com/maps?q=${encodedAddress}&output=embed`;
        } else {
          residence.value.mapUrl = '';
        }
      }
    );

    watch(
      () => props.dialogVisible,
      (isVisible) => {
        if (isVisible) {
          if (props.isEdit && props.residenceEdit) {
            residence.value = {
              companyId: props.residenceEdit.companyId || props.residenceEdit.id,
              organizationId: props.residenceEdit.organizationId || null,
              name: props.residenceEdit.name || props.residenceEdit.companyName || '',
              rut: props.residenceEdit.rut || props.residenceEdit.companyRut || '',
              phone: props.residenceEdit.phone || '',
              status: props.residenceEdit.status || 'Approved',
              region: props.residenceEdit.region || '',
              city: props.residenceEdit.city || props.residenceEdit.commune || '',
              commune: props.residenceEdit.commune || '',
              address: props.residenceEdit.address || '',
              description: props.residenceEdit.description || '',
              mapUrl: '',
              dateStart: props.residenceEdit.dateStart || '',
              details: props.residenceEdit.details || '{"state": "Approved"}'
            };
          } else {
            resetForm();
          }
        }
      }
    );

    const onSubmit = async () => {
      emit('submitted', { ...residence.value }, closeDialog);
    };

    const onRutInput = (value: string | number | null) => {
      if (!value) {
        residence.value.rut = '';
        return;
      }
      residence.value.rut = formatRut(String(value));
    };

    const isValidRut = (val: string) => validateRut(val);

    onMounted(async () => {
      if (isSuperUser.value && orgStore.organizations.length === 0) {
        await orgStore.getOrganizations();
      }
    });

    return {
      residence,
      internalDialogVisible,
      communeOptions,
      optionStore,
      statusOptions,
      isSuperUser,
      organizationOptions,
      onRegionChange,
      onRutInput,
      isValidRut,
      closeDialog,
      onSubmit
    };
  }
});
</script>

<style scoped lang="scss">
.new-residence-dialog {
  width: 760px;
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

.form-scroll-area {
  max-height: 72vh;
  background: #ffffff;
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

.map-preview-card {
  border-radius: 12px;
  background: #f8fafc;
  border-color: #e2e8f0;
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
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(52, 122, 182, 0.4);
  }
}
</style>
