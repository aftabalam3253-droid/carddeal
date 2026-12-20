import React, { useState } from 'react';

interface KycModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function KycModal({ isOpen, onClose, onSuccess }: KycModalProps) {
  const [fullName, setFullName] = useState('');
  const [docType, setDocType] = useState('Aadhaar');
  const [docNumber, setDocNumber] = useState('');
  const [docImage, setDocImage] = useState(''); // Base64 string store hogi yahan
  const [fileName, setFileName] = useState(''); // UI par file ka naam dikhane ke liye
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  // File select hone par Base64 me convert karne ka function
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setDocImage(reader.result as string); // Base64 string format
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token'); 
      
      const response = await fetch('http://localhost:5000/api/auth/submit-kyc', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ fullName, docType, docNumber, docImage })
      });

      const data = await response.json();

      if (data.success) {
        alert(data.message);
        onSuccess(); 
        onClose();
      } else {
        setError(data.message || 'Something went wrong during KYC submission.');
      }
    } catch (err) {
      setError('Server error. Please check your network connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
      <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Mandatory KYC Verification</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 font-bold text-lg">&times;</button>
        </div>
        
        <p className="text-sm text-gray-600 mb-4">
          As per compliance and anti-fraud protocols, transactions of ₹5,000 and above require KYC verification.
        </p>

        {error && <div className="mb-4 p-2 text-sm text-red-700 bg-red-100 rounded">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700">Full Name (as per ID)</label>
                <input 
                type="text" 
                required
                value={fullName} 
                onChange={(e) => setFullName(e.target.value)}
                className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter full name"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700">Document Type</label>
                <select 
                value={docType} 
                onChange={(e) => setDocType(e.target.value)}
                className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"
                >
                <option value="PAN">PAN Card</option>
                <option value="VoterID">Voter ID</option>
                <option value="DrivingLicense">Driving License</option>
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700">Document Number</label>
                <input 
                type="text" 
                required
                value={docNumber} 
                onChange={(e) => setDocNumber(e.target.value)}
                className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter ID number (e.g., ABCDE1234F)"
                />
            </div>

            <div className="flex justify-end space-x-2 pt-2">
                <button 
                type="button" 
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300"
                >
                Cancel
                </button>
                <button 
                type="submit" 
                disabled={loading}
                className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                {loading ? 'Submitting...' : 'Submit KYC'}
                </button>
            </div>
            </form>
      </div>
    </div>
  );
}