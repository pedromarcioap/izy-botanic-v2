import React from 'react';
import { Button } from '../components/common/Button';

interface ConfirmModalProps {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal = ({ title, message, confirmText = "Confirmar", cancelText = "Cancelar", onConfirm, onCancel }: ConfirmModalProps) => {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in">
      <div className="card border-danger bg-black/90 flex flex-col gap-4 text-center p-6 m-4 rounded-lg shadow-xl">
        <div>
          <p className="text-danger font-bold text-sm uppercase tracking-wide">{title}</p>
          <p className="text-sm text-muted mt-1">{message}</p>
        </div>
        <div className="flex gap-3">
          <Button size="sm" variant="ghost" onClick={onCancel} className="flex-1">{cancelText}</Button>
          <Button size="sm" variant="danger" onClick={onConfirm} className="flex-1">{confirmText}</Button>
        </div>
      </div>
    </div>
  );
};
