import { useContext } from "react";
import { TableEditorContext } from "../context/TableEditorContext";

export default function useTableEditor() {
  return useContext(TableEditorContext);
}
