"use client";

import { useState, useEffect } from "react";
import { Copy, Check, AlertCircle } from "lucide-react";
import QRCode from "qrcode";
import { Modal, ModalContent } from "@/components/ui/modal";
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
  const [copySuccess, setCopySuccess] = useState(false);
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

  const formatAddress = (address: string) => {
    return address;
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(normalizeAddress(walletAddress));
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error("Failed to copy address: ", err);
    }
  };

  return (
    <Modal open={isOpen} onOpenChange={onClose}>
      <ModalContent className="sm:max-w-lg bg-white text-black">
        <div className="p-6 space-y-4">
          {/* QR Code Section */}
          <div className="text-center">
            {qrCodeDataUrl && (
              <div className="inline-block bg-white rounded-xl">
                <img
                  src={qrCodeDataUrl}
                  alt="Wallet QR Code"
                  className="w-64 h-64"
                />
              </div>
            )}
          </div>

          {/* Username */}
          <div className="text-center">
            <h2 className="text-xl font-medium text-black">{username}</h2>
          </div>

          {/* Wallet Address */}
          <div className="text-center">
            <p className="font-mono text-lg text-black leading-relaxed break-all px-4">
              {formatAddress(walletAddress)}
            </p>
          </div>

          {/* Copy Address Button */}
          <div className="text-center">
            <button
              onClick={handleCopyAddress}
              className="bg-black hover:bg-gray-900 text-white px-6 py-3 rounded-lg flex items-center space-x-2 mx-auto transition-colors duration-200"
            >
              <Copy className="w-4 h-4" />
              <span>Copy address</span>
            </button>
            {copySuccess && (
              <p className="text-green-600 text-sm mt-2">Address copied!</p>
            )}
          </div>

          {/* Important Notice */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-gray-800 text-sm mb-1">
                  Important
                </h4>
                <p className="text-gray-700 text-sm">
                  Send <strong>only USDC</strong> on <strong>Starknet</strong>{" "}
                  to this address.
                </p>
              </div>
            </div>
          </div>
        </div>
      </ModalContent>
    </Modal>
  );
}
