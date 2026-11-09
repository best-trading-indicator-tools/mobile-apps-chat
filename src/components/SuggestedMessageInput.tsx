"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type RefObject,
} from "react";
import { messageCompletion } from "@/lib/composer-suggestions";
import styles from "./SuggestedMessageInput.module.css";

type Props = Omit<
  ComponentPropsWithoutRef<"textarea">,
  "value" | "children"
> & {
  value: string;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  suggestions: readonly string[];
  blocked: boolean;
  onAccept: (message: string) => void;
};

export function SuggestedMessageInput({
  value,
  inputRef,
  suggestions,
  blocked,
  onAccept,
  className,
  ...props
}: Props) {
  const descriptionId = useId();
  const surface = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const acceptedDraft = useRef<string | null>(null);
  const [focused, setFocused] = useState(false);
  const [composing, setComposing] = useState(false);
  const [selection, setSelection] = useState({
    start: value.length,
    end: value.length,
  });
  const [dismissed, setDismissed] = useState<string | null>(null);
  const context = JSON.stringify(suggestions);
  const atEnd =
    selection.start === value.length && selection.end === value.length;
  const suggestion =
    !blocked &&
    !props.disabled &&
    !props.readOnly &&
    !composing &&
    dismissed !== context &&
    (!value || (focused && atEnd))
      ? messageCompletion(value, suggestions)
      : null;

  // Reserve space for the complete suggestion, using the same text metrics as the
  // real input. Re-measure on width changes, including mobile keyboard layouts.
  useLayoutEffect(() => {
    const input = inputRef.current;
    const box = surface.current;
    if (!input || !box) return;
    const resize = () => {
      input.style.height = "auto";
      input.style.height = `${Math.min(Math.max(input.scrollHeight, ghost.current?.scrollHeight || 0), 200)}px`;
      if (ghost.current)
        ghost.current.style.transform = `translateY(${-input.scrollTop}px)`;
    };
    resize();
    if (acceptedDraft.current === value) {
      acceptedDraft.current = null;
      input.focus({ preventScroll: true });
      input.setSelectionRange(value.length, value.length);
    }
    let width = box.clientWidth;
    let frame: number | null = null;
    const observer = new ResizeObserver(() => {
      if (box.clientWidth !== width) {
        width = box.clientWidth;
        // Changing the input height also changes the observed surface.
        if (frame === null) {
          frame = requestAnimationFrame(() => {
            frame = null;
            resize();
          });
        }
      }
    });
    observer.observe(box);
    let active = true;
    void document.fonts.ready.then(() => {
      if (active) resize();
    });
    return () => {
      active = false;
      observer.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [value, suggestion, inputRef]);

  function accept() {
    if (!suggestion) return;
    acceptedDraft.current = suggestion;
    onAccept(suggestion);
    setSelection({ start: suggestion.length, end: suggestion.length });
  }

  return (
    <div className={styles.composerInput}>
      <div ref={surface} className={styles.surface}>
        <textarea
          {...props}
          ref={inputRef}
          value={value}
          className={`${styles.input} ${className || ""}`}
          placeholder={suggestion ? "" : props.placeholder}
          aria-autocomplete={suggestion ? "inline" : props["aria-autocomplete"]}
          aria-describedby={
            [props["aria-describedby"], suggestion ? descriptionId : undefined]
              .filter(Boolean)
              .join(" ") || undefined
          }
          onChange={(event) => {
            acceptedDraft.current = null;
            setSelection({
              start: event.currentTarget.selectionStart,
              end: event.currentTarget.selectionEnd,
            });
            props.onChange?.(event);
          }}
          onSelect={(event) => {
            setSelection({
              start: event.currentTarget.selectionStart,
              end: event.currentTarget.selectionEnd,
            });
            props.onSelect?.(event);
          }}
          onFocus={(event) => {
            setFocused(true);
            setSelection({
              start: event.currentTarget.selectionStart,
              end: event.currentTarget.selectionEnd,
            });
            props.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            props.onBlur?.(event);
          }}
          onCompositionStart={(event) => {
            setComposing(true);
            props.onCompositionStart?.(event);
          }}
          onCompositionEnd={(event) => {
            setComposing(false);
            props.onCompositionEnd?.(event);
          }}
          onScroll={(event) => {
            if (ghost.current)
              ghost.current.style.transform = `translateY(${-event.currentTarget.scrollTop}px)`;
            props.onScroll?.(event);
          }}
          onKeyDown={(event) => {
            if (
              event.nativeEvent.isComposing ||
              composing ||
              event.keyCode === 229
            )
              return;
            if (
              event.key === "Escape" &&
              !blocked &&
              !props.disabled &&
              !props.readOnly &&
              dismissed !== context &&
              messageCompletion(value, suggestions)
            ) {
              event.preventDefault();
              setDismissed(context);
              return;
            }
            if (suggestion) {
              if (
                event.key === "Tab" &&
                !event.shiftKey &&
                !event.ctrlKey &&
                !event.altKey &&
                !event.metaKey &&
                event.currentTarget.selectionStart === value.length &&
                event.currentTarget.selectionEnd === value.length
              ) {
                event.preventDefault();
                accept();
                return;
              }
            }
            props.onKeyDown?.(event);
          }}
        />
        {suggestion && (
          <div ref={ghost} className={styles.ghost} aria-hidden="true">
            <span className={styles.typed}>{value}</span>
            {suggestion.slice(value.length)}
          </div>
        )}
      </div>
      {suggestion && (
        <>
          <span id={descriptionId} className="sr-only">
            Suggested message: {suggestion} Press Tab to insert it, or Escape to
            dismiss. It will not be sent.
          </span>
          <div className={styles.controls}>
            <button
              type="button"
              aria-label="Use suggested message"
              onPointerDown={(event) => event.preventDefault()}
              onClick={accept}
            >
              <span>Use suggestion</span>
              <kbd aria-hidden="true">Tab</kbd>
            </button>
            <button
              type="button"
              className={styles.dismiss}
              aria-label="Dismiss message suggestion"
              title="Dismiss suggestion (Esc)"
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => setDismissed(context)}
            >
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
              >
                <path
                  d="m4 4 8 8m0-8-8 8"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
