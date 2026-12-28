<template>
  <div class="tens-daily-vitals-tab">
    <!-- Encabezado con Botón de Nuevo Registro (Solo Profesionales) -->
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h6 text-primary flex items-center">
          <q-icon name="monitor_heart" class="q-mr-sm" size="28px" />
          Registros Diarios - Técnicos de Enfermería (TENS)
        </div>
        <div class="text-caption text-grey-7">
          Control de parámetros fisiológicos, signos vitales y observaciones de turno.
        </div>
      </div>

      <q-btn
        v-if="!isApoderado"
        color="primary"
        icon="add_circle"
        label="Nuevo Control de Signos Vitales"
        class="text-weight-bold shadow-2"
        @click="showNewVitalDialog = true"
      />
    </div>

    <!-- Alertas y Resumen Rápido del Último Control -->
    <div v-if="latestVital" class="q-mb-md">
      <q-card flat bordered class="bg-blue-1 text-grey-9">
        <q-card-section class="q-py-sm">
          <div class="row items-center justify-between">
            <span class="text-caption text-weight-bold">
              🕒 Último Control Registrado: {{ formatDate(latestVital.recordedAt) }} (Turno: {{ latestVital.shift }})
            </span>
            <q-badge :color="getTriageColor(latestVital)" class="text-weight-bold q-px-sm">
              {{ getTriageStatus(latestVital) }}
            </q-badge>
          </div>
        </q-card-section>
        <q-separator />
        <q-card-section class="row q-col-gutter-sm text-center">
          <div class="col-4 col-sm-2">
            <div class="text-caption text-grey-7">P. Arterial</div>
            <div class="text-subtitle1 text-weight-bolder" :class="getPaColor(latestVital.systolicPressure, latestVital.diastolicPressure)">
              {{ latestVital.systolicPressure || '--' }}/{{ latestVital.diastolicPressure || '--' }} <small>mmHg</small>
            </div>
          </div>
          <div class="col-4 col-sm-2">
            <div class="text-caption text-grey-7">Frec. Cardíaca</div>
            <div class="text-subtitle1 text-weight-bolder" :class="getFcColor(latestVital.heartRate)">
              {{ latestVital.heartRate || '--' }} <small>lpm</small>
            </div>
          </div>
          <div class="col-4 col-sm-2">
            <div class="text-caption text-grey-7">Sat O2</div>
            <div class="text-subtitle1 text-weight-bolder" :class="getSatColor(latestVital.oxygenSaturation)">
              {{ latestVital.oxygenSaturation || '--' }}%
            </div>
          </div>
          <div class="col-4 col-sm-2">
            <div class="text-caption text-grey-7">Temperatura</div>
            <div class="text-subtitle1 text-weight-bolder" :class="getTempColor(latestVital.temperature)">
              {{ latestVital.temperature || '--' }} <small>°C</small>
            </div>
          </div>
          <div class="col-4 col-sm-2">
            <div class="text-caption text-grey-7">F. Resp.</div>
            <div class="text-subtitle1 text-weight-bolder">
              {{ latestVital.respiratoryRate || '--' }} <small>rpm</small>
            </div>
          </div>
          <div class="col-4 col-sm-2">
            <div class="text-caption text-grey-7">Glicemia</div>
            <div class="text-subtitle1 text-weight-bolder">
              {{ latestVital.fastingBloodGlucose ? latestVital.fastingBloodGlucose + ' (Ayunas)' : (latestVital.postprandialBloodGlucose ? latestVital.postprandialBloodGlucose + ' (Post)' : '--') }}
            </div>
          </div>
        </q-card-section>
        <q-card-section v-if="latestVital.observations" class="bg-white q-py-sm">
          <div class="text-caption text-grey-8">
            <strong>Observación TENS:</strong> {{ latestVital.observations }}
          </div>
        </q-card-section>
      </q-card>
    </div>

    <!-- Tabla Histórica de Registros -->
    <q-card flat bordered style="border-radius: 8px">
      <q-table
        flat
        :rows="vitalsList"
        :columns="columns"
        row-key="id"
        no-data-label="No hay registros de signos vitales disponibles para este residente"
        :pagination="{ rowsPerPage: 10 }"
      >
        <template v-slot:body-cell-status="props">
          <q-td :props="props">
            <q-badge :color="getTriageColor(props.row)">
              {{ getTriageStatus(props.row) }}
            </q-badge>
          </q-td>
        </template>

        <template v-slot:body-cell-pressure="props">
          <q-td :props="props">
            <span :class="getPaColor(props.row.systolicPressure, props.row.diastolicPressure)" class="text-weight-bold">
              {{ props.row.systolicPressure && props.row.diastolicPressure ? `${props.row.systolicPressure}/${props.row.diastolicPressure}` : 'N/A' }}
            </span>
          </q-td>
        </template>

        <template v-slot:body-cell-sat="props">
          <q-td :props="props">
            <span :class="getSatColor(props.row.oxygenSaturation)" class="text-weight-bold">
              {{ props.row.oxygenSaturation ? `${props.row.oxygenSaturation}%` : 'N/A' }}
            </span>
          </q-td>
        </template>

        <template v-slot:body-cell-temp="props">
          <q-td :props="props">
            <span :class="getTempColor(props.row.temperature)" class="text-weight-bold">
              {{ props.row.temperature ? `${props.row.temperature} °C` : 'N/A' }}
            </span>
          </q-td>
        </template>

        <template v-slot:body-cell-observations="props">
          <q-td :props="props" style="max-width: 320px; white-space: normal">
            <span class="text-caption text-grey-9">
              {{ props.row.observations || 'Sin observaciones' }}
            </span>
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Diálogo Formulario Nuevo Control de Signos Vitales -->
    <q-dialog v-model="showNewVitalDialog" persistent>
      <q-card style="width: 700px; max-width: 95vw; border-radius: 12px">
        <q-card-section class="row items-center justify-between bg-primary text-white">
          <div class="text-h6 flex items-center">
            <q-icon name="favorite" class="q-mr-sm" />
            Nuevo Registro TENS - Signos Vitales
          </div>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>

        <q-form @submit.prevent="submitVitalForm">
          <q-card-section class="q-pt-md q-gutter-y-sm">
            <!-- Turno y Fecha -->
            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6">
                <q-select
                  v-model="form.shift"
                  outlined
                  dense
                  label="Turno *"
                  :options="['Mañana', 'Tarde', 'Noche']"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="form.recordedAt"
                  outlined
                  dense
                  type="datetime-local"
                  label="Fecha y Hora de Toma"
                />
              </div>
            </div>

            <!-- Presión y Frecuencia Cardíaca -->
            <div class="row q-col-gutter-sm">
              <div class="col-6 col-sm-3">
                <q-input
                  v-model.number="form.systolicPressure"
                  type="number"
                  outlined
                  dense
                  label="P. Sistólica"
                  suffix="mmHg"
                  placeholder="ej. 120"
                />
              </div>
              <div class="col-6 col-sm-3">
                <q-input
                  v-model.number="form.diastolicPressure"
                  type="number"
                  outlined
                  dense
                  label="P. Diastólica"
                  suffix="mmHg"
                  placeholder="ej. 80"
                />
              </div>
              <div class="col-6 col-sm-3">
                <q-input
                  v-model.number="form.heartRate"
                  type="number"
                  outlined
                  dense
                  label="Frec. Cardíaca"
                  suffix="lpm"
                  placeholder="ej. 72"
                />
              </div>
              <div class="col-6 col-sm-3">
                <q-input
                  v-model.number="form.oxygenSaturation"
                  type="number"
                  outlined
                  dense
                  label="Sat. O2"
                  suffix="%"
                  placeholder="ej. 97"
                />
              </div>
            </div>

            <!-- Temperatura, FR y Glicemia -->
            <div class="row q-col-gutter-sm">
              <div class="col-6 col-sm-3">
                <q-input
                  v-model.number="form.temperature"
                  type="number"
                  step="0.1"
                  outlined
                  dense
                  label="Temperatura"
                  suffix="°C"
                  placeholder="ej. 36.5"
                />
              </div>
              <div class="col-6 col-sm-3">
                <q-input
                  v-model.number="form.respiratoryRate"
                  type="number"
                  outlined
                  dense
                  label="Frec. Resp."
                  suffix="rpm"
                  placeholder="ej. 18"
                />
              </div>
              <div class="col-6 col-sm-3">
                <q-input
                  v-model.number="form.fastingBloodGlucose"
                  type="number"
                  outlined
                  dense
                  label="Glicemia Ayunas"
                  suffix="mg/dL"
                />
              </div>
              <div class="col-6 col-sm-3">
                <q-input
                  v-model.number="form.postprandialBloodGlucose"
                  type="number"
                  outlined
                  dense
                  label="Glicemia Post"
                  suffix="mg/dL"
                />
              </div>
            </div>

            <!-- Observación General con Micrófono y Asistente IA -->
            <voice-clinical-input
              v-model="form.observations"
              label="Observaciones Generales de Turno (Límite 1000 caracteres)"
              placeholder="Dicta con el micrófono o escribe cómo pasó el turno el residente (ánimo, alimentación, evacuación, síntomas)..."
              :maxLength="1000"
              :rows="3"
              roleContext="TENS"
            />
          </q-card-section>

          <q-card-actions align="right" class="q-px-md q-pb-md">
            <q-btn flat label="Cancelar" color="grey-7" v-close-popup />
            <q-btn
              unelevated
              color="primary"
              label="Guardar Registro"
              icon="save"
              type="submit"
              :loading="saving"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import { useClinicalRecordsStore, DailyVital } from 'src/stores/clinicalRecords';
import VoiceClinicalInput from 'src/components/VoiceClinicalInput.vue';
import moment from 'moment';

export default defineComponent({
  name: 'TensDailyVitalsTab',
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
    const showNewVitalDialog = ref(false);
    const saving = ref(false);

    const form = ref<Partial<DailyVital>>({
      shift: 'Mañana',
      recordedAt: moment().format('YYYY-MM-DDTHH:mm'),
      systolicPressure: null,
      diastolicPressure: null,
      heartRate: null,
      respiratoryRate: null,
      oxygenSaturation: null,
      temperature: null,
      fastingBloodGlucose: null,
      postprandialBloodGlucose: null,
      observations: ''
    });

    const columns: any[] = [
      { name: 'date', label: 'Fecha / Hora', field: (row: any) => formatDate(row.recordedAt), align: 'left' as const, sortable: true },
      { name: 'shift', label: 'Turno', field: 'shift', align: 'center' as const },
      { name: 'status', label: 'Estado', field: (row: any) => getTriageStatus(row), align: 'center' as const },
      { name: 'pressure', label: 'P. Arterial', field: (row: any) => row.systolicPressure, align: 'center' as const },
      { name: 'heartRate', label: 'FC (lpm)', field: 'heartRate', align: 'center' as const },
      { name: 'sat', label: 'Sat O2', field: (row: any) => row.oxygenSaturation, align: 'center' as const },
      { name: 'temp', label: 'T°', field: (row: any) => row.temperature, align: 'center' as const },
      { name: 'glucose', label: 'Glicemia', field: (row: any) => row.fastingBloodGlucose ? `${row.fastingBloodGlucose} (A)` : (row.postprandialBloodGlucose ? `${row.postprandialBloodGlucose} (P)` : '--'), align: 'center' as const },
      { name: 'observations', label: 'Observaciones TENS', field: (row: any) => row.observations || '', align: 'left' as const }
    ];

    const vitalsList = computed(() => clinicalStore.dailyVitals || []);
    const latestVital = computed(() => vitalsList.value.length > 0 ? vitalsList.value[0] : null);

    const formatDate = (dateString?: string) => {
      if (!dateString) return '--';
      return moment(dateString).format('DD/MM/YYYY HH:mm');
    };

    const getTriageColor = (vital: any) => {
      if (!vital) return 'grey';
      if ((vital.systolicPressure && vital.systolicPressure >= 160) ||
          (vital.oxygenSaturation && vital.oxygenSaturation < 90) ||
          (vital.temperature && vital.temperature >= 38.0) ||
          (vital.fastingBloodGlucose && vital.fastingBloodGlucose > 250)) {
        return 'negative';
      }
      if ((vital.systolicPressure && vital.systolicPressure >= 140) ||
          (vital.oxygenSaturation && vital.oxygenSaturation < 94) ||
          (vital.temperature && vital.temperature >= 37.5)) {
        return 'warning';
      }
      return 'positive';
    };

    const getTriageStatus = (vital: any) => {
      if (!vital) return 'Normal';
      const color = getTriageColor(vital);
      if (color === 'negative') return 'Alerta Clínica';
      if (color === 'warning') return 'Observación';
      return 'Estable';
    };

    const getPaColor = (sys?: number | null, dia?: number | null) => {
      if (!sys || !dia) return 'text-grey-8';
      if (sys >= 160 || dia >= 100) return 'text-negative text-weight-bolder';
      if (sys >= 140 || dia >= 90) return 'text-warning text-weight-bold';
      return 'text-positive';
    };

    const getSatColor = (sat?: number | null) => {
      if (!sat) return 'text-grey-8';
      if (sat < 90) return 'text-negative text-weight-bolder';
      if (sat < 94) return 'text-warning text-weight-bold';
      return 'text-positive';
    };

    const getTempColor = (t?: number | null) => {
      if (!t) return 'text-grey-8';
      if (t >= 38.0) return 'text-negative text-weight-bolder';
      if (t >= 37.3) return 'text-warning text-weight-bold';
      return 'text-positive';
    };

    const getFcColor = (fc?: number | null) => {
      if (!fc) return 'text-grey-8';
      if (fc > 100 || fc < 50) return 'text-warning text-weight-bold';
      return 'text-positive';
    };

    const loadVitals = async () => {
      if (props.residentId) {
        await clinicalStore.getDailyVitals(props.residentId);
      }
    };

    const submitVitalForm = async () => {
      saving.value = true;
      try {
        const success = await clinicalStore.createDailyVital(props.residentId, form.value);
        if (success) {
          $q.notify({
            type: 'positive',
            message: 'Control de signos vitales registrado exitosamente.',
            position: 'top'
          });
          showNewVitalDialog.value = false;
          // Reiniciar formulario
          form.value = {
            shift: 'Mañana',
            recordedAt: moment().format('YYYY-MM-DDTHH:mm'),
            systolicPressure: null,
            diastolicPressure: null,
            heartRate: null,
            respiratoryRate: null,
            oxygenSaturation: null,
            temperature: null,
            fastingBloodGlucose: null,
            postprandialBloodGlucose: null,
            observations: ''
          };
        } else {
          $q.notify({
            type: 'negative',
            message: 'No se pudo guardar el registro.',
            position: 'top'
          });
        }
      } finally {
        saving.value = false;
      }
    };

    onMounted(async () => {
      await loadVitals();
    });

    return {
      columns,
      vitalsList,
      latestVital,
      showNewVitalDialog,
      form,
      saving,
      formatDate,
      getTriageColor,
      getTriageStatus,
      getPaColor,
      getSatColor,
      getTempColor,
      getFcColor,
      submitVitalForm
    };
  }
});
</script>
