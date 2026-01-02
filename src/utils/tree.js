export const defaultProps = {
    children: 'children',
    label: 'name',
    value: 'id',
    isLeaf: 'leaf',
    emitPath: false // 用于 cascader 组件：在选中节点改变时，是否返回由该节点所在的各级菜单的值所组成的数组，若设置 false，则只返回该节点的值
}
export const handleTree = (data, id, parentId, children) => {
    if (!Array.isArray(data)) {
      console.warn('data must be an array')
      return []
    }
    const config = {
      id: id || 'id',
      parentId: parentId || 'parent_id',
      childrenList: children || 'children'
    }
  
    const childrenListMap = {}
    const nodeIds = {}
    const tree = []
  
    for (const d of data) {
        d.label=d.name;
      const parentId = d[config.parentId]
      if (childrenListMap[parentId] == null) {
        childrenListMap[parentId] = []
      }
      nodeIds[d[config.id]] = d
      childrenListMap[parentId].push(d)
    }
  
    for (const d of data) {
      const parentId = d[config.parentId]
      if (nodeIds[parentId] == null) {
        tree.push(d)
      }
    }
  
    for (const t of tree) {
      adaptToChildrenList(t)
    }
  
    function adaptToChildrenList(o) {
      if (childrenListMap[o[config.id]] !== null) {
        o[config.childrenList] = childrenListMap[o[config.id]]
      }
      if (o[config.childrenList]) {
        for (const c of o[config.childrenList]) {
          adaptToChildrenList(c)
        }
      }
    }
  
    return tree
  }