# Directrices de Diseño y Estándares de Desarrollo - Crozier (ELEAM)

Este documento define las reglas de interfaz, estilo, marca y desarrollo obligatorias para cualquier agente o desarrollador que trabaje en esta plataforma.

---

## 1. Identidad de Marca Oficial: Crozier
- **Nombre de la Aplicación**: **Crozier** (Ecosistema Clínico & Gestión Residencial ELEAM / Crozier Clinical OS).
- Reemplazar cualquier referencia genérica antigua ("Casa de Reposo", "Mi Plataforma", "dashboard") por **Crozier**.

---

## 2. Regla de Oro: Prohibición Absoluta de Emojis
- **ESTRICTAMENTE PROHIBIDO EL USO DE EMOJIS** en cualquier componente visual, texto, botones, pestañas, selectores, modales, alertas o notificaciones (ej: nada de 🩺, 👨‍👩‍👧, 🚀, ✨, etc.).
- Toda iconografía debe basarse **únicamente** en iconos vectoriales limpios de Google Material Icons / Quasar Icons (`medical_services`, `family_restroom`, `monitor_heart`, `psychology`, `verified_user`, `lock`, `manage_accounts`, etc.).

---

## 3. Estándar Visual Clínico y Corporativo (HealthTech Enterprise)
- **Nivel de Diseño**: Alta gama, sobrio, moderno y confiable (estilo SaaS de salud como Epic Systems, Cerner, Linear).
- **Paleta de Colores**:
  - Primario: `#347AB6` (Azul corporativo institucional Crozier)
  - Secundario: `#5EBC9A` (Verde menta clínico)
  - Fondo oscuro / Malla: Gradientes pizarra `#0F172A` a `#1E293B`
  - Fondos de tarjetas y contenedores: Blanco puro `#FFFFFF` y slate `#F8FAFC`
- **Lenguaje y Terminología**:
  - Utilizar siempre lenguaje formal, respetuoso y clínico.
  - Usar los términos: **"Residente"**, **"Persona mayor"**, **"Familiar o Apoderado"**, **"Equipo Clínico & TENS"**, **"Dirección Técnica"**, **"Super Administrador"**.
  - Evitar lenguaje informal o infantilizante.

---

## 4. Experiencia de Usuario y Pantalla Completa (Viewport Fit)
- Las vistas públicas de autenticación (Login, Recuperación de contraseña, Cambio de Empresa) deben encajar de manera responsiva en el alto de la ventana del navegador (`100vh` / `100dvh`), **sin generar barras de scroll vertical innecesarias** en pantallas de laptop y escritorio (768px, 900px, 1080px).
- En dispositivos móviles, la interfaz debe reorganizarse de forma vertical permitiendo scroll suave y sin desbordes horizontales.

---

## 5. Trazabilidad y Normativa de Salud
- Cumplimiento de normativas SEREMI / MINSAL de Chile para residencias ELEAM.
- Auditoría y confidencialidad de acuerdo a la **Ley N° 20.584 de Derechos y Deberes del Paciente**.
- Trazabilidad y cifrado de datos de signos vitales, fichas clínicas y evoluciones diarias.
