<script setup lang="ts">
const panel = usePanel()
const sharkMaskUrl = useAssetUrl('logo/shark.png')
</script>

<template>
  <div class="sonar-stage" aria-hidden="true">
    <div class="sonar-scene">
      <div class="sonar-ring ring-one" />
      <div class="sonar-ring ring-two" />
      <div class="sonar-ring ring-three" />
      <div class="sonar-axis" />
      <div class="sonar-sweep" />
      <span class="shark-mask sonar-shark" :style="{ '--shark-mask': `url('${sharkMaskUrl}')` }" />
      <span class="sonar-bubble bubble-1" />
      <span class="sonar-bubble bubble-2" />
      <span class="sonar-bubble bubble-3" />
      <span class="sonar-bubble bubble-4" />
      <span class="sonar-bubble bubble-5" />
    </div>

    <div class="sonar-telemetry telemetry-top">
      <span>DEPLOYMENT</span>
      <strong>Docker · NAS · Native</strong>
    </div>

    <div class="sonar-telemetry telemetry-mid">
      <span>MULTI-WORLD</span>
      <strong>地形图 · 双向入口配对</strong>
    </div>

    <div class="sonar-telemetry telemetry-bottom">
      <span>RELEASE</span>
      <strong class="tabular-nums">{{ panel.version }} · {{ panel.channel }}</strong>
    </div>
  </div>
</template>
