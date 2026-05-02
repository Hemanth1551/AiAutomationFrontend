import { act, fireEvent, render, screen } from '@testing-library/react';
import { DraggableNode } from './draggableNode';

describe('DraggableNode', () => {
  let listeners;
  let addEventListenerSpy;
  let removeEventListenerSpy;
  let dispatchEventSpy;

  beforeEach(() => {
    listeners = {};
    window.PointerEvent = window.PointerEvent || MouseEvent;
    addEventListenerSpy = jest.spyOn(window, 'addEventListener').mockImplementation((type, handler) => {
      listeners[type] = handler;
    });
    removeEventListenerSpy = jest
      .spyOn(window, 'removeEventListener')
      .mockImplementation((type, handler) => {
        if (listeners[type] === handler) {
          delete listeners[type];
        }
      });
    dispatchEventSpy = jest.spyOn(window, 'dispatchEvent');
  });

  afterEach(() => {
    addEventListenerSpy.mockRestore();
    removeEventListenerSpy.mockRestore();
    dispatchEventSpy.mockRestore();
  });

  it('dispatches a click-to-add event without crashing on pointer up', () => {
    render(<DraggableNode type="customInput" label="Input" />);

    const button = screen.getByRole('button', { name: 'Input' });
    fireEvent.pointerDown(button, {
      button: 0,
      pointerId: 1,
      clientX: 20,
      clientY: 24,
    });

    expect(() =>
      act(() => {
        listeners.pointerup({ clientX: 20, clientY: 24 });
      })
    ).not.toThrow();

    expect(dispatchEventSpy).toHaveBeenCalledTimes(1);
    expect(dispatchEventSpy.mock.calls[0][0].type).toBe('vectorshift-node-add');
    expect(dispatchEventSpy.mock.calls[0][0].detail).toEqual({ type: 'customInput' });
  });

  it('dispatches a drop event after dragging past the threshold', () => {
    render(<DraggableNode type="llm" label="LLM" />);

    const button = screen.getByRole('button', { name: 'LLM' });
    fireEvent.pointerDown(button, {
      button: 0,
      pointerId: 2,
      clientX: 30,
      clientY: 30,
    });
    act(() => {
      listeners.pointermove({ clientX: 52, clientY: 54 });
      listeners.pointerup({ clientX: 52, clientY: 54 });
    });

    expect(dispatchEventSpy).toHaveBeenCalledTimes(1);
    expect(dispatchEventSpy.mock.calls[0][0].type).toBe('vectorshift-node-drop');
    expect(dispatchEventSpy.mock.calls[0][0].detail).toEqual({
      type: 'llm',
      clientX: 52,
      clientY: 54,
    });
  });
});
