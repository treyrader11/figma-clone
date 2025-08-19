// hooks/useComments.ts
import { useState, useEffect } from "react";
import { Comment, commentsStorage } from "@/lib/comments";

export const useComments = () => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [isCommentMode, setIsCommentMode] = useState(false);
  const [newCommentPosition, setNewCommentPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    loadComments();
  }, []);

  const loadComments = () => {
    const loadedComments = commentsStorage
      .getComments()
      .filter((c) => !c.resolved);
    setComments(loadedComments);
  };

  const addComment = (
    x: number,
    y: number,
    text: string,
    author: string = "You"
  ) => {
    const newComment = commentsStorage.addComment({
      x,
      y,
      text,
      author,
      resolved: false,
    });
    setComments((prev) => [...prev, newComment]);
    setNewCommentPosition(null);
    setIsCommentMode(false);
  };

  const deleteComment = (id: string) => {
    commentsStorage.deleteComment(id);
    setComments((prev) => prev.filter((c) => c.id !== id));
  };

  const resolveComment = (id: string) => {
    commentsStorage.resolveComment(id);
    setComments((prev) => prev.filter((c) => c.id !== id));
  };

  const startNewComment = (x: number, y: number) => {
    setNewCommentPosition({ x, y });
  };

  const cancelNewComment = () => {
    setNewCommentPosition(null);
    setIsCommentMode(false);
  };

  return {
    comments,
    isCommentMode,
    newCommentPosition,
    setIsCommentMode,
    addComment,
    deleteComment,
    resolveComment,
    startNewComment,
    cancelNewComment,
    loadComments,
  };
};

// Update your main App.tsx to include comments
// Add this to your handleActiveElement function:

/*
case "comments":
  setIsCommentMode(!isCommentMode);
  break;
*/
