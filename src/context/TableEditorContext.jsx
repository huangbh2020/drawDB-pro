import { createContext, useState } from "react";

export const TableEditorContext = createContext({
  editingTableId: null,
  setEditingTableId: () => {},
});

export default function TableEditorContextProvider({ children }) {
  const [editingTableId, setEditingTableId] = useState(null);

  return (
    <TableEditorContext.Provider value={{ editingTableId, setEditingTableId }}>
      {children}
    </TableEditorContext.Provider>
  );
}
