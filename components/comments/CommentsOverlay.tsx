// components/comments/CommentsOverlay.tsx
"use client";

import React from "react";
import { useComments } from "@/hooks/useComments";
import { CommentThread, CommentComposer } from "./CommentComponents";

interface CommentsOverlayProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
}

export const CommentsOverlay = ({ canvasRef }: CommentsOverlayProps) => {
  const {
    comments,
    isCommentMode,
    newCommentPosition,
    addComment,
    deleteComment,
    resolveComment,
    startNewComment,
    cancelNewComment,
  } = useComments();

  // Handle canvas clicks in comment mode
  const handleCanvasClick = (e: React.MouseEvent) => {
    if (!isCommentMode || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    startNewComment(x, y);
  };

  return (
    <>
      {/* Click overlay for comment mode */}
      {isCommentMode && (
        <div
          className='absolute inset-0 z-10 cursor-crosshair'
          onClick={handleCanvasClick}
          style={{ pointerEvents: isCommentMode ? "auto" : "none" }}
        />
      )}

      {/* Existing comments */}
      {comments.map((comment) => (
        <CommentThread
          key={comment.id}
          comment={comment}
          onDelete={deleteComment}
          onResolve={resolveComment}
        />
      ))}

      {/* New comment composer */}
      {newCommentPosition && (
        <CommentComposer
          x={newCommentPosition.x}
          y={newCommentPosition.y}
          onSubmit={(text) =>
            addComment(newCommentPosition.x, newCommentPosition.y, text)
          }
          onCancel={cancelNewComment}
        />
      )}
    </>
  );
};
