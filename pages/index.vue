<template>
  <div>
    <BaseLoading text="正在加载..." />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'redirect'
})
</script>
