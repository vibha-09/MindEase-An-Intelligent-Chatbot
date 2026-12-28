import React from 'react';
import { AlertTriangle, Phone, MessageSquare, X } from 'lucide-react';

interface CrisisResource {
  name: string;
  phone: string;
  description: string;
}

interface CrisisModalProps {
  isOpen: boolean;
  onClose: () => void;
  resources: CrisisResource[];
}

const CrisisModal: React.FC<CrisisModalProps> = ({ isOpen, onClose, resources }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-sm w-full max-h-[90vh] overflow-y-auto p-4 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-6">
          <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">We're Here for You</h2>
          <p className="text-gray-600">
            If you're having thoughts of self-harm, please reach out for immediate support.
          </p>
        </div>

        <div className="space-y-4">
          {resources.map((resource, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{resource.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{resource.description}</p>
                  <div className="flex items-center text-blue-600">
                    {resource.phone.includes('741741') ? (
                      <MessageSquare className="w-4 h-4 mr-2" />
                    ) : (
                      <Phone className="w-4 h-4 mr-2" />
                    )}
                    <span className="font-medium">{resource.phone}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500 mb-4">
            You matter, and your life has value. Professional help is available 24/7.
          </p>
          <button
            onClick={onClose}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};

export default CrisisModal;
