<script setup lang="ts">
defineProps<{ value: string }>()
</script>

<template>
  <template v-for="(part, i) in value.split(/(#[0-9a-f]{6})/i)" :key="i">
    <i v-if="i % 2" class="world-finish" role="img" :aria-label="'色样 ' + part" :title="part" :style="{ backgroundColor: part }" />
    <template v-else>{{ part }}</template>
  </template>
</template>

<style scoped>
.world-finish {
  display: inline-block;
  width: 1.25em;
  height: 0.9em;
  margin: 0 0.16em;
  border: 1px solid var(--vp-c-divider);
  border-radius: 0.2em;
  vertical-align: -0.05em;
}
</style>
