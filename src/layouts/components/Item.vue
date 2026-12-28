<template>
  <q-item
    :to="{ name: to }"
    :active="show"
    @click="activeItem"
    clickable
    v-ripple
    class="drawer-menu-item"
    :class="{ 'drawer-menu-item--active': show }"
  >
    <q-item-section avatar class="item-avatar-section">
      <q-icon
        :name="icon"
        size="20px"
        class="menu-item-icon"
      />
    </q-item-section>
    <q-item-section>
      <q-item-label class="menu-item-label">{{ label }}</q-item-label>
    </q-item-section>
  </q-item>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'ItemComponent',

  props: {
    to: {
      type: String,
      required: true
    },
    show: {
      type: Boolean,
      required: true
    },
    id: {
      type: Number,
      required: true
    },
    icon: {
      type: String,
      required: true
    },
    label: {
      type: String,
      required: true
    },
    setActive: {
      type: Function,
      required: true
    }
  },

  setup(props) {
    const activeItem = () => {
      props.setActive();
    };

    return {
      activeItem
    };
  }
});
</script>

<style scoped lang="scss">
.drawer-menu-item {
  position: relative;
  margin: 3px 10px;
  border-radius: 10px;
  min-height: 42px;
  padding: 8px 12px;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  color: #475569;
  font-weight: 500;

  .item-avatar-section {
    min-width: 36px;
    padding-right: 8px;
  }

  .menu-item-icon {
    color: #64748b;
    transition: color 0.2s ease, transform 0.2s ease;
  }

  .menu-item-label {
    font-size: 13.5px;
    letter-spacing: 0.1px;
    line-height: 1.25;
  }

  &:hover {
    background: #f1f5f9;
    color: #1e293b;
    transform: translateX(2px);

    .menu-item-icon {
      color: #347ab6;
      transform: scale(1.08);
    }
  }

  &--active {
    background: rgba(52, 122, 182, 0.1) !important;
    color: #347ab6 !important;
    font-weight: 700;

    .menu-item-icon {
      color: #347ab6 !important;
    }

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 15%;
      bottom: 15%;
      width: 3.5px;
      background: #347ab6;
      border-radius: 0 4px 4px 0;
    }
  }
}
</style>
