// components/Live.tsx - Complete replacement without Liveblocks
"use client";

import { useCallback, useEffect, useState } from "react";
import { shortcuts } from "@/constants";
import { CommentsOverlay } from "./comments/CommentsOverlay";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "./ui/context-menu";

type Props = {
  canvasRef: React.MutableRefObject<HTMLCanvasElement | null>;
  undo: () => void;
  redo: () => void;
};

// Simple cursor state management without Liveblocks
enum CursorMode {
  Hidden = "Hidden",
  Chat = "Chat",
  Reaction = "Reaction",
  ReactionSelector = "ReactionSelector",
}

type CursorState = {
  mode: CursorMode;
  message?: string;
  reaction?: string;
  isPressed?: boolean;
};

const Live = ({ canvasRef, undo, redo }: Props) => {
  // Local cursor state (no real-time collaboration)
  const [cursorState, setCursorState] = useState<CursorState>({
    mode: CursorMode.Hidden,
  });

  // Local cursor position
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);

  // Listen to keyboard events for shortcuts
  useEffect(() => {
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "/") {
        setCursorState({
          mode: CursorMode.Chat,
          message: "",
        });
      } else if (e.key === "Escape") {
        setCursorState({ mode: CursorMode.Hidden });
      } else if (e.key === "e") {
        setCursorState({ mode: CursorMode.ReactionSelector });
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/") {
        e.preventDefault();
      }
    };

    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  // Handle mouse events
  const handlePointerMove = useCallback(
    (event: React.PointerEvent) => {
      event.preventDefault();

      if (cursorState.mode !== CursorMode.ReactionSelector) {
        const x = event.clientX - event.currentTarget.getBoundingClientRect().x;
        const y = event.clientY - event.currentTarget.getBoundingClientRect().y;

        setCursor({ x, y });
      }
    },
    [cursorState.mode]
  );

  const handlePointerLeave = useCallback(() => {
    setCursorState({ mode: CursorMode.Hidden });
    setCursor(null);
  }, []);

  const handlePointerDown = useCallback(
    (event: React.PointerEvent) => {
      const x = event.clientX - event.currentTarget.getBoundingClientRect().x;
      const y = event.clientY - event.currentTarget.getBoundingClientRect().y;

      setCursor({ x, y });

      if (cursorState.mode === CursorMode.Reaction) {
        setCursorState((state) => ({ ...state, isPressed: true }));
      }
    },
    [cursorState.mode]
  );

  const handlePointerUp = useCallback(() => {
    if (cursorState.mode === CursorMode.Reaction) {
      setCursorState((state) => ({ ...state, isPressed: false }));
    }
  }, [cursorState.mode]);

  // Handle context menu actions
  const handleContextMenuClick = useCallback(
    (key: string) => {
      switch (key) {
        case "Chat":
          setCursorState({
            mode: CursorMode.Chat,
            message: "",
          });
          break;

        case "Reactions":
          setCursorState({ mode: CursorMode.ReactionSelector });
          break;

        case "Undo":
          undo();
          break;

        case "Redo":
          redo();
          break;

        default:
          break;
      }
    },
    [undo, redo]
  );

  return (
    <ContextMenu>
      <ContextMenuTrigger
        className='relative flex h-full w-full flex-1 items-center justify-center'
        id='canvas'
        style={{
          cursor: cursorState.mode === CursorMode.Chat ? "none" : "auto",
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <canvas ref={canvasRef} />

        {/* Comments overlay */}
        <CommentsOverlay canvasRef={canvasRef} />

        {/* Chat cursor indicator (simplified) */}
        {cursor && cursorState.mode === CursorMode.Chat && (
          <div
            className='pointer-events-none absolute'
            style={{
              left: cursor.x,
              top: cursor.y,
            }}
          >
            <div className='rounded bg-blue-500 px-2 py-1 text-sm text-white'>
              Press / to chat
            </div>
          </div>
        )}

        {/* Reaction selector (simplified) */}
        {cursorState.mode === CursorMode.ReactionSelector && (
          <div className='absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transform'>
            <div className='flex gap-2 rounded-lg bg-white p-2 shadow-lg'>
              {["👍", "❤️", "😂", "😮", "😢", "😡"].map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => {
                    setCursorState({
                      mode: CursorMode.Reaction,
                      reaction: emoji,
                    });
                  }}
                  className='rounded p-2 text-2xl hover:bg-gray-100'
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}
      </ContextMenuTrigger>

      <ContextMenuContent className='right-menu-content'>
        {shortcuts.map((item) => (
          <ContextMenuItem
            key={item.key}
            className='right-menu-item'
            onClick={() => handleContextMenuClick(item.name)}
          >
            <p>{item.name}</p>
            <p className='text-xs text-primary-grey-300'>{item.shortcut}</p>
          </ContextMenuItem>
        ))}
      </ContextMenuContent>
    </ContextMenu>
  );
};

export default Live;
