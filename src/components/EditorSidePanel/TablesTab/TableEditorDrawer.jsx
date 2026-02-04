import { SideSheet } from "@douyinfe/semi-ui";
import { useDiagram, useTableEditor } from "../../../hooks";
import TableInfo from "./TableInfo";

export default function TableEditorDrawer() {
  const { tables } = useDiagram();
  const { editingTableId, setEditingTableId } = useTableEditor();

  const table = tables.find((t) => t.id === editingTableId);

  if (!table) return null;

  const handleClose = () => {
    setEditingTableId(null);
  };

  const title = table.comment
    ? `${table.name} [${table.comment}]`
    : table.name;

  return (
    <SideSheet
      visible={editingTableId !== null}
      onCancel={handleClose}
      width={1000}
      title={<div className="text-lg">{title}</div>}
      style={{ paddingBottom: "16px" }}
      bodyStyle={{ padding: "16px" }}
      headerStyle={{ borderBottom: "1px solid var(--semi-color-border)" }}
    >
      <TableInfo data={table} />
    </SideSheet>
  );
}
