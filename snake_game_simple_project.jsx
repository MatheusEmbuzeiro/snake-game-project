import React, { useEffect, useState, useRef } from "react";

export default function SnakeGame() {
  const boardSize = 15;
  const winScore = 10;
  const intervalRef = useRef(null);

  const [snake, setSnake] = useState([{ x: 7, y: 7 }]);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState("RIGHT");
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [hasWon, setHasWon] = useState(false);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowUp" && direction !== "DOWN") setDirection("UP");
      if (e.key === "ArrowDown" && direction !== "UP") setDirection("DOWN");
      if (e.key === "ArrowLeft" && direction !== "RIGHT") setDirection("LEFT");
      if (e.key === "ArrowRight" && direction !== "LEFT") setDirection("RIGHT");
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [direction]);

  useEffect(() => {
    if (gameOver || hasWon) return;

    intervalRef.current = setInterval(() => {
      moveSnake();
    }, 200);

    return () => clearInterval(intervalRef.current);
  });

  const moveSnake = () => {
    setSnake((prev) => {
      const head = { ...prev[0] };

      if (direction === "UP") head.y -= 1;
      if (direction === "DOWN") head.y += 1;
      if (direction === "LEFT") head.x -= 1;
      if (direction === "RIGHT") head.x += 1;

      // Colisão com parede
      if (
        head.x < 0 ||
        head.x >= boardSize ||
        head.y < 0 ||
        head.y >= boardSize
      ) {
        setGameOver(true);
        return prev;
      }

      // Colisão com o próprio corpo
      if (prev.some((segment) => segment.x === head.x && segment.y === head.y)) {
        setGameOver(true);
        return prev;
      }

      const newSnake = [head, ...prev];

      // Comer comida
      if (head.x === food.x && head.y === food.y) {
        const newScore = score + 1;
        setScore(newScore);
        if (newScore >= winScore) {
          setHasWon(true);
          return newSnake;
        }
        generateFood(newSnake);
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  };

  const generateFood = (currentSnake) => {
    let newFood;
    do {
      newFood = {
        x: Math.floor(Math.random() * boardSize),
        y: Math.floor(Math.random() * boardSize),
      };
    } while (
      currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      )
    );
    setFood(newFood);
  };

  const resetGame = () => {
    setSnake([{ x: 7, y: 7 }]);
    setFood({ x: 5, y: 5 });
    setDirection("RIGHT");
    setScore(0);
    setGameOver(false);
    setHasWon(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <h1 className="text-2xl font-bold mb-2">Jogo da Cobrinha</h1>
      <p className="mb-2">Pontos: {score} / {winScore}</p>

      <div
        className="grid bg-white shadow-lg rounded-2xl"
        style={{
          gridTemplateColumns: `repeat(${boardSize}, 20px)`,
        }}
      >
        {Array.from({ length: boardSize * boardSize }).map((_, index) => {
          const x = index % boardSize;
          const y = Math.floor(index / boardSize);

          const isSnake = snake.some(
            (segment) => segment.x === x && segment.y === y
          );
          const isFood = food.x === x && food.y === y;

          return (
            <div
              key={index}
              className={`w-5 h-5 border border-gray-200 ${
                isSnake ? "bg-green-500" : isFood ? "bg-red-500" : ""
              }`}
            />
          );
        })}
      </div>

      {(gameOver || hasWon) && (
        <div className="mt-4 text-center">
          <p className="text-lg font-semibold">
            {hasWon ? "Você venceu!" : "Game Over"}
          </p>
          <button
            onClick={resetGame}
            className="mt-2 px-4 py-2 bg-black text-white rounded-2xl"
          >
            Reiniciar
          </button>
        </div>
      )}

      <p className="mt-4 text-sm text-gray-600">
        Use as setas do teclado para jogar.
      </p>
    </div>
  );
}
