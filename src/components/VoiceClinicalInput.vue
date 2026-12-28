<template>
  <div class="voice-clinical-input q-my-sm">
    <div class="row items-center justify-between q-mb-xs">
      <div class="text-caption text-weight-bold text-grey-8 flex items-center">
        <q-icon :name="icon || 'notes'" size="18px" class="q-mr-xs text-primary" />
        {{ label || 'Observaciones Generales' }}
      </div>

      <div class="row items-center q-gutter-xs">
        <!-- Botón Dictado por Voz -->
        <q-btn
          round
          dense
          :color="isRecording ? 'negative' : 'primary'"
          :icon="isRecording ? 'mic' : 'mic_none'"
          @click="toggleSpeechRecognition"
          :class="isRecording ? 'pulse-animation' : ''"
        >
          <q-tooltip>
            {{ isRecording ? 'Detener dictado por voz' : 'Dictar por voz en tiempo real' }}
          </q-tooltip>
        </q-btn>

        <!-- Botón Mejorar con IA -->
        <q-btn
          round
          dense
          color="amber-9"
          icon="auto_awesome"
          :loading="isEnhancing"
          :disable="!modelValue || modelValue.trim().length === 0"
          @click="handleEnhanceWithAI"
        >
          <q-tooltip>
            Mejorar redacción con IA (convertir a lenguaje clínico técnico)
          </q-tooltip>
        </q-btn>
      </div>
    </div>

    <!-- Indicador de Grabación Activa -->
    <div v-if="isRecording" class="row items-center text-negative text-caption q-mb-xs animate-fade">
      <q-spinner-audio color="negative" size="18px" class="q-mr-xs" />
      Escuchando... puedes hablar de corrido mientras evalúas al residente.
    </div>

    <!-- Campo de Texto con Límite de Caracteres -->
    <q-input
      v-model="internalText"
      type="textarea"
      outlined
      dense
      :rows="rows || 3"
      :maxlength="maxLength || 1000"
      :placeholder="placeholder || 'Escribe u observa aquí... o presiona el micrófono para dictar mientras examinas al residente.'"
      @update:model-value="emitUpdate"
    />
    <div class="row justify-between full-width text-caption text-grey-6 q-mt-xs">
      <span>
        <q-badge color="grey-3" text-color="grey-8" class="q-mr-xs">
          IA Ready
        </q-badge>
        Presiona el micrófono para dictar por voz y ✨ para pulir el lenguaje clínico.
      </span>
      <span>{{ internalText?.length || 0 }} / {{ maxLength || 1000 }} carácteres</span>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue';
import { useQuasar } from 'quasar';
import { useClinicalRecordsStore } from 'src/stores/clinicalRecords';

export default defineComponent({
  name: 'VoiceClinicalInput',
  props: {
    modelValue: {
      type: [String, Object] as any,
      default: ''
    },
    label: {
      type: String,
      default: 'Observaciones Generales'
    },
    icon: {
      type: String,
      default: 'edit_note'
    },
    placeholder: {
      type: String,
      default: ''
    },
    maxLength: {
      type: Number,
      default: 1000
    },
    rows: {
      type: Number,
      default: 3
    },
    roleContext: {
      type: String,
      default: 'TENS'
    }
  },
  emits: ['update:modelValue', 'enhanced'],
  setup(props, { emit }) {
    const $q = useQuasar();
    const clinicalStore = useClinicalRecordsStore();
    const internalText = ref(props.modelValue || '');
    const isRecording = ref(false);
    const isEnhancing = ref(false);

    let recognition: any = null;

    watch(
      () => props.modelValue,
      (val) => {
        internalText.value = val || '';
      }
    );

    const emitUpdate = (val: string | number | null) => {
      emit('update:modelValue', val?.toString() || '');
    };

    const initSpeechRecognition = () => {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        $q.notify({
          type: 'warning',
          message: 'Tu navegador no soporta reconocimiento de voz nativo. Te recomendamos usar Google Chrome o Edge.',
          position: 'top'
        });
        return null;
      }

      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'es-CL'; // Español de Chile / Latinoamérica

      rec.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            transcript += event.results[i][0].transcript;
          }
        }
        if (transcript) {
          const separator = internalText.value ? ' ' : '';
          const newText = (internalText.value + separator + transcript).trim();
          internalText.value = newText.substring(0, props.maxLength);
          emitUpdate(internalText.value);
        }
      };

      rec.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        isRecording.value = false;
      };

      rec.onend = () => {
        isRecording.value = false;
      };

      return rec;
    };

    const toggleSpeechRecognition = () => {
      if (isRecording.value) {
        if (recognition) {
          recognition.stop();
        }
        isRecording.value = false;
      } else {
        if (!recognition) {
          recognition = initSpeechRecognition();
        }
        if (recognition) {
          try {
            recognition.start();
            isRecording.value = true;
            $q.notify({
              type: 'info',
              message: '🎙️ Micrófono activado: Habla con normalidad mientras evalúas al residente.',
              position: 'top',
              timeout: 2500
            });
          } catch (err) {
            console.error('Error al iniciar micrófono:', err);
            isRecording.value = false;
          }
        }
      }
    };

    const handleEnhanceWithAI = async () => {
      if (!internalText.value || !internalText.value.trim()) return;

      isEnhancing.value = true;
      try {
        const enhanced = await clinicalStore.enhanceClinicalNote(
          internalText.value,
          props.roleContext
        );
        internalText.value = enhanced.substring(0, props.maxLength);
        emitUpdate(internalText.value);
        emit('enhanced', enhanced);

        $q.notify({
          type: 'positive',
          message: '✨ Redacción mejorada a terminología clínica geriátrica.',
          position: 'top',
          timeout: 2500,
          icon: 'auto_awesome'
        });
      } catch (err) {
        $q.notify({
          type: 'negative',
          message: 'No se pudo conectar con el asistente de redacción.',
          position: 'top'
        });
      } finally {
        isEnhancing.value = false;
      }
    };

    return {
      internalText,
      isRecording,
      isEnhancing,
      emitUpdate,
      toggleSpeechRecognition,
      handleEnhanceWithAI
    };
  }
});
</script>

<style scoped>
.pulse-animation {
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(244, 67, 54, 0.7);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(244, 67, 54, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(244, 67, 54, 0);
  }
}
</style>
