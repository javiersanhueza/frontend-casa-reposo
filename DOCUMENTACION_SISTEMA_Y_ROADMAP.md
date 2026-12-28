# 🏥 Casa de Reposo (ELEAM) - Documentación del Sistema, Arquitectura y Levantamiento de Requerimientos

> **Fecha de Elaboración:** Octubre 2026  
> **Propósito:** Diagnóstico del estado actual del software, especificación de requerimientos funcionales, mejoras técnicas y hoja de ruta para la puesta en producción acelerada.
> **Archivo gemelo en backend:** [backend-casa-reposo/DOCUMENTACION_SISTEMA_Y_ROADMAP.md](file:///c:/Users/Usuario/Desktop/Reposo%20app/backend-casa-reposo/DOCUMENTACION_SISTEMA_Y_ROADMAP.md)

---

## 1. 📌 Estado Actual del Software (Diagnóstico del Workspace)

La solución está construida bajo una arquitectura desacoplada **Frontend SPA + Backend REST API**, diseñada originalmente con soporte **multi-empresa / multi-residencia** (`companyId`).

### 1.1. Backend (`backend-casa-reposo`)
* **Stack Tecnológico:** Node.js, Express, TypeScript, Sequelize ORM, MySQL, JWT, Bcrypt, Multer, Nodemailer, Firebase Admin SDK (Storage).
* **Modelos de Datos Existentes:**
  * `Company`: Entidad raíz de cada residencia.
  * `User`: Cuentas de usuario asociadas a una empresa.
  * `Resident`: Ficha del residente (RUT, nombres, fecha de nacimiento, dirección, apoderado principal, apoderado secundario, religión, profesión, estado de retiro).
  * `Guardian`: Apoderados con datos de contacto (RUT, teléfono, dirección).
  * `ClinicalHistory`: Antecedentes médicos base (enfermedades crónicas, medicamentos, fracturas, cirugías, tabaco, alcohol, otros hábitos, peso, estatura).
  * `FileAttachment`: Almacenamiento de archivos vinculados al residente subidos a **Firebase Storage**.
  * `Employee`: Trabajadores de la residencia.
  * `Area`, `Profession`, `Religion`: Mantenedores auxiliares.

### 1.2. Frontend (`frontend-casa-reposo`)
* **Stack Tecnológico:** Vue 3, Quasar Framework v2, Vite, TypeScript, Pinia / Vuex, Axios, Chart.js.
* **Módulos Construidos:**
  * **Autenticación:** Login, Registro, Recuperación y Reseteo de contraseña.
  * **Residentes (`ResidentPage`):** Listado tipo grilla/tarjetas de abuelitos con foto, RUT, edad calculada, estado (Activo / Retirado), filtros por búsqueda y estado.
  * **Alta y Edición de Residentes:** Formularios para crear y modificar datos de residentes y apoderados.
  * **Ficha Clínica Base (`ClinicalHistoryPage`):** Visualización de antecedentes y diálogo para adjuntar y visualizar archivos en Firebase.
  * **Mantenedores de Administración:** Gestión de usuarios, trabajadores, residencias y áreas.

---

## 2. 🔍 Brechas Técnicas Detectadas y Mejoras Prioritarias

1. **Desalineación en el Esquema de Respuestas Auth / Roles:**
   * En el frontend (`auth.ts`), se espera `response.data.data.roles`, mientras que el backend responde directamente `{ token, user }`.
   * **Mejora:** Estandarizar una respuesta de API con wrapper `{ success: true, data: { ... } }` y definir formalmente una tabla de `Roles` y `UserRoles` en Sequelize.
2. **Modelo de Apoderado Desconectado del Login:**
   * El modelo `Guardian` almacena datos de contacto pero no tiene credenciales de acceso al sistema (`userId`).
   * **Mejora:** Vincular cada `Guardian` con una cuenta `User` con rol `GUARDIAN_ROLE` restringido a los datos de sus residentes asociados.
3. **Faltan campos clave en el Residente:**
   * Faltan campos clínicos y administrativos requeridos: `escolaridad`, `grupoFamiliar`, `prevision` (FONASA/ISAPRE), `centroSaludReferencia` (CESFAM/Hospital).
4. **Almacenamiento y Categorización de Archivos:**
   * El modelo `FileAttachment` usa un string genérico `type`.
   * **Mejora:** Crear un enum o catálogo para clasificar documentos: `DOCUMENTO_INGRESO_LEGAL`, `RECETA_MEDICA`, `EXAMEN_LABORATORIO`, `INFORME_MEDICO`, `FICHA_ENFERMERIA`.
5. **Cálculo de IMC y Alertas Automáticas:**
   * El peso y la estatura están en `ClinicalHistory`, pero el IMC no se persiste ni se evalúa bajo la tabla nutricional del adulto mayor (clasificación de Ensalada/SENAMA: Bajo peso < 23, Normal 23-27.9, Sobrepeso 28-31.9, Obesidad >= 32).

---

## 3. 📋 Especificación de Nuevos Requerimientos (Fase 1 - Solicitada)

### 3.1. Sistema de Autenticación y Perfiles
* **Perfil Profesional (TENS, Enfermería, DT, Médico, Kinesiólogo):**
  * Acceso completo a las fichas clínicas según su residencia (`companyId`).
  * Posibilidad de registrar signos vitales, notas de evolución, evaluaciones médicas, tests VGI y subir archivos adjuntos.
* **Perfil Apoderado (Familiar / Tutor):**
  * Inicio de sesión exclusivo para apoderados.
  * Vista de **Solo Lectura** (read-only): no permite crear, editar ni eliminar información.
  * Filtro estricto: el apoderado **sólo puede ver la ficha del o de los residentes a los que está vinculado** como `guardianId` o `secondaryGuardianId`.

### 3.2. Menú Principal y Ficha Clínica del Residente
* **Vista Principal:** Tarjetas o listado navegable alfabéticamente por nombres o búsqueda rápida por RUT.
* **Acción de Nuevo Residente:** Botón flotante/superior con asistente paso a paso.
* **Estructura Interna de la Ficha:**
  * **Pestaña 1: Datos Personales:** Nombre completo, RUT, edad (cálculo dinámico), fecha de nacimiento, dirección previa, grupo familiar de apoyo, apoderado principal y suplente (teléfono, parentesco, correo), religión, profesión u oficio, escolaridad, previsión de salud.
  * **Pestaña 2: Antecedentes Clínicos:** Diagnósticos de base (enfermedades crónicas), alergias medicamentosas/alimentarias (¡crítico!), fármacos de uso crónico, antecedentes de fracturas y cirugías, hábitos (tabaco, alcohol, otros), peso, estatura, cálculo automático de IMC y clasificación geriátrica.
  * **Pestaña 3: Repositorio de Documentos:** Subida de archivos (PDF o JPG/PNG) con vista previa, categorización (`Receta`, `Informe`, `Examen`, `Contrato`, etc.) y fecha del documento.

### 3.3. Sección de Registros Diarios - TENS (Técnicos en Enfermería)
* **Sub-módulo de Signos Vitales y Parámetros:**
  * **Presión Arterial (PA):** Sistólica y Diastólica (mmHg) con semáforo de alerta.
  * **Frecuencia Cardíaca (FC):** Latidos por minuto (lpm).
  * **Frecuencia Respiratoria (FR):** Respiraciones por minuto (rpm).
  * **Saturación O2 (SatO2):** Porcentaje (%).
  * **Temperatura Corporal (T°):** Grados Celsius (°C).
  * **Glucemia Capilar:** En ayunas y postprandial (mg/dL).
  * **Diuresis / Deposiciones:** Presencia/ausencia y escala visual rápida.
* **Observaciones Generales de Turno:** Campo de texto enriquecido con límite de caracteres (ej: 500 - 1.000 caracteres) para resumen conciso del estado de ánimo, apetito y eventos del turno.
* **Histórico y Gráficos:** Visualización temporal para que el médico o DT vea la evolución de la presión, glucosa y temperatura en el tiempo.

### 3.4. Sección de Dirección Técnica (DT)
* **Valoración Geriátrica Integral (VGI):**
  * Instrumentos estandarizados para evaluar las tres esferas:
    * **Mental/Cognitiva:** Cuestionario de Pfeiffer (SPMSQ) / Mini-Mental State Examination (MMSE).
    * **Funcional:** Índice de Barthel (Actividades Básicas de la Vida Diaria) y Escala de Lawton y Brody (Actividades Instrumentales).
    * **Riesgo y Fragilidad:** Escala de Downton (riesgo de caídas) y Escala de Braden (riesgo de úlceras por presión - UPP).
* **Documentación Administrativa y Legal de Ingreso:**
  * Contrato de prestación de servicios residenciales (PDF/JPG firmado).
  * Reglamento interno firmado por residente o apoderado.
  * Consentimiento informado de atención y cuidados firmado.
* **Registro Diario / Visita DT:**
  * Toma de controles: PA, FC, SatO2, Auscultación cardio-pulmonar, Temperatura.
  * Comentarios y observación técnica con límite de caracteres.

### 3.5. Sección Médico Tratante
* **Visitas Médicas:** Registro por fecha, hora y profesional con historial cronológico inmutable.
* **Recetas Médicas y Órdenes:** Emisión y registro de recetas (farmacoterapia, posología, fecha de vigencia).
* **Órdenes de Exámenes e Informes:** Solicitud de laboratorio o imágenes y registro de resultados con adjuntos PDF/JPG.
* **Indicaciones Médicas:** Caja de indicaciones claras (régimen, cuidados especiales, interconsultas) con límite de caracteres.

### 3.6. Módulo Innovador: Dictado por Voz + Redacción Clínica Asistida por IA
* **Dictado por Voz (Speech-to-Text):**
  * Micrófono integrado en la interfaz móvil/tablet/web para que el TENS o Médico dicte en tiempo real mientras evalúa al paciente (ejemplo: usando la Web Speech API nativa del navegador para costo $0 y respuesta instantánea).
* **Mejora de Redacción Clínica con IA:**
  * Botón *"Mejorar con IA / Convertir a lenguaje clínico"*.
  * Envía el texto dictado informal al backend (OpenAI / Gemini / Anthropic / Local LLM) con un prompt estructurado:
    * *Entrada dictada:* "el abuelo comio poco en el almuerzo se veia medio dormido y le costo levantarse de la silla"
    * *Salida redactada:* "Residente presenta hiporexia durante la ingesta del almuerzo, acompañado de marcada somnolencia y disminución de la fuerza en extremidades inferiores con dificultad para bipedestación."
  * Permite al profesional revisar, aprobar y guardar con 1 clic.

---

## 4. 🚀 Requerimientos Adicionales Esenciales para un ELEAM (Normativa y Calidad)

Para que la aplicación sea comercialmente viable, cumpla con las auditorías de **SEREMI de Salud / SENAMA (Decreto Supremo N° 14 de MINSAL en Chile)** y resuelva el día a día real de un hogar, se recomienda incorporar:

### 4.1. Kardex Digital y Administración de Medicamentos (MAR)
* Programación de dosis por horario: Mañana (08:00), Almuerzo (12:00), Tarde (16:00), Once (19:00), Noche (21:00-22:00).
* Interfaz táctil para el TENS: Checklist de *"Administrado"*, *"Rechazado por paciente"*, *"Suspendido"*.
* Alerta visual cuando faltan menos de 3 días para que se acabe una caja de medicamentos.

### 4.2. Libro de Novedades y Traspaso de Turno Digital (Handover)
* Bitácora general por turno (Mañana / Tarde / Noche).
* Resumen de incidentes generales de la casa.
* Firma digital/confirmación de lectura por el equipo entrante.

### 4.3. Registro de Caídas, Incidentes y Eventos Adversos (Exigencia SEREMI)
* Formulario específico obligatorio: Lugar de la caída (baño, dormitorio, patio), hora, mecanismo, si hubo golpe en la cabeza, toma de signos vitales inmediatos, aviso a apoderado y médico, medidas de contención o traslado.

### 4.4. Botón de Emergencia: "Ficha de Traslado SAMU/Urgencia"
* En caso de descompensación aguda que requiera ambulancia, la app debe tener un botón para exportar a **PDF en 1 segundo**:
  * Antecedentes médicos, alergias conocidas, lista de fármacos actuales, últimos signos vitales registrados, contacto del apoderado y del médico tratante.

### 4.5. Control de Stock de Insumos Personales del Residente
* En las residencias, cada familia lleva sus pañales, toallitas húmedas, cremas anti-escaras y apósitos.
* Registro de ingreso de bolsas de pañales y descuento diario automático.
* Notificación automática por email o WhatsApp al apoderado cuando queden menos de 10 unidades.

### 4.6. Cuidados Básicos Diarios (Bitácora de Asistencia)
* **Alimentación e Hidratación:** Ingesta en porcentaje (0%, 25%, 50%, 75%, 100%) y consumo hídrico diario.
* **Eliminación:** Control de deposiciones (Escala de Bristol) para prevenir impactación fecal.
* **Cambios Posturales:** Reloj de rotación cada 2 a 3 horas para residentes postrados con el fin de evitar escaras (UPP).

---

## 5. 🗄️ Propuesta de Esquema de Base de Datos (Nuevas Tablas)

Consultar [backend-casa-reposo/DOCUMENTACION_SISTEMA_Y_ROADMAP.md](file:///c:/Users/Usuario/Desktop/Reposo%20app/backend-casa-reposo/DOCUMENTACION_SISTEMA_Y_ROADMAP.md) para ver la especificación SQL completa de:
* `roles` y `user_roles`
* `daily_vitals` (Signos vitales TENS)
* `dt_daily_records` (Controles de Dirección Técnica)
* `medical_evaluations` (Visitas médicas)
* `medical_prescriptions` (Recetas y órdenes de exámenes)
* `vgi_evaluations` (Tests de Barthel, Pfeiffer, Braden, etc.)
