import { useEffect, useMemo, useRef, useState } from 'react';
import { Handle, Position } from 'reactflow';
import { useStore } from '../store';
import { NodeIcon } from '../nodeLibrary';

const POSITION_MAP = {
  left: Position.Left,
  right: Position.Right,
  top: Position.Top,
  bottom: Position.Bottom,
};

const getHandleOffset = (side, index, total) => {
  const offset = total <= 1 ? 50 : ((index + 1) / (total + 1)) * 100;
  return side === 'top' || side === 'bottom' ? { left: `${offset}%` } : { top: `${offset}%` };
};

export const useNodeField = (id, fieldName, initialValue) => {
  const updateNodeField = useStore((state) => state.updateNodeField);
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
    updateNodeField(id, fieldName, initialValue);
  }, [fieldName, id, initialValue, updateNodeField]);

  const setNodeValue = (nextValue) => {
    setValue(nextValue);
    updateNodeField(id, fieldName, nextValue);
  };

  return [value, setNodeValue];
};

const AutoResizeTextarea = ({ value, onChange, placeholder, minHeight = 96 }) => {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!textareaRef.current) {
      return;
    }

    textareaRef.current.style.height = '0px';
    textareaRef.current.style.height = `${Math.max(textareaRef.current.scrollHeight, minHeight)}px`;
  }, [minHeight, value]);

  return (
    <textarea
      ref={textareaRef}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      style={{ minHeight }}
    />
  );
};

export const BaseNodeField = ({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  options = [],
  helpText,
  minHeight,
}) => {
  let control = null;

  if (type === 'select') {
    control = (
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  } else if (type === 'textarea') {
    control = (
      <AutoResizeTextarea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        minHeight={minHeight}
      />
    );
  } else {
    control = (
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }

  return (
    <label className="vs-field">
      <span>{label}</span>
      {control}
      {helpText ? <small className="vs-field__help">{helpText}</small> : null}
    </label>
  );
};

export const BaseNodeMessage = ({ children, tone = 'muted' }) => (
  <p className={`vs-node__copy vs-node__copy--${tone}`}>{children}</p>
);

export const BaseNode = ({
  title,
  subtitle,
  iconType,
  tone = 'blue',
  handles = [],
  fields = [],
  children,
}) => {
  const handleTotals = useMemo(
    () =>
      handles.reduce((accumulator, handle) => {
        const side = handle.position || 'right';
        accumulator[side] = (accumulator[side] || 0) + 1;
        return accumulator;
      }, {}),
    [handles]
  );
  const handleSeen = {};

  return (
    <div className={`vs-node vs-node--${tone}`}>
      {handles.map((handle) => {
        const side = handle.position || 'right';
        const index = handleSeen[side] || 0;
        handleSeen[side] = index + 1;

        return (
          <Handle
            key={handle.id}
            className={`vs-node__handle ${handle.className || ''}`.trim()}
            id={handle.id}
            type={handle.type}
            position={POSITION_MAP[side]}
            style={{
              ...getHandleOffset(side, index, handleTotals[side]),
              ...handle.style,
            }}
          />
        );
      })}

      <div className="vs-node__header">
        <span className="vs-node__icon" aria-hidden="true">
          <NodeIcon type={iconType} />
        </span>
        <div className="vs-node__heading">
          <strong className="vs-node__title">{title}</strong>
          {subtitle ? <span className="vs-node__subtitle">{subtitle}</span> : null}
        </div>
      </div>

      <div className="vs-node__body">
        {fields.map((field) => (
          <BaseNodeField key={field.key} {...field} />
        ))}
        {children}
      </div>
    </div>
  );
};
