"use client";

import { useState, useEffect } from "react";
import { Copy, AlertCircle, Check } from "lucide-react";
import QRCode from "qrcode";
import { Modal, ModalContent } from "@/components/ui/modal";
import { useClipboard } from "@/hooks/useClipboard";
import { normalizeAddress } from "@/lib/utils";

interface AddFundsModalProps {
  isOpen: boolean;
  onClose: () => void;
  walletAddress: string;
  username: string;
}

export default function AddFundsModal({
  isOpen,
  onClose,
  walletAddress,
  username,
}: AddFundsModalProps) {
  const { copied, copyToClipboard } = useClipboard();
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("");

  // Generate QR code when modal opens
  useEffect(() => {
    if (isOpen && walletAddress) {
      QRCode.toDataURL(walletAddress, {
        width: 280,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      }).then(setQrCodeDataUrl);
    }
  }, [isOpen, walletAddress]);

  return (
    <Modal open={isOpen} onOpenChange={onClose}>
      <ModalContent className="sm:max-w-lg bg-white text-black">
        <div className="p-6 space-y-2">
          {/* QR Code Section */}
          <div className="text-center">
            {qrCodeDataUrl && (
              <div className="inline-block bg-white rounded-xl">
                <img
                  src={qrCodeDataUrl}
                  alt="Wallet QR Code"
                  className="w-[180px] h-[180px]"
                />
              </div>
            )}
          </div>

          {/* Username */}
          <div className="text-center">
            <h2 className="text-xl font-medium text-black capitalize">
              {username}
            </h2>
          </div>

          {/* Wallet Address */}
          <div className="text-center">
            <p className="font-mono text-sm text-black leading-relaxed break-all px-4">
              {walletAddress}
            </p>
          </div>

          {/* Copy Address Button */}
          <div className="text-center">
            <button
              onClick={() =>
                copyToClipboard(
                  normalizeAddress(walletAddress),
                  "wallet address"
                )
              }
              className="bg-black hover:bg-gray-900 text-white px-4 py-3 rounded-lg flex items-center space-x-2 mx-auto transition-colors duration-200 text-sm"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-green-600" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-white" />
              )}
              <span>Copy address</span>
            </button>
          </div>

          {/* Important Notice */}
          <div className="bg-gray-50 border mt-8 border-gray-200 rounded-lg p-2">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-gray-800 text-base">
                  Important
                </h4>
                <p className="text-gray-700 text-sm">
                  Send only <strong>USDC</strong> on <strong>Starknet</strong>{" "}
                  network to this address.
                </p>
              </div>
            </div>
          </div>
        </div>
      </ModalContent>
    </Modal>
  );
}
