// "use client";

// import Image from "next/image";
// import { useMemo, useState } from "react";
// import { ThreadData } from "@liveblocks/client";
// import { Thread } from "@liveblocks/react-comments";

// import { ThreadMetadata } from "@/liveblocks.config";

// type Props = {
//   thread: ThreadData<ThreadMetadata>;
//   onFocus: (threadId: string) => void;
// };

// export const PinnedThread = ({ thread, onFocus, ...props }: Props) => {
//   // Open pinned threads that have just been created
//   const startMinimized = useMemo(
//     () => Number(new Date()) - Number(new Date(thread.createdAt)) > 100,
//     [thread]
//   );

//   const [minimized, setMinimized] = useState(startMinimized);

//   /**
//    * memoize the result of this function so that it doesn't change on every render but only when the thread changes
//    * Memo is used to optimize performance and avoid unnecessary re-renders.
//    *
//    * useMemo: https://react.dev/reference/react/useMemo
//    */

//   const memoizedContent = useMemo(
//     () => (
//       <div
//         className='absolute flex cursor-pointer gap-4'
//         {...props}
//         onClick={(e: any) => {
//           onFocus(thread.id);

//           // check if click is on/in the composer
//           if (
//             e.target &&
//             e.target.classList.contains("lb-icon") &&
//             e.target.classList.contains("lb-button-icon")
//           ) {
//             return;
//           }

//           setMinimized(!minimized);
//         }}
//       >
//         <div
//           className='relative flex h-9 w-9 select-none items-center justify-center rounded-bl-full rounded-br-full rounded-tl-md rounded-tr-full bg-white shadow'
//           data-draggable={true}
//         >
//           <Image
//             src={`https://liveblocks.io/avatars/avatar-${Math.floor(Math.random() * 30)}.png`}
//             alt='Dummy Name'
//             width={28}
//             height={28}
//             draggable={false}
//             className='rounded-full'
//           />
//         </div>
//         {!minimized ? (
//           <div className='flex min-w-60 flex-col overflow-hidden rounded-lg bg-white text-sm shadow'>
//             <Thread
//               thread={thread}
//               indentCommentContent={false}
//               onKeyUp={(e) => {
//                 e.stopPropagation();
//               }}
//             />
//           </div>
//         ) : null}
//       </div>
//     ),
//     [thread.comments.length, minimized]
//   );

//   return <>{memoizedContent}</>;
// };

// components/comments/CommentThread.tsx
"use client";

import { useState } from "react";
import { Comment, commentsStorage } from "@/lib/comments";

interface CommentThreadProps {
  comment: Comment;
  onDelete: (id: string) => void;
  onResolve: (id: string) => void;
}

export const PinnedThread = ({
  comment,
  onDelete,
  onResolve,
}: CommentThreadProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment.text);

  const handleSave = () => {
    commentsStorage.updateComment(comment.id, { text: editText });
    setIsEditing(false);
  };

  return (
    <div
      className='absolute min-w-64 max-w-80 rounded-lg border bg-white p-3 shadow-lg'
      style={{
        left: comment.x,
        top: comment.y,
        zIndex: 1000,
      }}
    >
      {/* Comment Pin */}
      <div className='absolute -left-2 -top-2 h-4 w-4 rounded-full border-2 border-white bg-blue-500'></div>

      {/* Comment Header */}
      <div className='mb-2 flex items-start justify-between'>
        <div className='flex items-center gap-2'>
          <div className='flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 text-xs font-medium text-white'>
            {comment.author.charAt(0).toUpperCase()}
          </div>
          <span className='text-sm font-medium text-gray-900'>
            {comment.author}
          </span>
        </div>
        <span className='text-xs text-gray-500'>
          {new Date(comment.timestamp).toLocaleDateString()}
        </span>
      </div>

      {/* Comment Content */}
      <div className='mb-3'>
        {isEditing ? (
          <div>
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className='w-full resize-none rounded border border-gray-200 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              rows={3}
            />
            <div className='mt-2 flex gap-2'>
              <button
                onClick={handleSave}
                className='rounded bg-blue-500 px-3 py-1 text-xs text-white hover:bg-blue-600'
              >
                Save
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className='rounded bg-gray-200 px-3 py-1 text-xs text-gray-700 hover:bg-gray-300'
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className='whitespace-pre-wrap text-sm text-gray-800'>
            {comment.text}
          </p>
        )}
      </div>

      {/* Comment Actions */}
      <div className='flex gap-2 text-xs'>
        <button
          onClick={() => setIsEditing(true)}
          className='text-blue-600 hover:text-blue-800'
        >
          Edit
        </button>
        <button
          onClick={() => onResolve(comment.id)}
          className='text-green-600 hover:text-green-800'
        >
          Resolve
        </button>
        <button
          onClick={() => onDelete(comment.id)}
          className='text-red-600 hover:text-red-800'
        >
          Delete
        </button>
      </div>
    </div>
  );
};

// components/comments/CommentComposer.tsx
interface CommentComposerProps {
  x: number;
  y: number;
  onSubmit: (text: string) => void;
  onCancel: () => void;
}

export const CommentComposer = ({
  x,
  y,
  onSubmit,
  onCancel,
}: CommentComposerProps) => {
  const [text, setText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onSubmit(text.trim());
      setText("");
    }
  };

  return (
    <div
      className='absolute min-w-64 rounded-lg border bg-white p-3 shadow-lg'
      style={{
        left: x,
        top: y,
        zIndex: 1000,
      }}
    >
      {/* Comment Pin */}
      <div className='absolute -left-2 -top-2 h-4 w-4 rounded-full border-2 border-white bg-blue-500'></div>

      <form onSubmit={handleSubmit}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder='Add a comment...'
          className='w-full resize-none rounded border border-gray-200 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
          rows={3}
          autoFocus
        />
        <div className='mt-2 flex gap-2'>
          <button
            type='submit'
            disabled={!text.trim()}
            className='rounded bg-blue-500 px-3 py-1 text-xs text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-gray-300'
          >
            Post
          </button>
          <button
            type='button'
            onClick={onCancel}
            className='rounded bg-gray-200 px-3 py-1 text-xs text-gray-700 hover:bg-gray-300'
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};
