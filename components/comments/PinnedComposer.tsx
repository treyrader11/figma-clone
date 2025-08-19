// // // components/comments/PinnedComposer.tsx
// // "use client";

// // import Image from "next/image";
// // import { Composer, ComposerProps } from "@liveblocks/react-comments";

// // type Props = {
// //   onComposerSubmit: ComposerProps["onComposerSubmit"];
// // };

// // const PinnedComposer = ({ onComposerSubmit, ...props }: Props) => {
// //   return (
// //     <div className='absolute flex gap-4' {...props}>
// //       <div className='relative flex h-9 w-9 select-none items-center justify-center rounded-bl-full rounded-br-full rounded-tl-md rounded-tr-full bg-white shadow'>
// //         <Image
// //           src={`https://liveblocks.io/avatars/avatar-${Math.floor(Math.random() * 30)}.png`}
// //           alt='someone'
// //           width={28}
// //           height={28}
// //           className='rounded-full'
// //         />
// //       </div>
// //       <div className='flex min-w-96 flex-col overflow-hidden rounded-lg bg-white p-2 text-sm shadow'>
// //         {/**
// //          * We're using the Composer component to create a new comment.
// //          * Liveblocks provides a Composer component that allows to
// //          * create/edit/delete comments.
// //          *
// //          * Composer: https://liveblocks.io/docs/api-reference/liveblocks-react-comments#Composer
// //          */}
// //         <Composer
// //           onComposerSubmit={onComposerSubmit}
// //           autoFocus={true}
// //           onKeyUp={(e) => {
// //             e.stopPropagation();
// //           }}
// //         />
// //       </div>
// //     </div>
// //   );
// // };

// // export default PinnedComposer;

// // components/comments/PinnedComposer.tsx
// "use client";

// import Image from "next/image";
// import { useState } from "react";

// type Props = {
//   onComposerSubmit: (comment: { body: string }) => void;
//   [key: string]: any;
// };

// const PinnedComposer = ({ onComposerSubmit, ...props }: Props) => {
//   const [comment, setComment] = useState("");

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (comment.trim()) {
//       onComposerSubmit({ body: comment });
//       setComment("");
//     }
//   };

//   return (
//     <div className='absolute flex gap-4' {...props}>
//       <div className='relative flex h-9 w-9 select-none items-center justify-center rounded-bl-full rounded-br-full rounded-tl-md rounded-tr-full bg-white shadow'>
//         <Image
//           src={`https://liveblocks.io/avatars/avatar-${Math.floor(Math.random() * 30)}.png`}
//           alt='someone'
//           width={28}
//           height={28}
//           className='rounded-full'
//         />
//       </div>
//       <div className='flex min-w-96 flex-col overflow-hidden rounded-lg bg-white p-2 text-sm shadow'>
//         <form onSubmit={handleSubmit}>
//           <textarea
//             value={comment}
//             onChange={(e) => setComment(e.target.value)}
//             placeholder='Add a comment...'
//             className='w-full resize-none rounded border border-gray-200 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
//             rows={3}
//             autoFocus
//             onKeyUp={(e) => {
//               e.stopPropagation();
//             }}
//           />
//           <div className='mt-2 flex justify-end gap-2'>
//             <button
//               type='button'
//               onClick={() => setComment("")}
//               className='px-3 py-1 text-gray-500 hover:text-gray-700'
//             >
//               Cancel
//             </button>
//             <button
//               type='submit'
//               disabled={!comment.trim()}
//               className='rounded bg-blue-500 px-3 py-1 text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-gray-300'
//             >
//               Post
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default PinnedComposer;

// components/comments/PinnedComposer.tsx - Cleaned up
"use client";

import Image from "next/image";
import { useState } from "react";

type Props = {
  onComposerSubmit: (comment: { body: string }) => void;
  [key: string]: any;
};

const PinnedComposer = ({ onComposerSubmit, ...props }: Props) => {
  const [comment, setComment] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim()) {
      onComposerSubmit({ body: comment });
      setComment("");
    }
  };

  return (
    <div className='absolute flex gap-4' {...props}>
      <div className='relative flex h-9 w-9 select-none items-center justify-center rounded-bl-full rounded-br-full rounded-tl-md rounded-tr-full bg-white shadow'>
        <Image
          src={`https://liveblocks.io/avatars/avatar-${Math.floor(Math.random() * 30)}.png`}
          alt='someone'
          width={28}
          height={28}
          className='rounded-full'
        />
      </div>
      <div className='flex min-w-96 flex-col overflow-hidden rounded-lg bg-white p-2 text-sm shadow'>
        <form onSubmit={handleSubmit}>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder='Add a comment...'
            className='w-full resize-none rounded border border-gray-200 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
            rows={3}
            autoFocus
            onKeyUp={(e) => {
              e.stopPropagation();
            }}
          />
          <div className='mt-2 flex justify-end gap-2'>
            <button
              type='button'
              onClick={() => setComment("")}
              className='px-3 py-1 text-gray-500 hover:text-gray-700'
            >
              Cancel
            </button>
            <button
              type='submit'
              disabled={!comment.trim()}
              className='rounded bg-blue-500 px-3 py-1 text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-gray-300'
            >
              Post
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PinnedComposer;
