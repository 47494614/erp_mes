<template>
  <div class="traceability-graph">
    <div class="graph-header">
      <h3>产品追溯图谱</h3>
      <div class="graph-controls">
        <el-button-group>
          <el-button 
            :type="viewMode === 'tree' ? 'primary' : ''" 
            @click="viewMode = 'tree'"
            size="small"
          >
            <el-icon><Share /></el-icon>
            树形图
          </el-button>
          <el-button 
            :type="viewMode === 'network' ? 'primary' : ''" 
            @click="viewMode = 'network'"
            size="small"
          >
            <el-icon><Connection /></el-icon>
            关系图
          </el-button>
          <el-button 
            :type="viewMode === 'timeline' ? 'primary' : ''" 
            @click="viewMode = 'timeline'"
            size="small"
          >
            <el-icon><Clock /></el-icon>
            时间轴
          </el-button>
        </el-button-group>
        
        <el-button @click="resetZoom" size="small">
          <el-icon><RefreshRight /></el-icon>
          重置视图
        </el-button>
        
        <el-button @click="exportGraph" size="small">
          <el-icon><Download /></el-icon>
          导出图谱
        </el-button>
      </div>
    </div>

    <div class="graph-container" ref="graphContainer">
      <!-- 树形图视图 -->
      <div v-if="viewMode === 'tree'" class="tree-view">
        <div class="tree-content" ref="treeContainer">
          <div class="tree-nodes">
            <div 
              v-for="node in treeNodes" 
              :key="node.id"
              :class="['tree-node', node.type, { 'selected': selectedNode === node.id }]"
              :style="{ left: node.x + 'px', top: node.y + 'px' }"
              @click="selectNode(node)"
            >
              <div class="node-header">
                <el-icon><component :is="getNodeIcon(node.type)" /></el-icon>
                <span class="node-title">{{ node.title }}</span>
              </div>
              <div class="node-content">
                <p class="node-description">{{ node.description }}</p>
                <div class="node-info">
                  <span v-if="node.batchNumber" class="info-item">
                    批次: {{ node.batchNumber }}
                  </span>
                  <span v-if="node.quantity" class="info-item">
                    数量: {{ node.quantity }}
                  </span>
                  <span v-if="node.time" class="info-item">
                    时间: {{ node.time }}
                  </span>
                </div>
              </div>
              
              <!-- 子节点连接线 -->
              <div 
                v-for="child in node.children" 
                :key="child.id"
                class="tree-line"
                :style="getTreeLinePosition(node, child)"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 关系图视图 -->
      <div v-else-if="viewMode === 'network'" class="network-view">
        <svg class="network-svg" ref="networkSvg">
          <defs>
            <marker
              id="arrowhead"
              markerWidth="10"
              markerHeight="7"
              refX="9"
              refY="3.5"
              orient="auto"
            >
              <polygon
                points="0 0, 10 3.5, 0 7"
                fill="#666"
              />
            </marker>
          </defs>
          
          <!-- 连接线 -->
          <g class="links">
            <line
              v-for="link in networkLinks"
              :key="`${link.source}-${link.target}`"
              :x1="link.x1"
              :y1="link.y1"
              :x2="link.x2"
              :y2="link.y2"
              :stroke="link.color || '#666'"
              :stroke-width="link.width || 1"
              marker-end="url(#arrowhead)"
              class="network-link"
            />
          </g>
          
          <!-- 节点 -->
          <g class="nodes">
            <g
              v-for="node in networkNodes"
              :key="node.id"
              :transform="`translate(${node.x}, ${node.y})`"
              class="network-node"
              :class="[node.type, { 'selected': selectedNode === node.id }]"
              @click="selectNode(node)"
            >
              <circle
                :r="node.radius || 30"
                :fill="getNodeColor(node.type)"
                :stroke="selectedNode === node.id ? '#409eff' : '#fff'"
                :stroke-width="selectedNode === node.id ? 3 : 2"
              />
              
              <text
                text-anchor="middle"
                dy="-5"
                class="node-label"
              >
                {{ node.title }}
              </text>
              
              <text
                text-anchor="middle"
                dy="10"
                class="node-subtitle"
              >
                {{ node.subtitle }}
              </text>
            </g>
          </g>
        </svg>
      </div>

      <!-- 时间轴视图 -->
      <div v-else-if="viewMode === 'timeline'" class="timeline-view">
        <div class="timeline-container">
          <div class="timeline-line"></div>
          
          <div 
            v-for="event in timelineEvents" 
            :key="event.id"
            class="timeline-event"
            :class="{ 'selected': selectedNode === event.id }"
            :style="{ left: event.position + 'px' }"
            @click="selectNode(event)"
          >
            <div class="timeline-dot" :class="event.type"></div>
            <div class="timeline-content">
              <div class="event-time">{{ event.time }}</div>
              <div class="event-title">{{ event.title }}</div>
              <div class="event-description">{{ event.description }}</div>
              <div v-if="event.details" class="event-details">
                <span 
                  v-for="(value, key) in event.details" 
                  :key="key"
                  class="detail-item"
                >
                  {{ key }}: {{ value }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 节点详情面板 -->
    <el-drawer
      v-model="drawerVisible"
      title="节点详情"
      direction="rtl"
      size="400px"
    >
      <div v-if="selectedNodeData" class="node-details">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="节点类型">
            <el-tag :type="getNodeTypeTag(selectedNodeData.type)">
              {{ getNodeTypeLabel(selectedNodeData.type) }}
            </el-tag>
          </el-descriptions-item>
          
          <el-descriptions-item 
            v-for="(value, key) in selectedNodeData.details" 
            :key="key"
            :label="key"
          >
            {{ value }}
          </el-descriptions-item>
        </el-descriptions>
        
        <div class="node-actions" v-if="selectedNodeData.actions">
          <h4>相关操作</h4>
          <el-button 
            v-for="action in selectedNodeData.actions" 
            :key="action.type"
            :type="action.type"
            size="small"
            @click="handleNodeAction(action)"
          >
            {{ action.label }}
          </el-button>
        </div>
      </div>
    </el-drawer>

    <!-- 图例 -->
    <div class="graph-legend">
      <h4>图例说明</h4>
      <div class="legend-items">
        <div class="legend-item">
          <div class="legend-color" style="background-color: #67c23a;"></div>
          <span>原材料</span>
        </div>
        <div class="legend-item">
          <div class="legend-color" style="background-color: #409eff;"></div>
          <span>生产过程</span>
        </div>
        <div class="legend-item">
          <div class="legend-color" style="background-color: #e6a23c;"></div>
          <span>质量检验</span>
        </div>
        <div class="legend-item">
          <div class="legend-color" style="background-color: #f56c6c;"></div>
          <span>异常问题</span>
        </div>
        <div class="legend-item">
          <div class="legend-color" style="background-color: #909399;"></div>
          <span>仓储物流</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, watch, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Share, 
  Connection, 
  Clock, 
  RefreshRight, 
  Download,
  Box,
  Operation,
  Document,
  Warning,
  Truck
} from '@element-plus/icons-vue'

export default {
  name: 'TraceabilityGraph',
  components: {
    Share,
    Connection,
    Clock,
    RefreshRight,
    Download,
    Box,
    Operation,
    Document,
    Warning,
    Truck
  },
  props: {
    traceData: {
      type: Object,
      required: true
    }
  },
  setup(props) {
    // 数据状态
    const graphContainer = ref()
    const treeContainer = ref()
    const networkSvg = ref()
    const viewMode = ref('tree')
    const selectedNode = ref(null)
    const drawerVisible = ref(false)
    const selectedNodeData = ref(null)

    // 图谱数据
    const treeNodes = ref([])
    const networkNodes = ref([])
    const networkLinks = ref([])
    const timelineEvents = ref([])

    // 方法
    const initializeGraphData = () => {
      if (!props.traceData) return

      // 构建树形节点数据
      buildTreeNodes()
      // 构建网络节点数据
      buildNetworkNodes()
      // 构建时间轴数据
      buildTimelineEvents()
    }

    const buildTreeNodes = () => {
      const nodes = []
      const processedIds = new Set()
      
      // 递归构建树形结构
      const buildNode = (item, level = 0, parentX = 400, parentY = 50) => {
        if (processedIds.has(item.id)) return null
        processedIds.add(item.id)

        const node = {
          id: item.id,
          type: item.type,
          title: item.name || item.title,
          description: item.description || '',
          batchNumber: item.batchNumber,
          quantity: item.quantity,
          time: item.time,
          x: parentX + (level * 150) - 200,
          y: parentY + (nodes.length * 80),
          children: []
        }

        // 处理子节点
        if (item.children && item.children.length > 0) {
          item.children.forEach((child, index) => {
            const childNode = buildNode(
              child, 
              level + 1, 
              node.x, 
              node.y + (index * 60)
            )
            if (childNode) {
              node.children.push(childNode)
            }
          })
        }

        nodes.push(node)
        return node
      }

      // 从根节点开始构建
      if (props.traceData.root) {
        buildNode(props.traceData.root)
      }

      treeNodes.value = nodes
    }

    const buildNetworkNodes = () => {
      const nodes = []
      const links = []
      const nodeMap = new Map()

      // 构建节点
      const processNode = (item, x = 400, y = 300) => {
        if (nodeMap.has(item.id)) return

        const angle = Math.random() * Math.PI * 2
        const radius = 100 + Math.random() * 200
        
        const node = {
          id: item.id,
          type: item.type,
          title: item.name || item.title,
          subtitle: item.subtitle || item.type,
          x: x + Math.cos(angle) * radius,
          y: y + Math.sin(angle) * radius,
          radius: getNodeRadius(item.type),
          details: item
        }

        nodes.push(node)
        nodeMap.set(item.id, node)

        // 构建连接关系
        if (item.relations) {
          item.relations.forEach(relation => {
            if (nodeMap.has(relation.targetId)) {
              links.push({
                source: item.id,
                target: relation.targetId,
                type: relation.type,
                color: getLinkColor(relation.type),
                width: getLinkWidth(relation.type)
              })
            }
          })
        }

        // 处理子节点
        if (item.children) {
          item.children.forEach(child => {
            processNode(child, node.x, node.y)
            
            // 添加父子连接
            links.push({
              source: item.id,
              target: child.id,
              type: 'parent-child',
              color: '#409eff',
              width: 2
            })
          })
        }
      }

      if (props.traceData.root) {
        processNode(props.traceData.root)
      }

      // 更新连接线坐标
      links.forEach(link => {
        const sourceNode = nodeMap.get(link.source)
        const targetNode = nodeMap.get(link.target)
        
        if (sourceNode && targetNode) {
          link.x1 = sourceNode.x
          link.y1 = sourceNode.y
          link.x2 = targetNode.x
          link.y2 = targetNode.y
        }
      })

      networkNodes.value = nodes
      networkLinks.value = links
    }

    const buildTimelineEvents = () => {
      const events = []
      const processedIds = new Set()
      
      const processEvent = (item, index = 0) => {
        if (processedIds.has(item.id)) return
        processedIds.add(item.id)

        const event = {
          id: item.id,
          type: item.type,
          time: item.time,
          title: item.name || item.title,
          description: item.description,
          details: {
            批次: item.batchNumber,
            数量: item.quantity,
            操作人: item.operator,
            状态: item.status
          },
          position: index * 150 + 50
        }

        events.push(event)

        // 处理子事件
        if (item.children) {
          item.children.forEach((child, childIndex) => {
            processEvent(child, index + childIndex + 1)
          })
        }
      }

      if (props.traceData.root) {
        processEvent(props.traceData.root)
      }

      timelineEvents.value = events
    }

    const getNodeIcon = (type) => {
      const iconMap = {
        raw_material: Box,
        production: Operation,
        quality: Document,
        exception: Warning,
        logistics: Truck
      }
      return iconMap[type] || Document
    }

    const getNodeColor = (type) => {
      const colorMap = {
        raw_material: '#67c23a',
        production: '#409eff',
        quality: '#e6a23c',
        exception: '#f56c6c',
        logistics: '#909399'
      }
      return colorMap[type] || '#909399'
    }

    const getNodeRadius = (type) => {
      const radiusMap = {
        raw_material: 25,
        production: 30,
        quality: 28,
        exception: 35,
        logistics: 25
      }
      return radiusMap[type] || 30
    }

    const getLinkColor = (type) => {
      const colorMap = {
        'parent-child': '#409eff',
        'material-flow': '#67c23a',
        'quality-check': '#e6a23c',
        'exception': '#f56c6c'
      }
      return colorMap[type] || '#666'
    }

    const getLinkWidth = (type) => {
      return type === 'exception' ? 3 : 1
    }

    const getTreeLinePosition = (parent, child) => {
      const startX = parent.x + 100
      const startY = parent.y + 30
      const endX = child.x
      const endY = child.y + 30
      
      return {
        left: Math.min(startX, endX) + 'px',
        top: startY + 'px',
        width: Math.abs(endX - startX) + 'px',
        height: Math.abs(endY - startY) + 'px'
      }
    }

    const getNodeTypeTag = (type) => {
      const tagMap = {
        raw_material: 'success',
        production: 'primary',
        quality: 'warning',
        exception: 'danger',
        logistics: 'info'
      }
      return tagMap[type] || 'info'
    }

    const getNodeTypeLabel = (type) => {
      const labelMap = {
        raw_material: '原材料',
        production: '生产过程',
        quality: '质量检验',
        exception: '异常问题',
        logistics: '仓储物流'
      }
      return labelMap[type] || type
    }

    const selectNode = (node) => {
      selectedNode.value = node.id
      selectedNodeData.value = node
      drawerVisible.value = true
    }

    const handleNodeAction = (action) => {
      // 处理节点相关操作
      ElMessage.info(`执行操作: ${action.label}`)
    }

    const resetZoom = () => {
      // 重置缩放和平移
      if (viewMode.value === 'network') {
        // 网络图重置逻辑
      } else if (viewMode.value === 'timeline') {
        // 时间轴重置逻辑
      }
    }

    const exportGraph = () => {
      // 导出图谱图片
      ElMessage.success('图谱导出功能开发中')
    }

    // 监听数据变化
    watch(() => props.traceData, initializeGraphData, { deep: true, immediate: true })

    // 生命周期
    onMounted(() => {
      initializeGraphData()
    })

    return {
      // 引用
      graphContainer,
      treeContainer,
      networkSvg,
      
      // 数据
      viewMode,
      selectedNode,
      drawerVisible,
      selectedNodeData,
      treeNodes,
      networkNodes,
      networkLinks,
      timelineEvents,
      
      // 方法
      getNodeIcon,
      getTreeLinePosition,
      getNodeTypeTag,
      getNodeTypeLabel,
      selectNode,
      handleNodeAction,
      resetZoom,
      exportGraph
    }
  }
}
</script>

<style scoped>
.traceability-graph {
  height: 600px;
  position: relative;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  background: #fafafa;
}

.graph-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: white;
  border-bottom: 1px solid #e0e0e0;
}

.graph-header h3 {
  margin: 0;
  color: #2c3e50;
}

.graph-controls {
  display: flex;
  gap: 10px;
}

.graph-container {
  height: calc(100% - 60px);
  position: relative;
  overflow: hidden;
}

/* 树形图样式 */
.tree-view {
  height: 100%;
  overflow: auto;
}

.tree-content {
  position: relative;
  min-height: 100%;
  min-width: 100%;
}

.tree-node {
  position: absolute;
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  padding: 10px;
  min-width: 150px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.tree-node:hover {
  border-color: #409eff;
  box-shadow: 0 4px 8px rgba(0,0,0,0.15);
}

.tree-node.selected {
  border-color: #409eff;
  border-width: 3px;
}

.tree-node.raw_material { border-color: #67c23a; }
.tree-node.production { border-color: #409eff; }
.tree-node.quality { border-color: #e6a23c; }
.tree-node.exception { border-color: #f56c6c; }
.tree-node.logistics { border-color: #909399; }

.node-header {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.node-header .el-icon {
  margin-right: 8px;
  color: #409eff;
}

.node-title {
  font-weight: bold;
  color: #2c3e50;
}

.node-content {
  font-size: 12px;
}

.node-description {
  color: #666;
  margin: 4px 0;
}

.node-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.info-item {
  color: #909399;
  font-size: 11px;
}

.tree-line {
  position: absolute;
  background: #409eff;
  height: 2px;
  transform-origin: left center;
}

/* 网络图样式 */
.network-view {
  height: 100%;
}

.network-svg {
  width: 100%;
  height: 100%;
}

.network-node {
  cursor: pointer;
  transition: all 0.3s ease;
}

.network-node:hover circle {
  stroke-width: 3;
  filter: brightness(1.1);
}

.network-link {
  transition: all 0.3s ease;
}

.network-link:hover {
  stroke-width: 3;
}

.node-label {
  font-size: 12px;
  font-weight: bold;
  fill: #2c3e50;
}

.node-subtitle {
  font-size: 10px;
  fill: #666;
}

/* 时间轴样式 */
.timeline-view {
  height: 100%;
  overflow-x: auto;
  overflow-y: hidden;
}

.timeline-container {
  position: relative;
  min-height: 100%;
  min-width: 100%;
  padding: 50px 20px;
}

.timeline-line {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 3px;
  background: #409eff;
  transform: translateY(-50%);
}

.timeline-event {
  position: absolute;
  cursor: pointer;
  transition: all 0.3s ease;
}

.timeline-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #409eff;
  border: 3px solid white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
  margin-bottom: 10px;
}

.timeline-dot.raw_material { background: #67c23a; }
.timeline-dot.production { background: #409eff; }
.timeline-dot.quality { background: #e6a23c; }
.timeline-dot.exception { background: #f56c6c; }
.timeline-dot.logistics { background: #909399; }

.timeline-content {
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 10px;
  min-width: 150px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.timeline-event:hover .timeline-content {
  border-color: #409eff;
  box-shadow: 0 4px 8px rgba(0,0,0,0.15);
}

.timeline-event.selected .timeline-content {
  border-color: #409eff;
  border-width: 2px;
}

.event-time {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.event-title {
  font-weight: bold;
  color: #2c3e50;
  margin-bottom: 4px;
}

.event-description {
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
}

.event-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.detail-item {
  font-size: 11px;
  color: #909399;
}

/* 图例样式 */
.graph-legend {
  position: absolute;
  bottom: 20px;
  left: 20px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 10px;
  font-size: 12px;
}

.graph-legend h4 {
  margin: 0 0 8px 0;
  font-size: 12px;
  color: #2c3e50;
}

.legend-items {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

/* 节点详情抽屉样式 */
.node-details {
  padding: 20px;
}

.node-actions {
  margin-top: 20px;
}

.node-actions h4 {
  margin: 0 0 10px 0;
  color: #2c3e50;
}

.node-actions .el-button {
  margin: 0 8px 8px 0;
}
</style>