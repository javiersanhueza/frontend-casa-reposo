<template>
  <q-layout view="lHh Lpr lFf" class="login-layout-root">
    <q-page-container class="login-page-container">
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'LoginLayout',
});
</script>

<style scoped lang="scss">
.login-layout-root {
  height: 100vh;
  max-height: 100vh;
  overflow: hidden;
}

.login-page-container {
  height: 100vh;
  max-height: 100vh;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  overflow: hidden;
}

@media (max-width: 1023px) {
  .login-layout-root,
  .login-page-container {
    height: auto;
    min-height: 100vh;
    overflow-y: auto;
  }
}
</style>
