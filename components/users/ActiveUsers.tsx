// components/users/ActiveUsers.tsx - Complete replacement without Liveblocks
"use client";

import { useMemo } from "react";
import { generateRandomName } from "@/lib/utils";
import Avatar from "./Avatar";

const ActiveUsers = () => {
  // Mock current user (replace with your actual auth system)
  const currentUser = useMemo(
    () => ({
      id: "current-user",
      name: "You",
    }),
    []
  );

  // Mock other users (you can connect this to a real user management system later)
  const others = useMemo(
    () => [
      // Add mock users here if you want to test the UI
      // { connectionId: "user1", name: generateRandomName() },
      // { connectionId: "user2", name: generateRandomName() },
    ],
    []
  );

  // Memoize the users display
  const memoizedUsers = useMemo(() => {
    const hasMoreUsers = others.length > 2;

    return (
      <div className='flex items-center justify-center gap-1'>
        {/* Current user */}
        {currentUser && (
          <Avatar
            name={currentUser.name}
            otherStyles='border-[3px] border-primary-green'
          />
        )}

        {/* Other users (first 2) */}
        {others.slice(0, 2).map((user, index) => (
          <Avatar
            key={user.connectionId || index}
            name={user.name || generateRandomName()}
            otherStyles='-ml-3'
          />
        ))}

        {/* Show count for additional users */}
        {hasMoreUsers && (
          <div className='z-10 -ml-3 flex h-9 w-9 items-center justify-center rounded-full bg-primary-black text-sm text-white'>
            +{others.length - 2}
          </div>
        )}

        {/* Show "+" when no other users */}
        {others.length === 0 && (
          <div className='z-10 -ml-3 flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-sm text-gray-500'>
            +
          </div>
        )}
      </div>
    );
  }, [currentUser, others]);

  return memoizedUsers;
};

export default ActiveUsers;
