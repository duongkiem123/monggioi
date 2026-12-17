/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PieceType = "K" | "A" | "E" | "H" | "R" | "C" | "P";
export type PieceSide = "RED" | "BLACK";

export interface ChessPiece {
  type: PieceType;
  side: PieceSide;
}

export type BoardState = (ChessPiece | null)[][];

export interface Move {
  fromR: number;
  fromC: number;
  toR: number;
  toC: number;
  captured?: ChessPiece | null;
  score?: number;
}

export type AIDifficulty = "EASY" | "MEDIUM" | "HARD";

// Piece material values
export const PIECE_VALUES: Record<PieceType, number> = {
  K: 10000,
  R: 950,
  C: 460,
  H: 420,
  E: 220,
  A: 220,
  P: 100,
};

// Piece Square Tables (PST) for Positional Evaluation (from Red's perspective, 10 rows x 9 cols)
// For Black, row is inverted (9 - r)
const PAWN_PST: number[][] = [
  [0, 3, 6, 9, 12, 9, 6, 3, 0],
  [18, 36, 56, 80, 120, 80, 56, 36, 18],
  [14, 26, 42, 60, 80, 60, 42, 26, 14],
  [10, 20, 30, 34, 40, 34, 30, 20, 10],
  [6, 12, 18, 18, 20, 18, 18, 12, 6],
  // River
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
];

const HORSE_PST: number[][] = [
  [4, 8, 16, 12, 4, 12, 16, 8, 4],
  [4, 10, 28, 16, 8, 16, 28, 10, 4],
  [12, 14, 30, 20, 12, 20, 30, 14, 12],
  [8, 24, 18, 24, 20, 24, 18, 24, 8],
  [6, 16, 14, 18, 16, 18, 14, 16, 6],
  [4, 12, 16, 14, 12, 14, 16, 12, 4],
  [2, 6, 8, 6, 10, 6, 8, 6, 2],
  [4, 2, 8, 8, 4, 8, 8, 2, 4],
  [0, 2, 4, 4, -2, 4, 4, 2, 0],
  [0, -4, 0, 0, 0, 0, 0, -4, 0],
];

const CHARIOT_PST: number[][] = [
  [14, 14, 12, 18, 16, 18, 12, 14, 14],
  [16, 24, 18, 24, 26, 24, 18, 24, 16],
  [12, 18, 16, 22, 18, 22, 16, 18, 12],
  [12, 18, 18, 20, 18, 20, 18, 18, 12],
  [14, 14, 14, 14, 14, 14, 14, 14, 14],
  [14, 14, 14, 14, 14, 14, 14, 14, 14],
  [8, 12, 12, 14, 12, 14, 12, 12, 8],
  [6, 10, 10, 14, 8, 14, 10, 10, 6],
  [8, 12, 8, 14, 8, 14, 8, 12, 8],
  [0, 6, 4, 10, 0, 10, 4, 6, 0],
];

const CANNON_PST: number[][] = [
  [6, 4, 0, -10, -12, -10, 0, 4, 6],
  [2, 2, 0, -4, -14, -4, 0, 2, 2],
  [2, 2, 0, -10, -8, -10, 0, 2, 2],
  [0, 0, -2, 4, 10, 4, -2, 0, 0],
  [0, 0, 0, 2, 8, 2, 0, 0, 0],
  [-2, 0, 4, 2, 6, 2, 4, 0, -2],
  [0, 0, 0, 2, 4, 2, 0, 0, 0],
  [4, 0, 4, 0, 0, 0, 4, 0, 4],
  [0, 2, 0, 0, 0, 0, 0, 2, 0],
  [0, 0, 0, 2, 4, 2, 0, 0, 0],
];

// Initial Xiangqi Board
export function getInitialBoard(): BoardState {
  const board: BoardState = Array(10)
    .fill(null)
    .map(() => Array(9).fill(null));

  // Black pieces (Top: rows 0-3)
  board[0][0] = { type: "R", side: "BLACK" };
  board[0][1] = { type: "H", side: "BLACK" };
  board[0][2] = { type: "E", side: "BLACK" };
  board[0][3] = { type: "A", side: "BLACK" };
  board[0][4] = { type: "K", side: "BLACK" };
  board[0][5] = { type: "A", side: "BLACK" };
  board[0][6] = { type: "E", side: "BLACK" };
  board[0][7] = { type: "H", side: "BLACK" };
  board[0][8] = { type: "R", side: "BLACK" };

  board[2][1] = { type: "C", side: "BLACK" };
  board[2][7] = { type: "C", side: "BLACK" };

  board[3][0] = { type: "P", side: "BLACK" };
  board[3][2] = { type: "P", side: "BLACK" };
  board[3][4] = { type: "P", side: "BLACK" };
  board[3][6] = { type: "P", side: "BLACK" };
  board[3][8] = { type: "P", side: "BLACK" };

  // Red pieces (Bottom: rows 6-9)
  board[9][0] = { type: "R", side: "RED" };
  board[9][1] = { type: "H", side: "RED" };
  board[9][2] = { type: "E", side: "RED" };
  board[9][3] = { type: "A", side: "RED" };
  board[9][4] = { type: "K", side: "RED" };
  board[9][5] = { type: "A", side: "RED" };
  board[9][6] = { type: "E", side: "RED" };
  board[9][7] = { type: "H", side: "RED" };
  board[9][8] = { type: "R", side: "RED" };

  board[7][1] = { type: "C", side: "RED" };
  board[7][7] = { type: "C", side: "RED" };

  board[6][0] = { type: "P", side: "RED" };
  board[6][2] = { type: "P", side: "RED" };
  board[6][4] = { type: "P", side: "RED" };
  board[6][6] = { type: "P", side: "RED" };
  board[6][8] = { type: "P", side: "RED" };

  return board;
}

// Check if position is inside board
export function isInBoard(r: number, c: number): boolean {
  return r >= 0 && r < 10 && c >= 0 && c < 9;
}

// Check if position is inside Palace
export function isInPalace(r: number, c: number, side: PieceSide): boolean {
  if (c < 3 || c > 5) return false;
  if (side === "BLACK") return r >= 0 && r <= 2;
  return r >= 7 && r <= 9;
}

// Check if position has crossed river
export function hasCrossedRiver(r: number, side: PieceSide): boolean {
  if (side === "BLACK") return r >= 5;
  return r <= 4;
}

// Deep clone board
export function cloneBoard(board: BoardState): BoardState {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

// Find King position
export function findKing(board: BoardState, side: PieceSide): { r: number; c: number } | null {
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (p && p.type === "K" && p.side === side) {
        return { r, c };
      }
    }
  }
  return null;
}

// Check Flying General (2 Kings directly facing each other with no pieces between)
export function isFlyingGeneral(board: BoardState): boolean {
  const redKing = findKing(board, "RED");
  const blackKing = findKing(board, "BLACK");
  if (!redKing || !blackKing) return false;

  if (redKing.c !== blackKing.c) return false;

  const minR = Math.min(redKing.r, blackKing.r);
  const maxR = Math.max(redKing.r, blackKing.r);
  const c = redKing.c;

  for (let r = minR + 1; r < maxR; r++) {
    if (board[r][c] !== null) return false;
  }
  return true; // No pieces between -> Flying General violation!
}

// Generate pseudo-legal moves for a specific piece
export function getPieceMoves(board: BoardState, r: number, c: number): Move[] {
  const piece = board[r][c];
  if (!piece) return [];

  const moves: Move[] = [];
  const side = piece.side;
  const oppSide: PieceSide = side === "RED" ? "BLACK" : "RED";

  switch (piece.type) {
    case "K": {
      // 1 step orthogonal in palace
      const deltas = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (const [dr, dc] of deltas) {
        const nr = r + dr;
        const nc = c + dc;
        if (isInPalace(nr, nc, side)) {
          const target = board[nr][nc];
          if (!target || target.side === oppSide) {
            moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, captured: target });
          }
        }
      }
      break;
    }

    case "A": {
      // 1 step diagonal in palace
      const deltas = [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ];
      for (const [dr, dc] of deltas) {
        const nr = r + dr;
        const nc = c + dc;
        if (isInPalace(nr, nc, side)) {
          const target = board[nr][nc];
          if (!target || target.side === oppSide) {
            moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, captured: target });
          }
        }
      }
      break;
    }

    case "E": {
      // 2 steps diagonal, eye midpoint cannot be blocked, cannot cross river
      const deltas = [
        [-2, -2, -1, -1],
        [-2, 2, -1, 1],
        [2, -2, 1, -1],
        [2, 2, 1, 1],
      ];
      for (const [dr, dc, er, ec] of deltas) {
        const nr = r + dr;
        const nc = c + dc;
        const eyeR = r + er;
        const eyeC = c + ec;

        if (isInBoard(nr, nc)) {
          // Cannot cross river
          const validSide = side === "RED" ? nr >= 5 : nr <= 4;
          if (validSide && board[eyeR][eyeC] === null) {
            const target = board[nr][nc];
            if (!target || target.side === oppSide) {
              moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, captured: target });
            }
          }
        }
      }
      break;
    }

    case "H": {
      // 8 L-shapes with hobbling foot check (cản chân mã)
      const horseSteps = [
        [-2, -1, -1, 0], // Up-Left: foot at (r-1, c)
        [-2, 1, -1, 0], // Up-Right: foot at (r-1, c)
        [2, -1, 1, 0], // Down-Left: foot at (r+1, c)
        [2, 1, 1, 0], // Down-Right: foot at (r+1, c)
        [-1, -2, 0, -1], // Left-Up: foot at (r, c-1)
        [1, -2, 0, -1], // Left-Down: foot at (r, c-1)
        [-1, 2, 0, 1], // Right-Up: foot at (r, c+1)
        [1, 2, 0, 1], // Right-Down: foot at (r, c+1)
      ];

      for (const [dr, dc, fr, fc] of horseSteps) {
        const nr = r + dr;
        const nc = c + dc;
        const footR = r + fr;
        const footC = c + fc;

        if (isInBoard(nr, nc) && board[footR][footC] === null) {
          const target = board[nr][nc];
          if (!target || target.side === oppSide) {
            moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, captured: target });
          }
        }
      }
      break;
    }

    case "R": {
      // Chariot: slides orthogonally until blocked
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (const [dr, dc] of dirs) {
        let nr = r + dr;
        let nc = c + dc;
        while (isInBoard(nr, nc)) {
          const target = board[nr][nc];
          if (target === null) {
            moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, captured: null });
          } else {
            if (target.side === oppSide) {
              moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, captured: target });
            }
            break; // Stop at first piece
          }
          nr += dr;
          nc += dc;
        }
      }
      break;
    }

    case "C": {
      // Cannon: moves like chariot when not capturing, jumps over 1 screen when capturing
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (const [dr, dc] of dirs) {
        let nr = r + dr;
        let nc = c + dc;
        let hasScreen = false;

        while (isInBoard(nr, nc)) {
          const target = board[nr][nc];
          if (!hasScreen) {
            if (target === null) {
              moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, captured: null });
            } else {
              hasScreen = true; // Found screen piece
            }
          } else {
            if (target !== null) {
              if (target.side === oppSide) {
                moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, captured: target });
              }
              break; // Stop after first piece behind screen
            }
          }
          nr += dr;
          nc += dc;
        }
      }
      break;
    }

    case "P": {
      // Soldier/Pawn
      const forwardDir = side === "RED" ? -1 : 1;
      const crossed = hasCrossedRiver(r, side);

      // Forward step
      const fr = r + forwardDir;
      if (isInBoard(fr, c)) {
        const target = board[fr][c];
        if (!target || target.side === oppSide) {
          moves.push({ fromR: r, fromC: c, toR: fr, toC: c, captured: target });
        }
      }

      // Horizontal steps if crossed river
      if (crossed) {
        for (const dc of [-1, 1]) {
          const nc = c + dc;
          if (isInBoard(r, nc)) {
            const target = board[r][nc];
            if (!target || target.side === oppSide) {
              moves.push({ fromR: r, fromC: c, toR: r, toC: nc, captured: target });
            }
          }
        }
      }
      break;
    }
  }

  return moves;
}

// Apply move on a board
export function applyMove(board: BoardState, move: Move): BoardState {
  const newBoard = cloneBoard(board);
  const piece = newBoard[move.fromR][move.fromC];
  newBoard[move.fromR][move.fromC] = null;
  newBoard[move.toR][move.toC] = piece;
  return newBoard;
}

// Check if King is in Check (bị Chiếu Tướng)
export function isKingInCheck(board: BoardState, side: PieceSide): boolean {
  const king = findKing(board, side);
  if (!king) return true; // King dead

  const oppSide: PieceSide = side === "RED" ? "BLACK" : "RED";

  // Check all opponent pieces to see if any can capture the king
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const piece = board[r][c];
      if (piece && piece.side === oppSide) {
        const moves = getPieceMoves(board, r, c);
        if (moves.some((m) => m.toR === king.r && m.toC === king.c)) {
          return true;
        }
      }
    }
  }

  // Also check Flying General
  if (isFlyingGeneral(board)) return true;

  return false;
}

// Get all strictly LEGAL moves for a side (filters out moves leading to self-check or flying general)
export function getAllLegalMoves(board: BoardState, side: PieceSide): Move[] {
  const legalMoves: Move[] = [];

  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const piece = board[r][c];
      if (piece && piece.side === side) {
        const pieceMoves = getPieceMoves(board, r, c);
        for (const m of pieceMoves) {
          const nextBoard = applyMove(board, m);
          if (!isKingInCheck(nextBoard, side)) {
            legalMoves.push(m);
          }
        }
      }
    }
  }

  return legalMoves;
}

// Evaluate board score from BLACK (AI)'s perspective: positive = AI winning, negative = RED winning
export function evaluateBoard(board: BoardState): number {
  let redScore = 0;
  let blackScore = 0;

  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const piece = board[r][c];
      if (!piece) continue;

      const baseVal = PIECE_VALUES[piece.type];
      let pstVal = 0;

      if (piece.side === "RED") {
        if (piece.type === "P") pstVal = PAWN_PST[r][c];
        else if (piece.type === "H") pstVal = HORSE_PST[r][c];
        else if (piece.type === "R") pstVal = CHARIOT_PST[r][c];
        else if (piece.type === "C") pstVal = CANNON_PST[r][c];
        else if (piece.type === "A" || piece.type === "E") pstVal = 10;

        redScore += baseVal + pstVal;
      } else {
        // Black: invert row index for PST
        const invR = 9 - r;
        if (piece.type === "P") pstVal = PAWN_PST[invR][c];
        else if (piece.type === "H") pstVal = HORSE_PST[invR][c];
        else if (piece.type === "R") pstVal = CHARIOT_PST[invR][c];
        else if (piece.type === "C") pstVal = CANNON_PST[invR][c];
        else if (piece.type === "A" || piece.type === "E") pstVal = 10;

        blackScore += baseVal + pstVal;
      }
    }
  }

  // Check bonuses
  if (isKingInCheck(board, "RED")) blackScore += 80;
  if (isKingInCheck(board, "BLACK")) redScore += 80;

  return blackScore - redScore;
}

// Alpha-Beta Minimax with Move Ordering
export function minimax(
  board: BoardState,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean
): number {
  const currentSide: PieceSide = isMaximizing ? "BLACK" : "RED";
  const legalMoves = getAllLegalMoves(board, currentSide);

  if (legalMoves.length === 0) {
    // Checkmate or Stalemate
    if (isKingInCheck(board, currentSide)) {
      return isMaximizing ? -20000 + (4 - depth) * 100 : 20000 - (4 - depth) * 100;
    }
    return 0; // Draw / Stalemate
  }

  if (depth === 0) {
    return evaluateBoard(board);
  }

  // Move ordering: Prioritize captures first (MVV-LVA heuristic)
  legalMoves.sort((a, b) => {
    const valA = a.captured ? PIECE_VALUES[a.captured.type] : 0;
    const valB = b.captured ? PIECE_VALUES[b.captured.type] : 0;
    return valB - valA;
  });

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of legalMoves) {
      const nextBoard = applyMove(board, move);
      const evalScore = minimax(nextBoard, depth - 1, alpha, beta, false);
      maxEval = Math.max(maxEval, evalScore);
      alpha = Math.max(alpha, evalScore);
      if (beta <= alpha) break; // Alpha-beta pruning
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of legalMoves) {
      const nextBoard = applyMove(board, move);
      const evalScore = minimax(nextBoard, depth - 1, alpha, beta, true);
      minEval = Math.min(minEval, evalScore);
      beta = Math.min(beta, evalScore);
      if (beta <= alpha) break; // Alpha-beta pruning
    }
    return minEval;
  }
}

// Best Move Selector for AI with difficulty scaling
export function getBestAIMove(board: BoardState, difficulty: AIDifficulty): Move | null {
  const legalMoves = getAllLegalMoves(board, "BLACK");
  if (legalMoves.length === 0) return null;

  // Move ordering
  legalMoves.sort((a, b) => {
    const valA = a.captured ? PIECE_VALUES[a.captured.type] : 0;
    const valB = b.captured ? PIECE_VALUES[b.captured.type] : 0;
    return valB - valA;
  });

  if (difficulty === "EASY") {
    // Sơ nhập: 1-ply evaluation + occasional capture randomness
    const evaluatedMoves = legalMoves.map((move) => {
      const nextBoard = applyMove(board, move);
      const baseEval = evaluateBoard(nextBoard);
      const noise = (Math.random() - 0.5) * 60;
      return { move, score: baseEval + noise };
    });
    evaluatedMoves.sort((a, b) => b.score - a.score);
    return evaluatedMoves[0]?.move || legalMoves[0];
  }

  // Medium (depth 2) vs Hard (depth 3-4)
  const searchDepth = difficulty === "MEDIUM" ? 2 : 3;

  let bestMove: Move = legalMoves[0];
  let bestScore = -Infinity;
  let alpha = -Infinity;
  const beta = Infinity;

  for (const move of legalMoves) {
    const nextBoard = applyMove(board, move);
    const score = minimax(nextBoard, searchDepth - 1, alpha, beta, false);

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
    alpha = Math.max(alpha, score);
  }

  return bestMove;
}

// Traditional Xiangqi Move Notation in Vietnamese (e.g. "Pháo 2 bình 5", "Mã 8 tiến 7")
export function formatXiangqiNotation(board: BoardState, move: Move): string {
  const piece = board[move.fromR][move.fromC];
  if (!piece) return "Nước đi";

  const nameMap: Record<PieceType, { red: string; black: string }> = {
    K: { red: "Tướng", black: "Tướng" },
    A: { red: "Sĩ", black: "Sĩ" },
    E: { red: "Tượng", black: "Tượng" },
    H: { red: "Mã", black: "Mã" },
    R: { red: "Xe", black: "Xe" },
    C: { red: "Pháo", black: "Pháo" },
    P: { red: "Binh", black: "Tốt" },
  };

  const pName = piece.side === "RED" ? nameMap[piece.type].red : nameMap[piece.type].black;
  const fromColNotation = piece.side === "RED" ? 9 - move.fromC : move.fromC + 1;
  const toColNotation = piece.side === "RED" ? 9 - move.toC : move.toC + 1;

  if (move.fromR === move.toR) {
    return `${pName} ${fromColNotation} bình ${toColNotation}`;
  }

  const isAdvancing = piece.side === "RED" ? move.toR < move.fromR : move.toR > move.fromR;
  const actionWord = isAdvancing ? "tiến" : "thoái";

  // For Chariot, Cannon, Pawn, King moving straight
  if (move.fromC === move.toC) {
    const steps = Math.abs(move.toR - move.fromR);
    return `${pName} ${fromColNotation} ${actionWord} ${steps}`;
  }

  // Diagonal movement (Horse, Elephant, Advisor)
  return `${pName} ${fromColNotation} ${actionWord} ${toColNotation}`;
}

// Hanzi Piece Labels
export const PIECE_SYMBOLS: Record<PieceType, { RED: string; BLACK: string; vn: string }> = {
  K: { RED: "帥", BLACK: "將", vn: "Tướng" },
  A: { RED: "仕", BLACK: "士", vn: "Sĩ" },
  E: { RED: "相", BLACK: "象", vn: "Tượng" },
  H: { RED: "傌", BLACK: "馬", vn: "Mã" },
  R: { RED: "俥", BLACK: "車", vn: "Xe" },
  C: { RED: "炮", BLACK: "砲", vn: "Pháo" },
  P: { RED: "兵", BLACK: "卒", vn: "Tốt" },
};
