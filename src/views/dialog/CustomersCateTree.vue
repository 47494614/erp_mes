<template>
  <div class="head-container">
    <el-input v-model="deptName" class="mb-20px" clearable placeholder="请输入分类名称">
      <template #prefix>
        <Icon icon="ep:search" />
      </template>
    </el-input>
  </div>
  <div class="head-container">
    <el-tree
      ref="treeRef"
      :data="deptList"
      :expand-on-click-node="false"
      :filter-node-method="filterNode"
      default-expand-all
      highlight-current
      node-key="id"
      @node-click="handleNodeClick"
    />
  </div>
</template>

<script  setup>
import { ElTree } from 'element-plus'
import { ref, reactive, onMounted,watch } from 'vue';
import { api,baseDataApi,customersCateApi } from '../../services/api';
import { handleTree } from '../../utils/tree';

defineOptions({ name: 'StageCateTree' })

const deptName = ref('')
const deptList = ref([]) // 树形结构
const treeRef = ref()

/** 获得部门树 */
const getTree = async () => {
  
  const response = await customersCateApi.getSimpleList();
    // 确保我们处理的是数组数据
  let responseData = handleTree(response.data.data.list||response.data.items);
  //responseData.unshift([{ id: null, name: '所有分类', children: [] }]);
  deptList.value = [{ id: null, label: '所有分类', children: responseData }];
  console.log('Dept response:', responseData);
}

/** 基于名字过滤 */
const filterNode = (name, data) => {
  if (!name) return true
  return data.name.includes(name)
}

/** 处理部门被点击 */
let currentNode = {}
const handleNodeClick = async (row, treeNode) => {
  // 判断选中状态
  if (currentNode && currentNode.name === row.name) {
    treeNode.checked = !treeNode.checked
  } else {
    treeNode.checked = true
  }
  if (treeNode.checked) {
    // 选中
    currentNode = row
    emits('node-click', row)
  } else {
    // 取消选中
    treeRef.value.setCurrentKey(undefined)
    emits('node-click', undefined)
    currentNode = null
  }
}
const emits = defineEmits(['node-click'])
const clearClick = async () => {
  await treeRef.value.setCurrentKey(undefined)
  deptName.value = ''
  currentNode = null;
}
/** 监听deptName */
watch(deptName, (val) => {
  treeRef.value.filter(val)
})

/** 初始化 */
onMounted(async () => {
  await getTree()
})

defineExpose({ clearClick }) 
</script>
