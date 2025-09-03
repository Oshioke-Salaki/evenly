'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from '@/components/ui/modal';

export default function ModalDemo() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-black mb-8">Modal Component Demo</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Modal */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-black">Basic Modal</h2>
            <Modal>
              <ModalTrigger asChild>
                <Button>Open Basic Modal</Button>
              </ModalTrigger>
              <ModalContent>
                <ModalHeader>
                  <ModalTitle>Basic Modal</ModalTitle>
                  <ModalDescription>
                    This is a basic modal using our Pinterest-themed design system.
                  </ModalDescription>
                </ModalHeader>
                <div className="py-4">
                  <p className="text-black">
                    This modal demonstrates the basic structure with header, content, and footer.
                  </p>
                </div>
                <ModalFooter>
                  <Button variant="outline">Cancel</Button>
                  <Button>Continue</Button>
                </ModalFooter>
              </ModalContent>
            </Modal>
          </div>

          {/* Controlled Modal */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-black">Controlled Modal</h2>
            <Button onClick={() => setIsOpen(true)}>
              Open Controlled Modal
            </Button>
            <Modal open={isOpen} onOpenChange={setIsOpen}>
              <ModalContent>
                <ModalHeader>
                  <ModalTitle>Controlled Modal</ModalTitle>
                  <ModalDescription>
                    This modal is controlled by React state.
                  </ModalDescription>
                </ModalHeader>
                <div className="py-4">
                  <p className="text-black">
                    You can control this modal's open/close state programmatically.
                  </p>
                </div>
                <ModalFooter>
                  <Button variant="outline" onClick={() => setIsOpen(false)}>
                    Close
                  </Button>
                  <Button onClick={() => setIsOpen(false)}>
                    Save Changes
                  </Button>
                </ModalFooter>
              </ModalContent>
            </Modal>
          </div>

          {/* Form Modal */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-black">Form Modal</h2>
            <Modal>
              <ModalTrigger asChild>
                <Button variant="outline">Open Form Modal</Button>
              </ModalTrigger>
              <ModalContent>
                <ModalHeader>
                  <ModalTitle>Contact Form</ModalTitle>
                  <ModalDescription>
                    Fill out the form below to get in touch with us.
                  </ModalDescription>
                </ModalHeader>
                <form className="space-y-4 py-4">
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">
                      Name
                    </label>
                    <input
                      type="text"
                      placeholder="Your name"
                      className="w-full bg-white border border-black/20 rounded-xl px-4 py-3 text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      placeholder="your@email.com"
                      className="w-full bg-white border border-black/20 rounded-xl px-4 py-3 text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">
                      Message
                    </label>
                    <textarea
                      placeholder="Your message"
                      rows={3}
                      className="w-full bg-white border border-black/20 rounded-xl px-4 py-3 text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 resize-none"
                    />
                  </div>
                </form>
                <ModalFooter>
                  <Button variant="outline">Cancel</Button>
                  <Button>Send Message</Button>
                </ModalFooter>
              </ModalContent>
            </Modal>
          </div>

          {/* Large Modal */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-black">Large Modal</h2>
            <Modal>
              <ModalTrigger asChild>
                <Button variant="secondary">Open Large Modal</Button>
              </ModalTrigger>
              <ModalContent className="sm:max-w-2xl">
                <ModalHeader>
                  <ModalTitle>Large Modal Content</ModalTitle>
                  <ModalDescription>
                    This modal demonstrates a larger content area.
                  </ModalDescription>
                </ModalHeader>
                <div className="py-4 space-y-4">
                  <p className="text-black">
                    This is a larger modal that can accommodate more content. It's perfect for forms,
                    detailed information, or complex interactions.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                      <h3 className="font-semibold text-black mb-2">Feature 1</h3>
                      <p className="text-black/60 text-sm">Description of feature 1</p>
                    </div>
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                      <h3 className="font-semibold text-black mb-2">Feature 2</h3>
                      <p className="text-black/60 text-sm">Description of feature 2</p>
                    </div>
                  </div>
                </div>
                <ModalFooter>
                  <Button variant="outline">Cancel</Button>
                  <Button>Proceed</Button>
                </ModalFooter>
              </ModalContent>
            </Modal>
          </div>
        </div>

        {/* Color Palette Demo */}
        <div className="mt-12">
          <h2 className="text-2xl font-semibold text-black mb-6">Pinterest Theme Colors</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-primary text-white p-6 rounded-xl">
              <h3 className="font-semibold">Primary Red</h3>
              <p className="text-sm opacity-90">#E60023</p>
            </div>
            <div className="bg-white border border-black/20 text-black p-6 rounded-xl">
              <h3 className="font-semibold">White</h3>
              <p className="text-sm text-black/60">#FFFFFF</p>
            </div>
            <div className="bg-black text-white p-6 rounded-xl">
              <h3 className="font-semibold">Black</h3>
              <p className="text-sm opacity-90">#000000</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
