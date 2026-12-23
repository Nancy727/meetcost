import { useRef, useState } from 'react';
import Field from './Field.jsx';

// A list the user can add to and remove from. onChange(items, path) also says
// which part changed ("decisions.0", or "decisions" when one is removed), so
// the page can clear the errors that no longer apply.
function ItemList({ name, legend, itemName, newItem, items, onChange, renderItem }) {
  const [hasAdded, setHasAdded] = useState(false);
  const addButton = useRef(null);

  function add() {
    setHasAdded(true);
    onChange([...items, newItem], `${name}.${items.length}`);
  }

  function change(index, item) {
    onChange(items.with(index, item), `${name}.${index}`);
  }

  function remove(index) {
    onChange(items.toSpliced(index, 1), name);
    // The Remove button is gone, so move the keyboard focus somewhere useful.
    addButton.current.focus();
  }

  return (
    <fieldset>
      <legend>{legend}</legend>
      {items.map((item, index) => (
        <div className="list-item" key={index}>
          {/* Move to a new item's input, but not when the form first appears. */}
          {renderItem(item, index, (changed) => change(index, changed), hasAdded)}
          <button
            type="button"
            className="button"
            aria-label={`Remove ${itemName} ${index + 1}`}
            onClick={() => remove(index)}
          >
            Remove
          </button>
        </div>
      ))}
      <button type="button" className="button" ref={addButton} onClick={add}>
        + Add {itemName}
      </button>
    </fieldset>
  );
}

export default function OutcomeFields({ decisions, actionItems, errors, onChange }) {
  return (
    <>
      <ItemList
        name="decisions"
        legend="Decisions (optional)"
        itemName="decision"
        newItem=""
        items={decisions}
        onChange={(items, path) => onChange({ decisions: items }, path)}
        renderItem={(decision, index, change, autoFocus) => (
          <Field
            id={`decisions.${index}`}
            label={`Decision ${index + 1}`}
            error={errors[`decisions.${index}`]}
          >
            {(inputProps) => (
              <input
                {...inputProps}
                type="text"
                autoFocus={autoFocus}
                value={decision}
                onChange={(event) => change(event.target.value)}
              />
            )}
          </Field>
        )}
      />

      <ItemList
        name="actionItems"
        legend="Action items (optional)"
        itemName="action item"
        newItem={{ text: '', owner: '' }}
        items={actionItems}
        onChange={(items, path) => onChange({ actionItems: items }, path)}
        renderItem={(item, index, change, autoFocus) => (
          <>
            <Field
              id={`actionItems.${index}.text`}
              label={`Action item ${index + 1}`}
              error={errors[`actionItems.${index}.text`]}
            >
              {(inputProps) => (
                <input
                  {...inputProps}
                  type="text"
                  autoFocus={autoFocus}
                  value={item.text}
                  onChange={(event) => change({ ...item, text: event.target.value })}
                />
              )}
            </Field>
            <Field
              id={`actionItems.${index}.owner`}
              label={
                <>
                  Owner (optional)
                  <span className="visually-hidden"> for action item {index + 1}</span>
                </>
              }
              error={errors[`actionItems.${index}.owner`]}
            >
              {(inputProps) => (
                <input
                  {...inputProps}
                  type="text"
                  value={item.owner}
                  onChange={(event) => change({ ...item, owner: event.target.value })}
                />
              )}
            </Field>
          </>
        )}
      />
    </>
  );
}
