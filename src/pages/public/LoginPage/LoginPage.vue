<template>
  <q-page class="login-wrapper flex flex-center" :style-fn="() => ({ minHeight: '100vh', height: '100vh' })">
    <!-- Fondos dinámicos y mallas decorativas -->
    <div class="ambient-glow orb-1"></div>
    <div class="ambient-glow orb-2"></div>
    <div class="ambient-glow orb-3"></div>
    <div class="bg-grid-overlay"></div>

    <!-- Contenedor Principal Glassmorphism (Ajustado a viewport sin scroll) -->
    <div class="login-container row no-wrap items-stretch shadow-24">
      <!-- Columna Izquierda: Hero Institucional y Valor Clínico (Desktop/Tablet) -->
      <div class="col-12 col-md-6 hero-section column justify-between gt-sm">
        <!-- Parte Superior: Marca y Encabezado Principal -->
        <div>
          <!-- Barra de Estado de Sistema -->
          <div class="system-status-chip row items-center q-mb-md">
            <span class="status-dot">
              <span class="status-dot-ping"></span>
              <span class="status-dot-core"></span>
            </span>
            <span class="text-caption text-weight-bold text-white letter-spacing-1">
              ECOSISTEMA CROZIER • RED ASISTENCIAL ACTIVA
            </span>
          </div>

          <!-- Logo y Marca -->
          <div class="row items-center q-mb-md">
            <div class="brand-avatar-box q-mr-sm flex flex-center">
              <q-icon name="health_and_safety" color="white" size="26px" />
            </div>
            <div>
              <div class="text-h6 text-weight-bolder text-white tracking-wide brand-title">
                Crozier
              </div>
              <div class="text-caption text-blue-2 text-weight-medium brand-subtitle">
                Ecosistema Clínico & Gestión Residencial ELEAM
              </div>
            </div>
          </div>

          <!-- Titular de Impacto -->
          <div class="hero-headline text-weight-bolder text-white line-height-tight q-mb-xs">
            Atención clínica de alta precisión y dignidad para personas mayores.
          </div>
          <p class="hero-lead text-blue-1 text-weight-regular q-mb-md">
            Centralización de fichas médicas, constantes vitales en tiempo real, valoración geriátrica integral y trazabilidad absoluta para cada residente.
          </p>

          <!-- Tarjetas de Capacidades Clínicas Destacadas -->
          <div class="features-list">
            <div class="feature-card row items-center">
              <div class="feature-icon-wrapper bg-teal-grad flex flex-center q-mr-sm">
                <q-icon name="monitor_heart" color="white" size="18px" />
              </div>
              <div class="col">
                <div class="row items-center justify-between no-wrap">
                  <span class="text-weight-bold text-white text-caption">Control TENS & Constantes Vitales</span>
                  <span class="feature-tag tag-teal">Tiempo Real</span>
                </div>
                <div class="feature-desc text-caption text-blue-2 ellipsis">
                  Monitoreo y alertas automáticas de PA, Glicemia, SatO2 y Temperatura.
                </div>
              </div>
            </div>

            <div class="feature-card row items-center">
              <div class="feature-icon-wrapper bg-indigo-grad flex flex-center q-mr-sm">
                <q-icon name="psychology" color="white" size="18px" />
              </div>
              <div class="col">
                <div class="row items-center justify-between no-wrap">
                  <span class="text-weight-bold text-white text-caption">Dirección Técnica & VGI</span>
                  <span class="feature-tag tag-indigo">Norma SEREMI</span>
                </div>
                <div class="feature-desc text-caption text-blue-2 ellipsis">
                  Baremos geriátricos validados: Barthel, Pfeiffer, Braden y Planes de Atención.
                </div>
              </div>
            </div>

            <div class="feature-card row items-center">
              <div class="feature-icon-wrapper bg-violet-grad flex flex-center q-mr-sm">
                <q-icon name="auto_awesome" color="white" size="18px" />
              </div>
              <div class="col">
                <div class="row items-center justify-between no-wrap">
                  <span class="text-weight-bold text-white text-caption">Dictado por Voz & Asistencia con IA</span>
                  <span class="feature-tag tag-violet">IA Médica</span>
                </div>
                <div class="feature-desc text-caption text-blue-2 ellipsis">
                  Convierte el relato del turno en terminología clínica formal estructurada.
                </div>
              </div>
            </div>

            <div class="feature-card row items-center">
              <div class="feature-icon-wrapper bg-emerald-grad flex flex-center q-mr-sm">
                <q-icon name="verified_user" color="white" size="18px" />
              </div>
              <div class="col">
                <div class="row items-center justify-between no-wrap">
                  <span class="text-weight-bold text-white text-caption">Portal Familiar & Transparencia</span>
                  <span class="feature-tag tag-emerald">Familiar</span>
                </div>
                <div class="feature-desc text-caption text-blue-2 ellipsis">
                  Acompañamiento seguro para apoderados con seguimiento de evolución y bienestar.
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer Institucional de Confianza -->
        <div class="hero-footer row items-center justify-between text-caption text-blue-2 border-top-light">
          <div class="row items-center">
            <q-icon name="verified" class="q-mr-xs text-secondary" size="16px" />
            <span class="text-weight-medium">Conforme a normativa SEREMI / MINSAL</span>
          </div>
          <div class="row items-center">
            <q-icon name="lock" class="q-mr-xs text-secondary" size="15px" />
            <span class="text-weight-medium">Cifrado TLS 1.3</span>
          </div>
        </div>
      </div>

      <!-- Columna Derecha: Tarjeta de Acceso y Formulario -->
      <div class="col-12 col-md-6 form-section column justify-center">
        <!-- Encabezado Mobile (visible únicamente en pantallas pequeñas) -->
        <div class="lt-md text-center q-mb-md">
          <div class="mobile-brand-box inline-flex items-center justify-center q-mb-xs">
            <q-icon name="health_and_safety" size="28px" color="primary" />
          </div>
          <div class="text-h6 text-weight-bolder text-primary">Crozier</div>
          <div class="text-caption text-grey-7">Gestión Clínica y Residencial</div>
        </div>

        <login />
      </div>
    </div>
  </q-page>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import Login from 'pages/public/LoginPage/components/Login.vue';

export default defineComponent({
  name: 'LoginPage',
  components: {
    Login,
  },
});
</script>

<style scoped lang="scss">
.login-wrapper {
  height: 100vh;
  max-height: 100vh;
  width: 100vw;
  background: radial-gradient(circle at 15% 15%, #0f1f38 0%, #0b1528 45%, #050b14 100%);
  position: relative;
  overflow: hidden;
  padding: clamp(10px, 1.8vh, 24px) clamp(16px, 2vw, 32px);
  box-sizing: border-box;
}

/* Patrón de cuadrícula tecnológica sutil */
.bg-grid-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px);
  background-size: 26px 26px;
  pointer-events: none;
  opacity: 0.55;
}

/* Orbes de luz con animación fluida */
.ambient-glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  pointer-events: none;
  opacity: 0.32;
  animation: floatOrb 14s ease-in-out infinite alternate;
}

.orb-1 {
  width: 460px;
  height: 460px;
  background: #2563eb;
  top: -80px;
  left: -100px;
}

.orb-2 {
  width: 420px;
  height: 420px;
  background: #0d9488;
  bottom: -100px;
  right: 8%;
  animation-delay: -5s;
}

.orb-3 {
  width: 320px;
  height: 320px;
  background: #7c3aed;
  top: 30%;
  left: 38%;
  opacity: 0.18;
  animation-delay: -9s;
}

@keyframes floatOrb {
  0% {
    transform: translate(0, 0) scale(1);
  }
  50% {
    transform: translate(20px, -15px) scale(1.06);
  }
  100% {
    transform: translate(-15px, 20px) scale(0.97);
  }
}

/* Contenedor Principal Split (Encaja exactamente en 100vh sin scroll) */
.login-container {
  width: 100%;
  max-width: 1120px;
  height: min(94vh, 650px);
  background: #ffffff;
  border-radius: 22px;
  box-shadow: 
    0 24px 60px -15px rgba(0, 0, 0, 0.65),
    0 0 0 1px rgba(255, 255, 255, 0.12);
  z-index: 2;
  overflow: hidden;
}

/* Columna Hero Izquierda */
.hero-section {
  background: linear-gradient(150deg, #0e274e 0%, #0d1e38 55%, #071324 100%);
  position: relative;
  overflow: hidden;
  padding: clamp(16px, 2.5vh, 26px) clamp(20px, 2.6vw, 34px);

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(circle at 95% 5%, rgba(94, 188, 154, 0.22) 0%, transparent 60%);
    pointer-events: none;
  }
}

/* Status Chip Pulsante */
.system-status-chip {
  display: inline-flex;
  padding: 4px 10px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 16px;
  backdrop-filter: blur(8px);
}

.status-dot {
  position: relative;
  display: inline-flex;
  width: 7px;
  height: 7px;
  margin-right: 8px;
}

.status-dot-ping {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background-color: #34d399;
  animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
  opacity: 0.75;
}

.status-dot-core {
  position: relative;
  display: inline-flex;
  border-radius: 50%;
  width: 7px;
  height: 7px;
  background-color: #10b981;
}

@keyframes ping {
  75%, 100% {
    transform: scale(2.2);
    opacity: 0;
  }
}

/* Brand Avatar */
.brand-avatar-box {
  width: 40px;
  height: 40px;
  border-radius: 11px;
  background: linear-gradient(135deg, #347ab6 0%, #1e40af 100%);
  box-shadow: 0 4px 14px rgba(37, 99, 235, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.brand-title {
  font-size: 1.15rem;
  line-height: 1.2;
}

.brand-subtitle {
  font-size: 0.78rem;
}

.mobile-brand-box {
  width: 50px;
  height: 50px;
  border-radius: 14px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
}

.line-height-tight {
  line-height: 1.22;
}

.letter-spacing-1 {
  letter-spacing: 0.6px;
  font-size: 9.5px;
}

.hero-headline {
  font-size: clamp(1.15rem, 1.7vw, 1.5rem);
}

.hero-lead {
  font-size: 0.84rem;
  line-height: 1.45;
  opacity: 0.88;
}

/* Tarjetas de Capacidades Clínicas */
.features-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.feature-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 10px;
  padding: 8px 12px;
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.18);
    transform: translateX(3px);
  }
}

.feature-icon-wrapper {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.feature-desc {
  font-size: 11px;
  line-height: 1.25;
  margin-top: 1px;
}

.bg-teal-grad {
  background: linear-gradient(135deg, #0d9488 0%, #059669 100%);
}

.bg-indigo-grad {
  background: linear-gradient(135deg, #4f46e5 0%, #3730a3 100%);
}

.bg-violet-grad {
  background: linear-gradient(135deg, #7c3aed 0%, #9333ea 100%);
}

.bg-emerald-grad {
  background: linear-gradient(135deg, #059669 0%, #047857 100%);
}

.feature-tag {
  font-size: 9px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 5px;
  letter-spacing: 0.3px;
  text-transform: uppercase;
}

.tag-teal {
  background: rgba(13, 148, 136, 0.25);
  color: #5eead4;
  border: 1px solid rgba(94, 234, 212, 0.3);
}

.tag-indigo {
  background: rgba(79, 70, 229, 0.25);
  color: #a5b4fc;
  border: 1px solid rgba(165, 180, 252, 0.3);
}

.tag-violet {
  background: rgba(124, 58, 237, 0.25);
  color: #c4b5fd;
  border: 1px solid rgba(196, 181, 253, 0.3);
}

.tag-emerald {
  background: rgba(5, 150, 105, 0.25);
  color: #6ee7b7;
  border: 1px solid rgba(110, 231, 183, 0.3);
}

.hero-footer {
  padding-top: 10px;
  font-size: 11.5px;
}

.border-top-light {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

/* Columna Derecha Formulario */
.form-section {
  background: #ffffff;
  padding: clamp(16px, 2.5vh, 28px) clamp(20px, 3vw, 40px);
}

@media (max-width: 1023px) {
  .login-wrapper {
    overflow-y: auto;
    height: auto;
    min-height: 100vh;
  }

  .login-container {
    max-width: 460px;
    height: auto;
    min-height: auto;
    border-radius: 20px;
    margin: 16px auto;
  }
}
</style>
