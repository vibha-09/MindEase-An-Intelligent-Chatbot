import React, { useState } from 'react';
import { User, Shield, Phone, Download, Trash2, AlertTriangle, MessageSquare, CheckCircle, XCircle, Mail } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { secureStorage } from '../../utils/storage';
import { alertService } from '../../services/alertService';
import EmergencyContactModal from './EmergencyContactModal';

const Settings: React.FC = () => {
  const { user, logout, updateEmergencyContact } = useAuth();
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [testingAlerts, setTestingAlerts] = useState(false);
  const [alertTestResults, setAlertTestResults] = useState<string[]>([]);

  const handleExportData = async () => {
    await secureStorage.exportData(user?.id);
  };

  const handleDeleteAllData = async () => {
    await secureStorage.clearAllData(user?.id);
    logout();
    setShowDeleteConfirm(false);
  };

  const handleTestAlerts = async () => {
    if (!user?.emergencyContact) {
      setAlertTestResults(['❌ Please add an emergency contact first']);
      return;
    }

    setTestingAlerts(true);
    setAlertTestResults([]);

    const results: string[] = [];

    // Test SMS
    try {
      const smsSuccess = await alertService.sendTestSMS(user.emergencyContact.phone);
      results.push(smsSuccess ? '✅ SMS Test: Success' : '❌ SMS Test: Failed');
    } catch (error) {
      results.push('❌ SMS Test: Error');
    }

    // Test Email (if email provided)
    if (user.emergencyContact.email) {
      try {
        const emailSuccess = await alertService.sendTestEmail(
          user.emergencyContact.email, 
          user.emergencyContact.name
        );
        results.push(emailSuccess ? '✅ Email Test: Success' : '❌ Email Test: Failed');
      } catch (error) {
        results.push('❌ Email Test: Error');
      }
    } else {
      results.push('⚠️ Email Test: No email provided');
    }

    // Browser notification test
    if ('Notification' in window) {
      try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          new Notification('🧠 MindEase Test', {
            body: 'Browser notifications are working!',
            icon: '/favicon.ico'
          });
          results.push('✅ Browser Notification: Success');
        } else {
          results.push('❌ Browser Notification: Permission denied');
        }
      } catch (error) {
        results.push('❌ Browser Notification: Error');
      }
    } else {
      results.push('❌ Browser Notification: Not supported');
    }

    setAlertTestResults(results);
    setTestingAlerts(false);
  };

  const configStatus = alertService.getConfigStatus();

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-6">
        <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
        <p className="text-gray-600">Manage your account and crisis protection settings</p>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {/* Profile Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">{user?.name}</h3>
              <p className="text-gray-600">{user?.email}</p>
              <p className="text-sm text-gray-500">
                Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
              </p>
            </div>
          </div>
        </div>

        {/* Crisis Protection Status */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center space-x-3 mb-4">
            <Shield className="w-6 h-6 text-blue-500" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Multi-Method Crisis Protection</h3>
              <p className="text-sm text-gray-600">
                Automatic detection with SMS, Email, and Browser notifications
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Emergency Contact Status */}
            <div className={`p-4 border rounded-lg ${
              user?.emergencyContact 
                ? 'bg-green-50 border-green-200' 
                : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`font-medium ${
                    user?.emergencyContact ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {user?.emergencyContact ? (
                      <><CheckCircle className="w-4 h-4 inline mr-2" />Emergency Contact Set</>
                    ) : (
                      <><XCircle className="w-4 h-4 inline mr-2" />No Emergency Contact</>
                    )}
                  </p>
                  <p className={`text-sm ${
                    user?.emergencyContact ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {user?.emergencyContact 
                      ? `${user.emergencyContact.name} - ${user.emergencyContact.phone}`
                      : 'Add contact for crisis alerts'
                    }
                  </p>
                </div>
              </div>
            </div>

            {/* SMS Status */}
            <div className={`p-4 border rounded-lg ${
              configStatus.twilio.configured 
                ? 'bg-green-50 border-green-200' 
                : 'bg-yellow-50 border-yellow-200'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`font-medium ${
                    configStatus.twilio.configured ? 'text-green-800' : 'text-yellow-800'
                  }`}>
                    {configStatus.twilio.configured ? (
                      <><CheckCircle className="w-4 h-4 inline mr-2" />SMS Ready (Twilio)</>
                    ) : (
                      <><AlertTriangle className="w-4 h-4 inline mr-2" />SMS Not Configured</>
                    )}
                  </p>
                  <p className={`text-sm ${
                    configStatus.twilio.configured ? 'text-green-700' : 'text-yellow-700'
                  }`}>
                    {configStatus.twilio.configured 
                      ? 'SMS alerts will be sent'
                      : 'Twilio setup needed'
                    }
                  </p>
                </div>
              </div>
            </div>

            {/* Email Status */}
            <div className={`p-4 border rounded-lg ${
              configStatus.emailjs.configured 
                ? 'bg-green-50 border-green-200' 
                : 'bg-yellow-50 border-yellow-200'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`font-medium ${
                    configStatus.emailjs.configured ? 'text-green-800' : 'text-yellow-800'
                  }`}>
                    {configStatus.emailjs.configured ? (
                      <><CheckCircle className="w-4 h-4 inline mr-2" />Email Ready (EmailJS)</>
                    ) : (
                      <><AlertTriangle className="w-4 h-4 inline mr-2" />Email Not Configured</>
                    )}
                  </p>
                  <p className={`text-sm ${
                    configStatus.emailjs.configured ? 'text-green-700' : 'text-yellow-700'
                  }`}>
                    {configStatus.emailjs.configured 
                      ? 'Email alerts will be sent'
                      : 'EmailJS setup needed'
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Emergency Contact Management */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <Phone className="w-6 h-6 text-red-500" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Emergency Contact</h3>
                <p className="text-sm text-gray-600">
                  Person to notify during crisis detection
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowEmergencyModal(true)}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              {user?.emergencyContact ? 'Update Contact' : 'Add Contact'}
            </button>
          </div>
          
          {user?.emergencyContact ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-red-800">{user.emergencyContact.name}</p>
                  <p className="text-red-700">{user.emergencyContact.phone}</p>
                  <p className="text-sm text-red-600">{user.emergencyContact.relationship}</p>
                  {user.emergencyContact.email && (
                    <p className="text-sm text-red-600">{user.emergencyContact.email}</p>
                  )}
                </div>
                <Phone className="w-5 h-5 text-red-600" />
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
              <AlertTriangle className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
              <p className="text-gray-600 font-medium">No emergency contact set</p>
              <p className="text-sm text-gray-500">Crisis alerts cannot be sent without an emergency contact</p>
            </div>
          )}
        </div>

        {/* Alert Testing */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center space-x-3 mb-4">
            <MessageSquare className="w-6 h-6 text-purple-500" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Test Crisis Alerts</h3>
              <p className="text-sm text-gray-600">
                Test all notification methods (SMS, Email, Browser)
              </p>
            </div>
          </div>

          {user?.emergencyContact ? (
            <div className="space-y-4">
              <button
                onClick={handleTestAlerts}
                disabled={testingAlerts}
                className="w-full flex items-center justify-center space-x-2 bg-purple-600 text-white px-4 py-3 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <MessageSquare className="w-5 h-5" />
                <span>{testingAlerts ? 'Testing All Methods...' : 'Test All Alert Methods'}</span>
              </button>
              
              {alertTestResults.length > 0 && (
                <div className="space-y-2">
                  {alertTestResults.map((result, index) => (
                    <div key={index} className={`p-3 rounded-lg text-sm ${
                      result.includes('✅') 
                        ? 'bg-green-50 text-green-800 border border-green-200'
                        : result.includes('❌')
                        ? 'bg-red-50 text-red-800 border border-red-200'
                        : 'bg-yellow-50 text-yellow-800 border border-yellow-200'
                    }`}>
                      {result}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-800 font-medium">⚠️ Add Emergency Contact First</p>
              <p className="text-sm text-yellow-700">
                You need to add an emergency contact before testing alerts.
              </p>
            </div>
          )}
        </div>

  

        {/* Data Management */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Management</h3>
          
          <div className="space-y-4">
            <button
              onClick={handleExportData}
              className="w-full flex items-center justify-between p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Download className="w-5 h-5 text-blue-600" />
                <div className="text-left">
                  <p className="font-medium text-gray-900">Export Your Data</p>
                  <p className="text-sm text-gray-600">Download all your data as a JSON file</p>
                </div>
              </div>
              <div className="text-blue-600">→</div>
            </button>

            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full flex items-center justify-between p-4 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Trash2 className="w-5 h-5 text-red-600" />
                <div className="text-left">
                  <p className="font-medium text-red-900">Delete All Data</p>
                  <p className="text-sm text-red-600">Permanently remove all your data</p>
                </div>
              </div>
              <div className="text-red-600">→</div>
            </button>
          </div>
        </div>

        {/* Account Actions */}
        <div className="mt-6 text-center">
          <button
            onClick={logout}
            className="text-gray-600 hover:text-gray-800 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Emergency Contact Modal */}
      <EmergencyContactModal
        isOpen={showEmergencyModal}
        onClose={() => setShowEmergencyModal(false)}
        onSave={updateEmergencyContact}
        currentContact={user?.emergencyContact}
      />

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="text-center mb-6">
              <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Delete All Data?</h2>
              <p className="text-gray-600">
                This action cannot be undone. All your data will be permanently deleted.
              </p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAllData}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete All Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;