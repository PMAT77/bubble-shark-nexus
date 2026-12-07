<script setup lang="ts">
const panel = usePanel()
</script>

<template>
  <div class="table-scroll">
    <table class="port-table">
      <caption>默认入站端口；多世界额外分片或自定义端口以实例「世界概览」为准</caption>
      <thead>
        <tr>
          <th scope="col">用途</th>
          <th scope="col">协议</th>
          <th scope="col">默认端口</th>
          <th scope="col">适用场景</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="port in panel.ports" :key="port.sourceKey">
          <th scope="row">{{ port.name }}</th>
          <td>
            <span :class="['proto-badge', port.protocol.toLowerCase()]">{{ port.protocol }}</span>
          </td>
          <td class="tabular-nums"><code>{{ port.port }}</code></td>
          <td>{{ port.when }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
