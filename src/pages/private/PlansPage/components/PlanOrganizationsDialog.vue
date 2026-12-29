<template>
  <q-dialog v-model="internalVisible">
    <q-card class="orgs-dialog rounded-borders shadow-4">
      <div class="dialog-header q-px-lg q-py-md row items-center justify-between no-wrap">
        <div class="row items-center no-wrap">
          <div class="header-icon-box flex flex-center q-mr-md">
            <q-icon name="corporate_fare" size="22px" color="white" />
          </div>
          <div>
            <div class="text-subtitle1 text-weight-bold text-white">
              Empresas en {{ plan?.name || 'Plan' }}
            </div>
            <div class="text-caption text-blue-2">
              {{ organizations.length }} empresa(s) asociada(s)
            </div>
          </div>
        </div>
        <q-btn flat round dense icon="close" text-color="white" v-close-popup />
      </div>

      <q-card-section class="scroll" style="max-height: 60vh;">
        <q-list v-if="organizations.length > 0" separator>
          <q-item v-for="org in organizations" :key="org.id" class="org-item">
            <q-item-section avatar>
              <q-avatar size="38px" class="org-avatar" text-color="white">
                <q-icon name="business" size="20px" />
              </q-avatar>
            </q-item-section>
            <q-item-section>
              <q-item-label class="text-weight-bold text-grey-9">{{ org.name }}</q-item-label>
              <q-item-label caption class="text-grey-6">
                <span v-if="org.rut">RUT: {{ org.rut }}</span>
                <span v-if="org.rut && org.email"> · </span>
                <span v-if="org.email">{{ org.email }}</span>
              </q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-btn
                flat
                dense
                no-caps
                size="sm"
                color="primary"
                label="Ver sedes"
                icon-right="arrow_forward"
                @click="goToSedes(org)"
              />
            </q-item-section>
          </q-item>
        </q-list>

        <div v-else class="q-pa-lg text-center text-grey-6">
          <q-icon name="domain_disabled" size="36px" color="grey-4" class="q-mb-sm" />
          <div class="text-body2">Aún no hay empresas asociadas a este plan.</div>
        </div>
      </q-card-section>

      <q-separator />
      <q-card-actions align="right" class="bg-slate-50 q-px-md q-py-sm">
        <q-btn flat no-caps label="Cerrar" color="grey-8" v-close-popup />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue';
import { useRouter } from 'vue-router';
import { Plan, PlanOrganizationRef } from 'stores/plan';

export default defineComponent({
  name: 'PlanOrganizationsDialog',

  props: {
    modelValue: { type: Boolean, required: true },
    plan: { type: Object as () => Plan | null, default: null }
  },

  emits: ['update:modelValue'],

  setup(props, { emit }) {
    const router = useRouter();

    const internalVisible = computed({
      get: () => props.modelValue,
      set: (val: boolean) => emit('update:modelValue', val)
    });

    const organizations = computed(() => props.plan?.organizations || []);

    const goToSedes = (org: PlanOrganizationRef) => {
      emit('update:modelValue', false);
      router.push({
        name: 'ResidencesPage',
        query: { organizationId: String(org.id), orgName: org.name }
      });
    };

    return {
      internalVisible,
      organizations,
      goToSedes
    };
  }
});
</script>

<style scoped lang="scss">
.orgs-dialog {
  width: 560px;
  max-width: 95vw;
  border-radius: 16px;
  overflow: hidden;
}

.dialog-header {
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
}

.header-icon-box {
  width: 40px;
  height: 40px;
  border-radius: 11px;
  background: linear-gradient(135deg, #347ab6 0%, #1e40af 100%);
}

.org-avatar {
  background: linear-gradient(135deg, #0f172a 0%, #347ab6 100%);
}

.bg-slate-50 {
  background: #f8fafc;
}
</style>
