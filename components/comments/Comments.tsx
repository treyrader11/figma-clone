// components/comments/Comments.tsx - Removed Liveblocks dependencies
"use client";

import { CommentsOverlay } from "./CommentsOverlay";

interface CommentsProps {
  canvasRef: React.MutableRefObject<HTMLCanvasElement | null>;
}

const Comments = ({ canvasRef }: CommentsProps) => {
  return <CommentsOverlay canvasRef={canvasRef} />;
};

export default Comments;
