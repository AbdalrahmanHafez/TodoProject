import React, { useEffect, useState } from "react";

const _reorderForward = <T,>(l: T[], start: number, end: number) => {
  const temp = l[start];

  for (let i = start; i < end; i++) {
    if (i + 1 < l.length) l[i] = l[i + 1];
  }

  l[end - 1] = temp;

  return l;
};

const _reorderBackward = <T,>(l: T[], start: number, end: number) => {
  const temp = l[start];

  for (let i = start; i > end; i--) {
    if (i > 0) l[i] = l[i - 1];
  }

  l[end] = temp;

  return l;
};

const reorderList = <T,>(l: T[], startIndex: number, endIndex: number) => {
  if (startIndex < endIndex)
    return _reorderForward(l.slice(), startIndex, endIndex);
  else if (startIndex > endIndex)
    return _reorderBackward(l.slice(), startIndex, endIndex);
  else return l;
};

// Custom hook for handling reordering logic
const useReorderList = <T,>(items: T[], onReorder: (newItems: T[]) => void) => {
  const [dragged, setDragged] = useState<number | null>(null);
  const [mouse, setMouse] = useState<[number, number]>([0, 0]);
  const [dropZone, setDropZone] = useState(0);

  // Track mouse position
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      setMouse([e.x, e.y]);
    };

    document.addEventListener("mousemove", handler);
    return () => document.removeEventListener("mousemove", handler);
  }, []);

  // Find closest drop zone
  useEffect(() => {
    if (dragged !== null) {
      const elements = Array.from(document.getElementsByClassName("drop-zone"));
      const positions = elements.map((e) => e.getBoundingClientRect().top);
      const absDifferences = positions.map((v) => Math.abs(v - mouse[1]));
      let result = absDifferences.indexOf(Math.min(...absDifferences));
      if (result > dragged) result += 1;
      setDropZone(result);
    }
  }, [dragged, mouse]);

  // Handle item drop
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dragged !== null) {
        e.preventDefault();
        setDragged(null);
        onReorder(reorderList([...items], dragged, dropZone));
      }
    };

    document.addEventListener("mouseup", handler);
    return () => document.removeEventListener("mouseup", handler);
  }, [dragged, dropZone, items, onReorder]);

  // Create handler for initiating drag
  const createDragHandler = (index: number) => (e: React.MouseEvent) => {
    // Skip drag for interactive elements
    const target = e.target as HTMLElement;
    if (
      target.tagName.toLowerCase() === "input" ||
      target.tagName.toLowerCase() === "button" ||
      target.tagName.toLowerCase() === "select" ||
      target.tagName.toLowerCase() === "textarea" ||
      target.closest("button") ||
      target.closest("input")
    ) {
      return;
    }

    e.preventDefault(); // Prevent text selection
    let isDragging = false;
    const timer = setTimeout(() => {
      isDragging = true;
      setDragged(index);
    }, 300);

    const handleMouseUp = () => {
      clearTimeout(timer);
      document.removeEventListener("mouseup", handleMouseUp);
      if (isDragging) {
        e.preventDefault();
      }
    };

    document.addEventListener("mouseup", handleMouseUp);
  };

  return {
    dragged,
    mouse,
    dropZone,
    createDragHandler,
  };
};

// Generic HOC for reorderable lists
interface ReorderableListProps<T> {
  items: T[];
  onReorder: (items: T[]) => void;
  renderItem: (
    item: T,
    index: number,
    dragHandlerProps: { onMouseDown: (e: React.MouseEvent) => void }
  ) => React.ReactNode;
  className?: string;
}

export default function ReorderableList<T>({
  items,
  onReorder,
  renderItem,
  className = "",
}: ReorderableListProps<T>) {
  const { dragged, mouse, dropZone, createDragHandler } = useReorderList(
    items,
    onReorder
  );

  return (
    <div className={className} style={{ userSelect: "none" }}>
      {" "}
      {/* Add userSelect: 'none' to prevent text selection */}
      {/* Floating dragged item */}
      {dragged !== null && (
        <div
          className="floating"
          style={{
            left: `${mouse[0]}px`,
            top: `${mouse[1]}px`,
            position: "fixed",
            pointerEvents: "none",
            zIndex: 1000,
            opacity: 0.8,
            userSelect: "none",
          }}
        >
          {renderItem(items[dragged], dragged, { onMouseDown: () => {} })}
        </div>
      )}
      <div>
        {/* First drop zone */}
        <div
          key={`0-drop-zone`}
          className={`list-item drop-zone ${
            dragged === null || dropZone !== 0 ? "hidden" : ""
          }`}
        />

        {/* Map through items */}
        {items.map((item, index) => (
          <React.Fragment key={index}>
            {dragged !== index && (
              <>
                {/* Render the actual item with drag handler */}
                {renderItem(item, index, {
                  onMouseDown: createDragHandler(index),
                })}

                {/* Drop zone after the item */}
                <div
                  key={`${index + 1}-drop-zone`}
                  className={`list-item drop-zone ${
                    dragged === null || dropZone !== index + 1 ? "hidden" : ""
                  }`}
                />
              </>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

// Example usage
// export default function Test() {
//   const [items, setItems] = useState([
//     "one",
//     "two",
//     "three",
//     "four",
//     "five",
//     "six",
//     "seven",
//     "eight",
//     "nine",
//     "ten",
//   ]);

//   return (
//     <div>
//       <h2>Reorderable List Example</h2>
//       <ReorderableList
//         items={items}
//         onReorder={setItems}
//         renderItem={(value, index, { onMouseDown }) => (
//           <div
//             className="flex gap-2 p-2 border border-gray-200 my-1 bg-white cursor-move"
//             onMouseDown={onMouseDown}
//             style={{
//               userSelect: "none",
//             }} /* Add userSelect: 'none' to prevent text selection */
//           >
//             <p>{value}</p>
//             <button
//               className="cursor-pointer border-2"
//               onClick={() => console.log("btn clicked")}
//             >
//               btn
//             </button>
//             <input className="border-2" type="text" />
//           </div>
//         )}
//       />
//     </div>
//   );
// }
