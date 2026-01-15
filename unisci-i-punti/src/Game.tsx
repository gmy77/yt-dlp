import { useEffect, useMemo, useRef, useState } from "react";
import { Cpu, User, RotateCcw, ChevronRight, Sparkles } from "lucide-react";

/**
 * UNISCI I PUNTI — React Edition
 * - Connect Four 6x7
 * - Human (Red) vs AI (Yellow)
 * - 4 difficulties (Easy, Medium, Hard, Story)
 * - Premium dark UI with animated orbs + glass panels
 * - Smooth drop animation, last-move ring, winning pulse
 * - AI "thoughts" panel (structured)
 * - Deterministic client-side AI with strong heuristic + lookahead
 */

const ROWS = 6;
const COLS = 7;

type Cell = "red" | "yellow" | null;

type GameState = "menu" | "playing" | "gameOver";

type Difficulty = "easy" | "medium" | "hard" | "story";

type Winner = "red" | "yellow" | "draw" | null;

type Thought = { round: number; text: string };

type WinnerResult = { winner: Exclude<Winner, "draw" | null>; cells: Array<[number, number]> } | null;

function makeEmptyBoard(): Cell[][] {
  return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => null));
}

function getAvailableRow(board: Cell[][], col: number): number {
  for (let r = ROWS - 1; r >= 0; r--) if (board[r][col] === null) return r;
  return -1;
}

function getValidMoves(board: Cell[][]): number[] {
  const moves: number[] = [];
  for (let c = 0; c < COLS; c++) if (getAvailableRow(board, c) !== -1) moves.push(c);
  return moves;
}

function isBoardFull(board: Cell[][]): boolean {
  return board[0].every((c) => c !== null);
}

function cloneBoard(board: Cell[][]): Cell[][] {
  return board.map((r) => [...r]);
}

function detectWinner(board: Cell[][], row: number, col: number): WinnerResult {
  const player = board[row][col];
  if (!player) return null;

  const dirs: Array<[[number, number], [number, number]]> = [
    [[0, 1], [0, -1]],
    [[1, 0], [-1, 0]],
    [[1, 1], [-1, -1]],
    [[1, -1], [-1, 1]],
  ];

  for (const [d1, d2] of dirs) {
    const cells: Array<[number, number]> = [[row, col]];

    for (const [dr, dc] of [d1, d2]) {
      let r = row + dr;
      let c = col + dc;
      while (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
        cells.push([r, c]);
        r += dr;
        c += dc;
      }
    }

    if (cells.length >= 4) return { winner: player, cells };
  }

  return null;
}

function simulateMove(board: Cell[][], col: number, player: Exclude<Cell, null>) {
  const row = getAvailableRow(board, col);
  if (row === -1) return null;
  const next = cloneBoard(board);
  next[row][col] = player;
  return { board: next, row, col, player };
}

function asciiBoard(board: Cell[][]): string {
  return board
    .map((row) => row.map((c) => (c === "red" ? "R" : c === "yellow" ? "Y" : ".")).join(""))
    .join("\n");
}

function centerBias(col: number): number {
  const order = [3, 2, 4, 1, 5, 0, 6];
  return (COLS - order.indexOf(col)) * 2;
}

function countImmediateWins(board: Cell[][], player: Exclude<Cell, null>): number[] {
  const wins: number[] = [];
  for (const col of getValidMoves(board)) {
    const sim = simulateMove(board, col, player);
    if (!sim) continue;
    if (detectWinner(sim.board, sim.row, sim.col)) wins.push(col);
  }
  return wins;
}

function givesOpponentImmediateWin(board: Cell[][], aiCol: number): boolean {
  const sim = simulateMove(board, aiCol, "yellow");
  if (!sim) return false;
  const oppWins = countImmediateWins(sim.board, "red");
  return oppWins.length > 0;
}

function scoreMove(
  board: Cell[][],
  col: number,
  difficulty: Difficulty,
  playerProfile: { centerBias: number; sideBias: number }
): { score: number; notes: string[] } {
  const notes: string[] = [];
  const sim = simulateMove(board, col, "yellow");
  if (!sim) return { score: -1e9, notes: ["Column full"] };

  // 1) Win now
  if (detectWinner(sim.board, sim.row, sim.col)) {
    return { score: 100000, notes: ["WIN now"] };
  }

  // 2) Block opponent win now
  const oppWinsNow = countImmediateWins(board, "red");
  if (oppWinsNow.includes(col)) {
    notes.push("BLOCK opponent win");
  }

  // 3) Avoid blunders
  const blunder = givesOpponentImmediateWin(board, col);
  if (blunder) notes.push("BLUNDER (gives R immediate win)");

  // Heuristic base
  let score = 0;
  score += centerBias(col);
  score += playerProfile.centerBias * (col === 3 ? 4 : 0);
  score += playerProfile.sideBias * (col === 0 || col === 6 ? 3 : 0);
  if (oppWinsNow.includes(col)) score += 9000;
  if (blunder) score -= 8000;

  // 4) Create threats: count AI immediate wins after this move (fork-ish)
  const nextAiWins = countImmediateWins(sim.board, "yellow");
  if (nextAiWins.length >= 2) {
    score += 1500;
    notes.push(`Creates fork-ish threats (${nextAiWins.join(",")})`);
  } else if (nextAiWins.length === 1) {
    score += 400;
    notes.push(`Creates threat at col ${nextAiWins[0]}`);
  }

  // Hard: light look-ahead (2 ply): assume Red responds best (tries to win or block)
  if (difficulty === "hard" || difficulty === "story") {
    const redMoves = getValidMoves(sim.board);
    let worstCase = 0;

    // Red chooses move that minimizes AI prospects
    let bestForRed = 1e9;
    for (const rCol of redMoves) {
      const rSim = simulateMove(sim.board, rCol, "red");
      if (!rSim) continue;

      // If Red can win, that's catastrophic
      if (detectWinner(rSim.board, rSim.row, rSim.col)) {
        bestForRed = Math.min(bestForRed, -20000);
        continue;
      }

      // Otherwise, estimate AI chances after Red move
      const aiWins = countImmediateWins(rSim.board, "yellow").length;
      const redWins = countImmediateWins(rSim.board, "red").length;
      const local = aiWins * 300 - redWins * 250 + centerBias(col);
      bestForRed = Math.min(bestForRed, -local);
    }

    worstCase = bestForRed;
    score += worstCase;
    notes.push("Hard look-ahead applied");
  }

  // Difficulty noise / behavior
  if (difficulty === "easy") {
    score += Math.floor(Math.random() * 30);
  }
  if (difficulty === "medium" || difficulty === "story") {
    score += Math.floor(Math.random() * 10);
  }

  return { score, notes };
}

function pickAIMove(
  board: Cell[][],
  difficulty: Difficulty,
  playerProfile: { centerBias: number; sideBias: number }
) {
  const valid = getValidMoves(board);

  // Strict priority: win > block
  const winMoves = countImmediateWins(board, "yellow");
  if (winMoves.length) return { col: winMoves[0], reason: "WIN" };

  const blockMoves = countImmediateWins(board, "red");
  if (blockMoves.length) {
    // Easy sometimes fails to block
    if (difficulty === "easy" && Math.random() < 0.45) {
      // fallthrough
    } else {
      return { col: blockMoves[0], reason: "BLOCK" };
    }
  }

  // Score all
  const scored = valid
    .map((c) => ({ c, ...scoreMove(board, c, difficulty, playerProfile) }))
    .sort((a, b) => b.score - a.score);

  // Medium: sometimes pick 2nd best
  if (difficulty === "medium" && scored.length > 1 && Math.random() < 0.18) {
    return { col: scored[1].c, reason: "MEDIUM_VARIANCE", scored };
  }

  // Easy: sometimes random among top 4
  if (difficulty === "easy" && scored.length > 1) {
    const topK = scored.slice(0, Math.min(4, scored.length));
    if (Math.random() < 0.55) {
      const pick = topK[Math.floor(Math.random() * topK.length)];
      return { col: pick.c, reason: "EASY_TOP_RANDOM", scored };
    }
  }

  // Hard: guardrail anti-suicide
  if (difficulty === "hard") {
    const first = scored[0];
    if (givesOpponentImmediateWin(board, first.c)) {
      const safe = scored.find((x) => !givesOpponentImmediateWin(board, x.c));
      if (safe) return { col: safe.c, reason: "HARD_GUARDRAIL", scored };
    }
  }

  return { col: scored[0].c, reason: "SCORE", scored };
}

export default function Game() {
  const [gameState, setGameState] = useState<GameState>("menu");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [board, setBoard] = useState<Cell[][]>(() => makeEmptyBoard());
  const [currentPlayer, setCurrentPlayer] = useState<"human" | "ai">("human");
  const [winner, setWinner] = useState<Winner>(null);
  const [scoreboard, setScoreboard] = useState({ human: 0, ai: 0, draws: 0 });
  const [history, setHistory] = useState<{ winner: Winner; difficulty: Difficulty; moves: number }[]>([]);
  const [playerProfile, setPlayerProfile] = useState({ centerBias: 0, sideBias: 0 });
  const [winningCells, setWinningCells] = useState<Array<[number, number]>>([]);
  const [lastMove, setLastMove] = useState<{ row: number; col: number } | null>(null);
  const [hoveredCol, setHoveredCol] = useState<number | null>(null);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [aiThoughts, setAiThoughts] = useState<Thought[]>([]);
  const [animatingPieces, setAnimatingPieces] = useState<Set<string>>(() => new Set());
  const boardRef = useRef<HTMLDivElement | null>(null);

  const moveCount = useMemo(() => board.flat().filter(Boolean).length, [board]);

  const startGame = (d: Difficulty) => {
    setDifficulty(d);
    setGameState("playing");
    setBoard(makeEmptyBoard());
    setCurrentPlayer("human");
    setWinner(null);
    setWinningCells([]);
    setLastMove(null);
    setAiThoughts([]);
    setIsAIThinking(false);
    setAnimatingPieces(new Set());
  };

  const resetToMenu = () => {
    setGameState("menu");
    setBoard(makeEmptyBoard());
    setCurrentPlayer("human");
    setWinner(null);
    setWinningCells([]);
    setLastMove(null);
    setAiThoughts([]);
    setIsAIThinking(false);
    setHoveredCol(null);
    setAnimatingPieces(new Set());
  };

  const applyWin = (res: WinnerResult) => {
    if (!res) return false;
    setWinner(res.winner);
    setWinningCells(res.cells);
    setGameState("gameOver");
    setIsAIThinking(false);

    setScoreboard((prev) => ({
      human: prev.human + (res.winner === "red" ? 1 : 0),
      ai: prev.ai + (res.winner === "yellow" ? 1 : 0),
      draws: prev.draws,
    }));

    setHistory((h) => [
      { winner: res.winner, difficulty, moves: moveCount + 1 },
      ...h,
    ]);

    return true;
  };

  const placePiece = (col: number, player: Exclude<Cell, null>) => {
    const row = getAvailableRow(board, col);
    if (row === -1) return null;

    const pieceId = `${row}-${col}`;
    setAnimatingPieces((prev) => {
      const n = new Set(prev);
      n.add(pieceId);
      return n;
    });

    const next = cloneBoard(board);
    next[row][col] = player;

    setBoard(next);
    setLastMove({ row, col });

    setTimeout(() => {
      setAnimatingPieces((prev) => {
        const n = new Set(prev);
        n.delete(pieceId);
        return n;
      });
    }, 260);

    return { next, row, col };
  };

  const onHumanMove = (col: number) => {
    // update player profile (story mode learning)
    if (difficulty === "story") {
      setPlayerProfile((p) => ({
        centerBias: p.centerBias + (col === 3 ? 0.15 : -0.05),
        sideBias: p.sideBias + (col === 0 || col === 6 ? 0.1 : 0),
      }));
    }
    if (gameState !== "playing" || currentPlayer !== "human" || isAIThinking) return;
    const row = getAvailableRow(board, col);
    if (row === -1) return;

    const result = placePiece(col, "red");
    if (!result) return;

    const res = detectWinner(result.next, result.row, result.col);
    if (applyWin(res)) return;

    if (isBoardFull(result.next)) {
      setWinner("draw");
      setGameState("gameOver");
      setIsAIThinking(false);
      setScoreboard((prev) => ({ ...prev, draws: prev.draws + 1 }));
      setHistory((h) => [{ winner: "draw", difficulty, moves: moveCount + 1 }, ...h]);
      return;
    }

    setCurrentPlayer("ai");
  };

  // AI turn
  useEffect(() => {
    if (gameState !== "playing" || currentPlayer !== "ai") return;

    const doAI = async () => {
      setIsAIThinking(true);

      // "Thinking" panel – structured and coherent
      const round = moveCount + 1;
      const valid = getValidMoves(board);
      const winNow = countImmediateWins(board, "yellow");
      const blockNow = countImmediateWins(board, "red");

      setAiThoughts([]);
      await new Promise((r) => setTimeout(r, 250));

      const pick = pickAIMove(board, difficulty, playerProfile);

      const topScores = valid
        .map((c) => ({ c, s: scoreMove(board, c, difficulty, playerProfile).score }))
        .sort((a, b) => b.s - a.s)
        .slice(0, 5);

      const lines: string[] = [];
      lines.push(`Board (ASCII):\n${asciiBoard(board)}`);
      lines.push(`Valid moves: [${valid.join(", ")}]`);
      lines.push(`Immediate win? ${winNow.length ? "YES" : "no"}${winNow.length ? ` -> [${winNow.join(", ")}]` : ""}`);
      lines.push(`Need block? ${blockNow.length ? "YES" : "no"}${blockNow.length ? ` -> [${blockNow.join(", ")}]` : ""}`);
      lines.push(`Chosen: col ${pick.col} (${pick.reason})`);
      lines.push(`Top columns: ${topScores.map((x) => `${x.c}:${x.s}`).join("  ")}`);
      if (difficulty === "hard") {
        lines.push(`Blunder check: ${givesOpponentImmediateWin(board, pick.col) ? "avoided when possible" : "safe"}`);
      }

      // Animate thoughts in
      for (let i = 0; i < lines.length; i++) {
        await new Promise((r) => setTimeout(r, 180));
        setAiThoughts((prev) => [{ round, text: lines[i] }, ...prev]);
      }

      await new Promise((r) => setTimeout(r, 350));

      const row = getAvailableRow(board, pick.col);
      if (row === -1) {
        setIsAIThinking(false);
        setCurrentPlayer("human");
        return;
      }

      const placed = placePiece(pick.col, "yellow");
      if (!placed) {
        setIsAIThinking(false);
        setCurrentPlayer("human");
        return;
      }

      const res = detectWinner(placed.next, placed.row, placed.col);
      if (applyWin(res)) {
        setIsAIThinking(false);
        return;
      }

      if (isBoardFull(placed.next)) {
        setWinner("draw");
        setGameState("gameOver");
        setIsAIThinking(false);
        setScoreboard((prev) => ({ ...prev, draws: prev.draws + 1 }));
        setHistory((h) => [{ winner: "draw", difficulty, moves: moveCount + 1 }, ...h]);
        return;
      }

      setIsAIThinking(false);
      setCurrentPlayer("human");
    };

    doAI();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPlayer, gameState, board, difficulty]);

  const boardShadow = "shadow-[0_10px_60px_-20px_rgba(255,255,255,0.20)]";

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
      {/* animated orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-44 -left-44 w-96 h-96 rounded-full bg-purple-500/60 blur-3xl mix-blend-multiply animate-blob" />
        <div className="absolute -top-40 -right-44 w-96 h-96 rounded-full bg-blue-500/60 blur-3xl mix-blend-multiply animate-blob animation-delay-2000" />
        <div className="absolute -bottom-44 left-32 w-[28rem] h-[28rem] rounded-full bg-pink-500/60 blur-3xl mix-blend-multiply animate-blob animation-delay-4000" />
      </div>

      {/* MENU */}
      {gameState === "menu" && (
        <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
          <div className={`w-full max-w-md rounded-3xl border border-white/15 bg-white/8 backdrop-blur-xl p-10 ${boardShadow}`}>
            <h1 className="text-6xl font-extrabold text-center bg-gradient-to-r from-pink-300 via-purple-300 to-blue-200 bg-clip-text text-transparent">
              Unisci i Punti
            </h1>
            <p className="text-center text-slate-300 mt-3">Connect Four — Human vs AI</p>

            <div className="mt-10 space-y-4">
              <div className="text-center text-white/80 font-semibold">Scegli difficoltà</div>

              <button
                onClick={() => startGame("easy")}
                className="w-full group rounded-xl py-4 px-5 font-semibold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-600 transition-transform duration-200 hover:scale-[1.02] shadow-lg shadow-emerald-500/20 flex items-center justify-between"
              >
                <span>Facile</span>
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => startGame("medium")}
                className="w-full group rounded-xl py-4 px-5 font-semibold text-white bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-600 transition-transform duration-200 hover:scale-[1.02] shadow-lg shadow-yellow-500/20 flex items-center justify-between"
              >
                <span>Medio</span>
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => startGame("hard")}
                className="w-full group rounded-xl py-4 px-5 font-semibold text-white bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-400 hover:to-pink-600 transition-transform duration-200 hover:scale-[1.02] shadow-lg shadow-pink-500/25 flex items-center justify-between"
              >
                <span>Difficile</span>
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => startGame("story")}
                className="w-full group rounded-xl py-4 px-5 font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-700 transition-transform duration-200 hover:scale-[1.02] shadow-lg shadow-purple-500/25 flex items-center justify-between"
              >
                <span>Storia (IA osserva)</span>
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <div className="mt-4 text-xs text-slate-400 leading-relaxed">
                AI locale (client-side) con heuristics + look-ahead su Difficile. Pensieri mostrati nel pannello a destra.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GAME */}
      {(gameState === "playing" || gameState === "gameOver") && (
        <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
          <div className="w-full max-w-7xl flex flex-col lg:flex-row gap-6">
            {/* BOARD */}
            <div className="flex-1">
              <div className={`rounded-3xl border border-white/15 bg-white/8 backdrop-blur-xl p-6 ${boardShadow}`}>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-4xl font-extrabold bg-gradient-to-r from-pink-300 via-purple-300 to-blue-200 bg-clip-text text-transparent">
                      Unisci i Punti
                    </h2>
                    <div className="text-slate-300 text-sm mt-1">Modalità: <span className="capitalize font-semibold text-white/85">{difficulty}</span></div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="px-3 py-1 rounded-full bg-white/10 text-xs text-white/70">
                      🧮 {scoreboard.human} : {scoreboard.ai} : {scoreboard.draws}
                    </div>
                    <div
                      className={`px-4 py-2 rounded-full font-semibold transition-all duration-300 ${
                        currentPlayer === "human"
                          ? "bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg shadow-red-500/25"
                          : "bg-white/10 text-white/50"
                      }`}
                    >
                      <User className="inline w-4 h-4 mr-2" />
                      Tuo turno
                    </div>
                    <div
                      className={`px-4 py-2 rounded-full font-semibold transition-all duration-300 ${
                        currentPlayer === "ai"
                          ? "bg-gradient-to-r from-yellow-500 to-orange-500 text-white shadow-lg shadow-yellow-500/25"
                          : "bg-white/10 text-white/50"
                      }`}
                    >
                      <Cpu className="inline w-4 h-4 mr-2" />
                      IA
                    </div>
                  </div>
                </div>

                <div ref={boardRef} className="bg-blue-950/40 rounded-2xl p-4 shadow-inner">
                  <div className="grid grid-cols-7 gap-2">
                    {Array.from({ length: COLS }, (_, col) => (
                      <div
                        key={col}
                        className="relative"
                        onMouseEnter={() => setHoveredCol(col)}
                        onMouseLeave={() => setHoveredCol(null)}
                        onClick={() => onHumanMove(col)}
                      >
                        {/* hover column */}
                        {hoveredCol === col && currentPlayer === "human" && !isAIThinking && gameState === "playing" && (
                          <div className="absolute inset-0 rounded-lg bg-white/6 pointer-events-none" />
                        )}

                        {board.map((row, r) => {
                          const isWin = winningCells.some(([wr, wc]) => wr === r && wc === col);
                          const isLast = lastMove?.row === r && lastMove?.col === col;
                          const isAnim = animatingPieces.has(`${r}-${col}`);
                          const cell = row[col];

                          const clickable = currentPlayer === "human" && !isAIThinking && gameState === "playing";

                          return (
                            <div
                              key={r}
                              className={
                                "aspect-square rounded-full border-4 border-blue-900/70 relative overflow-hidden transition-all duration-200 " +
                                (cell === null ? "bg-blue-950/55" : "") +
                                (clickable && cell === null ? " cursor-pointer hover:bg-blue-900/40" : "")
                              }
                            >
                              {cell && (
                                <div
                                  className={
                                    "absolute inset-0 " +
                                    (cell === "red"
                                      ? "bg-gradient-to-br from-red-400 to-pink-500 shadow-lg shadow-red-500/45"
                                      : "bg-gradient-to-br from-yellow-300 to-orange-500 shadow-lg shadow-yellow-500/45") +
                                    (isWin ? " animate-pulse" : "") +
                                    (isAnim ? " animate-drop" : "")
                                  }
                                />
                              )}
                              {isLast && !isWin && (
                                <div className="absolute inset-0 rounded-full border-4 border-white/55 animate-ping" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>

                {gameState === "gameOver" && (
                  <div className="mt-6 text-center">
                    <h3 className="text-3xl font-extrabold mb-4">
                      {winner === "draw" ? (
                        <span className="text-slate-300">Pareggio!</span>
                      ) : winner === "red" ? (
                        <span className="bg-gradient-to-r from-red-300 to-pink-300 bg-clip-text text-transparent">Hai vinto!</span>
                      ) : (
                        <span className="bg-gradient-to-r from-yellow-200 to-orange-200 bg-clip-text text-transparent">Ha vinto l'IA!</span>
                      )}
                    </h3>
                    <button
                      onClick={resetToMenu}
                      className="inline-flex items-center gap-2 rounded-xl px-6 py-3 font-semibold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-600 transition-transform duration-200 hover:scale-[1.02] shadow-lg shadow-pink-500/25"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Gioca ancora
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* AI PANEL */}
            <div className="w-full lg:w-[26rem]">
              <div className={`rounded-3xl border border-white/15 bg-white/8 backdrop-blur-xl p-5 ${boardShadow} h-full`}>
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-yellow-300" />
                  <div className="text-xl font-semibold text-white">Pensieri IA</div>
                  <div className="ml-auto text-xs text-white/60 capitalize">{difficulty}</div>
                </div>

                {isAIThinking && (
                  <div className="mb-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 animate-pulse">
                    <div className="text-sm text-yellow-200">Analisi in corso…</div>
                  </div>
                )}

                <div className="space-y-3 max-h-[32rem] overflow-y-auto pr-1">
                  {aiThoughts.length === 0 && !isAIThinking && (
                    <div className="text-center text-slate-400 py-10">I pensieri IA appariranno qui…</div>
                  )}

                  {aiThoughts.map((t, idx) => (
                    <div
                      key={`${t.round}-${idx}`}
                      className="rounded-lg border border-white/10 bg-white/5 p-3"
                      style={{ animation: "slideIn 220ms ease-out" }}
                    >
                      <div className="text-xs text-white/50 mb-1">Mossa {t.round}</div>
                      <pre className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed font-mono">{t.text}</pre>
                    </div>
                  ))}
                </div>

                <div className="mt-4 text-xs text-white/45">
                  Modalità <b>Storia</b>: l'IA osserva le tue preferenze (centro/lati) e le usa contro di te.
                </div>

                <div className="mt-6 text-xs text-white/50">
                  <b>Storico partite</b>
                  <ul className="mt-2 space-y-1">
                    {history.slice(0, 6).map((h, i) => (
                      <li key={i}>
                        {h.winner === "red" ? "👤" : h.winner === "yellow" ? "🤖" : "⚖️"} {h.winner} · {h.difficulty} · {h.moves} mosse
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 text-xs text-white/45">
                  Suggerimento: su <b>Difficile</b> l'IA applica guardrail anti-suicidio + mini look-ahead.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(26px, -44px) scale(1.08); }
          66% { transform: translate(-18px, 18px) scale(0.92); }
        }
        @keyframes drop {
          0% { transform: translateY(-560px); }
          100% { transform: translateY(0); }
        }
        @keyframes slideIn {
          from { transform: translateX(12px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .animate-blob { animation: blob 7.5s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
        .animate-drop { animation: drop 260ms ease-in; }
      `}</style>
    </div>
  );
}
