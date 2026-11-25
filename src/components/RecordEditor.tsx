import { useState, type FormEvent } from "react";
import { Check, LoaderCircle, Pencil, Plus, X } from "lucide-react";
import type { RecordField } from "../lib/record-fields";

type RecordEditorProps = {
  title: string;
  fields: RecordField[];
  record: Record<string, unknown> | null;
  defaults?: Record<string, unknown>;
  onClose: () => void;
  onSave: (values: Record<string, unknown>) => Promise<void>;
};

function displayValue(value: unknown) {
  return value === null || value === undefined ? "" : String(value);
}

function errorText(error: unknown) {
  return error instanceof Error ? error.message : "Não foi possível salvar o registro.";
}

export function RecordEditor({ title, fields, record, defaults, onClose, onSave }: RecordEditorProps) {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(
    fields.map(({ key }) => [key, displayValue(record?.[key] ?? defaults?.[key])]),
  ));
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    const payload: Record<string, unknown> = {};

    for (const field of fields) {
      const rawValue = values[field.key] ?? "";
      const value = rawValue.trim();
      if (!value) {
        payload[field.key] = null;
      } else if (field.type === "number") {
        const numericValue = Number(value);
        if (!Number.isFinite(numericValue)) {
          setErrorMessage(`Informe um número válido para ${field.key}.`);
          return;
        }
        payload[field.key] = numericValue;
      } else if (field.type === "boolean") {
        payload[field.key] = value === "true";
      } else {
        payload[field.key] = rawValue;
      }
    }

    setIsSaving(true);
    try {
      await onSave(payload);
    } catch (error: unknown) {
      setErrorMessage(errorText(error));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !isSaving) onClose();
    }}>
      <section className="modal record-editor" role="dialog" aria-modal="true" aria-labelledby="record-editor-title">
        <div className="modal-heading">
          <div>
            <span className="modal-icon">{record ? <Pencil size={18} /> : <Plus size={18} />}</span>
            <div><h2 id="record-editor-title">{title}</h2><p>{record ? "Edite os campos definidos no DDL." : "Preencha os campos definidos no DDL."}</p></div>
          </div>
          <button type="button" className="icon-button" aria-label="Fechar formulário" onClick={onClose} disabled={isSaving}><X size={17} /></button>
        </div>
        <form onSubmit={(event) => void submit(event)}>
          <div className="record-editor-fields">
            {fields.map((field) => (
              <label className="form-field" key={field.key}>
                {field.key.toUpperCase()}
                {field.type === "boolean" ? (
                  <select
                    value={values[field.key] ?? ""}
                    onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
                  >
                    <option value="">Não informado</option>
                    <option value="true">Sim</option>
                    <option value="false">Não</option>
                  </select>
                ) : (
                  <input
                    type={field.type}
                    step={field.type === "number" ? field.step : undefined}
                    maxLength={field.type === "text" ? field.maxLength : undefined}
                    value={values[field.key] ?? ""}
                    onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
                  />
                )}
              </label>
            ))}
          </div>
          {errorMessage && <p className="form-error" role="alert">{errorMessage}</p>}
          <div className="modal-actions">
            <button type="button" className="button button--secondary" onClick={onClose} disabled={isSaving}>Cancelar</button>
            <button type="submit" className="button button--primary" disabled={isSaving}>
              {isSaving ? <LoaderCircle size={15} className="spinner" /> : <Check size={15} />}
              {isSaving ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
