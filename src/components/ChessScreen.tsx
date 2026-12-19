/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Trophy,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Award,
  Swords,
  Shield,
  Lightbulb,
  History,
  Volume2,
  ChevronRight,
  Flame,
  CheckCircle2,
  AlertTriangle,
  X,
} from "lucide-react";
import {
  BoardState,
  Move,
  PieceSide,
  AIDifficulty,
  getInitialBoard,
  getAllLegalMoves,
  getPieceMoves,
  applyMove,
  isKingInCheck,
  getBestAIMove,
  formatXiangqiNotation,
  PIECE_SYMBOLS,
  findKing,
  ChessPiece,
} from "../utils/XiangqiEngine";
import { soundEffects } from "../utils/SoundEffects";

interface ChessScreenProps {
  onClose?: () => void;
  onAddMessage?: (msg: string) => void;
  onRewardGold?: (amount: number) => void;
}

export default function ChessScreen({ onClose, onAddMessage, onRewardGold }: ChessScreenProps) {
  const [board, setBoard] = useState<BoardState>(getInitialBoard);
  const [selectedPos, setSelectedPos] = useState<{ r: number; c: number } | null>(null);
  const [turn, setTurn] = useState<PieceSide>("RED");
  const [difficulty, setDifficulty] = useState<AIDifficulty>("MEDIUM");
  const [gameResult, setGameResult] = useState<"PLAYER_WIN" | "AI_WIN" | "DRAW" | null>(null);
  const [prestigePoints, setPrestigePoints] = useState<number>(100);
  const [winsCount, setWinsCount] = useState<number>(0);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);

  // History tracking for Undo and Notation Log
  const [history, setHistory] = useState<{ board: BoardState; move: Move; notation: string }[]>([]);
  const [capturedRed, setCapturedRed] = useState<ChessPiece[]>([]);
  const [capturedBlack, setCapturedBlack] = useState<ChessPiece[]>([]);
  const [hintMove, setHintMove] = useState<Move | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);

  // Last executed move for visual trail
  const [lastMove, setLastMove] = useState<Move | null>(null);

  // Check state
  const isRedInCheck = useMemo(() => isKingInCheck(board, "RED"), [board]);
  const isBlackInCheck = useMemo(() => isKingInCheck(board, "BLACK"), [board]);

  // Audio alert on check
  useEffect(() => {
    if (isRedInCheck && !gameResult) {
      soundEffects.playShield();
    } else if (isBlackInCheck && !gameResult) {
      soundEffects.playChime();
    }
  }, [isRedInCheck, isBlackInCheck, gameResult]);

  // Calculate legal moves for selected piece
  const legalMovesForSelected = useMemo(() => {
    if (!selectedPos || turn !== "RED" || gameResult) return [];
    const allLegal = getAllLegalMoves(board, "RED");
    return allLegal.filter((m) => m.fromR === selectedPos.r && m.fromC === selectedPos.c);
  }, [board, selectedPos, turn, gameResult]);

  // Handle cell click by human player (RED)
  const handleCellClick = (r: number, c: number) => {
    if (gameResult || turn !== "RED" || isAiThinking) return;

    const clickedPiece = board[r][c];

    // If clicking own piece, select it
    if (clickedPiece && clickedPiece.side === "RED") {
      soundEffects.playClick();
      setSelectedPos({ r, c });
      setHintMove(null);
      return;
    }

    // If a piece was already selected, attempt move
    if (selectedPos) {
      const targetMove = legalMovesForSelected.find((m) => m.toR === r && m.toC === c);

      if (targetMove) {
        executePlayerMove(targetMove);
      } else {
        // Deselect if clicking invalid empty cell or opponent piece outside range
        setSelectedPos(null);
      }
    }
  };

  // Execute player move
  const executePlayerMove = (move: Move) => {
    const notation = formatXiangqiNotation(board, move);
    const targetPiece = board[move.toR][move.toC];

    if (targetPiece) {
      soundEffects.playSlash();
      setCapturedBlack((prev) => [...prev, targetPiece]);
    } else {
      soundEffects.playClick();
    }

    const nextBoard = applyMove(board, move);
    setBoard(nextBoard);
    setLastMove(move);
    setSelectedPos(null);
    setHintMove(null);
    setHistory((prev) => [...prev, { board: cloneBoardState(board), move, notation }]);

    // Check if Black has any legal moves left
    const blackLegalMoves = getAllLegalMoves(nextBoard, "BLACK");

    if (blackLegalMoves.length === 0) {
      if (isKingInCheck(nextBoard, "BLACK")) {
        // Player wins by Checkmate!
        handleGameEnd("PLAYER_WIN");
      } else {
        // Stalemate -> Draw
        handleGameEnd("DRAW");
      }
      return;
    }

    // Hand turn over to AI
    setTurn("BLACK");
    setIsAiThinking(true);

    // AI thinking delay for natural feel
    const thinkingTime = difficulty === "HARD" ? 600 : difficulty === "MEDIUM" ? 450 : 300;
    setTimeout(() => {
      executeAIMove(nextBoard);
    }, thinkingTime);
  };

  // Execute AI move
  const executeAIMove = (currentBoard: BoardState) => {
    const aiMove = getBestAIMove(currentBoard, difficulty);

    if (!aiMove) {
      // AI has no moves
      if (isKingInCheck(currentBoard, "BLACK")) {
        handleGameEnd("PLAYER_WIN");
      } else {
        handleGameEnd("DRAW");
      }
      setIsAiThinking(false);
      return;
    }

    const notation = formatXiangqiNotation(currentBoard, aiMove);
    const targetPiece = currentBoard[aiMove.toR][aiMove.toC];

    if (targetPiece) {
      soundEffects.playHit();
      setCapturedRed((prev) => [...prev, targetPiece]);
    } else {
      soundEffects.playClick();
    }

    const nextBoard = applyMove(currentBoard, aiMove);
    setBoard(nextBoard);
    setLastMove(aiMove);
    setHistory((prev) => [...prev, { board: cloneBoardState(currentBoard), move: aiMove, notation }]);
    setIsAiThinking(false);

    // Check if Player has any legal moves left
    const redLegalMoves = getAllLegalMoves(nextBoard, "RED");

    if (redLegalMoves.length === 0) {
      if (isKingInCheck(nextBoard, "RED")) {
        handleGameEnd("AI_WIN");
      } else {
        handleGameEnd("DRAW");
      }
      return;
    }

    setTurn("RED");
  };

  // Game End Handler
  const handleGameEnd = (result: "PLAYER_WIN" | "AI_WIN" | "DRAW") => {
    setGameResult(result);
    setIsAiThinking(false);

    if (result === "PLAYER_WIN") {
      soundEffects.playQuestComplete();
      const goldReward = difficulty === "HARD" ? 800 : difficulty === "MEDIUM" ? 400 : 200;
      const prestigeReward = difficulty === "HARD" ? 120 : difficulty === "MEDIUM" ? 60 : 30;

      setPrestigePoints((p) => p + prestigeReward);
      setWinsCount((w) => w + 1);

      if (onRewardGold) onRewardGold(goldReward);
      if (onAddMessage) {
        onAddMessage(
          `🏆 [Cờ Tướng] Tuyệt kỹ chiếu bí! Thắng Cao Nhân cấp ${
            difficulty === "HARD" ? "Kỳ Vương" : difficulty === "MEDIUM" ? "Cao Thủ" : "Sơ Nhập"
          }, nhận +${goldReward} Vàng và +${prestigeReward} Danh Vọng!`
        );
      }
    } else if (result === "AI_WIN") {
      soundEffects.playDefeat();
      if (onAddMessage) {
        onAddMessage("❌ [Cờ Tướng] Kỳ đạo thâm sâu, Cao Nhân đã chiếu bí bạn! Hãy phục hồi và thử lại.");
      }
    } else {
      if (onAddMessage) {
        onAddMessage("🤝 [Cờ Tướng] Thế cờ hòa quyện, bất phân thắng bại!");
      }
    }
  };

  // Provide AI Hint for Player
  const handleRequestHint = () => {
    if (turn !== "RED" || gameResult || isAiThinking) return;
    soundEffects.playChime();

    // Invert board perspective to calculate best move for RED using minimax
    const redMoves = getAllLegalMoves(board, "RED");
    if (redMoves.length === 0) return;

    // Evaluate best red move
    let bestRedMove = redMoves[0];
    let bestVal = Infinity; // Lower score in evaluateBoard means better for RED

    for (const m of redMoves) {
      const nb = applyMove(board, m);
      const val = isKingInCheck(nb, "BLACK") ? -9999 : 0;
      if (val < bestVal) {
        bestVal = val;
        bestRedMove = m;
      }
    }

    setHintMove(bestRedMove);
    setSelectedPos({ r: bestRedMove.fromR, c: bestRedMove.fromC });

    const notation = formatXiangqiNotation(board, bestRedMove);
    if (onAddMessage) {
      onAddMessage(`💡 [Thần Cơ Chỉ Điểm]: Nước đi khuyên dùng là [${notation}].`);
    }
  };

  // Undo Last Turn (Player + AI moves)
  const handleUndoMove = () => {
    if (history.length < 2 || isAiThinking || gameResult) return;
    soundEffects.playClick();

    // Revert 2 moves
    const targetHistory = history.slice(0, history.length - 2);
    const prevEntry = targetHistory[targetHistory.length - 1];

    if (prevEntry) {
      setBoard(prevEntry.board);
      setLastMove(prevEntry.move);
    } else {
      setBoard(getInitialBoard());
      setLastMove(null);
    }

    setHistory(targetHistory);
    setSelectedPos(null);
    setHintMove(null);
    setTurn("RED");
    setGameResult(null);
  };

  // Reset Game
  const handleResetGame = () => {
    soundEffects.playClick();
    setBoard(getInitialBoard());
    setSelectedPos(null);
    setTurn("RED");
    setGameResult(null);
    setHistory([]);
    setCapturedRed([]);
    setCapturedBlack([]);
    setLastMove(null);
    setHintMove(null);
    setIsAiThinking(false);
  };

  // Helper deep copy
  const cloneBoardState = (b: BoardState): BoardState => {
    return b.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
  };

  // Red King & Black King positions for check aura
  const redKingPos = useMemo(() => findKing(board, "RED"), [board]);
  const blackKingPos = useMemo(() => findKing(board, "BLACK"), [board]);

  return (
    <div
      id="xiangqi-game-screen"
      className="bg-slate-950 text-slate-100 rounded-2xl border border-amber-500/40 p-4 sm:p-6 shadow-2xl max-w-4xl mx-auto flex flex-col gap-4 animate-fade-in relative overflow-hidden"
    >
      {/* Ambient background glow */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-amber-500/20 pb-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-amber-500/20 to-amber-700/10 border border-amber-500/40 rounded-xl text-amber-400 shadow-inner">
            <Trophy className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-serif font-black text-amber-300 tracking-wide">
                KỲ NGHỆ VÕ LÂM • CỜ TƯỚNG
              </h2>
              <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/30 text-caption font-mono text-amber-300 font-bold">
                AI TRÍ TUỆ CAO
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Đấu trí cùng Cao Nhân Giang Hồ • Đoạt Kỳ Vương & Thưởng Vàng Tu Luyện
            </p>
          </div>
        </div>

        {/* Stats Pills */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <div className="bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800 text-amber-300 flex items-center gap-1.5 shadow">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>Danh Vọng: <b>{prestigePoints}</b></span>
          </div>
          <div className="bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800 text-emerald-300 flex items-center gap-1.5 shadow">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Thắng: <b>{winsCount}</b></span>
          </div>
        </div>
      </div>

      {/* DIFFICULTY & STATUS BAR */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 text-xs">
        {/* Difficulty selector */}
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 font-serif font-bold text-caption flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-amber-400" /> Độ Khó AI:
          </span>
          <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-800">
            {(
              [
                { id: "EASY", label: "Sơ Nhập", color: "text-emerald-400" },
                { id: "MEDIUM", label: "Cao Thủ", color: "text-amber-400" },
                { id: "HARD", label: "Kỳ Vương", color: "text-rose-400" },
              ] as const
            ).map((d) => (
              <button
                key={d.id}
                disabled={isAiThinking}
                onClick={() => {
                  soundEffects.playClick();
                  setDifficulty(d.id);
                }}
                className={`px-2.5 py-1 rounded-md text-caption font-bold transition flex items-center gap-1 cursor-pointer ${
                  difficulty === d.id
                    ? "bg-amber-500 text-slate-950 shadow"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Turn indicator & Check status */}
        <div className="flex items-center gap-2">
          {isAiThinking ? (
            <div className="flex items-center gap-1.5 text-amber-400 font-mono font-bold animate-pulse text-xs">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Cao Nhân đang tính kế...
            </div>
          ) : turn === "RED" ? (
            <div className="flex items-center gap-1.5 text-rose-400 font-bold text-xs bg-rose-950/40 px-2.5 py-1 rounded-lg border border-rose-500/30">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <span>Lượt Bạn (Quân Đỏ 🔴)</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-slate-300 font-bold text-xs bg-slate-800 px-2.5 py-1 rounded-lg">
              <span>Lượt Cao Nhân (Quân Đen ⚫)</span>
            </div>
          )}

          {/* Check Alert Banner */}
          {(isRedInCheck || isBlackInCheck) && !gameResult && (
            <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-serif font-black text-caption animate-bounce shadow-[0_0_12px_rgba(225,29,72,0.8)]">
              ⚠️ {isRedInCheck ? "BẠN BỊ CHIẾU TƯỚNG!" : "CHIẾU TƯỚNG CAO NHÂN!"}
            </span>
          )}
        </div>
      </div>

      {/* MAIN GAME AREA: BOARD + SIDE PANELS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* XIANGQI BOARD CONTAINER (9 Columns) */}
        <div className="lg:col-span-8 flex flex-col items-center">
          {/* Wood Chess Table Frame */}
          <div className="relative p-3 sm:p-4 rounded-2xl bg-gradient-to-b from-amber-950 via-[#3b1f0c] to-amber-950 border-4 border-amber-800/80 shadow-[0_15px_35px_rgba(0,0,0,0.8)] max-w-full overflow-hidden select-none">
            
            {/* Top Coordinate Header (1-9 for Black) */}
            <div className="grid grid-cols-9 text-center text-caption font-mono text-amber-300/60 pb-1 px-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <span key={`top_${num}`}>{num}</span>
              ))}
            </div>

            {/* Board Surface */}
            <div className="relative grid grid-cols-9 gap-1 sm:gap-1.5 bg-[#d4a373]/90 p-2 sm:p-3 rounded-xl border-2 border-amber-900/90 shadow-inner">
              
              {/* Board Background Grid Lines Overlay */}
              <div className="absolute inset-0 pointer-events-none opacity-30 flex flex-col justify-between p-2">
                {/* Horizontal line accents */}
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="w-full h-px bg-amber-950" />
                ))}
              </div>

              {/* RENDER CELLS & PIECES */}
              {board.map((row, r) =>
                row.map((cell, c) => {
                  const isSelected = selectedPos?.r === r && selectedPos?.c === c;
                  const isLegalTarget = legalMovesForSelected.some((m) => m.toR === r && m.toC === c);
                  const isLastMoveFrom = lastMove?.fromR === r && lastMove?.fromC === c;
                  const isLastMoveTo = lastMove?.toR === r && lastMove?.toC === c;
                  const isHintFrom = hintMove?.fromR === r && hintMove?.fromC === c;
                  const isHintTo = hintMove?.toR === r && hintMove?.toC === c;

                  const isRedKingInDanger = isRedInCheck && redKingPos?.r === r && redKingPos?.c === c;
                  const isBlackKingInDanger = isBlackInCheck && blackKingPos?.r === r && blackKingPos?.c === c;

                  // Palace Cells
                  const isPalaceCell =
                    (r <= 2 && c >= 3 && c <= 5) || (r >= 7 && c >= 3 && c <= 5);

                  // River indicator
                  const isRiverRow = r === 4 || r === 5;

                  return (
                    <button
                      key={`${r}_${c}`}
                      onClick={() => handleCellClick(r, c)}
                      disabled={isAiThinking || Boolean(gameResult)}
                      className={`relative aspect-square rounded-lg flex items-center justify-center transition-all duration-150 cursor-pointer ${
                        isSelected
                          ? "bg-amber-200/90 ring-4 ring-amber-400 scale-105 shadow-xl z-20"
                          : isLegalTarget
                          ? "bg-emerald-300/50 ring-2 ring-emerald-500 hover:bg-emerald-300/80 z-10"
                          : isLastMoveTo
                          ? "bg-amber-300/40 ring-2 ring-amber-400"
                          : isLastMoveFrom
                          ? "bg-amber-300/20"
                          : isPalaceCell
                          ? "bg-amber-800/25 hover:bg-amber-800/40"
                          : isRiverRow
                          ? "bg-sky-900/20 hover:bg-amber-800/30"
                          : "hover:bg-amber-800/30"
                      }`}
                    >
                      {/* Hint Highlight */}
                      {(isHintFrom || isHintTo) && (
                        <span className="absolute inset-0 rounded-lg ring-2 ring-cyan-400 bg-cyan-400/20 animate-pulse pointer-events-none" />
                      )}

                      {/* Check Ring for King */}
                      {(isRedKingInDanger || isBlackKingInDanger) && (
                        <span className="absolute inset-0 rounded-full ring-4 ring-rose-500 bg-rose-600/30 animate-ping pointer-events-none" />
                      )}

                      {/* Legal Move Indicator on Empty Cell */}
                      {isLegalTarget && !cell && (
                        <div className="w-3.5 h-3.5 rounded-full bg-emerald-600/80 ring-2 ring-emerald-300 shadow-md animate-pulse" />
                      )}

                      {/* Chess Piece Render */}
                      {cell ? (
                        <div
                          className={`relative w-8 h-8 sm:w-11 sm:h-11 rounded-full flex flex-col items-center justify-center font-serif font-black shadow-md border-2 transition-transform select-none ${
                            cell.side === "RED"
                              ? "bg-gradient-to-br from-amber-100 via-rose-50 to-amber-200 border-rose-600 text-rose-700 shadow-rose-950/40"
                              : "bg-gradient-to-br from-slate-800 via-slate-900 to-black border-slate-600 text-slate-100 shadow-black/80"
                          } ${isSelected ? "-translate-y-1 scale-110 shadow-2xl" : ""} ${
                            isLegalTarget && cell.side === "BLACK"
                              ? "ring-4 ring-rose-500 animate-pulse"
                              : ""
                          }`}
                        >
                          {/* Inner Token Ring */}
                          <div
                            className={`w-7 h-7 sm:w-9.5 sm:h-9.5 rounded-full border border-dashed flex flex-col items-center justify-center ${
                              cell.side === "RED" ? "border-rose-400/80" : "border-slate-500/80"
                            }`}
                          >
                            <span className="text-xs sm:text-base leading-none font-black drop-shadow-sm">
                              {PIECE_SYMBOLS[cell.type][cell.side]}
                            </span>
                            <span className="text-caption sm:text-caption font-sans leading-none font-bold opacity-85">
                              {PIECE_SYMBOLS[cell.type].vn}
                            </span>
                          </div>
                        </div>
                      ) : null}
                    </button>
                  );
                })
              )}
            </div>

            {/* River Calligraphy Banner (Between rows 4 & 5) */}
            <div className="my-1.5 py-1 px-4 rounded bg-amber-900/60 border border-amber-700/60 flex items-center justify-between text-caption font-serif font-bold text-amber-200/90 shadow-inner">
              <span>楚 河 • SỞ HÀ</span>
              <span className="text-caption text-amber-300/60 font-mono tracking-widest">
                — GIỚI TUYẾN —
              </span>
              <span>漢 界 • HÁN GIỚI</span>
            </div>

            {/* Bottom Coordinate Footer (9-1 for Red) */}
            <div className="grid grid-cols-9 text-center text-caption font-mono text-amber-300/60 pt-1 px-1">
              {[9, 8, 7, 6, 5, 4, 3, 2, 1].map((num) => (
                <span key={`bot_${num}`}>{num}</span>
              ))}
            </div>
          </div>
        </div>

        {/* SIDE PANELS (Captured Pieces, Move Log, Action Tools) */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          {/* Game Result Card */}
          {gameResult && (
            <div
              className={`p-4 rounded-xl border shadow-xl text-center flex flex-col items-center gap-2 animate-bounce-short ${
                gameResult === "PLAYER_WIN"
                  ? "bg-emerald-950/80 border-emerald-500 text-emerald-200"
                  : gameResult === "AI_WIN"
                  ? "bg-rose-950/80 border-rose-500 text-rose-200"
                  : "bg-slate-900/90 border-amber-500 text-amber-200"
              }`}
            >
              <Trophy className="w-8 h-8 text-amber-400" />
              <h3 className="font-serif font-black text-sm uppercase">
                {gameResult === "PLAYER_WIN"
                  ? "🎉 BẠN ĐÃ CHIẾU BÍ CAO NHÂN!"
                  : gameResult === "AI_WIN"
                  ? "❌ BẠN ĐÃ THẤT THỦ TRƯỚC CAO NHÂN!"
                  : "🤝 BẤT PHÂN THẮNG BẠI!"}
              </h3>
              <p className="text-xs opacity-90">
                {gameResult === "PLAYER_WIN"
                  ? `Nhận +${
                      difficulty === "HARD" ? "800" : difficulty === "MEDIUM" ? "400" : "200"
                    } Vàng và chiến tích vào hồ sơ tu vi!`
                  : "Kỳ lộ thiên biến vạn hóa, hãy bày lại bàn cờ phục thù!"}
              </p>
              <button
                onClick={handleResetGame}
                className="mt-2 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-serif font-black text-xs transition shadow-lg cursor-pointer"
              >
                Chơi Ván Mới
              </button>
            </div>
          )}

          {/* Quick Action Tools Toolbar */}
          <div className="grid grid-cols-3 gap-2 bg-slate-900/90 p-2.5 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={handleRequestHint}
              disabled={turn !== "RED" || Boolean(gameResult) || isAiThinking}
              title="Thần cơ chỉ điểm nước đi tối ưu"
              className="p-2 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-500/30 flex flex-col items-center gap-1 transition disabled:opacity-40 cursor-pointer"
            >
              <Lightbulb className="w-4 h-4 text-cyan-400" />
              <span className="text-caption font-bold font-serif">Gợi Ý</span>
            </button>

            <button
              onClick={handleUndoMove}
              disabled={history.length < 2 || Boolean(gameResult) || isAiThinking}
              title="Hoãn lại 1 nước đi"
              className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-700 flex flex-col items-center gap-1 transition disabled:opacity-40 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-slate-400" />
              <span className="text-caption font-bold font-serif">Hoãn Nước</span>
            </button>

            <button
              onClick={handleResetGame}
              title="Bắt đầu ván cờ mới"
              className="p-2 rounded-lg bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 border border-amber-500/30 flex flex-col items-center gap-1 transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-amber-400" />
              <span className="text-caption font-bold font-serif">Ván Mới</span>
            </button>
          </div>

          {/* Captured Pieces Panel (Quân Đã Ăn) */}
          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex flex-col gap-2 text-xs font-mono">
            <span className="font-serif font-bold text-slate-300 text-caption flex items-center gap-1.5">
              <Swords className="w-3.5 h-3.5 text-amber-400" /> QUÂN BỊ BẮT:
            </span>

            {/* Black pieces captured by Red */}
            <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800 flex items-center gap-1 overflow-x-auto min-h-8">
              <span className="text-caption text-slate-500 mr-1 shrink-0">Bắt Đen:</span>
              {capturedBlack.length === 0 ? (
                <span className="text-caption text-slate-600 italic">Chưa ăn quân</span>
              ) : (
                capturedBlack.map((p, idx) => (
                  <span
                    key={idx}
                    className="w-5 h-5 rounded-full bg-slate-800 border border-slate-600 text-slate-200 text-caption font-bold flex items-center justify-center shrink-0"
                  >
                    {PIECE_SYMBOLS[p.type].BLACK}
                  </span>
                ))
              )}
            </div>

            {/* Red pieces captured by Black */}
            <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800 flex items-center gap-1 overflow-x-auto min-h-8">
              <span className="text-caption text-slate-500 mr-1 shrink-0">Mất Đỏ:</span>
              {capturedRed.length === 0 ? (
                <span className="text-caption text-slate-600 italic">Chưa mất quân</span>
              ) : (
                capturedRed.map((p, idx) => (
                  <span
                    key={idx}
                    className="w-5 h-5 rounded-full bg-rose-950 border border-rose-600 text-rose-300 text-caption font-bold flex items-center justify-center shrink-0"
                  >
                    {PIECE_SYMBOLS[p.type].RED}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Move Notation Log (Kỳ Phổ) */}
          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex-1 flex flex-col gap-1.5 text-xs font-mono">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <span className="font-serif font-bold text-slate-300 text-caption flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-purple-400" /> KỲ PHỔ NƯỚC ĐI:
              </span>
              <span className="text-caption text-slate-500">{history.length} nước</span>
            </div>

            <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
              {history.length === 0 ? (
                <div className="text-caption text-slate-500 italic text-center py-4">
                  Chưa có nước đi nào. Hãy chọn quân cờ để bắt đầu!
                </div>
              ) : (
                history.map((entry, idx) => {
                  const isRedMove = idx % 2 === 0;
                  return (
                    <div
                      key={idx}
                      className={`text-caption px-2 py-1 rounded flex items-center justify-between ${
                        isRedMove
                          ? "bg-rose-950/20 text-rose-300 border-l-2 border-rose-500"
                          : "bg-slate-950/50 text-slate-300 border-l-2 border-slate-500"
                      }`}
                    >
                      <span className="text-caption text-slate-500 font-bold w-6">
                        #{idx + 1}
                      </span>
                      <span className="font-bold flex-1 text-center">{entry.notation}</span>
                      <span className="text-caption text-slate-500">
                        {isRedMove ? "🔴 Đỏ" : "⚫ Đen"}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info & Instructions */}
      <div className="bg-purple-950/20 border border-purple-500/20 rounded-xl p-2.5 text-caption font-mono text-purple-300/90 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <b>Quy Tắc Chuẩn Cờ Tướng</b>: Mã đi chữ Nhật (cản chân mã), Tượng đi chữ Điền không qua sông, Xe Pháo di chuyển tự do, Pháo cần ngòi để ăn quân.
          </span>
        </div>
      </div>
    </div>
  );
}
