import { Checkbox, Banner, Button } from "@douyinfe/semi-ui";
import { useDiagram } from "../../../hooks";
import { useTranslation } from "react-i18next";

export default function SelectImportTables({
  importData,
  selectedTables,
  setSelectedTables,
}) {
  const { tables } = useDiagram();
  const { t } = useTranslation();

  // Get names of existing tables for comparison
  const existingTableNames = new Set(tables.map((t) => t.name));

  // Initialize selected tables if not already set
  if (selectedTables.length === 0 && importData?.tables?.length > 0) {
    // Select all tables that don't already exist by default
    const newTables = importData.tables.filter(
      (table) => !existingTableNames.has(table.name)
    );
    setSelectedTables(newTables.map((t) => t.id));
  }

  const handleToggleAll = (checked) => {
    if (checked) {
      setSelectedTables(importData.tables.map((t) => t.id));
    } else {
      setSelectedTables([]);
    }
  };

  const handleToggleTable = (tableId) => {
    setSelectedTables((prev) =>
      prev.includes(tableId)
        ? prev.filter((id) => id !== tableId)
        : [...prev, tableId]
    );
  };

  const isAllSelected =
    importData?.tables?.length > 0 &&
    selectedTables.length === importData.tables.length;

  const isSomeSelected = selectedTables.length > 0;

  const getSelectedCount = () => {
    return `${selectedTables.length} / ${importData?.tables?.length || 0}`;
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div className="font-semibold text-lg">
          {t("select_tables_to_import")}
        </div>
        <div className="text-sm text-gray-500">
          {t("selected")}: {getSelectedCount()}
        </div>
      </div>

      <div className="flex justify-between items-center mb-2 pb-2 border-b">
        <Checkbox
          checked={isAllSelected}
          indeterminate={isSomeSelected && !isAllSelected}
          onChange={handleToggleAll}
        >
          {t("select_all")}
        </Checkbox>
        <Button
          size="small"
          onClick={() => {
            // Select only new tables (not already imported)
            const newTables = importData.tables.filter(
              (table) => !existingTableNames.has(table.name)
            );
            setSelectedTables(newTables.map((t) => t.id));
          }}
        >
          {t("select_only_new")}
        </Button>
      </div>

      <div
        className="flex flex-col gap-2"
        style={{ maxHeight: "400px", overflowY: "auto" }}
      >
        {importData?.tables?.map((table) => {
          const isExisting = existingTableNames.has(table.name);
          const isSelected = selectedTables.includes(table.id);

          return (
            <div
              key={table.id}
              className={`flex items-center gap-3 p-2 rounded border ${
                isSelected
                  ? "bg-blue-50 border-blue-300"
                  : "bg-white border-gray-200"
              } ${isExisting ? "border-l-4 border-l-amber-500" : ""}`}
            >
              <Checkbox
                checked={isSelected}
                onChange={() => handleToggleTable(table.id)}
              >
                <span className="font-medium">{table.name}</span>
              </Checkbox>
              <div className="flex-1 text-sm text-gray-500">
                {table.fields.length} {t("fields")}
                {table.comment && ` • ${table.comment}`}
              </div>
              {isExisting && (
                <div className="text-xs px-2 py-1 bg-amber-100 text-amber-700 rounded">
                  {t("already_exists")}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {selectedTables.length === 0 && (
        <Banner
          type="warning"
          description={t("no_tables_selected_warning")}
          fullMode={false}
        />
      )}

      <div className="mt-4 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-l-4 border-l-amber-500 bg-gray-100"></div>
          <span>{t("already_imported_mark")}</span>
        </div>
      </div>
    </div>
  );
}
