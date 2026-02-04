import { useMemo, useState } from "react";
import { Action, ObjectType } from "../../../data/constants";
import { Input, Button, Select, InputNumber, Checkbox, TagInput } from "@douyinfe/semi-ui";
import { IconKeyStroked, IconDeleteStroked } from "@douyinfe/semi-icons";
import {
  useEnums,
  useDiagram,
  useTypes,
  useUndoRedo,
  useLayout,
} from "../../../hooks";
import { useTranslation } from "react-i18next";
import { dbToTypes } from "../../../data/datatypes";
import { databases } from "../../../data/databases";
import { DragHandle } from "../../SortableList/DragHandle";

export default function TableFieldExpanded({ data, tid, index, inherited }) {
  const { updateField, deleteField } = useDiagram();
  const { types } = useTypes();
  const { enums } = useEnums();
  const { layout } = useLayout();
  const { tables, database } = useDiagram();
  const { t } = useTranslation();
  const { setUndoStack, setRedoStack } = useUndoRedo();
  const [editField, setEditField] = useState({});
  const table = useMemo(() => tables.find((t) => t.id === tid), [tables, tid]);

  const typeInfo = dbToTypes[database][data.type] || {};

  return (
    <div className="flex gap-1 items-center py-2 border-b border-color last:border-0 hover:bg-semi-color-hover-bg">
      {/* Drag Handle */}
      <div className="w-6 flex-shrink-0">
        <DragHandle readOnly={layout.readOnly} id={data.id} />
      </div>

      {/* Field Name */}
      <div className="w-28 flex-shrink-0">
        <Input
          value={data.name}
          id={`scroll_table_${tid}_input_${index}`}
          validateStatus={data.name.trim() === "" || inherited ? "error" : "default"}
          readonly={layout.readOnly}
          placeholder={t("name")}
          className="text-sm"
          onChange={(value) => updateField(tid, data.id, { name: value })}
          onFocus={(e) => setEditField({ name: e.target.value })}
          onBlur={(e) => {
            if (e.target.value === editField.name) return;
            setUndoStack((prev) => [
              ...prev,
              {
                action: Action.EDIT,
                element: ObjectType.TABLE,
                component: "field",
                tid: tid,
                fid: data.id,
                undo: editField,
                redo: { name: e.target.value },
                message: t("edit_table", {
                  tableName: table.name,
                  extra: "[field]",
                }),
              },
            ]);
            setRedoStack([]);
          }}
        />
      </div>

      {/* Type */}
      <div className="w-28 flex-shrink-0">
        <Select
          className="w-full text-sm"
          optionList={[
            ...Object.keys(dbToTypes[database]).map((value) => ({
              label: value,
              value,
            })),
            ...types.map((type) => ({
              label: type.name.toUpperCase(),
              value: type.name.toUpperCase(),
            })),
            ...enums.map((type) => ({
              label: type.name.toUpperCase(),
              value: type.name.toUpperCase(),
            })),
          ]}
          filter
          value={data.type}
          validateStatus={data.type === "" ? "error" : "default"}
          placeholder={t("type")}
          onChange={(value) => {
            if (layout.readOnly) return;
            if (value === data.type) return;
            setUndoStack((prev) => [
              ...prev,
              {
                action: Action.EDIT,
                element: ObjectType.TABLE,
                component: "field",
                tid: tid,
                fid: data.id,
                undo: { type: data.type },
                redo: { type: value },
                message: t("edit_table", {
                  tableName: table.name,
                  extra: "[field]",
                }),
              },
            ]);
            setRedoStack([]);
            const incr = data.increment && !!dbToTypes[database][value].canIncrement;

            if (value === "ENUM" || value === "SET") {
              updateField(tid, data.id, {
                type: value,
                default: "",
                values: data.values ? [...data.values] : [],
                increment: incr,
              });
            } else if (
              dbToTypes[database][value].isSized ||
              dbToTypes[database][value].hasPrecision
            ) {
              updateField(tid, data.id, {
                type: value,
                size: dbToTypes[database][value].defaultSize,
                increment: incr,
              });
            } else if (!dbToTypes[database][value].noDefault || incr) {
              updateField(tid, data.id, {
                type: value,
                increment: incr,
                default: "",
                size: "",
                values: [],
              });
            } else if (dbToTypes[database][value].hasCheck) {
              updateField(tid, data.id, {
                type: value,
                check: "",
                increment: incr,
              });
            } else {
              updateField(tid, data.id, {
                type: value,
                increment: incr,
                size: "",
                values: [],
              });
            }
          }}
        />
      </div>

      {/* Comment - 3rd column */}
      <div className="w-24 flex-shrink-0">
        <Input
          className="text-sm"
          placeholder={t("comment")}
          value={data.comment}
          readonly={layout.readOnly}
          onChange={(value) => updateField(tid, data.id, { comment: value })}
          onFocus={(e) => setEditField({ comment: e.target.value })}
          onBlur={(e) => {
            if (e.target.value === editField.comment) return;
            setUndoStack((prev) => [
              ...prev,
              {
                action: Action.EDIT,
                element: ObjectType.TABLE,
                component: "field",
                tid: tid,
                fid: data.id,
                undo: editField,
                redo: { comment: e.target.value },
                message: t("edit_table", {
                  tableName: table.name,
                  extra: "[field]",
                }),
              },
            ]);
            setRedoStack([]);
          }}
        />
      </div>

      {/* Size - Always show input, disable when not applicable */}
      <div className="w-16 flex-shrink-0">
        {data.type === "ENUM" || data.type === "SET" ? (
          <TagInput
            separator={[",", ", ", " ,"]}
            value={data.values}
            validateStatus={!data.values || data.values.length === 0 ? "error" : "default"}
            addOnBlur
            className="text-sm"
            placeholder={t("values")}
            disabled={!data.type || (data.type !== "ENUM" && data.type !== "SET")}
            onChange={(v) => {
              if (layout.readOnly) return;
              updateField(tid, data.id, { values: v });
            }}
            onFocus={() => setEditField({ values: data.values })}
            onBlur={() => {
              if (JSON.stringify(editField.values) === JSON.stringify(data.values))
                return;
              setUndoStack((prev) => [
                ...prev,
                {
                  action: Action.EDIT,
                  element: ObjectType.TABLE,
                  component: "field",
                  tid: tid,
                  fid: data.id,
                  undo: editField,
                  redo: { values: data.values },
                  message: t("edit_table", {
                    tableName: table.name,
                    extra: "[field]",
                  }),
                },
              ]);
              setRedoStack([]);
            }}
          />
        ) : typeInfo.hasPrecision ? (
          <Input
            className="text-sm"
            placeholder={t("precision")}
            validateStatus={!data.size || /^\d+,\s*\d+$|^$/.test(data.size) ? "default" : "error"}
            readonly={layout.readOnly}
            disabled={!typeInfo.hasPrecision}
            value={data.size}
            onChange={(value) => updateField(tid, data.id, { size: value })}
            onFocus={(e) => setEditField({ size: e.target.value })}
            onBlur={(e) => {
              if (e.target.value === editField.size) return;
              setUndoStack((prev) => [
                ...prev,
                {
                  action: Action.EDIT,
                  element: ObjectType.TABLE,
                  component: "field",
                  tid: tid,
                  fid: data.id,
                  undo: editField,
                  redo: { size: e.target.value },
                  message: t("edit_table", {
                    tableName: table.name,
                    extra: "[field]",
                  }),
                },
              ]);
              setRedoStack([]);
            }}
          />
        ) : (
          <InputNumber
            className="w-full text-sm"
            placeholder={t("size")}
            value={data.size}
            readonly={layout.readOnly}
            disabled={!typeInfo.isSized}
            onChange={(value) => updateField(tid, data.id, { size: value })}
            onFocus={(e) => setEditField({ size: e.target.value })}
            onBlur={(e) => {
              if (e.target.value === editField.size) return;
              setUndoStack((prev) => [
                ...prev,
                {
                  action: Action.EDIT,
                  element: ObjectType.TABLE,
                  component: "field",
                  tid: tid,
                  fid: data.id,
                  undo: editField,
                  redo: { size: e.target.value },
                  message: t("edit_table", {
                    tableName: table.name,
                    extra: "[field]",
                  }),
                },
              ]);
              setRedoStack([]);
            }}
          />
        )}
      </div>

      {/* Default Value */}
      <div className="w-24 flex-shrink-0">
        <Input
          className="text-sm"
          placeholder={t("default")}
          value={data.default}
          readonly={layout.readOnly}
          disabled={typeInfo.noDefault || data.increment || (data.type === "ENUM" || data.type === "SET")}
          onChange={(value) => updateField(tid, data.id, { default: value })}
          onFocus={(e) => setEditField({ default: e.target.value })}
          onBlur={(e) => {
            if (e.target.value === editField.default) return;
            setUndoStack((prev) => [
              ...prev,
              {
                action: Action.EDIT,
                element: ObjectType.TABLE,
                component: "field",
                tid: tid,
                fid: data.id,
                undo: editField,
                redo: { default: e.target.value },
                message: t("edit_table", {
                  tableName: table.name,
                  extra: "[field]",
                }),
              },
            ]);
            setRedoStack([]);
          }}
        />
      </div>

      {/* Checkboxes - Fixed width for alignment */}
      <div className="flex gap-1 flex-shrink-0">
        {/* Nullable */}
        <div className="w-8 flex justify-center">
          <Button
            title={t("nullable")}
            type={data.notNull ? "tertiary" : "primary"}
            theme={data.notNull ? "light" : "solid"}
            size="small"
            onClick={() => {
              if (layout.readOnly) return;
              setUndoStack((prev) => [
                ...prev,
                {
                  action: Action.EDIT,
                  element: ObjectType.TABLE,
                  component: "field",
                  tid: tid,
                  fid: data.id,
                  undo: { notNull: data.notNull },
                  redo: { notNull: !data.notNull },
                  message: t("edit_table", {
                    tableName: table.name,
                    extra: "[field]",
                  }),
                },
              ]);
              setRedoStack([]);
              updateField(tid, data.id, { notNull: !data.notNull });
            }}
          >
            ?
          </Button>
        </div>

        {/* Primary */}
        <div className="w-8 flex justify-center">
          <Button
            title={t("primary")}
            theme={data.primary ? "solid" : "light"}
            type={data.primary ? "primary" : "tertiary"}
            size="small"
            icon={<IconKeyStroked />}
            onClick={() => {
              if (layout.readOnly) return;
              setUndoStack((prev) => [
                ...prev,
                {
                  action: Action.EDIT,
                  element: ObjectType.TABLE,
                  component: "field",
                  tid: tid,
                  fid: data.id,
                  undo: { primary: data.primary },
                  redo: { primary: !data.primary },
                  message: t("edit_table", {
                    tableName: table.name,
                    extra: "[field]",
                  }),
                },
              ]);
              setRedoStack([]);
              updateField(tid, data.id, { primary: !data.primary });
            }}
          />
        </div>

        {/* Unique */}
        <div className="w-8 flex justify-center">
          <Checkbox
            value="unique"
            checked={data.unique}
            disabled={layout.readOnly}
            onChange={(checkedValues) => {
              setUndoStack((prev) => [
                ...prev,
                {
                  action: Action.EDIT,
                  element: ObjectType.TABLE,
                  component: "field",
                  tid: tid,
                  fid: data.id,
                  undo: { unique: !data.unique },
                  redo: { unique: checkedValues.target.checked },
                },
              ]);
              setRedoStack([]);
              updateField(tid, data.id, {
                unique: checkedValues.target.checked,
              });
            }}
          />
        </div>

        {/* Autoincrement */}
        <div className="w-8 flex justify-center">
          <Checkbox
            value="increment"
            checked={data.increment}
            disabled={data.isArray || layout.readOnly || !typeInfo.canIncrement}
            onChange={(checkedValues) => {
              setUndoStack((prev) => [
                ...prev,
                {
                  action: Action.EDIT,
                  element: ObjectType.TABLE,
                  component: "field",
                  tid: tid,
                  fid: data.id,
                  undo: { increment: !data.increment },
                  redo: { increment: checkedValues.target.checked },
                  message: t("edit_table", {
                    tableName: table.name,
                    extra: "[field]",
                  }),
                },
              ]);
              setRedoStack([]);
              updateField(tid, data.id, {
                increment: !data.increment,
                check: data.increment ? data.check : "",
              });
            }}
          />
        </div>

        {/* Array (PostgreSQL) */}
        <div className="w-8 flex justify-center">
          <Checkbox
            value="isArray"
            checked={data.isArray}
            disabled={layout.readOnly || !databases[database].hasArrays}
            onChange={(checkedValues) => {
              setUndoStack((prev) => [
                ...prev,
                {
                  action: Action.EDIT,
                  element: ObjectType.TABLE,
                  component: "field",
                  tid: tid,
                  fid: data.id,
                  undo: { isArray: !data.isArray },
                  redo: { isArray: checkedValues.target.checked },
                },
              ]);
              setRedoStack([]);
              updateField(tid, data.id, {
                isArray: checkedValues.target.checked,
                increment: data.isArray ? data.increment : false,
              });
            }}
          />
        </div>

        {/* Unsigned (MySQL/MariaDB) */}
        <div className="w-8 flex justify-center">
          <Checkbox
            value="unsigned"
            checked={data.unsigned}
            disabled={layout.readOnly || !databases[database].hasUnsignedTypes || !typeInfo.signed}
            onChange={(checkedValues) => {
              setUndoStack((prev) => [
                ...prev,
                {
                  action: Action.EDIT,
                  element: ObjectType.TABLE,
                  component: "field",
                  tid: tid,
                  fid: data.id,
                  undo: { unsigned: !data.unsigned },
                  redo: { unsigned: checkedValues.target.checked },
                },
              ]);
              setRedoStack([]);
              updateField(tid, data.id, {
                unsigned: checkedValues.target.checked,
              });
            }}
          />
        </div>

      </div>

      {/* Delete Button */}
      <div className="w-8 flex-shrink-0">
        <Button
          type="danger"
          theme="light"
          size="small"
          icon={<IconDeleteStroked />}
          disabled={layout.readOnly}
          onClick={() => deleteField(data, tid)}
        />
      </div>
    </div>
  );
}
