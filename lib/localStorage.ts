// lib/localStorage.ts - Replace Liveblocks with local storage

import { useCallback, useEffect, useState } from "react";

interface CanvasObject {
  objectId: string;
  [key: string]: any;
}

class LocalCanvasStorage {
  private storageKey = "figma-canvas-objects";

  // Replace LiveMap functionality
  getCanvasObjects(): Map<string, CanvasObject> {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) return new Map();

    const parsed = JSON.parse(stored);
    return new Map(Object.entries(parsed));
  }

  // Replace syncShapeInStorage
  syncShapeInStorage(fabricObject: fabric.Object) {
    const objects = this.getCanvasObjects();
    const objectId = (fabricObject as any).objectId;

    if (objectId) {
      // Convert fabric object to plain object for storage
      const objectData = fabricObject.toObject(["objectId"]);
      objects.set(objectId, objectData);

      // Save to localStorage
      const objectsObj = Object.fromEntries(objects);
      localStorage.setItem(this.storageKey, JSON.stringify(objectsObj));
    }
  }

  // Delete object from storage
  deleteObject(objectId: string) {
    const objects = this.getCanvasObjects();
    objects.delete(objectId);

    const objectsObj = Object.fromEntries(objects);
    localStorage.setItem(this.storageKey, JSON.stringify(objectsObj));
  }

  // Clear all objects
  clearCanvas() {
    localStorage.removeItem(this.storageKey);
  }
}

export const canvasStorage = new LocalCanvasStorage();

// Hook to replace Liveblocks hooks
export const useCanvasObjects = () => {
  const [objects, setObjects] = useState<Map<string, CanvasObject>>(new Map());

  useEffect(() => {
    // Load objects on mount
    setObjects(canvasStorage.getCanvasObjects());

    // Optional: Listen for storage changes from other tabs
    const handleStorageChange = () => {
      setObjects(canvasStorage.getCanvasObjects());
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const syncShape = useCallback((fabricObject: fabric.Object) => {
    canvasStorage.syncShapeInStorage(fabricObject);
    setObjects(canvasStorage.getCanvasObjects());
  }, []);

  return { objects, syncShape };
};
