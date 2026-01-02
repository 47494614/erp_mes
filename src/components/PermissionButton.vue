<template>
  <el-button
    v-if="hasPermission"
    v-bind="$attrs"
    @click="handleClick"
  >
    <template v-if="$slots.default">
      <slot></slot>
    </template>
    <template v-else>
      {{ buttonText }}
    </template>
  </el-button>
</template>

<script setup>
import { computed } from 'vue'
import { usePermission } from '../composables/usePermission'

const props = defineProps({
  // 权限标识
  permission: {
    type: String,
    required: true
  },
  // 按钮文本（当没有使用插槽时）
  buttonText: {
    type: String,
    default: ''
  },
  // 是否需要多个权限中的任意一个
  requireAny: {
    type: Boolean,
    default: false
  },
  // 权限数组（当requireAny为true时使用）
  permissions: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['click'])

const { hasPermission: checkPermission, hasAnyPermission } = usePermission()

// 计算是否有权限
const hasPermission = computed(() => {
  if (props.requireAny && props.permissions.length > 0) {
    return hasAnyPermission(props.permissions)
  }
  return checkPermission(props.permission)
})

// 处理点击事件
const handleClick = (event) => {
  emit('click', event)
}
</script>

<style scoped>
/* 组件样式继承父组件 */
</style>