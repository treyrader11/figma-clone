// App.tsx
"use client";

import { fabric } from "fabric";
import { useEffect, useRef, useState, useCallback } from "react";

import {
  handleCanvaseMouseMove,
  handleCanvasMouseDown,
  handleCanvasMouseUp,
  handleCanvasObjectModified,
  handleCanvasObjectMoving,
  handleCanvasObjectScaling,
  handleCanvasSelectionCreated,
  handleCanvasZoom,
  handlePathCreated,
  handleResize,
  initializeFabric,
  renderCanvas,
} from "@/lib/canvas";
import { handleDelete, handleKeyDown } from "@/lib/key-events";
import { LeftSidebar, Live, Navbar, RightSidebar } from "@/components/index";
import { handleImageUpload } from "@/lib/shapes";
import { defaultNavElement } from "@/constants";
import { ActiveElement, Attributes } from "@/types/type";
import { canvasStorage } from "@/lib/localStorage";

const Home = () => {
  // Local state for undo/redo functionality
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Canvas objects state (replaces useStorage)
  const [canvasObjects, setCanvasObjects] = useState<Map<string, any>>(
    new Map()
  );

  // Track if we should save to history (prevent infinite loops)
  const shouldSaveHistory = useRef(true);

  /**
   * canvasRef is a reference to the canvas element that we'll use to initialize
   * the fabric canvas.
   *
   * fabricRef is a reference to the fabric canvas that we use to perform
   * operations on the canvas. It's a copy of the created canvas so we can use
   * it outside the canvas event listeners.
   */
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<fabric.Canvas | null>(null);

  /**
   * isDrawing is a boolean that tells us if the user is drawing on the canvas.
   * We use this to determine if the user is drawing or not
   * i.e., if the freeform drawing mode is on or not.
   */
  const isDrawing = useRef(false);

  /**
   * shapeRef is a reference to the shape that the user is currently drawing.
   * We use this to update the shape's properties when the user is
   * drawing/creating shape
   */
  const shapeRef = useRef<fabric.Object | null>(null);

  /**
   * selectedShapeRef is a reference to the shape that the user has selected.
   * For example, if the user has selected the rectangle shape, then this will
   * be set to "rectangle".
   */
  const selectedShapeRef = useRef<string | null>(null);

  /**
   * activeObjectRef is a reference to the active/selected object in the canvas
   */
  const activeObjectRef = useRef<fabric.Object | null>(null);
  const isEditingRef = useRef(false);

  /**
   * imageInputRef is a reference to the input element that we use to upload
   * an image to the canvas.
   */
  const imageInputRef = useRef<HTMLInputElement>(null);

  /**
   * activeElement is an object that contains the name, value and icon of the
   * active element in the navbar.
   */
  const [activeElement, setActiveElement] = useState<ActiveElement>({
    name: "",
    value: "",
    icon: "",
  });

  /**
   * elementAttributes is an object that contains the attributes of the selected
   * element in the canvas.
   */
  const [elementAttributes, setElementAttributes] = useState<Attributes>({
    width: "",
    height: "",
    fontSize: "",
    fontFamily: "",
    fontWeight: "",
    fill: "#aabbcc",
    stroke: "#aabbcc",
  });

  // Load canvas objects from localStorage on mount
  useEffect(() => {
    const loadedObjects = canvasStorage.getCanvasObjects();
    setCanvasObjects(loadedObjects);
  }, []);

  // Save current state to history for undo/redo - FIXED to prevent infinite loops
  const saveToHistory = useCallback(() => {
    if (!fabricRef.current || !shouldSaveHistory.current) return;

    const canvasState = JSON.stringify(fabricRef.current.toJSON(["objectId"]));

    // Prevent infinite loops by temporarily disabling history saving
    shouldSaveHistory.current = false;

    setHistory((prev) => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(canvasState);
      return newHistory.slice(-50); // Keep only last 50 states
    });

    setHistoryIndex((prev) => Math.min(prev + 1, 49));

    // Re-enable history saving after a short delay
    setTimeout(() => {
      shouldSaveHistory.current = true;
    }, 100);
  }, [historyIndex]);

  // Undo functionality (replaces useUndo)
  const undo = useCallback(() => {
    if (historyIndex <= 0) return;

    shouldSaveHistory.current = false; // Prevent saving during undo

    const prevState = history[historyIndex - 1];
    if (prevState && fabricRef.current) {
      fabricRef.current.loadFromJSON(prevState, () => {
        fabricRef.current?.renderAll();
        setHistoryIndex((prev) => prev - 1);

        // Re-enable history saving
        setTimeout(() => {
          shouldSaveHistory.current = true;
        }, 100);
      });
    }
  }, [history, historyIndex]);

  // Redo functionality (replaces useRedo)
  const redo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;

    shouldSaveHistory.current = false; // Prevent saving during redo

    const nextState = history[historyIndex + 1];
    if (nextState && fabricRef.current) {
      fabricRef.current.loadFromJSON(nextState, () => {
        fabricRef.current?.renderAll();
        setHistoryIndex((prev) => prev + 1);

        // Re-enable history saving
        setTimeout(() => {
          shouldSaveHistory.current = true;
        }, 100);
      });
    }
  }, [history, historyIndex]);

  /**
   * deleteShapeFromStorage deletes a shape from localStorage
   * (replaces useMutation for deleteShapeFromStorage)
   */
  const deleteShapeFromStorage = useCallback((shapeId: string) => {
    canvasStorage.deleteObject(shapeId);
    const updatedObjects = canvasStorage.getCanvasObjects();
    setCanvasObjects(updatedObjects);
  }, []);

  /**
   * deleteAllShapes deletes all shapes from localStorage
   * (replaces useMutation for deleteAllShapes)
   */
  const deleteAllShapes = useCallback(() => {
    canvasStorage.clearCanvas();
    setCanvasObjects(new Map());
    return true;
  }, []);

  /**
   * syncShapeInStorage syncs the shape in localStorage
   * (replaces useMutation for syncShapeInStorage)
   */
  const syncShapeInStorage = useCallback((object: fabric.Object) => {
    if (!object) return;

    canvasStorage.syncShapeInStorage(object);
    const updatedObjects = canvasStorage.getCanvasObjects();
    setCanvasObjects(updatedObjects);
  }, []);

  /**
   * Set the active element in the navbar and perform the action based
   * on the selected element.
   */
  const handleActiveElement = useCallback(
    (elem: ActiveElement) => {
      setActiveElement(elem);

      switch (elem?.value) {
        // delete all the shapes from the canvas
        case "reset":
          // clear the storage
          deleteAllShapes();
          // clear the canvas
          fabricRef.current?.clear();
          // set "select" as the active element
          setActiveElement(defaultNavElement);
          saveToHistory();
          break;

        // delete the selected shape from the canvas
        case "delete":
          // delete it from the canvas
          handleDelete(fabricRef.current as any, deleteShapeFromStorage);
          // set "select" as the active element
          setActiveElement(defaultNavElement);
          saveToHistory();
          break;

        // upload an image to the canvas
        case "image":
          // trigger the click event on the input element which opens the file dialog
          imageInputRef.current?.click();
          /**
           * set drawing mode to false
           * If the user is drawing on the canvas, we want to stop the
           * drawing mode when clicked on the image item from the dropdown.
           */
          isDrawing.current = false;

          if (fabricRef.current) {
            // disable the drawing mode of canvas
            fabricRef.current.isDrawingMode = false;
          }
          break;

        // for comments, do nothing
        case "comments":
          break;

        default:
          // set the selected shape to the selected element
          selectedShapeRef.current = elem?.value as string;
          break;
      }
    },
    [deleteAllShapes, deleteShapeFromStorage, saveToHistory]
  );

  useEffect(() => {
    // initialize the fabric canvas
    const canvas = initializeFabric({
      canvasRef,
      fabricRef,
    });

    // Save initial state - ONLY ONCE
    if (history.length === 0) {
      saveToHistory();
    }

    /**
     * listen to the mouse down event on the canvas which is fired when the
     * user clicks on the canvas
     */
    canvas.on("mouse:down", (options) => {
      handleCanvasMouseDown({
        options,
        canvas,
        selectedShapeRef,
        isDrawing,
        shapeRef,
      });
    });

    /**
     * listen to the mouse move event on the canvas which is fired when the
     * user moves the mouse on the canvas
     */
    canvas.on("mouse:move", (options) => {
      handleCanvaseMouseMove({
        options,
        canvas,
        isDrawing,
        selectedShapeRef,
        shapeRef,
        syncShapeInStorage,
      });
    });

    /**
     * listen to the mouse up event on the canvas which is fired when the
     * user releases the mouse on the canvas
     */
    canvas.on("mouse:up", () => {
      handleCanvasMouseUp({
        canvas,
        isDrawing,
        shapeRef,
        activeObjectRef,
        selectedShapeRef,
        syncShapeInStorage,
        setActiveElement,
      });
      // Save to history after mouse up (shape creation/modification complete)
      if (shouldSaveHistory.current) {
        setTimeout(saveToHistory, 100);
      }
    });

    /**
     * listen to the path created event on the canvas which is fired when
     * the user creates a path on the canvas using the freeform drawing
     * mode
     */
    canvas.on("path:created", (options) => {
      handlePathCreated({
        options,
        syncShapeInStorage,
      });
      if (shouldSaveHistory.current) {
        setTimeout(saveToHistory, 100);
      }
    });

    /**
     * listen to the object modified event on the canvas which is fired
     * when the user modifies an object on the canvas.
     */
    canvas.on("object:modified", (options) => {
      handleCanvasObjectModified({
        options,
        syncShapeInStorage,
      });
      if (shouldSaveHistory.current) {
        setTimeout(saveToHistory, 100);
      }
    });

    /**
     * listen to the object moving event on the canvas which is fired
     * when the user moves an object on the canvas.
     */
    canvas?.on("object:moving", (options) => {
      handleCanvasObjectMoving({
        options,
      });
    });

    /**
     * listen to the selection created event on the canvas which is fired
     * when the user selects an object on the canvas.
     */
    canvas.on("selection:created", (options) => {
      handleCanvasSelectionCreated({
        options,
        isEditingRef,
        setElementAttributes,
      });
    });

    /**
     * listen to the scaling event on the canvas which is fired when the
     * user scales an object on the canvas.
     */
    canvas.on("object:scaling", (options) => {
      handleCanvasObjectScaling({
        options,
        setElementAttributes,
      });
    });

    /**
     * listen to the mouse wheel event on the canvas which is fired when
     * the user scrolls the mouse wheel on the canvas.
     */
    canvas.on("mouse:wheel", (options) => {
      handleCanvasZoom({
        options,
        canvas,
      });
    });

    /**
     * listen to the resize event on the window which is fired when the
     * user resizes the window.
     */
    const handleWindowResize = () => {
      handleResize({
        canvas: fabricRef.current,
      });
    };

    /**
     * listen to the key down event on the window which is fired when the
     * user presses a key on the keyboard.
     */
    const handleKeyDownEvent = (e: KeyboardEvent) => {
      handleKeyDown({
        e,
        canvas: fabricRef.current,
        undo,
        redo,
        syncShapeInStorage,
        deleteShapeFromStorage,
      });
    };

    window.addEventListener("resize", handleWindowResize);
    window.addEventListener("keydown", handleKeyDownEvent);

    // dispose the canvas and remove the event listeners when the component unmounts
    return () => {
      /**
       * dispose is a method provided by Fabric that allows you to dispose
       * the canvas. It clears the canvas and removes all the event
       * listeners
       */
      canvas.dispose();

      // remove the event listeners
      window.removeEventListener("resize", handleWindowResize);
      window.removeEventListener("keydown", handleKeyDownEvent);
    };
  }, []); // Empty dependency array - only run once

  // render the canvas when the canvasObjects from localStorage changes
  useEffect(() => {
    if (canvasObjects.size > 0) {
      renderCanvas({
        fabricRef,
        canvasObjects,
        activeObjectRef,
      });
    }
  }, [canvasObjects]);

  return (
    <main className='h-screen overflow-hidden'>
      <Navbar
        imageInputRef={imageInputRef}
        activeElement={activeElement}
        handleImageUpload={(e: any) => {
          // prevent the default behavior of the input element
          e.stopPropagation();

          handleImageUpload({
            file: e.target.files[0],
            canvas: fabricRef as any,
            shapeRef,
            syncShapeInStorage,
          });

          // Save to history after image upload
          if (shouldSaveHistory.current) {
            setTimeout(saveToHistory, 100);
          }
        }}
        handleActiveElement={handleActiveElement}
      />

      <section className='flex h-full flex-row'>
        <LeftSidebar allShapes={Array.from(canvasObjects)} />

        <Live canvasRef={canvasRef} undo={undo} redo={redo} />

        <RightSidebar
          elementAttributes={elementAttributes}
          setElementAttributes={setElementAttributes}
          fabricRef={fabricRef}
          isEditingRef={isEditingRef}
          activeObjectRef={activeObjectRef}
          syncShapeInStorage={syncShapeInStorage}
        />
      </section>
    </main>
  );
};

export default Home;
