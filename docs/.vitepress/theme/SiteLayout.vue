<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
</script>

<template>
  <DefaultTheme.Layout>
    <template #nav-bar-title-before>
      <svg
        class="og-site-nav-mark"
        viewBox="-6 -6 228 132"
        width="34"
        height="20"
        aria-hidden="true"
      >
        <g fill="none" stroke="#EE5A18" stroke-width="24" stroke-linecap="round" stroke-linejoin="round">
          <path d="M 79.52 103.85 A 48 48 0 1 1 108.00 60.00 A 48 48 0 1 0 204.00 60.00 L 167.50 60.00" />
          <path d="M 136.48 16.15 A 48 48 0 0 1 192.23 28.51" stroke="#181C24" />
        </g>
      </svg>
    </template>
  </DefaultTheme.Layout>
</template>

<style scoped>
.og-site-nav-mark {
  display: inline-block;
  margin-right: 9px;
  vertical-align: middle;
  flex-shrink: 0;
}
</style>
