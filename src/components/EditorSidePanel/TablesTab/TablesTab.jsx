import { Button } from "@douyinfe/semi-ui";
import {
  IconEyeOpened,
  IconEyeClosed,
  IconEdit,
} from "@douyinfe/semi-icons";
import { IconPlus } from "@douyinfe/semi-icons";
import {
  useDiagram,
  useSaveState,
  useLayout,
  useUndoRedo,
  useTableEditor,
} from "../../../hooks";
import { Action, ObjectType, State } from "../../../data/constants";
import { useTranslation } from "react-i18next";
import { DragHandle } from "../../SortableList/DragHandle";
import { SortableList } from "../../SortableList/SortableList";
import SearchBar from "./SearchBar";
import Empty from "../Empty";

export default function TablesTab() {
  const { tables, addTable, setTables } = useDiagram();
  const { t } = useTranslation();
  const { layout } = useLayout();
  const { setSaveState } = useSaveState();

  return (
    <>
      <div className="flex gap-2">
        <SearchBar tables={tables} />
        <div>
          <Button
            block
            icon={<IconPlus />}
            onClick={() => addTable()}
            disabled={layout.readOnly}
          >
            {t("add_table")}
          </Button>
        </div>
      </div>
      {tables.length === 0 ? (
        <Empty title={t("no_tables")} text={t("no_tables_text")} />
      ) : (
        <div className="flex flex-col gap-1 mt-2">
          <SortableList
            keyPrefix="tables-tab"
            items={tables}
            onChange={(newTables) => setTables(newTables)}
            afterChange={() => setSaveState(State.SAVING)}
            renderItem={(item) => <TableListItem table={item} />}
          />
        </div>
      )}
    </>
  );
}

function TableListItem({ table }) {
  const { layout } = useLayout();
  const { updateTable } = useDiagram();
  const { setUndoStack, setRedoStack } = useUndoRedo();
  const { setEditingTableId } = useTableEditor();
  const { t } = useTranslation();

  const toggleTableVisibility = (e) => {
    e.stopPropagation();
    setUndoStack((prev) => [
      ...prev,
      {
        action: Action.EDIT,
        element: ObjectType.TABLE,
        component: "self",
        tid: table.id,
        undo: { hidden: table.hidden },
        redo: { hidden: !table.hidden },
        message: t("edit_table", {
          tableName: table.name,
          extra: "[hidden]",
        }),
      },
    ]);
    setRedoStack([]);
    updateTable(table.id, { hidden: !table.hidden });
  };

  const openEditor = () => {
    setEditingTableId(table.id);
  };

  const handleDragStart = (e) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("application/json", JSON.stringify({
      type: "table",
      id: table.id,
    }));
  };

  return (
    <div
      id={`scroll_table_${table.id}`}
      className="relative flex items-center gap-2 p-2 hover:bg-semi-color-hover-bg rounded group"
      onDoubleClick={openEditor}
    >
      <div
        className="w-1 h-full absolute top-0 left-0 bottom-0 rounded-l"
        style={{ backgroundColor: table.color }}
      />
      <DragHandle readOnly={layout.readOnly} id={table.id} />
      <div
        className="flex-1 overflow-hidden cursor-grab active:cursor-grabbing break-words"
        draggable
        onDragStart={handleDragStart}
        title={t("drag_to_canvas")}
      >
        {table.name}
        {table.comment && ` [${table.comment}]`}
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          size="small"
          theme="borderless"
          type="tertiary"
          onClick={openEditor}
          icon={<IconEdit />}
          style={{ padding: "4px" }}
        />
        <Button
          size="small"
          theme="borderless"
          type="tertiary"
          onClick={toggleTableVisibility}
          icon={table.hidden ? <IconEyeClosed /> : <IconEyeOpened />}
          style={{ padding: "4px" }}
        />
      </div>
    </div>
  );
}
