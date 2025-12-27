'use client';

import React, { useState } from 'react';
import { type Log, useGamification } from '@/context/gamification-context';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

type HistoryLogProps = {
  logs: Log[];
  isOpen: boolean;
  onClose: () => void;
};

export const HistoryLog = ({ logs, isOpen, onClose }: HistoryLogProps) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const { deleteLogs } = useGamification();

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === logs.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(logs.map(l => l.id));
    }
  };
  
  const handleDelete = () => {
    if (selectedIds.length === 0) return;
    deleteLogs(selectedIds);
    setSelectedIds([]); // Clear selection after deleting
  };

  const handleExportPdf = () => {
    const doc = new jsPDF();
    const tableData = logs
      .filter(log => selectedIds.includes(log.id))
      .map(log => [
        log.timestamp,
        log.chapter,
        log.lesson,
        log.question,
        log.userAnswer,
        log.isCorrect ? 'Correct' : 'Incorrect',
      ]);

    doc.setFontSize(20);
    doc.text('Mathventure Achievement Report', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 28);

    (doc as any).autoTable({
      startY: 35,
      head: [['Date', 'Chapter', 'Lesson', 'Question', 'Answer', 'Status']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [220, 38, 38] }, // Red color for header
      styles: {
        font: 'helvetica',
        fontSize: 8,
      },
      columnStyles: {
        0: { cellWidth: 30 }, // Timestamp
        1: { cellWidth: 25 }, // Chapter
        2: { cellWidth: 25 }, // Lesson
        3: { cellWidth: 'auto' }, // Question
        4: { cellWidth: 20 }, // Answer
        5: { cellWidth: 15 }, // Status
      },
      didParseCell: function(data: any) {
        if (data.column.index === 5 && data.cell.section === 'body') {
            if (data.cell.text[0] === 'Correct') {
                data.cell.styles.textColor = [0, 128, 0]; // Green
            } else {
                data.cell.styles.textColor = [255, 0, 0]; // Red
            }
        }
      }
    });

    doc.save(`Mathventure_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  };


  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/95 flex flex-col p-6 animate-fade-in-up"
      onClick={onClose}
    >
      <div
        className="relative w-full h-full max-w-6xl mx-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Actions */}
        <div className="flex justify-between items-center border-b border-red-900 pb-4 mb-6">
          <h2 className="text-2xl font-black text-white italic">MISSION HISTORY LOG</h2>
          <div className="flex items-center gap-2 md:gap-4">
            <button className="px-3 py-2 bg-red-900/20 border border-red-600 text-red-500 rounded text-xs" onClick={handleSelectAll}>
              {selectedIds.length === logs.length ? 'DESELECT ALL' : 'SELECT ALL'}
            </button>
            <button
              onClick={handleExportPdf}
              className="px-3 py-2 bg-red-600 text-white rounded text-xs hover:bg-red-700 disabled:bg-gray-600"
              disabled={selectedIds.length === 0}
            >
              EXPORT PDF
            </button>
            <button
              onClick={handleDelete}
              className="px-3 py-2 bg-gray-800 text-red-500 rounded text-xs border border-red-900 hover:bg-red-900/50 disabled:bg-gray-900 disabled:text-gray-600 disabled:cursor-not-allowed"
              disabled={selectedIds.length === 0}
            >
              DELETE
            </button>
            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-red-600/50 hover:bg-red-600 text-white text-3xl font-bold transition-colors"
              aria-label="Close History Log"
            >
              ×
            </button>
          </div>
        </div>

        {/* Log Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto h-[calc(100vh-150px)] pr-2">
          {logs.map((log) => (
            <div 
              key={log.id}
              onClick={() => toggleSelect(log.id)}
              className={`p-4 rounded-xl border transition-all cursor-pointer ${
                selectedIds.includes(log.id) 
                ? 'border-red-500 bg-red-900/20 shadow-[0_0_15px_rgba(255,0,0,0.3)]' 
                : 'border-red-900/30 bg-black/40 hover:border-red-600'
              }`}
            >
              <div className="flex justify-between text-[10px] text-red-500 font-mono mb-2">
                <span>{log.chapter}</span>
                <span>{log.timestamp}</span>
              </div>
              <p className="text-white font-bold mb-1 line-clamp-2">{log.question}</p>
              <p className={log.isCorrect ? 'text-green-400 text-sm' : 'text-red-400 text-sm'}>
                Answer: {log.userAnswer}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
