<template>
  <q-page class="portal-wrapper flex flex-center q-pa-md">
    <!-- Fondos ambientales consistentes con Login -->
    <div class="ambient-glow orb-1"></div>
    <div class="ambient-glow orb-2"></div>
    <div class="bg-grid-overlay"></div>

    <q-card class="portal-card shadow-24">
      <!-- Encabezado Oscuro Institucional -->
      <div class="portal-header q-px-lg q-py-md row items-center justify-between no-wrap">
        <div class="row items-center no-wrap">
          <img src="/favicon.svg" alt="Crozier" class="brand-logo-img q-mr-md" />
          <div>
            <div class="text-h6 text-weight-bolder text-white header-title">
              Cambiar de Residencia
            </div>
            <div class="text-caption text-blue-2 header-subtitle">
              Selecciona la sede con la que deseas trabajar
            </div>
          </div>
        </div>
      </div>

      <!-- Buscador -->
      <div class="q-px-lg q-pt-md q-pb-sm bg-white">
        <q-input
          outlined
          dense
          v-model="searchQuery"
          placeholder="Buscar por nombre, RUT o comuna..."
          class="search-input"
          clearable
          @clear="searchQuery = ''"
        >
          <template v-slot:prepend>
            <q-icon name="search" size="18px" color="grey-6" />
          </template>
        </q-input>
      </div>

      <!-- Lista de Residencias con Scroll Interno -->
      <q-card-section class="q-px-lg q-pt-xs q-pb-md scroll list-scroll-area bg-white">
        <div v-if="isLoading && companies.length === 0" class="q-gutter-y-sm">
          <q-skeleton v-for="n in 3" :key="n" type="rect" height="68px" class="rounded-borders" />
        </div>

        <div v-else-if="filteredCompanies.length > 0" class="q-gutter-y-sm">
          <div
            v-for="company in filteredCompanies"
            :key="company.companyId || company.id"
            class="company-item row items-center justify-between no-wrap q-pa-md cursor-pointer"
            :class="isCurrentCompany(company) ? 'company-item-active' : ''"
            @click="selectCompany(company)"
          >
            <div class="row items-center no-wrap col ellipsis">
              <div
                class="company-icon-box flex flex-center q-mr-md"
                :class="isCurrentCompany(company) ? 'icon-active' : 'icon-default'"
              >
                <q-icon name="apartment" size="20px" />
              </div>
              <div class="ellipsis">
                <div class="text-subtitle2 text-weight-bolder text-grey-9 ellipsis">
                  {{ company.name || company.companyName }}
                </div>
                <div class="text-caption text-grey-6 row items-center no-wrap q-gutter-x-sm">
                  <span class="font-mono">{{ company.rut || company.companyRut || 'Sin RUT' }}</span>
                  <span v-if="company.commune">· {{ company.commune }}</span>
                </div>
              </div>
            </div>

            <div class="q-ml-sm">
              <span v-if="isCurrentCompany(company)" class="current-pill">
                <q-icon name="check_circle" size="13px" class="q-mr-xs" />
                Actual
              </span>
              <q-icon v-else name="chevron_right" size="20px" color="grey-5" />
            </div>
          </div>
        </div>

        <div v-else class="text-center q-pa-xl text-grey-6">
          <div class="empty-icon-box q-mx-auto flex flex-center q-mb-sm">
            <q-icon name="domain_disabled" size="28px" color="primary" />
          </div>
          <div class="text-subtitle2 text-weight-bold text-grey-8">
            Sin residencias disponibles
          </div>
          <div class="text-caption text-grey-6">
            {{ searchQuery ? 'Prueba con otro término de búsqueda.' : 'No tienes sedes asignadas.' }}
          </div>
        </div>
      </q-card-section>

      <q-separator class="footer-divider" />

      <q-card-actions align="between" class="portal-footer q-px-lg q-py-md">
        <q-btn
          flat
          no-caps
          color="grey-8"
          label="Volver"
          icon="arrow_back"
          class="back-btn"
          :to="{ name: 'Home' }"
        />
        <div class="text-caption text-grey-6">
          {{ filteredCompanies.length }} sede(s)
        </div>
      </q-card-actions>
    </q-card>
  </q-page>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Notify } from 'quasar';

import { useResidenceStore } from 'stores/residence';
import pinia from 'src/stores';

const safeParse = (raw: string | null) => {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export default defineComponent({
  name: 'ChangeCompanyPage',

  setup() {
    const router = useRouter();
    const residenceStore = useResidenceStore(pinia());

    const storedCompanies = safeParse(localStorage.getItem('companies'));
    const companies = ref<any[]>(Array.isArray(storedCompanies) ? storedCompanies : []);

    const currentCompany = safeParse(localStorage.getItem('companySelected')) || safeParse(localStorage.getItem('company'));
    const currentCompanyId = ref<number | string | null>(
      currentCompany?.companyId || currentCompany?.id || null
    );
    const searchQuery = ref('');
    const isLoading = ref(false);

    const filteredCompanies = computed(() => {
      if (!searchQuery.value || !searchQuery.value.trim()) return companies.value;
      const q = searchQuery.value.toLowerCase().trim();
      return companies.value.filter((c) => {
        const name = String(c.name || c.companyName || '').toLowerCase();
        const rut = String(c.rut || c.companyRut || '').toLowerCase();
        const commune = String(c.commune || '').toLowerCase();
        return name.includes(q) || rut.includes(q) || commune.includes(q);
      });
    });

    const isCurrentCompany = (company: any) => {
      const id = company?.companyId || company?.id;
      return currentCompanyId.value !== null && String(id) === String(currentCompanyId.value);
    };

    const fetchCompaniesFromBackend = async () => {
      isLoading.value = true;
      try {
        await residenceStore.getResidencesPagination({ organizationId: null });
        const fresh = residenceStore.residences || [];
        companies.value = fresh;
        localStorage.setItem('companies', JSON.stringify(fresh));
      } catch (error) {
        console.error('Error al cargar residencias:', error);
      } finally {
        isLoading.value = false;
      }
    };

    const selectCompany = async (company: any) => {
      const serialized = JSON.stringify(company);
      localStorage.setItem('companySelected', serialized);
      localStorage.setItem('company', serialized);
      currentCompanyId.value = company.companyId || company.id;

      // Sincronizar también en el objeto de sesión
      const userObj = safeParse(localStorage.getItem('user'));
      if (userObj) {
        localStorage.setItem(
          'user',
          JSON.stringify({
            ...userObj,
            company: {
              id: company.companyId || company.id,
              companyName: company.name || company.companyName
            }
          })
        );
      }

      Notify.create({
        type: 'positive',
        message: `Sede activa: ${company.name || company.companyName}`,
        position: 'top',
        icon: 'apartment',
        timeout: 2000
      });

      await router.push({ name: 'Home' });
    };

    onMounted(() => {
      fetchCompaniesFromBackend();
    });

    return {
      companies,
      searchQuery,
      filteredCompanies,
      isCurrentCompany,
      selectCompany,
      isLoading
    };
  }
});
</script>

<style scoped lang="scss">
.portal-wrapper {
  position: relative;
  min-height: 100dvh;
  background: linear-gradient(145deg, #0f172a 0%, #1e293b 65%, #172554 100%);
  overflow: hidden;
}

.ambient-glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  pointer-events: none;
}

.orb-1 {
  width: 380px;
  height: 380px;
  background: #347ab6;
  top: -120px;
  right: -80px;
  opacity: 0.25;
}

.orb-2 {
  width: 320px;
  height: 320px;
  background: #5ebc9a;
  bottom: -100px;
  left: -60px;
  opacity: 0.16;
}

.bg-grid-overlay {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
  background-size: 36px 36px;
  pointer-events: none;
}

.portal-card {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 540px;
  max-height: calc(100dvh - 32px);
  border-radius: 18px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.portal-header {
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.brand-logo-img {
  width: 42px;
  height: 42px;
  border-radius: 11px;
  display: block;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.35);
}

.header-title {
  font-size: 1.15rem;
  line-height: 1.2;
}

.header-subtitle {
  font-size: 0.8rem;
  opacity: 0.85;
}

.search-input {
  :deep(.q-field__control) {
    border-radius: 10px;
    background: #f8fafc;
    height: 40px;
  }
  &.q-field--focused :deep(.q-field__control) {
    background: #ffffff;
  }
}

.list-scroll-area {
  flex: 1;
  max-height: 48vh;
}

.company-item {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #ffffff;
  transition: all 0.18s ease;

  &:hover {
    border-color: #347ab6;
    background: #f8fafc;
    transform: translateY(-1px);
  }
}

.company-item-active {
  border-color: #347ab6;
  background: #eff6ff;
}

.company-icon-box {
  width: 40px;
  height: 40px;
  min-width: 40px;
  border-radius: 10px;
}

.icon-default {
  background: #f1f5f9;
  color: #475569;
}

.icon-active {
  background: linear-gradient(135deg, #347ab6 0%, #1e40af 100%);
  color: #ffffff;
}

.font-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.current-pill {
  display: inline-flex;
  align-items: center;
  font-size: 11.5px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
  background: #347ab6;
  color: #ffffff;
}

.empty-icon-box {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: #eff6ff;
}

.footer-divider {
  background-color: #f1f5f9;
}

.portal-footer {
  background: #f8fafc;
}

.back-btn {
  border-radius: 9px;
}
</style>
