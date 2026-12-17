/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { OfflineSaveBackup } from "../utils/OfflineSaveBackup";
import { soundEffects } from "../utils/SoundEffects";
import {
  Download,
  Upload,
  Copy,
  Check,
  AlertTriangle,
  FileText,
  ShieldCheck,
  X,
  RefreshCw,
  HardDrive
} from "lucide-react";

interface OfflineBackupModalProps {
  onClose: () => void;
  onRestoreSuccess: () => void;
}

export const OfflineBackupModal: React.FC<OfflineBackupModalProps> = ({
  onClose,
  onRestoreSuccess,
}) => {
  const [pasteText, setPasteText] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [pendingRestoreJson, setPendingRestoreJson] = useState<string | null>(null);

  const handleExportFile = () => {
    soundEffects.playClick();
    const success = OfflineSaveBackup.exportSaveToFile();
    if (success) {
      setStatusMsg({ text: "✨ Đã tải xuống tệp tin sao lưu .json thành công!", isError: false });
    } else {
      setStatusMsg({ text: "❌ Xuất tệp tin thất bại, xin vui lòng thử lại.", isError: true });
    }
  };

  const handleCopyClipboard = () => {
    try {
      const payload = OfflineSaveBackup.createBackupData();
      navigator.clipboard.writeText(JSON.stringify(payload));
      setCopied(true);
      soundEffects.playClick();
      setStatusMsg({ text: "📋 Đã sao chép mã dữ liệu sao lưu vào bộ nhớ tạm!", isError: false });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setStatusMsg({ text: "❌ Không thể sao chép vào bộ nhớ tạm.", isError: true });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      if (content) {
        requestRestoreConfirmation(content);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handlePasteRestore = () => {
    if (!pasteText.trim()) {
      setStatusMsg({ text: "Vui lòng dán chuỗi dữ liệu sao lưu trước khi khôi phục!", isError: true });
      return;
    }
    requestRestoreConfirmation(pasteText.trim());
  };

  const requestRestoreConfirmation = (jsonStr: string) => {
    soundEffects.playClick();
    setStatusMsg(null);
    setPendingRestoreJson(jsonStr);
  };

  const executeRestore = () => {
    if (!pendingRestoreJson) return;
    const res = OfflineSaveBackup.importSaveFromJson(pendingRestoreJson);
    setPendingRestoreJson(null);
    if (res.success) {
      soundEffects.playBreakthrough();
      setStatusMsg({ text: res.message, isError: false });
      setTimeout(() => {
        onRestoreSuccess();
        window.location.reload();
      }, 1200);
    } else {
      setStatusMsg({ text: res.message, isError: true });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in font-sans">
      <div className="relative max-w-lg w-full bg-slate-900 border-2 border-amber-500/50 rounded-3xl p-5 sm:p-6 shadow-2xl text-slate-100 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/30 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400 shrink-0">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-serif font-black text-amber-300 uppercase tracking-wide">
                SAO LƯU & KHÔI PHỤC (OFFLINE SAVE)
              </h2>
              <p className="text-[11px] text-slate-400 font-mono">
                Bảo vệ toàn vẹn dữ liệu tu tiên • Chuyển thiết bị dễ dàng
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng cửa sổ sao lưu"
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Inline Two-Step Confirmation Card */}
        {pendingRestoreJson && (
          <div className="p-3.5 rounded-2xl border-2 border-amber-500/60 bg-amber-950/50 text-xs mb-4 space-y-2.5 animate-fade-in">
            <div className="flex items-start gap-2 text-amber-200 font-medium leading-relaxed">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Xác nhận ghi đè dữ liệu:</strong> Khôi phục bản sao lưu sẽ thay thế toàn bộ tiến trình nhân vật hiện tại. Đạo hữu chắc chắn muốn tiếp tục?
              </span>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => {
                  soundEffects.playClick();
                  setPendingRestoreJson(null);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-serif font-bold text-xs cursor-pointer transition"
              >
                Hủy Bỏ
              </button>
              <button
                onClick={executeRestore}
                className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-serif font-black text-xs cursor-pointer transition shadow-md"
              >
                Xác Nhận Khôi Phục
              </button>
            </div>
          </div>
        )}

        {/* Status Message */}
        {statusMsg && (
          <div
            className={`p-3 rounded-xl border text-xs font-mono mb-4 flex items-center gap-2 animate-fade-in ${
              statusMsg.isError
                ? "bg-rose-950/60 border-rose-500/50 text-rose-300"
                : "bg-emerald-950/60 border-emerald-500/50 text-emerald-300"
            }`}
          >
            <span>{statusMsg.isError ? "⚠️" : "✨"}</span>
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* Content */}
        <div className="space-y-4 overflow-y-auto pr-1 custom-scrollbar">
          {/* Section 1: Export */}
          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-serif font-bold text-amber-200 uppercase tracking-wider flex items-center gap-1.5">
                <Download className="w-4 h-4 text-amber-400" /> 1. XUẤT TỆP SAO LƯU
              </h3>
              <span className="text-[10px] font-mono text-emerald-400">Đầy Đủ 100% Thuộc Tính</span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono leading-relaxed">
              Tải về máy tệp tin định dạng JSON chứa toàn bộ nhân vật, trang bị, ngũ hành, kinh mạch và đan điền.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                onClick={handleExportFile}
                className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-serif font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Tải Xuống Tệp .JSON</span>
              </button>

              <button
                onClick={handleCopyClipboard}
                className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-serif font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-amber-300" />}
                <span>{copied ? "Đã Chép!" : "Sao Chép Mã"}</span>
              </button>
            </div>
          </div>

          {/* Section 2: Import */}
          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl space-y-3">
            <h3 className="text-xs font-serif font-bold text-cyan-200 uppercase tracking-wider flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-cyan-400" /> 2. KHÔI PHỤC TIẾN TRÌNH
            </h3>

            {/* Option A: Upload file */}
            <div>
              <label className="block text-[11px] font-mono text-slate-300 mb-1.5">
                Cách 1: Tải lên tệp sao lưu (.json) từ thiết bị
              </label>
              <input
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="block w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-cyan-950/80 file:text-cyan-300 hover:file:bg-cyan-900 cursor-pointer border border-slate-800 rounded-xl p-1 bg-slate-900"
              />
            </div>

            {/* Option B: Paste text */}
            <div className="pt-2 border-t border-slate-900">
              <label className="block text-[11px] font-mono text-slate-300 mb-1.5">
                Cách 2: Dán chuỗi mã sao lưu
              </label>
              <textarea
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder='Dán nội dung JSON sao lưu vào đây... {"header": ...}'
                className="w-full h-20 p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-[11px] font-mono text-slate-300 focus:outline-none focus:border-amber-400 resize-none"
              />
              <button
                onClick={handlePasteRestore}
                className="mt-2 w-full py-2 px-3 rounded-xl bg-cyan-700 hover:bg-cyan-600 text-white font-serif font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Khôi Phục Từ Chuỗi Mã Đã Dán</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="border-t border-slate-800 pt-3 mt-4 text-[10px] text-slate-500 font-mono flex items-center justify-between">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Offline Local Storage Safe
          </span>
          <span>Phiên Bản Sao Lưu: v2.5</span>
        </div>
      </div>
    </div>
  );
};
