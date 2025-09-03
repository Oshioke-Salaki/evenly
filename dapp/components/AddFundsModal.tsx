'use client';

import { useState } from 'react';
import { Copy, Check, ExternalLink, AlertCircle } from 'lucide-react';
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from '@/components/ui/modal';
import { Button } from '@/components/ui/button';

interface AddFundsModalProps {
  isOpen: boolean;
  onClose: () => void;
  walletAddress: string;
}

export default function AddFundsModal({ isOpen, onClose, walletAddress }: AddFundsModalProps) {
  const [copySuccess, setCopySuccess] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(walletAddress);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy address: ', err);
    }
  };

  return (
    <Modal open={isOpen} onOpenChange={onClose}>
      <ModalContent className="sm:max-w-2xl">
        <ModalHeader>
          <ModalTitle className="flex items-center space-x-2">
            <span>Add Funds</span>
          </ModalTitle>
          <ModalDescription>
            Send USDC to your wallet address.
          </ModalDescription>
        </ModalHeader>

        <div className="py-4 space-y-6">
          {/* Wallet Address Section */}
          <div>
            <label className="block text-lg font-semibold text-black mb-4">
              Your Wallet Address
            </label>
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <p className="font-mono text-lg text-black break-all">
                  {walletAddress}
                </p>
                <button
                  onClick={handleCopyAddress}
                  className="ml-4 p-3 hover:bg-gray-100 rounded-lg transition-colors duration-200 flex-shrink-0"
                  title="Copy address"
                >
                  {copySuccess ? (
                    <Check className="w-5 h-5 text-green-600" />
                  ) : (
                    <Copy className="w-5 h-5 text-black/60" />
                  )}
                </button>
              </div>
              {copySuccess && (
                <p className="text-sm text-green-600 mt-3">
                  Address copied!
                </p>
              )}
            </div>
          </div>

          {/* Important Notice */}
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-red-800 text-sm mb-2">
                  Important
                </h4>
                <ul className="text-sm text-red-700 space-y-1">
                  <li>• Send <strong>only USDC</strong> on <strong>Starknet</strong></li>
                  <li>• Double-check the address before sending</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Network Information */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <p className="text-black/60">Network</p>
                <p className="font-semibold text-black">Starknet</p>
              </div>
              <div className="text-center">
                <p className="text-black/60">Token</p>
                <p className="font-semibold text-black">USDC</p>
              </div>
              <div className="text-center">
                <p className="text-black/60">Minimum</p>
                <p className="font-semibold text-black">$1.00</p>
              </div>
            </div>
          </div>

          {/* Help Section */}
          <div className="text-center">
            <Button
              variant="outline"
              size="sm"
              className="flex items-center space-x-2 mx-auto"
              onClick={() => {
                // TODO: Open help guide
                console.log('Open help guide');
              }}
            >
              <ExternalLink className="w-4 h-4" />
              <span>Help Guide</span>
            </Button>
          </div>
        </div>

        <div className="pt-4 border-t border-black/20">
          <Button onClick={onClose} className="w-full">
            Got it
          </Button>
        </div>
      </ModalContent>
    </Modal>
  );
}
