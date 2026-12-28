<template>
  <div class="medical-section-tab">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h6 text-primary flex items-center">
          <q-icon name="medical_services" class="q-mr-sm" size="28px" />
          Sección Médico Tratante
        </div>
        <div class="text-caption text-grey-7">
          Evaluaciones periódicas por visita, órdenes de recetas, exámenes e indicaciones médicas.
        </div>
      </div>

      <div class="row q-gutter-xs" v-if="!isApoderado">
        <q-btn
          color="primary"
          icon="post_add"
          label="Nueva Evaluación Médica"
          class="text-weight-bold"
          @click="showNewEvaluationDialog = true"
        />
        <q-btn
          color="secondary"
          icon="upload_file"
          label="Subir Receta / Examen"
          @click="showUploadMedicalDocDialog = true"
        />
      </div>
    </div>

    <!-- Pestañas internas de Médico: Evaluaciones vs Documentos (Recetas/Exámenes) -->
    <q-tabs
      v-model="medicalTab"
      dense
      class="text-grey-8 bg-grey-2 q-mb-md"
      active-color="primary"
      indicator-color="primary"
      align="left"
      style="border-radius: 8px"
    >
      <q-tab name="evaluations" icon="history_edu" label="Historial de Visitas y Evaluaciones" />
      <q-tab name="prescriptions" icon="receipt_long" label="Recetas y Órdenes de Exámenes" />
    </q-tabs>

    <q-tab-panels v-model="medicalTab" animated class="bg-transparent">
      <!-- 1. EVALUACIONES POR VISITA -->
      <q-tab-panel name="evaluations" class="q-pa-none">
        <div v-if="evaluationsList.length === 0" class="text-center text-grey-6 q-pa-xl">
          <q-icon name="event_busy" size="48px" class="q-mb-sm text-grey-4" />
          <div>No hay visitas médicas registradas para este residente aún.</div>
        </div>

        <div v-else class="q-gutter-y-md">
          <q-card
            v-for="evaluation in evaluationsList"
            :key="evaluation.id"
            flat
            bordered
            style="border-radius: 10px; border-left: 5px solid var(--q-primary)"
          >
            <q-card-section class="q-pb-xs">
              <div class="row items-center justify-between">
                <div>
                  <span class="text-subtitle1 text-weight-bold text-primary">
                    {{ evaluation.reasonVisit || 'Visita Médica Periódica' }}
                  </span>
                  <div class="text-caption text-grey-7">
                    Dr(a).: {{ evaluation.doctorName }} | Fecha: {{ formatDate(evaluation.evaluationDate) }}
                  </div>
                </div>
                <q-chip outline color="primary" icon="event" size="sm">
                  {{ formatDateOnly(evaluation.evaluationDate) }}
                </q-chip>
              </div>
            </q-card-section>

            <q-separator />

            <q-card-section class="q-py-sm">
              <div v-if="evaluation.anamnesis" class="q-mb-sm">
                <span class="text-caption text-weight-bold text-grey-8">Anamnesis / Estado Actual:</span>
                <div class="text-body2 text-grey-9 q-pl-sm">{{ evaluation.anamnesis }}</div>
              </div>

              <div v-if="evaluation.physicalExam" class="q-mb-sm">
                <span class="text-caption text-weight-bold text-grey-8">Examen Físico:</span>
                <div class="text-body2 text-grey-9 q-pl-sm">{{ evaluation.physicalExam }}</div>
              </div>

              <div v-if="evaluation.medicalObservations" class="q-mb-sm bg-blue-1 q-pa-sm" style="border-radius: 6px">
                <span class="text-caption text-weight-bold text-blue-9">Observaciones Médicas:</span>
                <div class="text-body2 text-grey-9">{{ evaluation.medicalObservations }}</div>
              </div>

              <div v-if="evaluation.indications" class="bg-green-1 q-pa-sm" style="border-radius: 6px">
                <span class="text-caption text-weight-bold text-green-9">Indicaciones Médicas y Terapéutica:</span>
                <div class="text-body2 text-grey-9 font-weight-bold">{{ evaluation.indications }}</div>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </q-tab-panel>

      <!-- 2. RECETAS Y EXÁMENES -->
      <q-tab-panel name="prescriptions" class="q-pa-none">
        <q-card flat bordered style="border-radius: 8px">
          <q-list separator>
            <q-item v-for="file in medicalFiles" :key="file.id" class="q-py-md">
              <q-item-section avatar>
                <q-avatar color="teal-1" text-color="teal-8" icon="description" />
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-weight-bold">{{ file.title }}</q-item-label>
                <q-item-label caption>{{ file.description || 'Sin notas' }}</q-item-label>
                <q-item-label caption class="text-grey-6">
                  Categoría: {{ file.type }} | Fecha de registro: {{ formatDate(file.createdAt) }}
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-btn round dense flat icon="open_in_new" color="primary" :href="file.url" target="_blank">
                  <q-tooltip>Abrir Receta o Examen</q-tooltip>
                </q-btn>
              </q-item-section>
            </q-item>
            <q-item v-if="medicalFiles.length === 0">
              <q-item-section class="text-center text-grey-6 q-py-lg">
                No hay recetas, informes u órdenes de exámenes registradas.
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>
      </q-tab-panel>
    </q-tab-panels>

    <!-- Diálogo Nueva Evaluación Médica -->
    <q-dialog v-model="showNewEvaluationDialog" persistent>
      <q-card style="width: 750px; max-width: 95vw; border-radius: 12px">
        <q-card-section class="bg-primary text-white row items-center justify-between">
          <div class="text-h6 flex items-center">
            <q-icon name="local_hospital" class="q-mr-sm" />
            Nueva Evaluación Médica por Visita
          </div>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>

        <q-form @submit.prevent="submitEvaluation">
          <q-card-section class="q-gutter-y-sm">
            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6">
                <q-input v-model="evaluationForm.doctorName" outlined dense label="Nombre del Médico *" placeholder="Dr. Juan Pérez" />
              </div>
              <div class="col-12 col-sm-6">
                <q-input v-model="evaluationForm.evaluationDate" type="datetime-local" outlined dense label="Fecha y Hora de la Visita *" />
              </div>
            </div>

            <q-input v-model="evaluationForm.reasonVisit" outlined dense label="Motivo de la Visita" placeholder="ej. Control mensual crónico, evaluación de cuadro respiratorio..." />

            <voice-clinical-input
              v-model="evaluationForm.anamnesis"
              label="Anamnesis / Evolución Clínica"
              placeholder="Dicta o escribe antecedentes del estado actual del residente..."
              roleContext="MEDICO"
              :maxLength="1000"
              icon="clinical_notes"
            />

            <voice-clinical-input
              v-model="evaluationForm.physicalExam"
              label="Examen Físico Segmentario"
              placeholder="Dicta o escribe hallazgos al examen físico (cabeza, tórax, abdomen, extremidades)..."
              roleContext="MEDICO"
              :maxLength="1000"
              icon="accessibility_new"
            />

            <voice-clinical-input
              v-model="evaluationForm.medicalObservations"
              label="Observaciones Médicas (Límite 1000 caracteres)"
              placeholder="Dicta o escribe observaciones de la evolución médica..."
              roleContext="MEDICO"
              :maxLength="1000"
              icon="visibility"
            />

            <voice-clinical-input
              v-model="evaluationForm.indications"
              label="Indicaciones Médicas y Terapéuticas (Límite 1500 caracteres)"
              placeholder="Prescripciones, régimen alimenticio, curaciones, interconsultas..."
              roleContext="MEDICO"
              :maxLength="1500"
              icon="format_list_bulleted"
            />
          </q-card-section>

          <q-card-actions align="right" class="q-px-md q-pb-md">
            <q-btn flat label="Cancelar" color="grey-7" v-close-popup />
            <q-btn unelevated color="primary" label="Guardar Evaluación Médica" icon="save" type="submit" :loading="savingEvaluation" />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <!-- Diálogo Subir Receta / Examen -->
    <q-dialog v-model="showUploadMedicalDocDialog">
      <q-card style="width: 500px; max-width: 95vw; border-radius: 12px">
        <q-card-section class="bg-primary text-white row items-center justify-between">
          <div class="text-h6">Subir Receta, Informe o Examen</div>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>

        <q-form @submit.prevent="submitMedicalDoc">
          <q-card-section class="q-gutter-y-sm">
            <q-select
              v-model="medicalDocUpload.type"
              outlined
              dense
              label="Categoría *"
              :options="[
                'Receta Médica',
                'Orden de Exámenes',
                'Resultado de Laboratorio',
                'Informe de Diagnóstico Médico',
                'Epicrisis / Alta Hospitalaria'
              ]"
            />
            <q-input v-model="medicalDocUpload.title" outlined dense label="Título descriptivo *" placeholder="ej. Receta Losartán / Atorvastatina 2026" />
            <q-input v-model="medicalDocUpload.description" outlined dense label="Observaciones breves" />
            <q-file
              v-model="medicalDocUpload.file"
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
            <q-btn unelevated color="primary" label="Subir Documento" icon="cloud_upload" type="submit" :loading="uploadingDoc" />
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
  name: 'MedicalSectionTab',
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

    const medicalTab = ref('evaluations');
    const showNewEvaluationDialog = ref(false);
    const showUploadMedicalDocDialog = ref(false);
    const savingEvaluation = ref(false);
    const uploadingDoc = ref(false);

    const evaluationForm = ref({
      doctorName: '',
      evaluationDate: moment().format('YYYY-MM-DDTHH:mm'),
      reasonVisit: 'Control Médico Periódico',
      anamnesis: '',
      physicalExam: '',
      medicalObservations: '',
      indications: ''
    });

    const medicalDocUpload = ref<{
      type: string;
      title: string;
      description: string;
      file: File | null;
    }>({
      type: 'Receta Médica',
      title: '',
      description: '',
      file: null
    });

    const evaluationsList = computed(() => clinicalStore.medicalEvaluations || []);
    const medicalFiles = computed(() => {
      const all = (fileStore as any).fileAttachments || (fileStore as any).files || [];
      return all.filter((f: any) =>
        f.category === 'MEDICO' ||
        f.type?.includes('Receta') ||
        f.type?.includes('Examen') ||
        f.type?.includes('Laboratorio') ||
        f.type?.includes('Informe') ||
        f.type?.includes('Epicrisis')
      );
    });

    const formatDate = (date?: string) => {
      if (!date) return '--';
      return moment(date).format('DD/MM/YYYY HH:mm');
    };

    const formatDateOnly = (date?: string) => {
      if (!date) return '--';
      return moment(date).format('DD/MM/YYYY');
    };

    const submitEvaluation = async () => {
      if (!evaluationForm.value.doctorName) {
        $q.notify({ type: 'warning', message: 'Indica el nombre del médico.' });
        return;
      }
      savingEvaluation.value = true;
      try {
        const ok = await clinicalStore.createMedicalEvaluation(props.residentId, evaluationForm.value);
        if (ok) {
          $q.notify({ type: 'positive', message: 'Evaluación médica archivada exitosamente.' });
          showNewEvaluationDialog.value = false;
          evaluationForm.value = {
            doctorName: '',
            evaluationDate: moment().format('YYYY-MM-DDTHH:mm'),
            reasonVisit: 'Control Médico Periódico',
            anamnesis: '',
            physicalExam: '',
            medicalObservations: '',
            indications: ''
          };
        }
      } finally {
        savingEvaluation.value = false;
      }
    };

    const submitMedicalDoc = async () => {
      if (!medicalDocUpload.value.file) {
        $q.notify({ type: 'warning', message: 'Debes seleccionar un archivo.' });
        return;
      }
      uploadingDoc.value = true;
      try {
        const formData = new FormData();
        formData.append('file', medicalDocUpload.value.file);
        formData.append('title', medicalDocUpload.value.title || medicalDocUpload.value.type);
        formData.append('description', medicalDocUpload.value.description);
        formData.append('type', medicalDocUpload.value.type);
        formData.append('category', 'MEDICO');
        formData.append('residentId', props.residentId.toString());

        await fileStore.uploadFile(formData);
        await (fileStore as any).getFilesForResident(props.residentId);
        $q.notify({ type: 'positive', message: 'Documento médico subido exitosamente.' });
        showUploadMedicalDocDialog.value = false;
        medicalDocUpload.value = { type: 'Receta Médica', title: '', description: '', file: null };
      } finally {
        uploadingDoc.value = false;
      }
    };

    onMounted(async () => {
      if (props.residentId) {
        await clinicalStore.getMedicalEvaluations(props.residentId);
        await (fileStore as any).getFilesForResident(props.residentId);
      }
    });

    return {
      medicalTab,
      showNewEvaluationDialog,
      showUploadMedicalDocDialog,
      savingEvaluation,
      uploadingDoc,
      evaluationForm,
      medicalDocUpload,
      evaluationsList,
      medicalFiles,
      formatDate,
      formatDateOnly,
      submitEvaluation,
      submitMedicalDoc
    };
  }
});
</script>
