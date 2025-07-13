import { useEffect, useState } from "react";
import "./App.css";
import { moveUp, moveDown, moveLeft, moveRight, colorPicker } from "./helper";
const generateRandomNumber = () =>
  Math.pow(2, Math.floor(Math.random() * 6) + 1); // 2..64
const toggle = () => Math.random() < 0.5; // Randomly decide to generate a number or not\

export default function App() {
  const [arrayData, setArrayData] = useState(Array(16).fill(0));

  useEffect(() => {
    const handleKey = (e) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        setArrayData((prev) => {
          let moved;
          switch (e.key) {
            case "ArrowUp":
              moved = moveUp(prev);
              break;
            case "ArrowDown":
              moved = moveDown(prev);
              break;
            case "ArrowLeft":
              moved = moveLeft(prev);
              break;
            case "ArrowRight":
              moved = moveRight(prev);
              break;
            default:
              moved = prev;
          }

          const empty = moved
            .map((v, i) => (v === 0 ? i : null))
            .filter((i) => i !== null);
          if (empty.length === 0) return moved; // should be game‑over, but safe
          if (toggle()) return moved;
          const idx = empty[Math.floor(Math.random() * empty.length)];
          moved[idx] = generateRandomNumber(); // 2,4,8,16,32,64

          return moved;
        });
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <>
      <div className="flex w-screen h-screen justify-center items-center bg-orange-50">
        <div className="flex justify-between items-center w-100 h-150 bg-orange-100 rounded-xl flex-col gap-5 ">
          <h1 className="text-[40px] mt-5">2048</h1>
          <div className="grid grid-cols-4 gap-3">
            {arrayData.map((n, i) => (
              <div
                key={i}
                className={`text-[30px] w-20 h-20 rounded-xl flex justify-center items-center ${colorPicker(
                  n
                )}`}
              >
                {n !== 0 ? n : ""}
              </div>
            ))}
          </div>
          <div className="">
            <p className="mb-4">Created by Reegan 🔥</p>
          </div>
        </div>
      </div>
    </>
  );
}
