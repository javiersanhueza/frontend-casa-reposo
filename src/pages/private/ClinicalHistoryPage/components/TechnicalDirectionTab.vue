<template>
  <div class="technical-direction-tab">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h6 text-primary flex items-center">
          <q-icon name="assignment_ind" class="q-mr-sm" size="28px" />
          Dirección Técnica (DT)
        </div>
        <div class="text-caption text-grey-7">
          Supervisión clínica, Valoración Geriátrica Integral (VGI) y documentación legal de ingreso.
        </div>
      </div>
    </div>

    <!-- Sub-Pestañas de Dirección Técnica -->
    <q-tabs
      v-model="dtSubTab"
      dense
      class="text-grey-8 bg-grey-2 q-mb-md"
      active-color="primary"
      indicator-color="primary"
      align="left"
      style="border-radius: 8px"
    >
      <q-tab name="daily" icon="health_and_safety" label="Registro Diario DT" />
      <q-tab name="vgi" icon="psychology" label="Tests de Valoración Geriátrica (VGI)" />
      <q-tab name="legal" icon="folder_shared" label="Documentos Legales de Ingreso" />
    </q-tabs>

    <q-tab-panels v-model="dtSubTab" animated class="bg-transparent">
      <!-- 1. REGISTRO DIARIO DT -->
      <q-tab-panel name="daily" class="q-pa-none">
        <div class="row justify-between items-center q-mb-sm">
          <div class="text-subtitle1 text-weight-bold text-grey-9">
            Controles Diarios del Director Técnico
          </div>
          <q-btn
            v-if="!isApoderado"
            color="primary"
            icon="add_circle"
            label="Nuevo Registro DT"
            dense
            class="q-px-sm"
            @click="showNewDtDialog = true"
          />
        </div>

        <q-card flat bordered style="border-radius: 8px">
          <q-table
            flat
            :rows="dtRecords"
            :columns="dtColumns"
            row-key="id"
            no-data-label="No hay registros de dirección técnica aún"
            :pagination="{ rowsPerPage: 5 }"
          >
            <template v-slot:body-cell-pressure="props">
              <q-td :props="props">
                {{ props.row.systolicPressure && props.row.diastolicPressure ? `${props.row.systolicPressure}/${props.row.diastolicPressure} mmHg` : 'N/A' }}
              </q-td>
            </template>
            <template v-slot:body-cell-auscultation="props">
              <q-td :props="props">
                <q-badge color="blue-grey" text-color="white">
                  {{ props.row.auscultation || 'Normal / Sin ruidos agregados' }}
                </q-badge>
              </q-td>
            </template>
            <template v-slot:body-cell-observations="props">
              <q-td :props="props" style="max-width: 320px; white-space: normal">
                {{ props.row.observations || 'Sin observaciones' }}
              </q-td>
            </template>
          </q-table>
        </q-card>
      </q-tab-panel>

      <!-- 2. TESTS DE VALORACIÓN GERIÁTRICA INTEGRAL (VGI) -->
      <q-tab-panel name="vgi" class="q-pa-none">
        <div class="row justify-between items-center q-mb-sm">
          <div class="text-subtitle1 text-weight-bold text-grey-9">
            Batería de Tests VGI (Mental, Funcional y Biomédica)
          </div>
          <q-btn
            v-if="!isApoderado"
            color="secondary"
            icon="quiz"
            label="Aplicar Nuevo Test VGI"
            dense
            class="q-px-sm"
            @click="showNewVgiDialog = true"
          />
        </div>

        <!-- Tarjetas de Tests Disponibles e Historial -->
        <div class="row q-col-gutter-sm q-mb-md">
          <div class="col-12 col-sm-4">
            <q-card flat bordered class="bg-indigo-1">
              <q-card-section>
                <div class="text-subtitle2 text-weight-bolder text-indigo-9">Índice de Barthel</div>
                <div class="text-caption text-grey-8">Actividades Básicas de la Vida Diaria (ABVD).</div>
                <div class="q-mt-sm text-h6 text-indigo-9">
                  {{ getLatestVgiScore('BARTHEL') }}
                </div>
              </q-card-section>
            </q-card>
          </div>
          <div class="col-12 col-sm-4">
            <q-card flat bordered class="bg-teal-1">
              <q-card-section>
                <div class="text-subtitle2 text-weight-bolder text-teal-9">Cuestionario de Pfeiffer</div>
                <div class="text-caption text-grey-8">Esfera cognitiva y estado mental rápido.</div>
                <div class="q-mt-sm text-h6 text-teal-9">
                  {{ getLatestVgiScore('PFEIFFER') }}
                </div>
              </q-card-section>
            </q-card>
          </div>
          <div class="col-12 col-sm-4">
            <q-card flat bordered class="bg-orange-1">
              <q-card-section>
                <div class="text-subtitle2 text-weight-bolder text-orange-9">Escala de Braden</div>
                <div class="text-caption text-grey-8">Riesgo de Úlceras por Presión (UPP).</div>
                <div class="q-mt-sm text-h6 text-orange-9">
                  {{ getLatestVgiScore('BRADEN') }}
                </div>
              </q-card-section>
            </q-card>
          </div>
        </div>

        <!-- Tabla Histórica de Tests -->
        <q-card flat bordered style="border-radius: 8px">
          <q-table
            flat
            :rows="vgiList"
            :columns="vgiColumns"
            row-key="id"
            no-data-label="No hay tests de valoración geriátrica registrados aún"
          >
            <template v-slot:body-cell-classification="props">
              <q-td :props="props">
                <q-chip color="primary" text-color="white" size="sm">
                  {{ props.row.classification }}
                </q-chip>
              </q-td>
            </template>
          </q-table>
        </q-card>
      </q-tab-panel>

      <!-- 3. DOCUMENTOS LEGALES DE INGRESO -->
      <q-tab-panel name="legal" class="q-pa-none">
        <div class="row justify-between items-center q-mb-sm">
          <div>
            <div class="text-subtitle1 text-weight-bold text-grey-9">
              Archivador Legal de Ingreso
            </div>
            <div class="text-caption text-grey-7">
              Contratos, Reglamento Interno y Consentimiento Informado firmados.
            </div>
          </div>
          <q-btn
            v-if="!isApoderado"
            color="primary"
            icon="upload_file"
            label="Adjuntar Documento Legal"
            dense
            class="q-px-sm"
            @click="showUploadLegalDialog = true"
          />
        </div>

        <q-card flat bordered style="border-radius: 8px">
          <q-list separator>
            <q-item v-for="file in legalFiles" :key="file.id" class="q-py-md">
              <q-item-section avatar>
                <q-avatar color="red-1" text-color="red-8" icon="picture_as_pdf" />
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-weight-bold">{{ file.title }}</q-item-label>
                <q-item-label caption>{{ file.description || 'Sin descripción' }}</q-item-label>
                <q-item-label caption class="text-grey-6">
                  Tipo: {{ file.type }} | Subido: {{ formatDate(file.createdAt) }}
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-btn
                  round
                  dense
                  flat
                  icon="visibility"
                  color="primary"
                  :href="file.url"
                  target="_blank"
                >
                  <q-tooltip>Ver Documento</q-tooltip>
                </q-btn>
              </q-item-section>
            </q-item>
            <q-item v-if="legalFiles.length === 0">
              <q-item-section class="text-center text-grey-6 q-py-md">
                No hay documentos legales adjuntos para este residente.
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>
      </q-tab-panel>
    </q-tab-panels>

    <!-- Diálogo Nuevo Registro Diario DT -->
    <q-dialog v-model="showNewDtDialog" persistent>
      <q-card style="width: 650px; max-width: 95vw; border-radius: 12px">
        <q-card-section class="bg-primary text-white row items-center justify-between">
          <div class="text-h6 flex items-center">
            <q-icon name="assignment_ind" class="q-mr-sm" />
            Nuevo Registro Diario - Dirección Técnica
          </div>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>

        <q-form @submit.prevent="submitDtForm">
          <q-card-section class="q-gutter-y-sm">
            <div class="row q-col-gutter-sm">
              <div class="col-6 col-sm-3">
                <q-input v-model.number="dtForm.systolicPressure" type="number" outlined dense label="P. Sistólica" suffix="mmHg" />
              </div>
              <div class="col-6 col-sm-3">
                <q-input v-model.number="dtForm.diastolicPressure" type="number" outlined dense label="P. Diastólica" suffix="mmHg" />
              </div>
              <div class="col-6 col-sm-3">
                <q-input v-model.number="dtForm.heartRate" type="number" outlined dense label="Frec. Cardíaca" suffix="lpm" />
              </div>
              <div class="col-6 col-sm-3">
                <q-input v-model.number="dtForm.oxygenSaturation" type="number" outlined dense label="Sat O2" suffix="%" />
              </div>
            </div>

            <div class="row q-col-gutter-sm">
              <div class="col-6">
                <q-input v-model.number="dtForm.temperature" type="number" step="0.1" outlined dense label="Temperatura" suffix="°C" />
              </div>
              <div class="col-6">
                <q-input v-model="dtForm.auscultation" outlined dense label="Auscultación" placeholder="ej. Murmullo pulmonar conservado" />
              </div>
            </div>

            <voice-clinical-input
              v-model="dtForm.observations"
              label="Observaciones Técnicas Generales (Límite 1000 carácteres)"
              placeholder="Dicta por voz o escribe la evolución técnica del residente..."
              roleContext="DT"
              :maxLength="1000"
            />
          </q-card-section>

          <q-card-actions align="right" class="q-px-md q-pb-md">
            <q-btn flat label="Cancelar" color="grey-7" v-close-popup />
            <q-btn unelevated color="primary" label="Guardar Registro DT" icon="save" type="submit" :loading="savingDt" />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <!-- Diálogo Aplicar Test VGI -->
    <q-dialog v-model="showNewVgiDialog" persistent>
      <q-card style="width: 700px; max-width: 95vw; border-radius: 12px">
        <q-card-section class="bg-secondary text-white row items-center justify-between">
          <div class="text-h6 flex items-center">
            <q-icon name="quiz" class="q-mr-sm" />
            Aplicar Test de Valoración Geriátrica Integral
          </div>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>

        <q-form @submit.prevent="submitVgiForm">
          <q-card-section class="q-gutter-y-sm">
            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6">
                <q-select
                  v-model="vgiForm.testType"
                  outlined
                  dense
                  label="Tipo de Test *"
                  :options="[
                    { label: 'Índice de Barthel (Funcional / ABVD)', value: 'BARTHEL' },
                    { label: 'Cuestionario de Pfeiffer (Mental / Cognitivo)', value: 'PFEIFFER' },
                    { label: 'Escala de Braden (Riesgo de UPP)', value: 'BRADEN' },
                    { label: 'Escala de Downton (Riesgo de Caídas)', value: 'DOWNTON' }
                  ]"
                  emit-value
                  map-options
                  @update:model-value="updateTestDefaults"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input v-model="vgiForm.evaluationDate" type="date" outlined dense label="Fecha de Evaluación" />
              </div>
            </div>

            <div class="row q-col-gutter-sm">
              <div class="col-6">
                <q-input
                  v-model.number="vgiForm.score"
                  type="number"
                  outlined
                  dense
                  label="Puntaje Obtenido *"
                  @update:model-value="autoCalculateClassification"
                />
              </div>
              <div class="col-6">
                <q-input
                  v-model="vgiForm.classification"
                  outlined
                  dense
                  label="Clasificación / Diagnóstico *"
                  placeholder="ej. Dependencia moderada"
                />
              </div>
            </div>

            <voice-clinical-input
              v-model="vgiForm.notes"
              label="Observaciones e Interpretación Clínica del Test"
              placeholder="Detalla hallazgos particulares de la evaluación..."
              roleContext="DT"
              :maxLength="500"
            />
          </q-card-section>

          <q-card-actions align="right" class="q-px-md q-pb-md">
            <q-btn flat label="Cancelar" color="grey-7" v-close-popup />
            <q-btn unelevated color="secondary" label="Guardar Test VGI" icon="save" type="submit" :loading="savingVgi" />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <!-- Diálogo Subir Documento Legal -->
    <q-dialog v-model="showUploadLegalDialog">
      <q-card style="width: 500px; max-width: 95vw; border-radius: 12px">
        <q-card-section class="bg-primary text-white row items-center justify-between">
          <div class="text-h6">Adjuntar Documento Legal de Ingreso</div>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>

        <q-form @submit.prevent="submitLegalFile">
          <q-card-section class="q-gutter-y-sm">
            <q-select
              v-model="legalUpload.type"
              outlined
              dense
              label="Tipo de Documento *"
              :options="[
                'Contrato de Prestación de Servicios',
                'Reglamento Interno Firmado',
                'Consentimiento Informado',
                'Poder Notarial / Tutela Legal'
              ]"
            />
            <q-input v-model="legalUpload.title" outlined dense label="Título del Archivo *" />
            <q-file
              v-model="legalUpload.file"
              outlined
              dense
              label="Seleccionar archivo (PDF o JPG/PNG)"
              accept=".pdf, .jpg, .jpeg, .png"
            >
              <template v-slot:prepend>
                <q-icon name="attach_file" />
              </template>
            </q-file>
          </q-card-section>

          <q-card-actions align="right" class="q-px-md q-pb-md">
            <q-btn flat label="Cancelar" color="grey-7" v-close-popup />
            <q-btn unelevated color="primary" label="Subir Archivo" icon="cloud_upload" type="submit" :loading="uploadingFile" />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import { useClinicalRecordsStore } from 'src/stores/clinicalRecords';
import { useFileAttachmentStore } from 'src/stores/fileAttachment';
import VoiceClinicalInput from 'src/components/VoiceClinicalInput.vue';
import moment from 'moment';

export default defineComponent({
  name: 'TechnicalDirectionTab',
  components: { VoiceClinicalInput },
  props: {
    residentId: {
      type: Number,
      required: true
    },
    isApoderado: {
      type: Boolean,
      default: false
    }
  },
  setup(props) {
    const $q = useQuasar();
    const clinicalStore = useClinicalRecordsStore();
    const fileStore = useFileAttachmentStore();

    const dtSubTab = ref('daily');
    const showNewDtDialog = ref(false);
    const showNewVgiDialog = ref(false);
    const showUploadLegalDialog = ref(false);
    const savingDt = ref(false);
    const savingVgi = ref(false);
    const uploadingFile = ref(false);

    const dtForm = ref({
      systolicPressure: null,
      diastolicPressure: null,
      heartRate: null,
      oxygenSaturation: null,
      temperature: null,
      auscultation: '',
      observations: ''
    });

    const vgiForm = ref({
      testType: 'BARTHEL',
      score: 100,
      classification: 'Independencia total',
      evaluationDate: moment().format('YYYY-MM-DD'),
      notes: ''
    });

    const legalUpload = ref<{
      type: string;
      title: string;
      file: File | null;
    }>({
      type: 'Contrato de Prestación de Servicios',
      title: '',
      file: null
    });

    const dtColumns: any[] = [
      { name: 'date', label: 'Fecha / Hora', field: (row: any) => formatDate(row.recordedAt), align: 'left' as const },
      { name: 'pressure', label: 'P. Arterial', field: (row: any) => row.systolicPressure, align: 'center' as const },
      { name: 'heartRate', label: 'FC (lpm)', field: 'heartRate', align: 'center' as const },
      { name: 'sat', label: 'Sat O2', field: (row: any) => row.oxygenSaturation ? `${row.oxygenSaturation}%` : '--', align: 'center' as const },
      { name: 'temp', label: 'T°', field: (row: any) => row.temperature ? `${row.temperature} °C` : '--', align: 'center' as const },
      { name: 'auscultation', label: 'Auscultación', field: (row: any) => row.auscultation || '', align: 'center' as const },
      { name: 'observations', label: 'Observaciones DT', field: (row: any) => row.observations || '', align: 'left' as const }
    ];

    const vgiColumns: any[] = [
      { name: 'date', label: 'Fecha', field: 'evaluationDate', align: 'left' as const },
      { name: 'testType', label: 'Test', field: 'testType', align: 'center' as const },
      { name: 'score', label: 'Puntaje', field: 'score', align: 'center' as const },
      { name: 'classification', label: 'Clasificación', field: 'classification', align: 'center' as const },
      { name: 'evaluator', label: 'Evaluador', field: (row: any) => row.evaluatorName || 'Director Técnico', align: 'left' as const }
    ];

    const dtRecords = computed(() => clinicalStore.dtRecords || []);
    const vgiList = computed(() => clinicalStore.vgiEvaluations || []);
    const legalFiles = computed(() => {
      const allFiles = (fileStore as any).fileAttachments || (fileStore as any).files || [];
      return allFiles.filter((f: any) => f.category === 'LEGAL_DT' || f.type?.includes('Contrato') || f.type?.includes('Reglamento') || f.type?.includes('Consentimiento'));
    });

    const formatDate = (date?: string) => {
      if (!date) return '--';
      return moment(date).format('DD/MM/YYYY HH:mm');
    };

    const getLatestVgiScore = (type: string) => {
      const found = vgiList.value.find((v: any) => v.testType === type);
      if (!found) return 'Sin registro';
      return `${found.score} pts (${found.classification})`;
    };

    const updateTestDefaults = (val: string) => {
      if (val === 'BARTHEL') {
        vgiForm.value.score = 100;
        vgiForm.value.classification = 'Independiente (100 pts)';
      } else if (val === 'PFEIFFER') {
        vgiForm.value.score = 0;
        vgiForm.value.classification = 'Función cognitiva normal (0-2 errores)';
      } else if (val === 'BRADEN') {
        vgiForm.value.score = 23;
        vgiForm.value.classification = 'Sin riesgo (>18 pts)';
      } else if (val === 'DOWNTON') {
        vgiForm.value.score = 1;
        vgiForm.value.classification = 'Bajo riesgo (<3 pts)';
      }
    };

    const autoCalculateClassification = (score: string | number | null) => {
      const num = Number(score) || 0;
      if (vgiForm.value.testType === 'BARTHEL') {
        if (num < 20) vgiForm.value.classification = 'Dependencia Total (<20)';
        else if (num <= 35) vgiForm.value.classification = 'Dependencia Severa (20-35)';
        else if (num <= 55) vgiForm.value.classification = 'Dependencia Moderada (40-55)';
        else if (num <= 95) vgiForm.value.classification = 'Dependencia Leve (60-95)';
        else vgiForm.value.classification = 'Independiente (100)';
      } else if (vgiForm.value.testType === 'PFEIFFER') {
        if (num <= 2) vgiForm.value.classification = 'Normal (0-2 errores)';
        else if (num <= 4) vgiForm.value.classification = 'Deterioro leve (3-4 errores)';
        else if (num <= 7) vgiForm.value.classification = 'Deterioro moderado (5-7 errores)';
        else vgiForm.value.classification = 'Deterioro severo (8-10 errores)';
      } else if (vgiForm.value.testType === 'BRADEN') {
        if (num <= 12) vgiForm.value.classification = 'Alto Riesgo UPP (<=12)';
        else if (num <= 14) vgiForm.value.classification = 'Riesgo Moderado UPP (13-14)';
        else if (num <= 18) vgiForm.value.classification = 'Bajo Riesgo UPP (15-18)';
        else vgiForm.value.classification = 'Sin Riesgo UPP (>18)';
      }
    };

    const submitDtForm = async () => {
      savingDt.value = true;
      try {
        const ok = await clinicalStore.createDtRecord(props.residentId, dtForm.value);
        if (ok) {
          $q.notify({ type: 'positive', message: 'Registro de Dirección Técnica guardado.' });
          showNewDtDialog.value = false;
          dtForm.value = {
            systolicPressure: null,
            diastolicPressure: null,
            heartRate: null,
            oxygenSaturation: null,
            temperature: null,
            auscultation: '',
            observations: ''
          };
        }
      } finally {
        savingDt.value = false;
      }
    };

    const submitVgiForm = async () => {
      savingVgi.value = true;
      try {
        const ok = await clinicalStore.createVgiEvaluation(props.residentId, vgiForm.value);
        if (ok) {
          $q.notify({ type: 'positive', message: 'Test VGI registrado exitosamente.' });
          showNewVgiDialog.value = false;
        }
      } finally {
        savingVgi.value = false;
      }
    };

    const submitLegalFile = async () => {
      if (!legalUpload.value.file) {
        $q.notify({ type: 'warning', message: 'Debes seleccionar un archivo.' });
        return;
      }
      uploadingFile.value = true;
      try {
        const formData = new FormData();
        formData.append('file', legalUpload.value.file);
        formData.append('title', legalUpload.value.title || legalUpload.value.type);
        formData.append('type', legalUpload.value.type);
        formData.append('category', 'LEGAL_DT');
        formData.append('residentId', props.residentId.toString());

        await fileStore.uploadFile(formData);
        await (fileStore as any).getFilesForResident(props.residentId);
        $q.notify({ type: 'positive', message: 'Documento legal subido exitosamente.' });
        showUploadLegalDialog.value = false;
        legalUpload.value = { type: 'Contrato de Prestación de Servicios', title: '', file: null };
      } finally {
        uploadingFile.value = false;
      }
    };

    onMounted(async () => {
      if (props.residentId) {
        await clinicalStore.getDtRecords(props.residentId);
        await clinicalStore.getVgiEvaluations(props.residentId);
        await (fileStore as any).getFilesForResident(props.residentId);
      }
    });

    return {
      dtSubTab,
      showNewDtDialog,
      showNewVgiDialog,
      showUploadLegalDialog,
      savingDt,
      savingVgi,
      uploadingFile,
      dtForm,
      vgiForm,
      legalUpload,
      dtColumns,
      vgiColumns,
      dtRecords,
      vgiList,
      legalFiles,
      formatDate,
      getLatestVgiScore,
      updateTestDefaults,
      autoCalculateClassification,
      submitDtForm,
      submitVgiForm,
      submitLegalFile
    };
  }
});
</script>
