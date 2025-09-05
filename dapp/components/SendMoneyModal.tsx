'use client';

import { useState } from 'react';
import {
  Modal,
  ModalContent,
} from '@/components/ui/modal';

interface SendMoneyModalProps {
  isOpen: boolean;
  onClose: () => void;
  userAddress: string;
  username: string;
}

export default function SendMoneyModal({ isOpen, onClose, userAddress, username }: SendMoneyModalProps) {
  const [recipient, setRecipient] = useState('');

  const handleSend = () => {
    // TODO: Implement send money functionality
    console.log('Sending money to:', recipient);
    onClose();
  };

  return (
    <Modal open={isOpen} onOpenChange={onClose}>
      <ModalContent className="sm:max-w-lg bg-white text-black">
        <div className="p-6 space-y-8">
          {/* Title */}
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-black">Send Money</h2>
          </div>

          <div className='space-y-4'>
            <label className="block text-sm font-medium text-black mb-2">
              Recipient Address
            </label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="Enter address or Starknet ID..."
              className="w-full px-4 py-3 bg-white border border-black/20 rounded-xl text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
            />
          </div>

          {/* Send Button */}
                      <button
              onClick={handleSend}
              className="w-full bg-black hover:bg-gray-800 text-white py-4 rounded-xl font-semibold text-lg transition-colors duration-200"
            >
              Send
            </button>
        </div>
      </ModalContent>
    </Modal>
  );
}
