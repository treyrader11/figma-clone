// // app/Room.tsx
// "use client";

// import { LiveMap } from "@liveblocks/client";
// import { ClientSideSuspense } from "@liveblocks/react";

// import Loader from "@/components/Loader";
// import { RoomProvider } from "@/liveblocks.config";

// const Room = ({ children }: { children: React.ReactNode }) => {
//   return (
//     <RoomProvider
//       id='fig-room'
//       /**
//        * initialPresence is used to initialize the presence of the current
//        * user in the room.
//        *
//        * initialPresence: https://liveblocks.io/docs/api-reference/liveblocks-react#RoomProvider
//        */
//       initialPresence={{ cursor: null, cursorColor: null, editingText: null }}
//       /**
//        * initialStorage is used to initialize the storage of the room.
//        *
//        * initialStorage: https://liveblocks.io/docs/api-reference/liveblocks-react#RoomProvider
//        */
//       initialStorage={{
//         /**
//          * We're using a LiveMap to store the canvas objects
//          *
//          * LiveMap: https://liveblocks.io/docs/api-reference/liveblocks-client#LiveMap
//          */
//         canvasObjects: new LiveMap(),
//       }}
//     >
//       <ClientSideSuspense fallback={<Loader />}>
//         {() => children}
//       </ClientSideSuspense>
//     </RoomProvider>
//   );
// };

// export default Room;

// app/Room.tsx - Simplified version without Liveblocks
"use client";

import { Suspense } from "react";
import Loader from "@/components/Loader";

const Room = ({ children }: { children: React.ReactNode }) => {
  return <Suspense fallback={<Loader />}>{children}</Suspense>;
};

export default Room;
