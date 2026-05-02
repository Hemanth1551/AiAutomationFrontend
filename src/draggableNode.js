import { useEffect, useRef, useState } from 'react';
import { NodeIcon } from './nodeLibrary';

const DRAG_THRESHOLD = 6;

export const DraggableNode = ({ type, label, tone = 'blue', iconType = type }) => {
    const dragState = useRef(null);
    const activeElementRef = useRef(null);
    const [preview, setPreview] = useState(null);

    const dispatchNodeEvent = (eventName, detail) => {
      window.dispatchEvent(new CustomEvent(eventName, { detail }));
    };

    const cleanupPointerListeners = (handlePointerMove, handlePointerUp) => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };

    useEffect(() => {
      return () => {
        activeElementRef.current?.style.removeProperty('cursor');
      };
    }, []);

    const onPointerDown = (event) => {
      if (event.button !== 0) {
        return;
      }

      event.preventDefault();
      const triggerElement = event.currentTarget;

      activeElementRef.current = triggerElement;
      triggerElement.setPointerCapture?.(event.pointerId);
      triggerElement.style.cursor = 'grabbing';

      dragState.current = {
        startX: event.clientX,
        startY: event.clientY,
        x: event.clientX,
        y: event.clientY,
        moved: false,
      };

      const handlePointerMove = (moveEvent) => {
        const current = dragState.current;
        if (!current) {
          return;
        }

        const distance = Math.hypot(
          moveEvent.clientX - current.startX,
          moveEvent.clientY - current.startY
        );
        const moved = distance > DRAG_THRESHOLD;

        dragState.current = {
          ...current,
          x: moveEvent.clientX,
          y: moveEvent.clientY,
          moved,
        };

        setPreview(
          moved
            ? {
                x: moveEvent.clientX,
                y: moveEvent.clientY,
              }
            : null
        );
      };

      const handlePointerUp = (upEvent) => {
        const current = dragState.current;
        cleanupPointerListeners(handlePointerMove, handlePointerUp);
        dragState.current = null;
        setPreview(null);
        triggerElement.releasePointerCapture?.(event.pointerId);
        triggerElement.style.removeProperty('cursor');
        activeElementRef.current = null;

        if (current?.moved) {
          dispatchNodeEvent('vectorshift-node-drop', {
            type,
            clientX: upEvent.clientX,
            clientY: upEvent.clientY,
          });
          return;
        }

        dispatchNodeEvent('vectorshift-node-add', { type });
      };

      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      window.addEventListener('pointercancel', handlePointerUp);
    };
  
    return (
      <>
        <button
          className={`draggable-node draggable-node--${tone}`}
          onPointerDown={onPointerDown}
          type="button"
        >
            <span className="draggable-node__icon" aria-hidden="true">
              <NodeIcon type={iconType} />
            </span>
            <span className="draggable-node__label">{label}</span>
        </button>
        {preview ? (
          <div
            className={`drag-preview draggable-node draggable-node--${tone}`}
            style={{ left: preview.x, top: preview.y }}
          >
            <span className="draggable-node__icon" aria-hidden="true">
              <NodeIcon type={iconType} />
            </span>
            <span className="draggable-node__label">{label}</span>
          </div>
        ) : null}
      </>
    );
  };
  
