import { useState } from "react";
import { PUZZLES, bestMove, isOver, minimax, outcomeLabel, play, scoreMoves, toMove, winner, type Board } from "./f34-game-trees";

const ROWS = ["top", "middle", "bottom"];
const COLS = ["left", "center", "right"];
const squareName = (i: number) => `${ROWS[Math.floor(i / 3)]} ${COLS[i % 3]}`;

export function F34GameTrees() {
  const [puzzle, setPuzzle] = useState(0);
  const [board, setBoard] = useState<Board>(PUZZLES[0].board);
  const [showScores, setShowScores] = useState(false);
  const [message, setMessage] = useState("");
  const scores = showScores && toMove(board) === "X" ? scoreMoves(board) : [];
  const searched = scores.reduce((sum, s) => sum + s.positions, 0);
  const over = isOver(board);
  const won = winner(board);

  function choose(index: number) {
    setPuzzle(index);
    setBoard(PUZZLES[index]!.board);
    setMessage("");
  }

  function move(square: number) {
    if (over || board[square] || toMove(board) !== "X") return;
    const afterX = play(board, square);
    const reply = bestMove(afterX);
    const afterO = reply === null ? afterX : play(afterX, reply);
    setBoard(afterO);
    setMessage(reply === null ? `X played ${squareName(square)}.` : `X played ${squareName(square)}. O answered ${squareName(reply)}.`);
  }

  return (
    <div className="sl-demo">
      <div className="sl-row" role="group" aria-label="Endgame">
        {PUZZLES.map((p, i) => (
          <button key={p.id} type="button" className="button" aria-pressed={puzzle === i} onClick={() => choose(i)}>{p.name}</button>
        ))}
      </div>
      <label className="toggle">
        <input type="checkbox" role="switch" checked={showScores} onChange={(event) => setShowScores(event.target.checked)} />
        <span>Show minimax scores</span>
      </label>
      <div className="sl-split">
        <div className="sl-board" role="group" aria-label="Tic-tac-toe board. You play X.">
          {board.map((mark, i) => {
            const score = scores.find((s) => s.square === i);
            return (
              <button
                key={i}
                type="button"
                data-value={score?.value}
                aria-disabled={over || mark !== null}
                aria-label={`${squareName(i)}: ${mark ?? "empty"}${score ? `, ${outcomeLabel(score.value)} with best play` : ""}`}
                onClick={() => move(i)}
              >
                <span aria-hidden="true">{mark ?? ""}</span>
                {score && <small aria-hidden="true">{outcomeLabel(score.value)}</small>}
              </button>
            );
          })}
        </div>
        <div className="sl-readout" role="status">
          {over ? (
            <p><strong>{won ? `${won} wins.` : "Draw."}</strong></p>
          ) : (
            <p><strong>X to move.</strong> With best play from here: {outcomeLabel(minimax(board).value)}.</p>
          )}
          {message && <p>{message}</p>}
          {showScores && !over && <p>Scoring these moves took {searched.toLocaleString("en-US")} visits in the game tree.</p>}
          {!showScores && !over && <p className="sl-note">Tap a square to play X. O answers with minimax.</p>}
        </div>
      </div>
      <div className="sl-row">
        <button type="button" className="button" onClick={() => choose(puzzle)}>Start over</button>
      </div>
    </div>
  );
}
