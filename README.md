<div align="center">
    <img width="64" alt="drawdb logo" src="./src/assets/icon-dark.png">
    <h1>drawDB-pro</h1>
</div>

<h3 align="center">基于DrawDB基础上修改的，免费、简单、直观的数据库架构编辑器和 SQL 生成器。</h3>


<h3 align="center"><img width="700" style="border-radius:5px;" alt="demo" src="drawDB-pro.png"></h3>

DrawDB-pro 是基于DrawDB进行了一些修改的版本，DrawDB是一款强大且用户友好的数据库实体关系（DBER）编辑器，可直接在浏览器中使用。只需几次点击即可构建图表、导出 SQL 脚本、自定义编辑器等，无需创建账户。查看完整功能集[这里](https://drawdb.app/)。

## 快速开始

### 本地开发

```bash
git clone git@github.com:huangbh2020/drawDB-pro.git
cd drawdb
npm install
npm run dev
```

### 构建

```bash
git clone git@github.com:huangbh2020/drawDB-pro.git
cd drawdb
npm install
npm run build
```

### Docker 构建

```bash
docker build -t drawdb .
docker run -p 3000:80 drawdb
```

如果需要启用分享功能，请根据 `.env.sample` 设置[服务器](https://github.com/drawdb-io/drawdb-server)和环境变量。这是可选的，除非您需要分享文件。

---

## 功能改进说明

本版本在原有 drawDB 基础上进行了多项功能优化和改进，具体如下：

### 1. 表格删除二次确认

| 修改前 | 修改后 |
|--------|--------|
| 使用浏览器默认的 `confirm()` 弹窗进行删除确认 | 使用自定义 Modal 组件进行删除确认，提供更好的用户体验 |

**涉及文件：** `src/components/EditorSidePanel/TablesTab/TableInfo.jsx`

### 2. 侧边栏表名换行显示

| 修改前 | 修改后 |
|--------|--------|
| 表名过长时被截断，显示省略号 (`text-ellipsis whitespace-nowrap`) | 表名过长时自动换行显示 (`break-words`) |

**涉及文件：** `src/components/EditorSidePanel/TablesTab/TablesTab.jsx`

### 3. 画布表格显示别名

| 修改前 | 修改后 |
|--------|--------|
| 表格只显示表名 | 表格在表名下方显示"显示别名"（comment 字段），增加 24px 高度 |

**涉及文件：**
- `src/components/EditorCanvas/Table.jsx`
- `src/utils/utils.js`

### 4. 新增/导入表格默认隐藏

| 修改前 | 修改后 |
|--------|--------|
| 新增或导入的表格默认在画布上可见 | 新增或导入的表格默认设置为隐藏状态 (`hidden: true`)，需要手动拖拽到画布 |

**涉及文件：**
- `src/context/DiagramContext.jsx`
- `src/utils/importSQL/*.js` (所有 SQL 导入文件)
- `src/utils/importFrom/dbml.js`

### 5. 导入表格选择功能

| 修改前 | 修改后 |
|--------|--------|
| 导入文件时直接导入所有表格 | 导入文件后显示中间页面，列出所有表格供用户选择，已存在的表格用琥珀色标记 |

**涉及文件：**
- `src/data/constants.js` - 新增 `MODAL.SELECT_IMPORT_TABLES`
- `src/components/EditorHeader/Modal/SelectImportTables.jsx` - 新建组件
- `src/components/EditorHeader/Modal/Modal.jsx` - 导入流程修改

### 6. 侧边栏拖拽表格到画布

| 修改前 | 修改后 |
|--------|--------|
| 无法从侧边栏将表格拖拽到画布 | 可直接拖拽表名到画布指定位置，表格自动设置为可见状态 |

**涉及文件：**
- `src/components/EditorSidePanel/TablesTab/TablesTab.jsx` - 添加拖拽功能
- `src/components/EditorCanvas/Canvas.jsx` - 添加放置处理

### 7. 关联线位置修正

| 修改前 | 修改后 |
|--------|--------|
| 表格添加显示别名后，关联线位置未考虑额外高度 | 关联线计算时考虑显示别名高度 (24px)，确保连接位置正确 |

**涉及文件：**
- `src/components/EditorCanvas/Relationship.jsx`
- `src/utils/calcPath.js`
- `src/components/SimpleCanvas.jsx`

### 8. 导出图片优化

| 修改前 | 修改后 |
|--------|--------|
| 导出 PNG/JPEG/SVG 时只能导出当前可视区域的内容 | 导出时自动计算所有元素的边界，导出完整图表内容 |

**涉及文件：**
- `src/utils/utils.js` - 新增 `getDiagramBounds()` 函数
- `src/components/EditorHeader/ControlPanel.jsx` - 新增 `exportFullDiagram()` 辅助函数

### 9. 拖动画布模式按钮状态

| 修改前 | 修改后 |
|--------|--------|
| 拖动画布按钮选中状态不明显 (`bg-semi-color-primary-light-hover`) | 拖动画布按钮选中时显示蓝色背景和白色图标 (`bg-sky-500 text-white`) |

**涉及文件：** `src/components/EditorHeader/ControlPanel.jsx`

### 10. 国际化翻译

新增以下中文翻译：

| 键名 | 中文翻译 |
|------|----------|
| `delete_table` | 删除表格 |
| `delete_table_confirm` | 确认要删除表格 "{{tableName}}" 吗？此操作无法撤销。 |
| `select_tables` | 选择表格 |
| `select_tables_to_import` | 选择要导入的表格 |
| `select_all` | 全选 |
| `select_only_new` | 仅选择新表格 |
| `selected` | 已选择 |
| `fields` | 字段 |
| `already_exists` | 已存在 |
| `already_imported_mark` | 标有琥珀色边框的表格已存在于当前图表中 |
| `no_tables_selected_warning` | 请至少选择一个表格进行导入 |
| `drag_to_canvas` | 拖拽到画布 |
| `export_failed` | 导出图像失败 |

**涉及文件：**
- `src/i18n/locales/zh.js`
- `src/i18n/locales/en.js`

### 11. 表字段编辑方式优化

| 修改前 | 修改后 |
|--------|--------|
| 需要点击"更多"按钮才能展开编辑字段的其他属性 | 直接在右侧侧边栏点击字段即可展开，直接可以修改全部属性（名称、类型、默认值、注释等） |

**涉及文件：**
- `src/components/EditorSidePanel/TablesTab/TableFieldExpanded.jsx` - 新建组件
- `src/context/TableEditorContext.jsx` - 新建上下文
- `src/hooks/useTableEditor.js` - 新建 Hook
- `src/components/EditorSidePanel/TablesTab/TableInfo.jsx` - 集成展开式字段编辑

---

## 技术栈

- **前端框架**: React 18 + Vite 6
- **UI 组件库**: Semi UI (@douyinfe/semi-ui)
- **拖拽功能**: @dnd-kit
- **画布**: 自定义 SVG
- **状态管理**: React Context API
- **数据库**: IndexedDB (Dexie)
- **代码编辑器**: Monaco Editor
- **富文本编辑器**: Lexical
- **路由**: React Router v6
- **国际化**: i18next
- **样式**: Tailwind CSS v4
