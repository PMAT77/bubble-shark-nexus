<script setup lang="ts">
const panel = usePanel()
</script>

<template>
  <a class="release-badge" :href="panel.releaseUrl" target="_blank" rel="noopener noreferrer">
    <span class="status-dot" aria-hidden="true" />
    <span class="tabular-nums">{{ panel.version }}</span>
    <span class="badge-separator" aria-hidden="true">·</span>
    <span class="badge-channel">{{ panel.channel }}</span>
  </a>
</template>
